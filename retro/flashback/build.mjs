/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Converts the lite build of FEAScript to JavaScript that Internet Explorer 6 (2001) and Firefox 2
// (2006) can read, and computes the reference solutions on this PC. Writes site/feascript-flashback.js and site/reference.js.
// Run: npm install && npm run build
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "@babel/core";
import { parse } from "acorn";

const require = createRequire(import.meta.url);
// The banner of this repository, for the files that the build writes; polyfills.js starts with its own
const banner = readFileSync(new URL(import.meta.url), "utf8").match(/^\/\*\*[\s\S]*?\*\/\n\n/)[0];
const here = (path) => new URL(path, import.meta.url);
const dist = require.resolve("feascript").replace(/[^/\\]*$/, "");
const lite = readFileSync(dist + "feascript-lite.umd.min.js", "utf8");
const { version } = JSON.parse(readFileSync(dist + "../package.json", "utf8"));

// Two changes that Babel does not make:
//  - Internet Explorer 6 puts the name of a function expression in the scope around it, where it can replace another
//    variable. Every such name is removed, or made unique when the function calls itself by it
//  - "x instanceof Float64Array" cannot work on the plain arrays of polyfills.js
const oldInternetExplorer = ({ types: t }) => ({
  visitor: {
    Program: {
      exit(program) {
        program.scope.crawl();
        let count = 0;
        program.traverse({
          FunctionExpression(path) {
            const { id } = path.node;
            if (!id) return;
            const binding = path.scope.getOwnBinding(id.name);
            if (binding?.kind === "local" && binding.referenced) path.scope.rename(id.name, `ownName${count++}`);
            else path.node.id = null;
          },
          BinaryExpression(path) {
            const { operator, left, right } = path.node;
            if (operator !== "instanceof" || !/^(Float|Uint|Int)\d+Array$/.test(right.name)) return;
            path.replaceWith(t.callExpression(t.identifier("isTypedArray"), [left, t.stringLiteral(right.name)]));
          },
        });
      },
    },
  },
});

const { code } = transformSync(lite, {
  babelrc: false,
  configFile: false,
  sourceType: "script",
  compact: false,
  retainLines: false,
  // ASCII only: old browsers guess the character set of a script
  generatorOpts: { jsescOption: { minimal: false } },
  presets: [["@babel/preset-env", { targets: { ie: "6" }, modules: false, forceAllTransforms: true }]],
  plugins: ["@babel/plugin-transform-property-literals", "@babel/plugin-transform-member-expression-literals", oldInternetExplorer],
});
const ascii = code.replace(/[^\x00-\x7f]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const output = `${readFileSync(here("polyfills.js"), "utf8")}\n/* FEAScript ${version}, lite build, converted by Babel */\n${ascii}\n`;
parse(output, { ecmaVersion: 3, allowReserved: false }); // Stops here if newer syntax is left
writeFileSync(here("site/feascript-flashback.js"), output);

// The reference solutions: the same release, unconverted, in this Node.js. Each number is written as two integers and
// a power of two, so the old browser does not have to read decimals to get the same bits
const { FEAScriptModel } = await import(dist + "feascript-lite.esm.min.js");
globalThis.FEAScript = { FEAScriptModel };
(0, eval)(readFileSync(here("site/case.js"), "utf8"));
console.log = console.time = console.timeEnd = () => {};
const split = (value) => {
  if (value === 0) return [0, 0, 0];
  let exponent = 0, m = Math.abs(value);
  while (m >= 1) { m /= 2; exponent++; }
  while (m < 0.5) { m *= 2; exponent--; }
  const high = Math.floor(m * 2 ** 26);
  const low = (m * 2 ** 26 - high) * 2 ** 27;
  return [Math.sign(value) * high, Math.sign(value) * low, exponent];
};
const cases = MESHES.map(([nx, ny]) => {
  const values = Array.from(makeFin(nx, ny).solve().solutionVector);
  return `  "${nx}x${ny}": [${values.map(split).join(",")}]`;
});
writeFileSync(
  here("site/reference.js"),
  banner +
    `/* FEAScript ${version} on Node.js ${process.version}, ${process.arch}: high, low, exponent of each nodal temperature */\n` +
    `var REFERENCE = {\n${cases.join(",\n")}\n};\n`,
);
process.stdout.write(`site/feascript-flashback.js: ${Math.round(output.length / 1024)} KB, FEAScript ${version}\n`);
