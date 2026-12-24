/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// The fin of heatConduction2DFin, built the same way in Node.js (run_threads.mjs) and in a browser (../browser):
// T = 200 bottom and right, symmetry left, convection (1, 20) top, k = 1. It needs FEAScript 0.5.0 or later
export function makeModel({ FEAScriptModel }, { nx, ny, order, method, preconditioner }) {
  return new FEAScriptModel({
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
}

// One solve on the threads of params.threads (the browser page calls it instead of solve())
export const solveCase = (model, { threads }) => model.solveAsync({ threads });

export const solutionField = (result) => result.solutionVector;
