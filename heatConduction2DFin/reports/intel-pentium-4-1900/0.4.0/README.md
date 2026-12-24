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
| linear-20x10 | frontal | 231 | 0.341 | 0.272 | 50 | 1.717 | 0.059 |
| linear-20x10 | sparse LU | 231 | 1.422 | 1.204 | 48 | 5.129 | 0.189 |
| linear-20x10 | Jacobi | 231 | 0.437 | 0.224 | 45 | — | 0.071 |
| linear-40x20 | frontal | 861 | 1.836 | 1.637 | 49 | — | 0.248 |
| linear-40x20 | sparse LU | 861 | 2.513 | 2.020 | 54 | — | 0.295 |
| linear-40x20 | Jacobi | 861 | 1.305 | 0.900 | 47 | — | 0.165 |
| linear-80x40 | frontal | 3,321 | 3.486 | 3.086 | 53 | 15.095 | 0.328 |
| linear-80x40 | sparse LU | 3,321 | 4.173 | 3.453 | 60 | 19.285 | 0.535 |
| linear-80x40 | Jacobi | 3,321 | 11.953 | 11.219 | 50 | — | 1.250 |
| linear-160x80 | frontal | 13,041 | 7.511 | 6.674 | 71 | 186.080 | 1.145 |
| linear-160x80 | sparse LU | 13,041 | 10.564 | 9.481 | 81 | 104.199 | 1.527 |
| linear-160x80 | Jacobi | — | not converged | — | — | — | not converged |
| linear-320x160 | frontal | 51,681 | 69.603 | 67.498 | 193 | timeout after 600 s | 6.222 |
| linear-320x160 | sparse LU | 51,681 | 41.008 | 38.627 | 165 | timeout after 600 s | 4.734 |
| linear-320x160 | Jacobi | — | skipped (a smaller case failed or was too slow) | — | — | — | not converged |
| linear-77x39 | frontal | 3,120 | 3.169 | 2.768 | 52 | — | 0.460 |
| linear-77x39 | sparse LU | 3,120 | 3.994 | 3.360 | 58 | — | 0.682 |
| linear-77x39 | Jacobi | 3,120 | 10.723 | 10.029 | 48 | — | 1.175 |
| quadratic-10x5 | frontal | 231 | 0.337 | 0.271 | 49 | — | 0.069 |
| quadratic-10x5 | sparse LU | 231 | 1.544 | 1.218 | 51 | — | 0.216 |
| quadratic-10x5 | Jacobi | 231 | 0.592 | 0.311 | 47 | — | 0.082 |
| quadratic-20x10 | frontal | 861 | 1.832 | 1.665 | 49 | — | 0.463 |
| quadratic-20x10 | sparse LU | 861 | 2.761 | 2.253 | 50 | — | 0.353 |
| quadratic-20x10 | Jacobi | 861 | 2.096 | 1.655 | 47 | — | 0.279 |
| quadratic-40x20 | frontal | 3,321 | 2.883 | 2.635 | 51 | — | 0.374 |
| quadratic-40x20 | sparse LU | 3,321 | 4.259 | 3.608 | 59 | — | 0.482 |
| quadratic-40x20 | Jacobi | — | not converged | — | — | — | not converged |
| quadratic-80x40 | frontal | 13,041 | 7.076 | 6.501 | 66 | — | 0.836 |
| quadratic-80x40 | sparse LU | 13,041 | 11.493 | 10.418 | 80 | — | 1.399 |
| quadratic-80x40 | Jacobi | — | skipped (a smaller case failed or was too slow) | — | — | — | not converged |
| quadratic-160x80 | frontal | 51,681 | 51.666 | 50.505 | 198 | — | 5.307 |
| quadratic-160x80 | sparse LU | 51,681 | 49.120 | 46.874 | 173 | — | 5.722 |
| quadratic-160x80 | Jacobi | — | not converged | — | — | — | not converged |

<!-- Plots: written by make_report.py from results.json -->
## Accuracy

<img src="plots/accuracy.png" width="600" alt="RMS error against the exact solution">

## Assembly and solve time

<img src="plots/solve_time_linear.png" width="600" alt="Assembly and solve time with linear elements">
<img src="plots/solve_time_quadratic.png" width="600" alt="Assembly and solve time with quadratic elements">

## End-to-end time

<img src="plots/end_to_end.png" width="600" alt="End-to-end time on the 77×39 mesh">

## Peak memory

<img src="plots/memory_linear.png" width="600" alt="Peak memory with linear elements">
<img src="plots/memory_quadratic.png" width="600" alt="Peak memory with quadratic elements">

## Browsers

Firefox 140.13.0, each run in a fresh headless browser on one core, with FEAScript on the main thread of the page. The first solve in a fresh process on the largest mesh of each case, with the slowdown against Node.js:

| Case | Nodes | Node.js | Firefox |
|---|---|---|---|
| FEAScript frontal, linear quads | 13,041 | 7.51 s | 186.08 s (24.8×) |
| FEAScript sparse LU, linear quads | 13,041 | 10.56 s | 104.20 s (9.9×) |

The solutions of the browsers match those of Node.js to within 8.5e-14. Cases with a first solve over 20 s are timed once, with one repeated solve, instead of five times with three repeated solves. A case without a point on a plot was not measured, and each such case is listed in this report.

Runs that could not be measured:

- **firefox, linear-320x160, FEAScript frontal:** timeout after 600 s
- **firefox, linear-320x160, FEAScript sparse LU:** timeout after 600 s

<img src="plots/browsers_FEAScript_frontal_linear_quads_first.png" width="600" alt="First solve: FEAScript frontal, linear quads">
<img src="plots/browsers_FEAScript_frontal_linear_quads_repeated.png" width="600" alt="Repeated solves: FEAScript frontal, linear quads">
<img src="plots/browsers_FEAScript_sparse_LU_linear_quads_first.png" width="600" alt="First solve: FEAScript sparse LU, linear quads">
<img src="plots/browsers_FEAScript_sparse_LU_linear_quads_repeated.png" width="600" alt="Repeated solves: FEAScript sparse LU, linear quads">

<!-- End of the plots -->

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- **Firefox:** each run starts a fresh browser with an empty profile, which takes about 50 s on this machine. Solves were 3 to 25 times slower than in Node.js on the same machine, where on the N100 the same cases take 0.6 to 3.6 times the Node.js time. Several Firefox processes do not fit well in 1 GB.
- **Jacobi, linear-77x39:** skipped in the main run after the 160×80 Jacobi case did not converge (the case list puts 77×39 after 160×80), and run again on its own afterwards. All five runs converged, with the same solution bit for bit as on x86-64.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
