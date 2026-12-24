#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""Write the README of a threads report from reports/<machine>/<version>/results.json and meta.json."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))

# Usage: python3 make_report.py <machine> <version>   (a folder reports/<machine>/<version>/)
MACHINE, VERSION = sys.argv[1], sys.argv[2]
RUN = os.path.join(HERE, "reports", MACHINE, VERSION)
if not os.path.exists(os.path.join(RUN, "results.json")):
    sys.exit(0)  # A version without solveAsync({ threads }): benchmark.py skipped it
rows = json.load(open(os.path.join(RUN, "results.json")))
meta = json.load(open(os.path.join(RUN, "meta.json")))
SOLVER_NAMES = {"pcg-jacobi": "PCG, Jacobi preconditioner", "pcg-ic0": "PCG, IC(0) preconditioner", "lusolve": "Sparse LU"}

out = [f"# One solve on several threads: FEAScript {VERSION} on {meta['cpu']}", ""]
if meta["busy"]:
    out += [f"> **Busy machine:** other programs kept up to {meta['maxBusyCoresBefore']} cores busy before a timed process "
            f"(the limit is {meta['busyCoresLimit']}). These times are not comparable with other runs.", ""]
out += [f"The fin of [heatConduction2DFin](../../../../heatConduction2DFin/) on quadratic quadrilateral meshes, solved with "
        "`solveAsync({ threads })`. Each time is the median of the warm solves of "
        f"{meta['reps']} fresh Node.js processes ({meta['warm']} per process, after a cold solve that starts the worker pool). "
        "The **solve** time runs from the call of `solveAsync` to its result, so it includes meshing and assembly, which "
        "run on one thread. The **linear solve** time is the linear solver alone, from the library's debug log.", ""]

cases = []
for r in rows:
    if r["case"] not in cases:
        cases.append(r["case"])

# The linear solve speed-up of every mesh, side by side
threaded = [r for r in rows if r["solver"] == "pcg-jacobi"]
thread_counts = sorted({r["threads"] for r in threaded})
out += ["## Linear solve speed-up", "",
        "PCG with the Jacobi preconditioner; the linear solve time on one thread divided by the time on n threads.", "",
        "| Mesh | Nodes | " + " | ".join(f"{t} thr." for t in thread_counts) + " |",
        "|---|---:|" + "---:|" * len(thread_counts)]
for case in cases:
    group = {r["threads"]: r for r in threaded if r["case"] == case}
    if 1 not in group:
        continue
    cells = [f"{group[1]['linear'] / group[t]['linear']:.2f}×" if t in group else "" for t in thread_counts]
    out.append(f"| {case.split('-')[1]} | {group[1]['nodes']:,} | " + " | ".join(cells) + " |")
out.append("")

for case in cases:
    group = [r for r in threaded if r["case"] == case]
    one = next(r for r in group if r["threads"] == 1)
    out += [f"## {case.replace('-', ' ')} mesh, {one['nodes']:,} nodes", "",
            f"PCG with the Jacobi preconditioner, {one['iterations']:,} iterations.", "",
            "| Threads | Solve (s) | Linear solve (s) | Linear speed-up | Efficiency | Solve speed-up | Cold solve (s) | Same bits as 1 thread | Busy cores before (max) |",
            "|---:|---:|---:|---:|---:|---:|---:|:---:|---:|"]
    for r in group:
        speedup = one["linear"] / r["linear"]
        same = "yes" if r["sameAsOneThread"] else "**no**"
        used = "" if r["threadsUsed"] == r["threads"] else f" (used {r['threadsUsed']})"
        out.append(f"| {r['threads']}{used} | {r['wall']:.3f} | {r['linear']:.3f} | {speedup:.2f}× | {speedup / r['threads']:.0%} | "
                   f"{one['wall'] / r['wall']:.2f}× | {r['cold']:.3f} | {same} | {r['maxBusyBefore']:.2f} |")
    others = [r for r in rows if r["case"] == case and r["solver"] != "pcg-jacobi"]
    if others:
        out += ["", "The solvers on one thread:", "",
                "| Solver | Iterations | Solve (s) | Linear solve (s) |", "|---|---:|---:|---:|"]
        for r in [one] + others:
            iterations = f"{r['iterations']:,}" if r["iterations"] is not None else "–"
            out.append(f"| {SOLVER_NAMES[r['solver']]} | {iterations} | {r['wall']:.3f} | {r['linear']:.3f} |")
    out.append("")

# The browsers (benchmark.py without NO_BROWSERS): the same solve in headless Chromium and Firefox
browsers_file = os.path.join(RUN, "browsers.json")
if os.path.exists(browsers_file):
    browsers = json.load(open(browsers_file))
    brows = [r for r in browsers["rows"] if "failed" not in r]
    out += ["## In the browsers", "",
            "The same solve with `solveAsync({ threads })` in headless browsers, on a cross-origin isolated page (served "
            "with the COOP and COEP headers, which `SharedArrayBuffer` needs), each run in a fresh browser. The time is "
            "the median of the warm solves; \"same bits\" compares the solution with that of Node.js on one thread.", ""]
    for browser, version in browsers["versions"].items():
        isolated = browsers["crossOriginIsolated"].get(browser)
        out += [f"**{browser.capitalize()} {version}** (cross-origin isolated: {'yes' if isolated else 'no'})", "",
                "| Mesh | Nodes | Threads | Threads used | Solve (s) | Speed-up | Same bits as Node.js |",
                "|---|---:|---:|---:|---:|---:|:---:|"]
        for case in dict.fromkeys(r["case"] for r in brows if r["runtime"] == browser):
            group = [r for r in brows if r["runtime"] == browser and r["case"] == case]
            one = next((r for r in group if r.get("threadsUsed") == 1), group[0])
            for r in group:
                wall = r["warmWall"] or r["solve"]
                threads = int(r["code"].split(", ")[1].split()[0])
                same = "yes" if r["maxDiffVsNode"] == 0 else f"no ({r['maxDiffVsNode']:.1e})"
                out.append(f"| {case.split('-')[1]} | {r['nodes']:,} | {threads} | {r.get('threadsUsed', '–')} | {wall:.3f} | "
                           f"{(one['warmWall'] or one['solve']) / wall:.2f}× | {same} |")
        failed = [r for r in browsers["rows"] if r["runtime"] == browser and "failed" in r]
        if failed:
            out += ["", "Failed: " + "; ".join(f"{r['case']} {r['code']}: {r['failed']}" for r in failed)]
        out.append("")

out += ["## Setup", "",
        f"- FEAScript {meta['feascriptVersion']} (package {meta['feascriptPackageVersion']}, commit `{meta['feascriptCommit']}`"
        + (", with uncommitted changes in `src/`" if meta["feascriptUncommittedChanges"] else "") + f"), loaded from `{meta['feascriptEntry']}`",
        f"- Node.js {meta['node']}",
        f"- {meta['cpu']}: {meta['physicalCores']} cores, {meta['logicalCores']} logical processors"
        + (f", {meta['numaNodes']} NUMA nodes" if (meta.get("numaNodes") or 1) > 1 else "") + f", {meta['ramGB']} GB of usable RAM",
        f"- {meta['distribution']} ({meta['os']}), {meta['date']}",
        f"- Pinning: {meta['pinning']}",
        ""]
with open(os.path.join(RUN, "README.md"), "w") as f:
    f.write("\n".join(out))
