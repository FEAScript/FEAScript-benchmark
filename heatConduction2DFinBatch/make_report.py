#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""Write the README of a batch runs report from reports/<machine>/<version>/results.json and meta.json."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))

# Usage: python3 make_report.py <machine> <version>   (a folder reports/<machine>/<version>/)
MACHINE, VERSION = sys.argv[1], sys.argv[2]
RUN = os.path.join(HERE, "reports", MACHINE, VERSION)
if not os.path.exists(os.path.join(RUN, "results.json")):
    sys.exit(0)  # A version without solveBatch: benchmark.py skipped it
rows = json.load(open(os.path.join(RUN, "results.json")))
meta = json.load(open(os.path.join(RUN, "meta.json")))

out = [f"# Batch runs: FEAScript {VERSION} on {meta['cpu']}", ""]
if meta["busy"]:
    out += [f"> **Busy machine:** other programs kept up to {meta['maxBusyCoresBefore']} cores busy before a timed process "
            f"(the limit is {meta['busyCoresLimit']}). These times are not comparable with other runs.", ""]
out += [f"The fin of [heatConduction2DFin](../../../../heatConduction2DFin/), solved with `solveBatch` for {meta['runs']} "
        "convection coefficients of the top edge (h = 1, 2, 4, ..., 128), with the sparse LU solver. Each time is the "
        f"median of {meta['reps']} fresh Node.js processes ({meta['startupReps']} for the startup case), from the call of "
        "`solveBatch` to its last result, so it includes starting the workers.", ""]

cases = []
for r in rows:
    if r["case"] not in cases:
        cases.append(r["case"])
for case in cases:
    group = [r for r in rows if r["case"] == case]
    one = next(r for r in group if r["threads"] == 1)
    title = "Startup (a 4×2 mesh: the time is almost all worker startup)" if case == "startup" else f"{case.replace('-', ' ')} mesh, {one['nodes']:,} nodes"
    out += [f"## {title}", "",
            "| Threads | Batch time (s) | Speed-up | Efficiency | Same bits as 1 thread | Busy cores before (max) |",
            "|---:|---:|---:|---:|:---:|---:|"]
    for r in group:
        speedup = one["wall"] / r["wall"]
        same = "yes" if r["sameAsOneThread"] else "**no**"
        out.append(f"| {r['threads']} | {r['wall']:.3f} | {speedup:.2f}× | {speedup / r['threads']:.0%} | {same} | {r['maxBusyBefore']:.2f} |")
    if case == "startup":
        extra = [f"{r['threads']} workers: {r['wall'] - one['wall']:.2f} s" for r in group if r["threads"] > 1]
        out += ["", "Time added by starting the workers (batch time minus the time on one thread): " + "; ".join(extra) + "."]
    errors = sorted({e for r in group for e in r["errors"]})
    if errors:
        out += ["", "Runs that failed: " + "; ".join(errors)]
    out.append("")

out += ["## Setup", "",
        f"- FEAScript {meta['feascriptVersion']} (package {meta['feascriptPackageVersion']}, commit `{meta['feascriptCommit']}`"
        + (", with uncommitted changes in `src/`" if meta["feascriptUncommittedChanges"] else "") + f"), loaded from `{meta['feascriptEntry']}`",
        f"- Node.js {meta['node']}",
        f"- {meta['cpu']}: {meta['physicalCores']} cores, {meta['logicalCores']} logical processors, {meta['ramGB']} GB of usable RAM",
        f"- {meta['distribution']} ({meta['os']}), {meta['date']}",
        f"- Pinning: {meta['pinning']}",
        ""]
with open(os.path.join(RUN, "README.md"), "w") as f:
    f.write("\n".join(out))
