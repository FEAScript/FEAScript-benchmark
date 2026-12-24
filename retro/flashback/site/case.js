/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

/* The 2D fin of FEAScript-benchmark/heatConduction2DFin, with quadratic elements and the frontal solver */
var MESHES = [[4, 2], [8, 4], [16, 8], [24, 12]];

function makeFin(nx, ny) {
  var model = new FEAScript.FEAScriptModel();
  model.setModelConfig("heatConductionScript");
  model.setGeometry({ rectangle: [4, 2] });
  model.setMeshConfig({ elements: "quadrilaterals", elementOrder: "quadratic", divisions: [nx, ny] });
  model.addBoundaryCondition("bottom", ["constantTemperature", 200]);
  model.addBoundaryCondition("left", ["symmetry"]);
  model.addBoundaryCondition("top", ["convection", 1, 20]);
  model.addBoundaryCondition("right", ["constantTemperature", 200]);
  model.setSolverMethod("frontal");
  return model;
}
