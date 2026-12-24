/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Runs the converted FEAScript with the modern functions of Node.js taken away, and compares every nodal
// temperature with the unconverted release. Run: npm test
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = vm.createContext({});
vm.runInContext(
  `(function (g) {
    var es3 = {
      Object: "", Function: "", Array: "", String: "fromCharCode", Number: "MAX_VALUE MIN_VALUE NaN NEGATIVE_INFINITY POSITIVE_INFINITY",
      Boolean: "", Date: "parse UTC", Error: "", TypeError: "", RangeError: "", RegExp: "",
      Math: "abs acos asin atan atan2 ceil cos exp floor log max min pow random round sin sqrt tan E LN10 LN2 LOG2E LOG10E PI SQRT1_2 SQRT2"
    };
    var methods = {
      Object: "constructor toString toLocaleString valueOf hasOwnProperty isPrototypeOf propertyIsEnumerable",
      Function: "constructor toString apply call",
      Array: "constructor toString toLocaleString concat join pop push reverse shift slice sort splice unshift",
      String: "constructor toString valueOf charAt charCodeAt concat indexOf lastIndexOf localeCompare match replace search slice split substring substr toLowerCase toUpperCase"
    };
    var names = Object.getOwnPropertyNames, has = function (list, n) { return (" " + list + " ").indexOf(" " + n + " ") >= 0; };
    var strip = function (o, keep) { names(o).forEach(function (n) { if (!has(keep, n)) delete o[n]; }); };
    var globals = names(g), n, all = {};
    for (n in methods) all[n] = g[n].prototype;
    globals.forEach(function (n) {
      if (!(n in es3) && !has("undefined NaN Infinity eval parseInt parseFloat isNaN isFinite", n)) delete g[n];
    });
    var forEach = Array.prototype.forEach;
    var keys = []; for (n in es3) keys.push(n);
    var typed = []; for (n in all) typed.push(n);
    var i, j, list;
    for (i = 0; i < typed.length; i++) { list = names(all[typed[i]]); for (j = 0; j < list.length; j++) if (!has(methods[typed[i]], list[j])) delete all[typed[i]][list[j]]; }
    for (i = 0; i < keys.length; i++) { list = names(g[keys[i]]); for (j = 0; j < list.length; j++) if (!has(es3[keys[i]] + " prototype length name", list[j])) delete g[keys[i]][list[j]]; }
  })(this);`,
  context,
);
if (vm.runInContext(`!!(this.Map || this.Float64Array || [].map || Object.keys || [].__proto__ || this.Symbol)`, context))
  throw new Error("The modern functions are still there");
for (const file of ["feascript-flashback.js", "case.js", "reference.js", "compare.js"])
  vm.runInContext(readFileSync(new URL(`site/${file}`, import.meta.url), "utf8"), context, { filename: file });

let failed = false;
for (const [nx, ny] of context.MESHES) {
  const start = Date.now();
  const report = vm.runInContext(`compareWithReference(makeFin(${nx}, ${ny}).solve().solutionVector, "${nx}x${ny}")`, context);
  console.log(`${nx}x${ny}: ${report.same} of ${report.nodes} nodes identical, largest difference ${report.largest}, ${Date.now() - start} ms`);
  if (report.same !== report.nodes) failed = true;
}
process.exitCode = failed ? 1 : 0;
