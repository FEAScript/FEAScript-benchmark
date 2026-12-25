# Retro machines

> **These are retro PCs, run for curiosity.** They are used to see how far back FEAScript works, and because it is
> fun. Nobody should run simulations on machines like these today, and their times say nothing about the speed of
> FEAScript on current hardware. For that, see the other machines in each benchmark.

## Machines

| Machine | Year | CPU | Memory | Board |
|---|---|---|---|---|
| `intel-pentium-4-1900` (maeon) | 2001 | Intel Pentium 4 1.9 GHz (Willamette), one core, 256 KB L2 cache, SSE2 | 1 GB PC133 SDRAM, about 620 MB/s measured with STREAM (Triad) | DFI NB32-SC, Intel 845 chipset |

## Experiments

| Folder | What it is | Machine and operating system |
|---|---|---|
| [linux/](linux/) | The benchmarks of this repository in Node.js and a current Firefox | `intel-pentium-4-1900`: antiX 26 (386-full), Linux 5.10.240-antix.1-486-smp, 32-bit |
| [flashback/](flashback/) | FEAScript Flashback: one page for Internet Explorer 6 and Firefox 2 | `intel-pentium-4-1900`: Windows 98, not run yet |
| [fortran/](fortran/) | FEAScript against two Fortran programs, with a full matrix and with a frontal solver | `amd-ryzen-5-9600x` only: not run on a retro PC yet |

Results are kept by machine and FEAScript version, in `reports/<machine>/<FEAScript version>/`: in each benchmark for `linux/`, and in `flashback/reports/` and `fortran/reports/` for the other two.
