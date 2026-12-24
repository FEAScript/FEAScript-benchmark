#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""The benchmarks on a retro PC with Linux: the FEAScript part of heatConduction2DFin/benchmark.py and the others,
with the same cases, solvers and repeats, but standard library only (no numpy, Elmer or scikit-fem).

Differences from those scripts, all because of the machines:
- no GNU time: peak memory is the process's VmHWM, read from /proc while it runs;
- a guard stops a run when swap use grows by more than SWAP_LIMIT_MB, and reports it as "out of memory (swapping)";
- after a failure, or a first run over SKIP_AFTER seconds, the larger cases of that order and solver are skipped.
Accuracy is computed afterwards on another machine from the nodal results (.csv) of the first run.

Usage: FEASCRIPT_CORE=<core> [SUITE=fin|gmsh|cavity] python3 retro/linux/benchmark.py <out dir>
"""
import json, os, statistics, subprocess, sys, time

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SUITE = os.environ.get("SUITE", "fin")
BENCH = os.path.dirname(os.path.dirname(HERE))  # this repository
FOLDER = {"fin": "heatConduction2DFin", "gmsh": "heatConduction2DFinGmsh", "cavity": "creepingFlow2DLidDrivenCavity"}[SUITE]
RUNNER = os.path.join(BENCH, FOLDER, "feascript", "run_feascript.mjs")
# Each case: (name, group, extra record fields, {code: arguments before <outCsv> <warm>}). After a failure, the
# larger cases of the same group and code are skipped.
if SUITE == "fin":
    FIN = {"FEAScript frontal": "frontal", "FEAScript sparse LU": "lusolve", "FEAScript Jacobi": "jacobi"}
    CASES = [(f"{o}-{nx}x{ny}", o, {"order": o, "nx": nx, "ny": ny}, {c: [str(nx), str(ny), o, m] for c, m in FIN.items()})
             for o, nx, ny in [("linear", n, n // 2) for n in (20, 40, 80, 160, 320)] + [("linear", 77, 39)] +
             [("quadratic", n, n // 2) for n in (10, 20, 40, 80, 160)]]
elif SUITE == "gmsh":
    MESHES = os.path.join(BENCH, FOLDER, "gmsh", "meshes")
    GM = {"FEAScript frontal": "frontal", "FEAScript sparse LU": "lusolve"}
    CASES = [(f"{sh}-{o}-h{h}", f"{sh}-{o}", {"shape": sh, "order": o, "h": h},
              {c: [os.path.join(MESHES, f"{sh}-{o}-h{h}.msh"), m] for c, m in GM.items()})
             for sh, o, h in [("tri", o, h) for o in ("linear", "quadratic") for h in (0.2, 0.1, 0.05, 0.025)] +
             [("quad", o, h) for o in ("linear", "quadratic") for h in (0.4, 0.2, 0.1, 0.05)]]
else:
    CASES = [(f"{n}x{n}", "cavity", {"n": n}, {"FEAScript sparse LU": [str(n)]}) for n in (8, 16, 24, 32, 48, 64)]
TIMEOUT = int(os.environ.get("FEA_TIMEOUT", 600))
REPS = int(os.environ.get("REPS", 5))
WARM = int(os.environ.get("WARM", 3))
SWAP_LIMIT_MB = int(os.environ.get("SWAP_LIMIT_MB", 150))
SKIP_AFTER = float(os.environ.get("SKIP_AFTER", 300))
os.makedirs(os.path.join(OUT, "csv"), exist_ok=True)
LOG = open(os.path.join(OUT, "run.log"), "a", buffering=1)


def log(msg):
    line = f"[{time.strftime('%H:%M:%S')}] {msg}"
    print(line, flush=True)
    LOG.write(line + "\n")


def swap_used_mb():
    m = {}
    for line in open("/proc/meminfo"):
        k, v = line.split(":")
        m[k] = int(v.split()[0])
    return (m["SwapTotal"] - m["SwapFree"]) / 1024


def run_fea(args, csv=None, warm=0):
    cmd = ["node", RUNNER] + args + [csv or "-", str(warm)]
    swap0 = swap_used_mb()
    t0 = time.perf_counter()
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    peak, why = 0, None
    while p.poll() is None:
        try:
            for line in open(f"/proc/{p.pid}/status"):
                if line.startswith("VmHWM:"):
                    peak = max(peak, int(line.split()[1]))
        except OSError:
            pass
        if time.perf_counter() - t0 > TIMEOUT:
            why = f"timeout (> {TIMEOUT} s)"
        elif swap_used_mb() - swap0 > SWAP_LIMIT_MB:
            why = "out of memory (swapping)"
        if why:
            p.kill(); p.communicate()
            raise RuntimeError(why)
        time.sleep(0.2)
    out, err = p.communicate()
    proc = time.perf_counter() - t0
    if p.returncode:
        if "NOT_CONVERGED" in err:
            raise RuntimeError("not converged")
        if "heap out of memory" in err:
            raise RuntimeError("out of memory")
        raise RuntimeError("failed: " + err[-500:])
    r = json.loads(out.strip().splitlines()[-1])
    r.setdefault("coldSystem", None)
    if any("did not converge" in e for e in r.get("errors", [])):
        raise RuntimeError("not converged")
    r["process"], r["peakMemory"] = proc, peak / 1024
    return r


def size(fields):
    """Mesh size of a case, to skip only cases larger than one that failed (the case lists are not
    always in order of size: the fin lists 77x39 after 160x80)."""
    if "nx" in fields:
        return fields["nx"] * fields["ny"]
    if "n" in fields:
        return fields["n"] ** 2
    return 1 / fields["h"] ** 2


def main():
    path = os.path.join(OUT, "results.json")
    results = json.load(open(path)) if os.path.exists(path) else []
    done = {(r["case"], r["code"]) for r in results}
    skip = {}  # (group, code) -> size of the case that failed or was too slow
    log(f"FEAScript {SUITE} benchmark, core {os.environ.get('FEASCRIPT_CORE')}, node {subprocess.run(['node', '-v'], capture_output=True, text=True).stdout.strip()}")
    for name, group, fields, codes in CASES:
        for cfg, args in codes.items():
            if (name, cfg) in done:
                continue
            base = {"case": name, **fields, "code": cfg}
            if (group, cfg) in skip and size(fields) > skip[(group, cfg)]:
                results.append({**base, "failed": "skipped (a smaller case failed or was too slow)"})
                log(f"{name} {cfg}: skipped"); continue
            log(f"{name} {cfg}")
            csv = os.path.join(OUT, "csv", f"{cfg.split()[-1].lower()}_{name}.csv")
            try:
                first = run_fea(args, csv)
                if first["coldWall"] > 20:
                    runs = [first]
                    first["warm"] = run_fea(args, warm=1)["warm"]
                else:
                    warm = run_fea(args, warm=WARM)
                    first["warm"] = warm["warm"]
                    warm["process"] = None
                    runs = [first, warm] + [run_fea(args) for _ in range(REPS - 2)]
            except RuntimeError as e:
                why = str(e)
                results.append({**base, "failed": why})
                skip[(group, cfg)] = min(size(fields), skip.get((group, cfg), size(fields)))
                log(f"  {why}")
                json.dump(results, open(path, "w"), indent=1); continue
            rec = {**base, "nodes": first.get("nodes"),
                   "wall": statistics.median(r["coldWall"] for r in runs),
                   "solve": statistics.median(r["coldWall"] for r in runs),
                   "process": statistics.median(r["process"] for r in runs if r["process"] is not None),
                   "peakMemoryMB": statistics.median(r["peakMemory"] for r in runs if r["process"] is not None),
                   "linsolve": statistics.median(r["coldSystem"] or 0 for r in runs),
                   "warmWall": statistics.median(first["warm"]) if first["warm"] else None,
                   "nruns": len(runs)}
            if first["coldWall"] > SKIP_AFTER:
                skip[(group, cfg)] = min(size(fields), skip.get((group, cfg), size(fields)))
            results.append(rec)
            log(f"  wall {rec['wall']:.3f} s, linsolve {rec['linsolve']:.3f} s, peak {rec['peakMemoryMB']:.0f} MB")
            json.dump(results, open(path, "w"), indent=1)
    log("Done")


main()
