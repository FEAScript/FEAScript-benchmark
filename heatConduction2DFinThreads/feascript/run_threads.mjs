/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Time one solve of the fin: node run_threads.mjs <nx> <ny> <order> <method> <preconditioner|-> <threads> <warm>
// The model is solved with solveAsync({ threads }) once cold, which starts the worker pool, then <warm> more times
// in the same process, with the pool started. Each time runs from the call of solveAsync to its result, so it
// includes meshing and assembly, which run on one thread. The time of the linear solver alone comes from the
// library's debug log ("<method>: system solved in ... ms"). The output is one JSON line, last on stdout
import { createHash } from "node:crypto";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// FEAScript-core checkout (FEASCRIPT_CORE, default: the sibling folder next to this repository), loaded from its
// built bundle
const core = process.env.FEASCRIPT_CORE ?? fileURLToPath(new URL("../../../FEAScript-core", import.meta.url));
const { FEAScriptModel, logSystem } = await import(pathToFileURL(resolve(core, "dist/feascript.esm.js")).href);

const [nx, ny] = [Number(process.argv[2]), Number(process.argv[3])];
const order = process.argv[4];
const method = process.argv[5];
const preconditioner = process.argv[6] === "-" ? undefined : process.argv[6];
const threads = Number(process.argv[7]);
const warm = Number(process.argv[8]);

// Keep only the linear solver's timing line of the debug log
let linearSolveMs = 0;
console.log = (message) => {
  const match = / system solved in ([\d.]+) ms/.exec(String(message));
  if (match) linearSolveMs += Number(match[1]);
};
console.info = console.warn = () => {};
console.time = console.timeEnd = () => {};
logSystem("debug");

// The fin of heatConduction2DFin: T = 200 bottom and right, symmetry left, convection (1, 20) top, k = 1
const model = new FEAScriptModel({
  model: "heatConduction",
  coefficients: { thermalConductivity: 1 },
  geometry: { rectangle: [4, 2] },
  meshConfig: { elements: "quadrilaterals", elementOrder: order, divisions: [nx, ny] },
  boundaryConditions: {
    bottom: { type: "constantTemperature", temperature: 200 },
    left: { type: "symmetry" },
    top: { type: "convection", h: 1, ambientTemperature: 20 },
    right: { type: "constantTemperature", temperature: 200 },
  },
  solver: preconditioner ? { method, preconditioner } : { method },
});

const solves = [];
for (let i = 0; i <= warm; i++) {
  linearSolveMs = 0;
  const t0 = performance.now();
  const result = await model.solveAsync({ threads });
  const wall = (performance.now() - t0) / 1000;
  const hash = createHash("sha256").update(Buffer.from(Float64Array.from(result.solutionVector).buffer)).digest("hex");
  solves.push({ wall, linear: linearSolveMs / 1000, hash, iterations: result.info.iterations, threadsUsed: result.info.threads,
    nodes: result.solutionVector.length });
}

process.stdout.write(
  "\n" +
    JSON.stringify({
      nodes: solves[0].nodes,
      method,
      preconditioner: preconditioner ?? null,
      threads,
      threadsUsed: solves[0].threadsUsed,
      iterations: solves[0].iterations,
      cold: solves[0].wall,
      coldLinear: solves[0].linear,
      warm: solves.slice(1).map((s) => s.wall),
      warmLinear: solves.slice(1).map((s) => s.linear),
      hash: solves[0].hash,
      sameEverySolve: solves.every((s) => s.hash === solves[0].hash),
      logicalCores: availableParallelism(),
    }) +
    "\n",
);
// The pool's workers are unref'd between solves, so the process ends on its own
