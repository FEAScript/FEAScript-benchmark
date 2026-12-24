# Results for FEAScript 0.3.1 on a Pentium 4 1.9 GHz (2001)

> **A retro PC.** maeon is a desktop from 2001: a Pentium 4 at 1.9 GHz on an Intel 845 board with 1 GB of PC133 SDRAM.
> It was run to see how far back FEAScript works, and for fun. It is not a machine to use for simulations today,
> and its times say nothing about the speed of current hardware. See [retro/](../../../../retro/README.md).

| | |
|---|---|
| FEAScript version | 0.3.1 (npm package `feascript@0.3.1`) |
| Loaded from | `dist/feascript.esm.js` |
| Node.js | v20.20.2, unofficial 32-bit x86 build |
| Machine | Intel(R) Pentium(R) 4 CPU 1.90GHz (Willamette, 256 KB L2), 1 GB PC133 SDRAM, Intel 845 (DFI NB32-SC) |
| System | antiX 26 (386-full), Linux 5.10.240-antix.1-486-smp, i686 |
| Other codes | none: Elmer and scikit-fem were not run on this machine |
| Repeats | median of 5 fresh processes, or 1 when a solve took over 20 s |
| Run on | 2026-12-23 |

All the numbers are in [results_table.md](results_table.md) and [results.json](results.json), and the run log in [run.log](run.log).

## Times

Solve time is the median wall time of `model.solve()` in a fresh process, in seconds. Peak memory is the largest resident memory of the Node.js process.
The N100 column is the same release on the Intel N100 report, for scale.

| Case | Code | Nodes | Solve (s) | Linear solve (s) | Peak memory (MB) | N100 solve (s) |
|---|---|---|---|---|---|---|
| tri-linear-h0.2 | frontal | 274 | 5.178 | 5.031 | 75 | 0.563 |
| tri-linear-h0.2 | sparse LU | 274 | 1.641 | 1.287 | 52 | 0.161 |
| tri-linear-h0.1 | frontal | 995 | 14.551 | 13.857 | 106 | 1.283 |
| tri-linear-h0.1 | sparse LU | 995 | 3.135 | 2.270 | 56 | 0.334 |
| tri-linear-h0.05 | frontal | — | out of memory | — | — | 28.895 |
| tri-linear-h0.05 | sparse LU | 3,818 | 6.541 | 4.110 | 60 | 0.708 |
| tri-linear-h0.025 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| tri-linear-h0.025 | sparse LU | 15,092 | 28.247 | 12.552 | 84 | 3.138 |
| tri-quadratic-h0.2 | frontal | 1,033 | 13.147 | 12.990 | 103 | 1.196 |
| tri-quadratic-h0.2 | sparse LU | 1,033 | 2.904 | 2.378 | 55 | 0.287 |
| tri-quadratic-h0.1 | frontal | — | out of memory | — | — | 28.140 |
| tri-quadratic-h0.1 | sparse LU | 3,857 | 5.834 | 4.682 | 61 | 0.584 |
| tri-quadratic-h0.05 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| tri-quadratic-h0.05 | sparse LU | 15,029 | 19.866 | 16.832 | 84 | 2.027 |
| tri-quadratic-h0.025 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| tri-quadratic-h0.025 | sparse LU | 59,885 | 160.546 | 141.653 | 254 | 12.509 |
| quad-linear-h0.4 | frontal | 415 | 5.122 | 5.073 | 76 | 0.365 |
| quad-linear-h0.4 | sparse LU | 415 | 1.727 | 1.515 | 53 | 0.174 |
| quad-linear-h0.2 | frontal | 1,519 | 11.636 | 11.396 | 112 | 0.986 |
| quad-linear-h0.2 | sparse LU | 1,519 | 3.304 | 2.709 | 54 | 0.382 |
| quad-linear-h0.1 | frontal | — | out of memory | — | — | 16.917 |
| quad-linear-h0.1 | sparse LU | 5,725 | 5.476 | 4.500 | 64 | 0.605 |
| quad-linear-h0.05 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| quad-linear-h0.05 | sparse LU | 22,423 | 17.294 | 14.342 | 93 | 1.803 |
| quad-quadratic-h0.4 | frontal | 1,597 | 34.340 | 34.285 | 168 | 3.732 |
| quad-quadratic-h0.4 | sparse LU | 1,597 | 3.117 | 2.759 | 55 | 0.329 |
| quad-quadratic-h0.2 | frontal | — | out of memory | — | — | 144.840 |
| quad-quadratic-h0.2 | sparse LU | 5,953 | 5.656 | 4.885 | 71 | 0.596 |
| quad-quadratic-h0.1 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| quad-quadratic-h0.1 | sparse LU | 22,657 | 21.146 | 19.102 | 113 | 2.015 |
| quad-quadratic-h0.05 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| quad-quadratic-h0.05 | sparse LU | 89,209 | 99.725 | 91.163 | 293 | 8.215 |

<!-- Plots: written by make_report.py from results.json -->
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

<!-- End of the plots -->

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
