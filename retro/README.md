# Retro machine: Pentium 4, 2001

> **This is a retro PC, run for curiosity.** The machine below is a desktop from 2001. It was benchmarked to see how
> far back FEAScript works, and because it was fun. Nobody should run simulations on a machine like this today, and
> its times say nothing about the speed of FEAScript on current hardware. For that, see the other machines in each
> benchmark.

## The machine

| | |
|---|---|
| Name | `intel-pentium-4-1900` (maeon) |
| CPU | Intel Pentium 4 1.9 GHz (Willamette, 2001), one core, 256 KB L2 cache, SSE2 |
| Memory | 1 GB PC133 SDRAM, about 560 MB/s measured with STREAM |
| Board | DFI NB32-SC, Intel 845 chipset |
| System | antiX 26 (386-full), Linux 5.10, 32-bit (i686) |
| Node.js | v20.20.2, unofficial 32-bit x86 build from [unofficial-builds.nodejs.org](https://unofficial-builds.nodejs.org/) |
| Browser | Firefox 140.13.0 ESR, 32-bit |

## Results

| Benchmark | FEAScript 0.3.1 | FEAScript 0.4.0 |
|---|---|---|
| 2D fin | [Node.js](../heatConduction2DFin/reports/intel-pentium-4-1900/0.3.1/) | [Node.js and Firefox](../heatConduction2DFin/reports/intel-pentium-4-1900/0.4.0/) |
| 2D fin, Gmsh meshes | [Node.js](../heatConduction2DFinGmsh/reports/intel-pentium-4-1900/0.3.1/) | [Node.js and Firefox](../heatConduction2DFinGmsh/reports/intel-pentium-4-1900/0.4.0/) |
| Lid-driven cavity | [Node.js](../creepingFlow2DLidDrivenCavity/reports/intel-pentium-4-1900/0.3.1/) | [Node.js and Firefox](../creepingFlow2DLidDrivenCavity/reports/intel-pentium-4-1900/0.4.0/) |

What the runs show:

- **The same answers.** Every nodal solution of FEAScript 0.4.0 on this 32-bit CPU is identical, bit for bit, to the
  same case on a 64-bit x86 PC.
- **About 6 to 13 times slower than an Intel N100** in Node.js, for the solves that take more than 2 s here: the
  51,681-node fin solves in 41 s with the sparse LU solver, against 4.7 s on the N100.
- **Newer releases do more with 1 GB.** With 0.3.1, the frontal solver runs out of memory on the 160×80 fin mesh. With
  0.4.0 it solves it in 7.5 s, and the 320×160 mesh in 70 s with a peak of 193 MB.
- **Firefox is the weak point here.** Each fresh browser takes about 50 s to start, and solves were 3 to 25 times
  slower than in Node.js on the same machine. On the N100 the two are within about 2 times.

<img src="../heatConduction2DFin/reports/intel-pentium-4-1900/by-version/linear-160x80.png" width="600" alt="FEAScript speed-up by version on the Pentium 4, 160×80 fin">

## How it was run

The benchmarks' own `benchmark.py` scripts also run Elmer and scikit-fem and need NumPy, which this machine does not
have. Two drivers here run only the FEAScript part, with the same cases, solvers and repeats, and the standard
library alone:

- **`maeon_fea_bench.py`:** the Node.js runs of one benchmark (`SUITE=fin`, `gmsh` or `cavity`). It writes
  `results.json`, `run.log` and the nodal results of the first run.
- **`maeon_browser.py`:** the Firefox runs, with [browser/runner.py](../browser/runner.py) unchanged. A small
  stand-in replaces the one NumPy call of the runner, and the browsers are reduced to Firefox.

```
FEASCRIPT_CORE=<FEAScript-core> SUITE=fin python3 retro/maeon_fea_bench.py <out>
FEASCRIPT_CORE=<FEAScript-core> SUITE=fin python3 retro/maeon_browser.py <out> <out-firefox>
```

Differences from the other machines, because of the hardware:

- **Peak memory** is read from `/proc` while the process runs, since there is no GNU `time`.
- **A swap guard** stops a run that pushes more than 150 MB into swap (`SWAP_LIMIT_MB`), and every run stops after
  600 s (`FEA_TIMEOUT`). After a failure, the larger cases of the same mesh type and solver are skipped.
- **Accuracy** was computed afterwards on another PC from the nodal results, with each benchmark's exact solution.
- **Plots and `results_table.md`** were made afterwards on another PC, with each benchmark's own `make_report.py` and
  `make_history.py`, as for the other machines. The README of each report is written by hand, with a table of the
  times and notes, and `make_report.py` adds the plots to it ([report.py](report.py)).
- The releases were installed from npm (`npm pack feascript@<version>`), so the code is exactly what users got.
