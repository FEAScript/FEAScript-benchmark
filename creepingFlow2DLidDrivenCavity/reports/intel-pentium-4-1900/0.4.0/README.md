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
| System | antiX 26 (386-full), Linux 5.10, i686 |
| Other codes | none: Elmer and scikit-fem were not run on this machine |
| Repeats | median of 5 fresh processes, or 1 when a solve took over 20 s |
| Run on | 2026-12-23 |

All the numbers are in [results.json](results.json) and [browsers.json](browsers.json), and the run log in [run.log](run.log).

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

## Notes

- **Memory guard:** a run was stopped when it pushed more than 150 MB into swap, or after 600 s. After a failure, the larger cases of the same mesh type and code were skipped.
- **Out of memory** means the 32-bit Node.js heap limit (about 700 MB by default here), not the machine's RAM.
- **Firefox:** each run starts a fresh browser with an empty profile, which takes about 50 s on this machine. Solves were 3 to 25 times slower than in Node.js on the same machine, where on the N100 they are within about 2 times. Several Firefox processes do not fit well in 1 GB.
- The drivers for this machine are in [retro/](../../../../retro/), with the reasons for these choices.
