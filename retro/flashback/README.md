# FEAScript Flashback

FEAScript for the browsers of the Windows 98 days: Internet Explorer 6 (2001) and Firefox 2 (2006). It is one page that solves
the [2D fin](../../heatConduction2DFin/) and compares every temperature with the result of a modern PC, bit for bit.

> **This is made for fun.** It is not a supported build of FEAScript, and old browsers and Windows 98 are not safe on the
> internet today. Copy the files with a USB stick or a CD, and keep the PC offline.

The solver is the released lite build of FEAScript 0.4.3, not a rewrite. The build converts its syntax, and `polyfills.js`
adds what the browsers of the time do not have, such as typed arrays and `Map`.

## Run it on an old PC

1. Copy the `site/` folder to the PC and open `index.html`.
2. Start with the smallest mesh, 45 nodes. A long solve can bring up a warning that a script is slow. Let the script
   continue: "No" in Internet Explorer, which asks whether to stop it, and "Continue" in Firefox.

The clock of Windows 98 moves in steps of about 0.05 s, so the times of the small meshes are rough.

## What has been tested

| Where | Result |
|---|---|
| Node.js, with everything newer than ECMAScript 3 removed (`npm test`) | Identical, bit for bit, on all four meshes |
| Firefox 2.0.0.20 for Windows, on Linux with Wine | Identical, bit for bit, on the 561-node and 1225-node meshes |
| Internet Explorer of Wine, a reimplementation, in its oldest document mode (5) and its newest (11) | Identical, bit for bit, on all four meshes |
| Internet Explorer 6 on Windows 98 | Not run yet |
| Firefox 2 on Windows 98 | Not run yet |

The results of a run on a [retro PC](../README.md) go in `reports/<machine>/<FEAScript version>/`, as in the other
benchmarks: the solve time and the "Same as a modern PC?" line of each mesh in each browser, with the versions of the
browsers and of Windows.

## The same fin in a finite element code of the time

[HFEM](https://webpages.tuni.fi/rakmek/personnel/kouhia/progs/hfem/index.html) is a teaching code in Fortran 77 by
Reijo Kouhia. It has the same 9-node elements, and comes with an executable that, according to its page, should work on
Windows 98. The source is the version of May 2002; the executable names itself version March 1999 and was built in
November 2002. HFEM is not included here; download it from its page.

`hfem/` has the fin as an input file of HFEM for each mesh. HFEM has no convection boundary, so `make_input.py` writes the same
problem in another way, explained at its top. HFEM gives the same temperatures as FEAScript at every node of the four
meshes, in all five digits that it prints (run on Linux with Wine; not run on Windows 98 yet). A separate NumPy script that
solves the same files agrees with FEAScript within 1e-11 °C.

1. Copy `hfem.exe` and the `.inp` files to one folder, and start `hfem.exe` in an MS-DOS window.
2. Give the name of the file, such as `fin24.inp`. The CPU times are in `fin24.out` and the results in `fin24.res`, as
   200 minus the temperature.

## Build

```
npm install
npm run build
npm test
```

To update to a new release, change the version of `feascript` in `package.json` and run the three commands again. The build stops
if a release uses syntax that it cannot convert, and the test fails if a function is missing from `polyfills.js`. A
development version of 0.5.0 passes the test too.

| File | What it is |
|---|---|
| `build.mjs` | Converts the lite build and computes the reference temperatures |
| `polyfills.js` | The missing functions, in ECMAScript 3 |
| `site/feascript-flashback.js` | The converted solver, written by the build |
| `site/reference.js` | The reference temperatures, written by the build |
| `hfem/make_input.py` | Writes the input files of HFEM |
| `site/case.js`, `compare.js`, `plot.js`, `index.html` | The page |
