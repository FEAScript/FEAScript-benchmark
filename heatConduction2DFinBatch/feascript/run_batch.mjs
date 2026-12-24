/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Time one batch of the fin: node run_batch.mjs <nx> <ny> <order> <runs> <threads>
// The runs change the convection coefficient of the top edge, h = 1, 2, 4, ... (one value per run). The batch is
// timed from the call of solveBatch to its last result, so the time includes starting the workers. The output is
// one JSON line, last on stdout (the workers print their own timers before it)
import { createHash } from "node:crypto";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// FEAScript-core checkout (FEASCRIPT_CORE, default: the sibling folder next to this repository), loaded from its
// built bundle, which the batch workers load too
const core = process.env.FEASCRIPT_CORE ?? fileURLToPath(new URL("../../../FEAScript-core", import.meta.url));
const { FEAScriptModel, logSystem } = await import(pathToFileURL(resolve(core, "dist/feascript.esm.js")).href);

const [nx, ny] = [Number(process.argv[2]), Number(process.argv[3])];
const order = process.argv[4];
const runCount = Number(process.argv[5]);
const threads = Number(process.argv[6]);

// Silence the library in this thread; the level also goes to the workers
console.log = console.info = console.warn = () => {};
console.time = console.timeEnd = () => {};
logSystem("none");

// The fin of heatConduction2DFin: T = 200 bottom and right, symmetry left, convection (h, 20) top, k = 1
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
  solver: { method: "lusolve" },
});
const runs = Array.from({ length: runCount }, (_, i) => ({
  boundaryConditions: { top: { type: "convection", h: 2 ** i, ambientTemperature: 20 } },
}));

const t0 = performance.now();
const results = await model.solveBatch(runs, { threads });
const wall = (performance.now() - t0) / 1000;

// One hash of every solution, in the order of the runs, to check that all thread counts give the same bits
const hash = createHash("sha256");
const errors = [];
for (const result of results) {
  if (result instanceof Error) errors.push(result.message);
  else hash.update(Buffer.from(Float64Array.from(result.solutionVector).buffer));
}
process.stdout.write(
  "\n" +
    JSON.stringify({
      nodes: results.find((r) => !(r instanceof Error))?.solutionVector.length ?? null,
      runs: runCount,
      threads,
      wall,
      hash: hash.digest("hex"),
      errors,
      logicalCores: availableParallelism(),
    }) +
    "\n",
);
