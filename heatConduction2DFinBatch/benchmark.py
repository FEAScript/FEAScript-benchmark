#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""Batch runs benchmark: the fin of heatConduction2DFin solved for 8 convection coefficients with solveBatch, on 1, 2,
4 and 8 threads (FEAScript 0.5.0 and later; FEAScript-core #139).

FEAScript only: it measures how a batch scales with the number of workers, not a comparison with other codes. Each
timing is the median of several fresh Node.js processes, not pinned to one core, since the workers need several.
Every batch must give the same solutions, bit for bit, as the batch on one thread. Before each process the script
measures, for one second, how many cores other programs keep busy: times measured on a busy machine are not
comparable.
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

# (order, nx, ny): a mesh where workers should pay off, and a larger one
MESHES = [("linear", 80, 40), ("linear", 160, 80)]
# A mesh so small that the batch time is almost all worker startup
STARTUP_MESH = ("linear", 4, 2)
RUNS = 8
THREADS = [1, 2, 4, 8]
REPS = int(os.environ.get("REPS", 3))
STARTUP_REPS = int(os.environ.get("STARTUP_REPS", 5))
TIMEOUT = int(os.environ.get("FEA_TIMEOUT", 1800))  # seconds per process
ONLY = os.environ.get("ONLY")  # e.g. "linear-80x40" or "startup" for quick tests
BUSY_CORES = 0.5  # other programs keeping more cores than this busy before a process mark the run as busy


def sh(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()


def physical_cores():
    """Cores per socket times sockets, from lscpu; None when lscpu does not say."""
    info = dict(line.split(":", 1) for line in sh("lscpu").splitlines() if ":" in line)
    try:
        return int(info["Core(s) per socket"]) * int(info.get("Socket(s)", "1"))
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


def run_batch(order, nx, ny, threads):
    """One fresh process: the batch of RUNS runs on `threads` workers. Returns its JSON line and the cores that other
    programs kept busy just before it"""
    load = busy_cores()
    cmd = ["node", os.path.join(HERE, "feascript", "run_batch.mjs"), str(nx), str(ny), order, str(RUNS), str(threads)]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=TIMEOUT, env={**os.environ, "FEASCRIPT_CORE": CORE})
    lines = [line for line in out.stdout.splitlines() if line.startswith("{")]
    if out.returncode != 0 or not lines:
        raise RuntimeError(f"{' '.join(cmd)} failed:\n{out.stderr[-2000:]}")
    return {**json.loads(lines[-1]), "busyBefore": load}


def measure(order, nx, ny, reps, label):
    """Every thread count, `reps` fresh processes each, interleaved so that a change of load hits them all alike."""
    samples = {t: [] for t in THREADS if t <= RUNS}
    for rep in range(reps):
        for threads in samples:
            sample = run_batch(order, nx, ny, threads)
            samples[threads].append(sample)
            print(f"{label} threads={threads} rep={rep + 1}: {sample['wall']:.2f} s (busy cores before: {sample['busyBefore']:.2f})", flush=True)
    reference = samples[1][0]["hash"]
    rows = []
    for threads, runs in samples.items():
        rows.append({"case": label, "order": order, "nx": nx, "ny": ny, "nodes": runs[0]["nodes"], "runs": RUNS, "threads": threads,
                     "wall": statistics.median(r["wall"] for r in runs), "walls": [r["wall"] for r in runs],
                     "sameAsOneThread": all(r["hash"] == reference for r in runs),
                     "errors": sorted({e for r in runs for e in r["errors"]}),
                     "maxBusyBefore": max(r["busyBefore"] for r in runs)})
    return rows


def write_meta(rows):
    loads = [r["maxBusyBefore"] for r in rows]
    meta = {"feascriptVersion": VERSION,
            "feascriptPackageVersion": json.load(open(os.path.join(CORE, "package.json")))["version"],
            "feascriptCommit": os.environ.get("FEASCRIPT_COMMIT") or sh("git", "-C", CORE, "rev-parse", "--short", "HEAD"),
            "feascriptUncommittedChanges": False if os.environ.get("FEASCRIPT_COMMIT") else bool(sh("git", "-C", CORE, "status", "--porcelain", "src")),
            "node": sh("node", "-v"), "machine": MACHINE, "cpu": CPU, "ramGB": RAM_GB,
            "logicalCores": os.cpu_count(), "physicalCores": physical_cores(),
            "distribution": platform.freedesktop_os_release().get("PRETTY_NAME"), "os": sh("uname", "-sr"), "date": time.strftime("%Y-%m-%d"),
            "feascriptEntry": "dist/feascript.esm.js", "pinning": "none (the workers need several cores)",
            "runs": RUNS, "reps": REPS, "startupReps": STARTUP_REPS,
            "maxBusyCoresBefore": round(max(loads), 2), "busy": max(loads) > BUSY_CORES, "busyCoresLimit": BUSY_CORES}
    with open(os.path.join(RUN, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    return meta


def main():
    bundle = os.path.join(CORE, "dist", "feascript.esm.js")
    if not os.path.exists(bundle) or "solveBatch" not in open(bundle).read():
        print(f"FEAScript {VERSION} has no solveBatch (added in 0.5.0): skipping the batch benchmark")
        return
    os.makedirs(RUN, exist_ok=True)
    rows = []
    for order, nx, ny in MESHES:
        label = f"{order}-{nx}x{ny}"
        if not ONLY or ONLY == label:
            rows += measure(order, nx, ny, REPS, label)
    if not ONLY or ONLY == "startup":
        rows += measure(*STARTUP_MESH, STARTUP_REPS, "startup")
    with open(os.path.join(RUN, "results.json"), "w") as f:
        json.dump(rows, f, indent=1)
    meta = write_meta(rows)
    if meta["busy"]:
        print(f"WARNING: other programs kept {meta['maxBusyCoresBefore']:.2f} cores busy before a process; the times are not comparable")
    if not all(r["sameAsOneThread"] for r in rows):
        sys.exit("A batch did not give the same solutions as the batch on one thread")


if __name__ == "__main__":
    main()
