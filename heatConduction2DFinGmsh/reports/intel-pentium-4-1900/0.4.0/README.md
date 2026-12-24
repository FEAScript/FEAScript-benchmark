# Results for FEAScript 0.4.0 on a Pentium 4 1.9 GHz (2001)

> **A retro PC.** maeon is a desktop from 2001: a Pentium 4 at 1.9 GHz on an Intel 845 board with 1 GB of PC133 SDRAM.
> It was run to see how far back FEAScript works, and for fun. It is not a machine to use for simulations today,
> and its times say nothing about the speed of current hardware. See [retro/](../../../../retro/README.md).

| | |
|---|---|
| FEAScript version | 0.4.0 (npm package `feascript@0.4.0`) |
| Loaded from | `dist/feascript.esm.js` |
| Node.js | v20.20.2, unofficial 32-bit x86 build |
| Firefox | 140.13.0 ESR, 32-bit, headless |
| Machine | Intel(R) Pentium(R) 4 CPU 1.90GHz (Willamette, 256 KB L2), 1 GB PC133 SDRAM, Intel 845 (DFI NB32-SC) |
| System | antiX 26 (386-full), Linux 5.10.240-antix.1-486-smp, i686 |
| Other codes | none: Elmer and scikit-fem were not run on this machine |
| Repeats | median of 5 fresh processes, or 1 when a solve took over 20 s |
| Run on | 2026-12-23 |

All the numbers are in [results_table.md](results_table.md), [results.json](results.json) and [browsers.json](browsers.json), and the run log in [run.log](run.log).

Every nodal solution computed on this 32-bit Pentium 4 is identical, bit for bit, to the same case run with the same release on a 64-bit x86 PC (the largest difference is 0).

## Times

Solve time is the median wall time of `model.solve()` in a fresh process, in seconds. Peak memory is the largest resident memory of the Node.js process.
The N100 column is the same release on the Intel N100 report, for scale.

| Case | Code | Nodes | Solve (s) | Linear solve (s) | Peak memory (MB) | Firefox solve (s) | N100 solve (s) |
|---|---|---|---|---|---|---|---|
| tri-linear-h0.2 | frontal | 274 | 0.808 | 0.636 | 47 | — | 0.082 |
| tri-linear-h0.2 | sparse LU | 274 | 1.447 | 1.221 | 52 | — | 0.148 |
| tri-linear-h0.1 | frontal | 995 | 2.490 | 2.151 | 52 | — | 0.257 |
| tri-linear-h0.1 | sparse LU | 995 | 2.674 | 2.133 | 51 | — | 0.269 |
| tri-linear-h0.05 | frontal | 3,818 | 4.097 | 3.635 | 57 | — | 0.432 |
| tri-linear-h0.05 | sparse LU | 3,818 | 4.742 | 4.001 | 63 | — | 0.507 |
| tri-linear-h0.025 | frontal | 15,092 | 14.915 | 13.347 | 85 | — | 1.288 |
| tri-linear-h0.025 | sparse LU | 15,092 | 13.656 | 11.978 | 80 | — | 1.495 |
| tri-quadratic-h0.2 | frontal | 1,033 | 2.195 | 2.050 | 49 | — | 0.248 |
| tri-quadratic-h0.2 | sparse LU | 1,033 | 2.735 | 2.207 | 53 | — | 0.266 |
| tri-quadratic-h0.1 | frontal | 3,857 | 3.391 | 2.914 | 57 | 15.089 | 0.341 |
| tri-quadratic-h0.1 | sparse LU | 3,857 | 4.834 | 4.128 | 59 | 20.693 | 0.501 |
| tri-quadratic-h0.05 | frontal | 15,029 | 8.861 | 8.234 | 79 | 157.235 | 0.802 |
| tri-quadratic-h0.05 | sparse LU | 15,029 | 15.717 | 14.614 | 92 | 119.572 | 1.712 |
| tri-quadratic-h0.025 | frontal | 59,885 | 104.345 | 102.283 | 256 | timeout after 600 s | 7.941 |
| tri-quadratic-h0.025 | sparse LU | 59,885 | 92.804 | 89.829 | 210 | timeout after 600 s | 8.903 |
| quad-linear-h0.4 | frontal | 415 | 1.031 | 0.908 | 48 | — | 0.175 |
| quad-linear-h0.4 | sparse LU | 415 | 1.741 | 1.379 | 50 | — | 0.175 |
| quad-linear-h0.2 | frontal | 1,519 | 2.611 | 2.390 | 50 | — | 0.310 |
| quad-linear-h0.2 | sparse LU | 1,519 | 3.156 | 2.651 | 55 | — | 0.327 |
| quad-linear-h0.1 | frontal | 5,725 | 4.121 | 3.663 | 58 | — | 0.498 |
| quad-linear-h0.1 | sparse LU | 5,725 | 5.375 | 4.606 | 63 | — | 0.620 |
| quad-linear-h0.05 | frontal | 22,423 | 23.099 | 21.721 | 109 | — | 1.958 |
| quad-linear-h0.05 | sparse LU | 22,423 | 14.958 | 13.370 | 84 | — | 1.597 |
| quad-quadratic-h0.4 | frontal | 1,597 | 2.426 | 2.271 | 52 | — | 0.299 |
| quad-quadratic-h0.4 | sparse LU | 1,597 | 3.048 | 2.566 | 53 | — | 0.324 |
| quad-quadratic-h0.2 | frontal | 5,953 | 3.896 | 3.505 | 59 | 24.381 | 0.524 |
| quad-quadratic-h0.2 | sparse LU | 5,953 | 5.522 | 4.734 | 67 | 25.734 | 0.589 |
| quad-quadratic-h0.1 | frontal | 22,657 | 18.066 | 17.449 | 99 | 385.790 | 1.705 |
| quad-quadratic-h0.1 | sparse LU | 22,657 | 15.638 | 14.379 | 102 | 116.078 | 1.677 |
| quad-quadratic-h0.05 | frontal | 89,209 | 222.438 | 220.498 | 437 | timeout after 600 s | 17.402 |
| quad-quadratic-h0.05 | sparse LU | 89,209 | 70.844 | 67.296 | 246 | timeout after 600 s | 7.161 |

