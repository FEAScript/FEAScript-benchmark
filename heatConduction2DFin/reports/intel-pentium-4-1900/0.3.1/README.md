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
| linear-20x10 | frontal | 231 | 2.873 | 2.847 | 70 | 0.286 |
| linear-20x10 | sparse LU | 231 | 1.431 | 1.272 | 52 | 0.178 |
| linear-20x10 | Jacobi | 231 | 0.453 | 0.256 | 47 | 0.042 |
| linear-40x20 | frontal | 861 | 4.738 | 4.700 | 72 | 0.361 |
| linear-40x20 | sparse LU | 861 | 2.482 | 2.163 | 53 | 0.251 |
| linear-40x20 | Jacobi | 861 | 1.123 | 0.834 | 50 | 0.131 |
| linear-80x40 | frontal | 3,321 | 10.908 | 10.750 | 118 | 0.902 |
| linear-80x40 | sparse LU | 3,321 | 4.296 | 3.847 | 60 | 0.449 |
| linear-80x40 | Jacobi | 3,321 | 10.363 | 9.861 | 52 | 1.040 |
| linear-160x80 | frontal | — | out of memory | — | — | 29.575 |
| linear-160x80 | sparse LU | 13,041 | 11.579 | 10.551 | 82 | 1.239 |
| linear-160x80 | Jacobi | — | not converged | — | — | not converged |
| linear-320x160 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| linear-320x160 | sparse LU | 51,681 | 47.972 | 44.896 | 182 | 4.934 |
| linear-320x160 | Jacobi | — | skipped (a smaller case failed or was too slow) | — | — | not converged |
| linear-77x39 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | 0.816 |
| linear-77x39 | sparse LU | 3,120 | 4.019 | 3.612 | 60 | 0.438 |
| linear-77x39 | Jacobi | — | skipped (a smaller case failed or was too slow) | — | — | 0.921 |
| quadratic-10x5 | frontal | 231 | 4.719 | 4.688 | 76 | 0.519 |
| quadratic-10x5 | sparse LU | 231 | 1.558 | 1.343 | 52 | 0.157 |
| quadratic-10x5 | Jacobi | 231 | 0.550 | 0.311 | 49 | 0.051 |
| quadratic-20x10 | frontal | 861 | 12.929 | 12.896 | 99 | 1.052 |
| quadratic-20x10 | sparse LU | 861 | 2.537 | 2.168 | 51 | 0.259 |
| quadratic-20x10 | Jacobi | 861 | 1.822 | 1.471 | 51 | 0.213 |
| quadratic-40x20 | frontal | — | out of memory | — | — | 27.427 |
| quadratic-40x20 | sparse LU | 3,321 | 4.355 | 3.922 | 62 | 0.446 |
| quadratic-40x20 | Jacobi | — | not converged | — | — | not converged |
| quadratic-80x40 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| quadratic-80x40 | sparse LU | 13,041 | 12.113 | 11.051 | 87 | 1.297 |
| quadratic-80x40 | Jacobi | — | skipped (a smaller case failed or was too slow) | — | — | not converged |
| quadratic-160x80 | frontal | — | skipped (a smaller case failed or was too slow) | — | — | out of memory |
| quadratic-160x80 | sparse LU | 51,681 | 55.835 | 52.095 | 208 | 5.765 |

<!-- Plots: written by make_report.py from results.json -->
## Assembly and solve time

<img src="plots/solve_time_linear.png" width="600" alt="Assembly and solve time with linear elements">
<img src="plots/solve_time_quadratic.png" width="600" alt="Assembly and solve time with quadratic elements">

## End-to-end time

<img src="plots/end_to_end.png" width="600" alt="End-to-end time on the 77×39 mesh">

## Peak memory

<img src="plots/memory_linear.png" width="600" alt="Peak memory with linear elements">
<img src="plots/memory_quadratic.png" width="600" alt="Peak memory with quadratic elements">

<!-- End of the plots -->

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
