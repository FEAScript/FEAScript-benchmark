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
| 8x8 | sparse LU | 289 | 3.128 | 2.685 | 53 | 8.713 | 0.337 |
| 16x16 | sparse LU | 1,089 | 7.404 | 6.747 | 64 | 55.283 | 0.736 |
| 24x24 | sparse LU | 2,401 | 12.624 | 11.448 | 80 | — | 1.394 |
| 32x32 | sparse LU | 4,225 | 44.047 | 42.932 | 114 | 511.336 | 3.860 |
| 48x48 | sparse LU | 9,409 | 72.328 | 70.789 | 197 | — | 8.672 |
| 64x64 | sparse LU | — | out of memory | — | — | — | 22.138 |

<!-- Plots: written by make_report.py from results.json -->
## Assembly and solve time

<img src="plots/solve_time.png" width="600" alt="Assembly and solve time against the number of nodes">

## End-to-end time

<img src="plots/end_to_end.png" width="600" alt="End-to-end time on the 16×16 mesh">

## Peak memory

<img src="plots/memory.png" width="600" alt="Peak memory against the number of nodes">

## Browsers

Firefox 140.13.0, each run in a fresh headless browser on one core, with FEAScript on the main thread of the page. The first solve in a fresh process on the largest mesh of each case, with the slowdown against Node.js:

| Case | Nodes | Node.js | Firefox |
|---|---|---|---|
| Lid-driven cavity, sparse LU | 4,225 | 44.05 s | 511.34 s (11.6×) |

The browsers give the same solutions as Node.js, bit for bit. Cases with a first solve over 20 s are timed once, with one repeated solve, instead of five times with three repeated solves. A case without a point on a plot was not measured, and each such case is listed in this report.

Repeated solves that could not be measured:

- **firefox, 32x32, FEAScript sparse LU:** timeout after 600 s

<img src="plots/browsers_Lid_driven_cavity_sparse_LU_first.png" width="600" alt="First solve: Lid-driven cavity, sparse LU">
<img src="plots/browsers_Lid_driven_cavity_sparse_LU_repeated.png" width="600" alt="Repeated solves: Lid-driven cavity, sparse LU">

<!-- End of the plots -->

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- **Firefox:** each run starts a fresh browser with an empty profile, which takes about 50 s on this machine. Solves were 3 to 25 times slower than in Node.js on the same machine, where on the N100 the same cases take 0.6 to 3.6 times the Node.js time. Several Firefox processes do not fit well in 1 GB.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
