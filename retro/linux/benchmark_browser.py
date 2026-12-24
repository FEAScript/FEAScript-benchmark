#!/usr/bin/env python3
# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""The browser part of a FEAScript benchmark on a retro PC, in Firefox only, with FEAScript-benchmark's own
browser/runner.py. Such a PC has no numpy, so a minimal stand-in covers the one place runner.py uses it (the largest
difference from the Node.js solution), and the browsers are reduced to Firefox (there is no Chromium).

Usage: FEASCRIPT_CORE=<core> SUITE=fin|gmsh|cavity python3 retro/linux/benchmark_browser.py <node run dir> <out dir>
<node run dir> is the benchmark.py output of the same suite and version (its csv/ is the reference).
"""
import csv, os, re, subprocess, sys, types

HERE = os.path.dirname(os.path.abspath(__file__))
BENCH = os.path.dirname(os.path.dirname(HERE))  # this repository


class Arr(list):
    def __sub__(self, other):
        return Arr(a - b for a, b in zip(self, other))


np = types.ModuleType("numpy")
np.array = lambda x: Arr(x)
np.abs = lambda a: Arr(abs(v) for v in a)
np.max = max
sys.modules["numpy"] = np
sys.path.insert(0, BENCH)
from browser import runner  # noqa: E402

runner.versions = lambda: {"firefox": re.search(r"[\d.]+", subprocess.run([runner.FIREFOX, "--version"], capture_output=True, text=True).stdout).group(0)}

SUITE = os.environ.get("SUITE", "fin")
NODE_RUN, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def column(path, i=2):
    with open(path) as f:
        rows = csv.reader(f)
        next(rows)
        return [float(r[i]) for r in rows]


def cases():
    def ref(name):  # the Node.js runs name the sparse LU results lu_ or lusolve_
        path = os.path.join(NODE_RUN, "csv", name)
        alt = path.replace("/lu_", "/lusolve_")
        return path if os.path.exists(path) or not os.path.exists(alt) else alt
    if SUITE == "fin":
        for nx in (20, 80, 160, 320):
            name = f"linear-{nx}x{nx // 2}"
            for code, method, tag in (("FEAScript frontal", "frontal", "frontal"), ("FEAScript sparse LU", "lusolve", "lu")):
                if os.path.exists(ref(f"{tag}_{name}.csv")):
                    T = column(ref(f"{tag}_{name}.csv"))
                    yield {"name": name, "code": code, "group": f"{code}, linear quads", "nodes": len(T), "reference": T,
                           "params": {"nx": nx, "ny": nx // 2, "order": "linear", "method": method}}
    elif SUITE == "gmsh":
        for shape, sizes, label in (("tri", (0.1, 0.05, 0.025), "triangles"), ("quad", (0.2, 0.1, 0.05), "quadrilaterals")):
            for h in sizes:
                name = f"{shape}-quadratic-h{h}"
                for code, method, tag in (("FEAScript frontal", "frontal", "frontal"), ("FEAScript sparse LU", "lusolve", "lu")):
                    if os.path.exists(ref(f"{tag}_{name}.csv")):
                        T = column(ref(f"{tag}_{name}.csv"))
                        yield {"name": name, "code": code, "group": f"{code}, quadratic {label}", "nodes": len(T), "reference": T,
                               "params": {"mesh": f"{name}.msh", "method": method}}
    else:
        for n in (8, 16, 32, 64):
            name = f"{n}x{n}"
            if os.path.exists(ref(f"lu_{name}.csv")):
                u = column(ref(f"lu_{name}.csv"))
                yield {"name": name, "code": "FEAScript sparse LU", "group": "Lid-driven cavity, sparse LU", "nodes": len(u), "reference": u, "params": {"n": n}}


folder = {"fin": "heatConduction2DFin", "gmsh": "heatConduction2DFinGmsh", "cavity": "creepingFlow2DLidDrivenCavity"}[SUITE]
mesh_dir = os.path.join(BENCH, folder, "gmsh", "meshes") if SUITE == "gmsh" else None
runner.run_cases(list(cases()), os.path.join(BENCH, folder, "feascript", "case.mjs"), os.environ["FEASCRIPT_CORE"], OUT, OUT,
                 ["taskset", "-c", "0"], int(os.environ.get("REPS", 5)), int(os.environ.get("WARM", 3)), mesh_dir)
print("Done", flush=True)