<!-- Plots: written by make_report.py from results.json -->
## Accuracy

<img src="plots/accuracy_tri.png" width="600" alt="RMS error against the exact solution on triangles">
<img src="plots/accuracy_quad.png" width="600" alt="RMS error against the exact solution on quadrilaterals">

## Assembly and solve time

<img src="plots/solve_time_tri_linear.png" width="600" alt="Assembly and solve time, linear triangles">
<img src="plots/solve_time_tri_quadratic.png" width="600" alt="Assembly and solve time, quadratic triangles">
<img src="plots/solve_time_quad_linear.png" width="600" alt="Assembly and solve time, linear quadrilaterals">
<img src="plots/solve_time_quad_quadratic.png" width="600" alt="Assembly and solve time, quadratic quadrilaterals">

## Peak memory

<img src="plots/memory_tri_linear.png" width="600" alt="Peak memory, linear triangles">
<img src="plots/memory_tri_quadratic.png" width="600" alt="Peak memory, quadratic triangles">
<img src="plots/memory_quad_linear.png" width="600" alt="Peak memory, linear quadrilaterals">
<img src="plots/memory_quad_quadratic.png" width="600" alt="Peak memory, quadratic quadrilaterals">

## Browsers

Firefox 140.13.0, each run in a fresh headless browser on one core, with FEAScript on the main thread of the page. The first solve in a fresh process on the largest mesh of each case, with the slowdown against Node.js:

| Case | Nodes | Node.js | Firefox |
|---|---|---|---|
| FEAScript frontal, quadratic triangles | 15,029 | 8.86 s | 157.23 s (17.7×) |
| FEAScript sparse LU, quadratic triangles | 15,029 | 15.72 s | 119.57 s (7.6×) |
| FEAScript frontal, quadratic quadrilaterals | 22,657 | 18.07 s | 385.79 s (21.4×) |
| FEAScript sparse LU, quadratic quadrilaterals | 22,657 | 15.64 s | 116.08 s (7.4×) |

The browsers give the same solutions as Node.js, bit for bit. Cases with a first solve over 20 s are timed once, with one repeated solve, instead of five times with three repeated solves. A case without a point on a plot was not measured, and each such case is listed in this report.

Runs that could not be measured:

- **firefox, tri-quadratic-h0.025, FEAScript frontal:** timeout after 600 s
- **firefox, tri-quadratic-h0.025, FEAScript sparse LU:** timeout after 600 s
- **firefox, quad-quadratic-h0.05, FEAScript frontal:** timeout after 600 s
- **firefox, quad-quadratic-h0.05, FEAScript sparse LU:** timeout after 600 s

Repeated solves that could not be measured:

- **firefox, quad-quadratic-h0.1, FEAScript frontal:** timeout after 600 s

<img src="plots/browsers_FEAScript_frontal_quadratic_triangles_first.png" width="600" alt="First solve: FEAScript frontal, quadratic triangles">
<img src="plots/browsers_FEAScript_frontal_quadratic_triangles_repeated.png" width="600" alt="Repeated solves: FEAScript frontal, quadratic triangles">
<img src="plots/browsers_FEAScript_sparse_LU_quadratic_triangles_first.png" width="600" alt="First solve: FEAScript sparse LU, quadratic triangles">
<img src="plots/browsers_FEAScript_sparse_LU_quadratic_triangles_repeated.png" width="600" alt="Repeated solves: FEAScript sparse LU, quadratic triangles">
<img src="plots/browsers_FEAScript_frontal_quadratic_quadrilaterals_first.png" width="600" alt="First solve: FEAScript frontal, quadratic quadrilaterals">
<img src="plots/browsers_FEAScript_frontal_quadratic_quadrilaterals_repeated.png" width="600" alt="Repeated solves: FEAScript frontal, quadratic quadrilaterals">
<img src="plots/browsers_FEAScript_sparse_LU_quadratic_quadrilaterals_first.png" width="600" alt="First solve: FEAScript sparse LU, quadratic quadrilaterals">
<img src="plots/browsers_FEAScript_sparse_LU_quadratic_quadrilaterals_repeated.png" width="600" alt="Repeated solves: FEAScript sparse LU, quadratic quadrilaterals">

<!-- End of the plots -->

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- **Firefox:** each run starts a fresh browser with an empty profile, which takes about 50 s on this machine. Solves were 3 to 25 times slower than in Node.js on the same machine, where on the N100 the same cases take 0.6 to 3.6 times the Node.js time. Several Firefox processes do not fit well in 1 GB.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
