<img src="https://feascript.github.io/FEAScript-website/assets/feascript-heat-transfer.png" width="80" alt="FEAScript heat conduction logo">

# FEAScript threads benchmark

This folder measures how one [FEAScript](https://feascript.com/) solve scales with the number of threads. `solveAsync({ threads })`, added in FEAScript 0.5.0 with [FEAScript-core #139](https://github.com/FEAScript/FEAScript-core/issues/139), runs the iterative linear solvers on a pool of workers that share the matrix and vectors through `SharedArrayBuffer`. Like the [batch runs benchmark](../heatConduction2DFinBatch/), it compares FEAScript with itself: the same solve on 1, 2, 4, 8, ... threads. It also compares the solvers on one thread, sparse LU against PCG, for [FEAScript-core #119](https://github.com/FEAScript/FEAScript-core/issues/119).

## Contents

- [Results](#results)
- [The problem](#the-problem)
- [What is measured](#what-is-measured)
- [How to run the benchmark](#how-to-run-the-benchmark)
- [License](#license)

## Results

The report of each run is in `reports/<machine>/<FEAScript version>/`, with a README of the tables, `results.json` and the details of the run (`meta.json`).

## The problem

The fin of [heatConduction2DFin](../heatConduction2DFin/): a 4 × 2 rectangle with k = 1, T = 200 at the bottom and right edges, symmetry on the left edge and convection (h = 1) to 20 on the top edge, on quadratic quadrilateral meshes.

| Case | Mesh | Nodes | Why |
|---|---|---|---|
| `quadratic-50x25` | 50 × 25 | 5,151 | Below the 20,000 unknowns where `threads: "auto"` starts using threads |
| `quadratic-100x50` | 100 × 50 | 20,301 | At that threshold |
| `quadratic-200x100` | 200 × 100 | 80,601 | Where the threads should pay off |
| `quadratic-400x200` | 400 × 200 | 321,201 | A large model, where memory bandwidth decides the speed-up |

The solver on several threads is PCG with the Jacobi preconditioner (`method: "pcg"`, `preconditioner: "jacobi"`), the one that `solveAsync({ threads })` runs on several threads for symmetric problems. On one thread, it is compared with PCG with the IC(0) preconditioner and with sparse LU (`"lusolve"`, only up to 80,601 nodes, since it grows too slow beyond).

## What is measured

- **Solve time:** from the call of `solveAsync` to its result, as a user sees it. It includes meshing and assembly, which run on one thread, so it shows how much of the speed-up reaches the user
- **Linear solve time:** the linear solver alone, read from the library's debug log (`"pcg: system solved in ... ms"`). It includes copying the matrix and vectors into shared memory
- **Warm and cold solves:** each Node.js process solves the model once cold, which starts the worker pool, then 3 more times with the pool started. The tables give the median of the warm solves of 3 fresh processes, and the median of the cold ones. The thread counts take turns in each repeat, so a change of load hits them all alike
- **Speed-up and efficiency:** the time on one thread divided by the time on n threads, and that speed-up divided by n
- **Thread counts:** 1, 2, 4, 8, ... up to the machine's logical processors, and the logical processors themselves. On a machine with simultaneous multithreading, the counts above the physical cores share them
- **Same bits:** every thread count must give the same solution, bit for bit, as one thread (a hash of the solution vector, for every solve); the script stops otherwise
- **A quiet machine:** before each process the script measures, for one second, how many cores other programs keep busy. If that is more than half a core, the report says the machine was busy and its times are not comparable
- **No pinning:** the processes are not pinned to one core, since the workers need several. The machine's physical cores, logical processors and NUMA nodes are in `meta.json`
- **In the browsers:** the same solve in headless Chromium and Firefox, on a page served with the COOP and COEP headers (cross-origin isolated, which `SharedArrayBuffer` needs), on 1, 2, 4 and 8 threads, for the 20,301 and 80,601-node meshes. Each run starts a fresh browser, and the solution must match that of Node.js on one thread bit for bit. The page and the server are those of the other benchmarks ([`../browser`](../browser/)); the case file `feascript/case.mjs` builds the same model in Node.js and in the browser
- **FEAScript as users load it:** the built bundle `dist/feascript.esm.js` from a [FEAScript-core](https://github.com/FEAScript/FEAScript-core) checkout, by default the sibling folder `../FEAScript-core`

## How to run the benchmark

Build FEAScript-core (`npm run build`), close other programs, then run the benchmark and write its report. On a release branch, name the version:

```
cd heatConduction2DFinThreads
FEASCRIPT_VERSION=0.5.0-rc.1 python3 benchmark.py
python3 make_report.py amd-ryzen-5-9600x 0.5.0-rc.1
```

`run_all.py` runs it with the other benchmarks. For a FEAScript version without `solveAsync({ threads })`, it prints a note and writes no report.

- **`NO_BROWSERS=1`** runs only Node.js, and **`ONLY_BROWSERS=1`** only the browsers (after a Node.js run of the same version, whose report it adds to). The browsers need Chromium, Firefox and the Python of the benchmark packages (NumPy): `~/.venvs/feascript-benchmark/bin/python benchmark.py`
- **`ONLY=quadratic-200x100`** (or another case) runs one case
- **`THREADS=1,8,16,32,64`** chooses the thread counts; the first one is the reference for the speed-up and the bits, so start with 1
- **`REPS=5`** and **`WARM=5`** change the number of processes per time and of warm solves per process
- **`FEASCRIPT_CORE`** names another FEAScript-core checkout, and **`FEASCRIPT_MACHINE`** the folder of the machine

On a machine with several NUMA nodes, such as a large AMD Threadripper or EPYC, memory filled by one thread sits on one node. Running the benchmark under `numactl --interleave=all` spreads it over all of them.

The Node.js part needs Node.js 18 or later and Python 3 with no extra packages; the browsers also need NumPy.

## License

This benchmark is released under the [MIT license](../LICENSE), the same license as the [FEAScript core library](https://github.com/FEAScript/FEAScript-core).
