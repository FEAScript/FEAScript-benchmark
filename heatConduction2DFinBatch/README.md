<img src="https://feascript.github.io/FEAScript-website/assets/feascript-heat-transfer.png" width="80" alt="FEAScript heat conduction logo">

# FEAScript batch runs benchmark

This folder measures how [FEAScript](https://feascript.com/)'s batch runs scale with the number of threads. A batch solves one model for a list of changes, such as a parameter sweep, on a pool of workers (`solveBatch`, added in FEAScript 0.5.0 with [FEAScript-core #139](https://github.com/FEAScript/FEAScript-core/issues/139)). Unlike the other benchmarks, it compares FEAScript with itself: the same batch on 1, 2, 4 and 8 threads.

## Contents

- [Results](#results)
- [The problem](#the-problem)
- [What is measured](#what-is-measured)
- [How to run the benchmark](#how-to-run-the-benchmark)
- [License](#license)

## Results

The report of each run is in `reports/<machine>/<FEAScript version>/`, with a README of the tables, `results.json` and the details of the run (`meta.json`). There are no results yet: the first runs, on the Intel N100 and the AMD Ryzen 5 9600X, come with the FEAScript 0.5.0 release candidate.

## The problem

The fin of [heatConduction2DFin](../heatConduction2DFin/): a 4 × 2 rectangle with k = 1, T = 200 at the bottom and right edges, symmetry on the left edge and convection to 20 on the top edge. Each batch has 8 runs, one for each convection coefficient h = 1, 2, 4, ..., 128, solved with the sparse LU solver (`"lusolve"`).

| Case | Mesh | Nodes | Why |
|---|---|---|---|
| `linear-80x40` | 80 × 40 linear quadrilaterals | 3,321 | A batch where workers should pay off |
| `linear-160x80` | 160 × 80 linear quadrilaterals | 13,041 | A larger batch, where the solve time dominates |
| `startup` | 4 × 2 linear quadrilaterals | 15 | So small that the batch time is almost all worker startup |

## What is measured

- **Batch time:** from the call of `solveBatch` to its last result, so it includes starting the workers, as a user sees it. Each time is the median of 3 fresh Node.js processes (5 for the startup case). The thread counts take turns in each repeat, so a change of load hits them all alike
- **Speed-up and efficiency:** the batch time on one thread divided by the time on n threads, and that speed-up divided by n
- **Worker startup:** the batch time of the startup case minus its time on one thread. `threads: "auto"` uses an estimate of it to decide whether workers are worth starting
- **Same bits:** every batch must give the same solutions, bit for bit, as the batch on one thread (a hash of all the solution vectors); the script stops otherwise
- **A quiet machine:** before each process the script measures, for one second, how many cores other programs keep busy. If that is more than half a core, the report says the machine was busy and its times are not comparable
- **No pinning:** the processes are not pinned to one core, unlike the other benchmarks, since the workers need several. The machine's physical cores and logical processors are in `meta.json`. On a machine with fewer than 8 cores, 8 threads share them
- **FEAScript as users load it:** the built bundle `dist/feascript.esm.js` from a [FEAScript-core](https://github.com/FEAScript/FEAScript-core) checkout, by default the sibling folder `../FEAScript-core`. The Node.js workers of a batch load the same bundle

## How to run the benchmark

Build FEAScript-core (`npm run build`), close other programs, then run the benchmark and write its report. On a release branch, whose `package.json` still has the last release, name the version:

```
cd heatConduction2DFinBatch
FEASCRIPT_VERSION=0.5.0-rc.1 python3 benchmark.py
python3 make_report.py intel-n100 0.5.0-rc.1
```

`run_all.py` runs it with the other benchmarks. For a FEAScript version without `solveBatch`, it prints a note and writes no report.

- **`ONLY=linear-80x40`** (or `linear-160x80`, `startup`) runs one case
- **`REPS=5`** and **`STARTUP_REPS=10`** change the number of processes per time
- **`FEASCRIPT_CORE`** names another FEAScript-core checkout, and **`FEASCRIPT_MACHINE`** the folder of the machine

The scripts need Node.js 18 or later and Python 3 with no extra packages.

## License

This benchmark is released under the [MIT license](../LICENSE), the same license as the [FEAScript core library](https://github.com/FEAScript/FEAScript-core).
