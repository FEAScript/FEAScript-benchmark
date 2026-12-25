/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Run one FEAScript case: node run_feascript.mjs <nx> <ny> <order> <method> <outCsv|-> [warmRepeats]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeModel } from "./case.mjs";

// FEAScript-core checkout (FEASCRIPT_CORE, default: the sibling folder next to this repository).
// Load the built bundle, as npm and browser users do (FEASCRIPT_ENTRY=src loads the source files instead)
const core = process.env.FEASCRIPT_CORE ?? fileURLToPath(new URL("../../../FEAScript-core", import.meta.url));
const entry = process.env.FEASCRIPT_ENTRY === "src" ? "src/index.js" : "dist/feascript.esm.js";

// Compatibility with older releases: before 0.3.0, FEAScript expected math.js as a global
// and called the constant temperature condition "constantTemp"
const [major, minor] = JSON.parse(readFileSync(resolve(core, "package.json"), "utf8")).version.split(".").map(Number);
const legacy = major === 0 && minor < 3;
if (legacy) {
  const mathjs = process.env.FEASCRIPT_MATHJS ?? fileURLToPath(new URL("../../../FEAScript-core/node_modules/mathjs/lib/esm/index.js", import.meta.url));
  globalThis.math = await import(pathToFileURL(mathjs).href);
}
const constantTemperature = legacy ? "constantTemp" : "constantTemperature";

const lib = await import(pathToFileURL(resolve(core, entry)).href);

const [nx, ny] = [Number(process.argv[2]), Number(process.argv[3])];
const order = process.argv[4];
const method = process.argv[5];
const outCsv = process.argv[6];
const warmRepeats = Number(process.argv[7] ?? 0);

// Silence library logging, but capture its error messages (e.g. a Jacobi solve that did not converge) and its
// internal console.time() splits
const timers = {};
const starts = {};
const errors = [];
console.log = (message) => {
  const solved = typeof message === "string" && message.length < 200 && / system solved in ([\d.]+) ms/.exec(message);
  if (solved) timers.systemSolving = Number(solved[1]) / 1000;
  if (typeof message === "string" && message.includes("[ERROR]")) errors.push(message.replace(/^%c/, ""));
};
console.info = console.warn = () => {};
console.time = (label) => (starts[label] = performance.now());
console.timeEnd = (label) => (timers[label] = (performance.now() - starts[label]) / 1000);
// From 0.5.0 the time of the linear solver is a line of the debug log ("<method>: system solved in ... ms") instead
if (major > 0 || minor >= 5) lib.logSystem("debug");

function runOnce() {
  const model = makeModel(lib, { nx, ny, order, method, constantTemperature });
  const t0 = performance.now();
  const result = model.solve();
  const wall = (performance.now() - t0) / 1000;
  return { result, wall, system: timers.systemSolving ?? null, total: timers.totalSolvingTime ?? null };
}

const cold = runOnce();
const warm = [];
for (let i = 0; i < warmRepeats; i++) warm.push(runOnce().wall);

if (outCsv && outCsv !== "-") {
  const { solutionVector, nodesCoordinates } = cold.result;
  const { nodesXCoordinates: X, nodesYCoordinates: Y } = nodesCoordinates;
  let s = "x,y,T\n";
  for (let i = 0; i < solutionVector.length; i++) s += `${X[i]},${Y[i]},${solutionVector[i]}\n`;
  writeFileSync(outCsv, s);
}
process.stdout.write(
  JSON.stringify({ nodes: cold.result.solutionVector.length, coldWall: cold.wall, coldSystem: cold.system, coldTotal: cold.total, iterations: cold.result.info?.iterations ?? null, warm, errors }) + "\n",
);
