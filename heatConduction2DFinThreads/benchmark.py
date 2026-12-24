#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""Threads benchmark: one solve of the fin of heatConduction2DFin with solveAsync({ threads }), on 1, 2, 4, 8, ...
threads up to the machine's logical processors (FEAScript 0.5.0 and later; FEAScript-core #139).

FEAScript only. It measures how one solve scales with the number of threads, with the PCG solver and the Jacobi
preconditioner, and compares the solvers on one thread: sparse LU, PCG with Jacobi and PCG with IC(0) (for
FEAScript-core #119). Each process solves the model once cold, which starts the worker pool, then WARM more times.
Every thread count must give the same solution, bit for bit, as one thread. Before each process the script measures,
for one second, how many cores other programs keep busy: times measured on a busy machine are not comparable.

Then the same solve runs in headless Chromium and Firefox (../browser, on a cross-origin isolated page) on 1, 2, 4
and 8 threads, for the two mid-size meshes, against the solution of Node.js on one thread. NO_BROWSERS=1 skips the
browsers, ONLY_BROWSERS=1 runs only them; the browsers need NumPy (the benchmark's Python environment).
"""
import json, os, platform, re, statistics, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
# FEAScript-core checkout to benchmark (default: the sibling folder next to this repository)
CORE = os.path.abspath(os.environ.get("FEASCRIPT_CORE") or os.path.join(HERE, "..", "..", "FEAScript-core"))
VERSION = os.environ.get("FEASCRIPT_VERSION") or json.load(open(os.path.join(CORE, "package.json")))["version"]
CPU = subprocess.run(["bash", "-c", "lscpu | sed -n 's/^Model name: *//p'"], capture_output=True, text=True).stdout.strip()
MACHINE = os.environ.get("FEASCRIPT_MACHINE") or re.sub(r"[^a-z0-9]+", "-", re.sub(r"\((r|tm)\)|\d+-core processor", "", CPU.lower())).strip("-")
RUN = os.path.join(HERE, "reports", MACHINE, VERSION)
RAM_GB = round(int(re.search(r"MemTotal:\s+(\d+)", open("/proc/meminfo").read()).group(1)) / 1024 ** 2, 1)

# (order, nx, ny) of the quadratic quadrilateral meshes: below the "auto" threshold of 20,000 unknowns, at it, and
# two where the threads should pay off
MESHES = [("quadratic", 50, 25), ("quadratic", 100, 50), ("quadratic", 200, 100), ("quadratic", 400, 200)]
# The solvers compared on one thread: (label, method, preconditioner, largest mesh in nodes). Sparse LU grows too
# slow beyond about 80,000 nodes
ONE_THREAD = [("lusolve", "lusolve", None, 90000), ("pcg-ic0", "pcg", "ic0", None)]
# The solver timed on several threads
THREADED = ("pcg-jacobi", "pcg", "jacobi")
LOGICAL = os.cpu_count()
# 1, 2, 4, 8, ... up to the logical processors, and the logical processors themselves
THREADS = [int(t) for t in os.environ["THREADS"].split(",")] if os.environ.get("THREADS") else \
    sorted({2 ** k for k in range(LOGICAL.bit_length()) if 2 ** k <= LOGICAL} | {LOGICAL})
REPS = int(os.environ.get("REPS", 3))
WARM = int(os.environ.get("WARM", 3))  # warm solves per process, after the cold one
TIMEOUT = int(os.environ.get("FEA_TIMEOUT", 1800))  # seconds per process
ONLY = os.environ.get("ONLY")  # e.g. "quadratic-200x100" for quick tests
BUSY_CORES = 0.5  # other programs keeping more cores than this busy before a process mark the run as busy
# The browsers: the meshes and thread counts, fewer than in Node.js since each run starts a fresh browser
BROWSER_MESHES = [("quadratic", 100, 50), ("quadratic", 200, 100)]
BROWSER_THREADS = [t for t in (1, 2, 4, 8) if t <= LOGICAL]


def sh(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()


def physical_cores():
    """Cores per socket times sockets, from lscpu; None when lscpu does not say."""
    info = dict(line.split(":", 1) for line in sh("lscpu").splitlines() if ":" in line)
    try:
        return int(info["Core(s) per socket"]) * int(info.get("Socket(s)", "1"))
    except (KeyError, ValueError):
        return None


def numa_nodes():
    """NUMA nodes, from lscpu; None when lscpu does not say. On a machine with several, memory filled by one thread
    sits on one node, which can limit the speed-up"""
    info = dict(line.split(":", 1) for line in sh("lscpu").splitlines() if ":" in line)
    try:
        return int(info["NUMA node(s)"])
    except (KeyError, ValueError):
        return None


def busy_cores(seconds=1.0):
    """How many cores other programs keep busy, from /proc/stat over `seconds` while this script waits. The 1-minute
    load average would also count the benchmark's own previous process"""
    def sample():
        fields = [int(v) for v in open("/proc/stat").readline().split()[1:]]
        return fields[3] + fields[4], sum(fields[:8])  # idle + iowait, total (without guest time, counted in user)
    idle0, total0 = sample()
    time.sleep(seconds)
    idle1, total1 = sample()
    return (1 - (idle1 - idle0) / max(1, total1 - total0)) * os.cpu_count()


def run_solve(order, nx, ny, method, preconditioner, threads, warm):
    """One fresh process: one cold solve and `warm` warm ones. Returns its JSON line and the cores that other programs
    kept busy just before it"""
    load = busy_cores()
    cmd = ["node", os.path.join(HERE, "feascript", "run_threads.mjs"), str(nx), str(ny), order, method,
           preconditioner or "-", str(threads), str(warm)]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=TIMEOUT, env={**os.environ, "FEASCRIPT_CORE": CORE})
    lines = [line for line in out.stdout.splitlines() if line.startswith("{")]
    if out.returncode != 0 or not lines:
        raise RuntimeError(f"{' '.join(cmd)} failed:\n{out.stderr[-2000:]}")
    return {**json.loads(lines[-1]), "busyBefore": load}


def row(label, solver, samples, reference):
    """One table row from the processes of one solver and thread count."""
    warm = [w for s in samples for w in s["warm"]] or [s["cold"] for s in samples]
    warm_linear = [w for s in samples for w in s["warmLinear"]] or [s["coldLinear"] for s in samples]
    first = samples[0]
    return {"case": label, "solver": solver, "nodes": first["nodes"], "threads": first["threads"],
            "threadsUsed": first["threadsUsed"], "iterations": first["iterations"],
            "wall": statistics.median(warm), "linear": statistics.median(warm_linear),
            "cold": statistics.median(s["cold"] for s in samples), "coldLinear": statistics.median(s["coldLinear"] for s in samples),
            "walls": warm, "colds": [s["cold"] for s in samples],
            "sameAsOneThread": None if reference is None else all(s["hash"] == reference and s["sameEverySolve"] for s in samples),
            "maxBusyBefore": max(s["busyBefore"] for s in samples)}


def measure(order, nx, ny):
    label = f"{order}-{nx}x{ny}"
    rows = []
    # The threaded solver: every thread count, REPS fresh processes each, interleaved so that a change of load hits
    # them all alike
    samples = {t: [] for t in THREADS}
    for rep in range(REPS):
        for threads in THREADS:
            s = run_solve(order, nx, ny, THREADED[1], THREADED[2], threads, WARM)
            samples[threads].append(s)
            print(f"{label} {THREADED[0]} threads={threads} rep={rep + 1}: {statistics.median(s['warm'] or [s['cold']]):.3f} s "
                  f"(linear solve {statistics.median(s['warmLinear'] or [s['coldLinear']]):.3f} s, busy cores before: {s['busyBefore']:.2f})", flush=True)
    reference = samples[THREADS[0]][0]["hash"]
    rows += [row(label, THREADED[0], samples[t], reference) for t in THREADS]
    # The other solvers, on one thread. Sparse LU keeps no state between solves, so one cold solve per process
    for solver, method, preconditioner, max_nodes in ONE_THREAD:
        if max_nodes and rows[0]["nodes"] > max_nodes:
            continue
        warm = 0 if method == "lusolve" else WARM
        runs = []
        for rep in range(REPS):
            s = run_solve(order, nx, ny, method, preconditioner, 1, warm)
            runs.append(s)
            print(f"{label} {solver} threads=1 rep={rep + 1}: {statistics.median(s['warm'] or [s['cold']]):.3f} s (busy cores before: {s['busyBefore']:.2f})", flush=True)
        rows.append(row(label, solver, runs, None))
    return rows


def write_meta(rows):
    loads = [r["maxBusyBefore"] for r in rows]
    meta = {"feascriptVersion": VERSION,
            "feascriptPackageVersion": json.load(open(os.path.join(CORE, "package.json")))["version"],
            "feascriptCommit": os.environ.get("FEASCRIPT_COMMIT") or sh("git", "-C", CORE, "rev-parse", "--short", "HEAD"),
            "feascriptUncommittedChanges": False if os.environ.get("FEASCRIPT_COMMIT") else bool(sh("git", "-C", CORE, "status", "--porcelain", "src")),
            "node": sh("node", "-v"), "machine": MACHINE, "cpu": CPU, "ramGB": RAM_GB,
            "logicalCores": LOGICAL, "physicalCores": physical_cores(), "numaNodes": numa_nodes(),
            "distribution": platform.freedesktop_os_release().get("PRETTY_NAME"), "os": sh("uname", "-sr"), "date": time.strftime("%Y-%m-%d"),
            "feascriptEntry": "dist/feascript.esm.js", "pinning": "none (the workers need several cores)",
            "threads": THREADS, "reps": REPS, "warm": WARM,
            "maxBusyCoresBefore": round(max(loads), 2), "busy": max(loads) > BUSY_CORES, "busyCoresLimit": BUSY_CORES}
    with open(os.path.join(RUN, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    return meta


def browser_cases():
    """The browser cases: each mesh on each thread count, against the solution of Node.js on one thread."""
    for order, nx, ny in BROWSER_MESHES:
        label = f"{order}-{nx}x{ny}"
        if ONLY and ONLY != label:
            continue
        reference_file = os.path.join(RUN, f"node-solution-{label}.txt")
        subprocess.run(["node", os.path.join(HERE, "feascript", "run_threads.mjs"), str(nx), str(ny), order, THREADED[1], THREADED[2], "1", "0"],
                       capture_output=True, text=True, timeout=TIMEOUT, check=True,
                       env={**os.environ, "FEASCRIPT_CORE": CORE, "SOLUTION_OUT": reference_file})
        with open(reference_file) as f:
            reference = [float(line) for line in f]
        os.remove(reference_file)  # Nodal results are not committed
        for threads in BROWSER_THREADS:
            yield {"name": label, "code": f"{THREADED[0]}, {threads} thread{'s' if threads > 1 else ''}", "group": THREADED[0],
                   "nodes": len(reference), "reference": reference,
                   "params": {"nx": nx, "ny": ny, "order": order, "method": THREADED[1], "preconditioner": THREADED[2], "threads": threads}}


def run_browsers():
    sys.path.insert(0, os.path.join(HERE, ".."))
    from browser import runner as browser_runner  # Needs NumPy, so only imported for the browsers
    import numpy as np
    cases = [{**case, "reference": np.array(case["reference"])} for case in browser_cases()]
    # No pinning (the workers need several cores); the results of each browser go in the report folder
    browser_runner.run_cases(cases, os.path.join(HERE, "feascript", "case.mjs"), CORE, RUN, os.path.join(RUN, "browsers"), [], REPS, WARM, None)


def main():
    bundle = os.path.join(CORE, "dist", "feascript.esm.js")
    if not os.path.exists(bundle) or "solveAsync({ threads" not in open(bundle).read():
        print(f"FEAScript {VERSION} has no solveAsync({{ threads }}) (added in 0.5.0): skipping the threads benchmark")
        return
    os.makedirs(RUN, exist_ok=True)
    if os.environ.get("ONLY_BROWSERS"):
        return run_browsers()
    rows = []
    for order, nx, ny in MESHES:
        if not ONLY or ONLY == f"{order}-{nx}x{ny}":
            rows += measure(order, nx, ny)
    with open(os.path.join(RUN, "results.json"), "w") as f:
        json.dump(rows, f, indent=1)
    meta = write_meta(rows)
    if meta["busy"]:
        print(f"WARNING: other programs kept {meta['maxBusyCoresBefore']:.2f} cores busy before a process; the times are not comparable")
    if not all(r["sameAsOneThread"] is not False for r in rows):
        sys.exit("A thread count did not give the same solution as one thread")
    if not os.environ.get("NO_BROWSERS"):
        run_browsers()


if __name__ == "__main__":
    main()
