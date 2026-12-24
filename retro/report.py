# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

"""The README of a retro run is written by hand, with its times table and notes. make_report.py adds its plots to it."""
import os

START = "<!-- Plots: written by make_report.py from results.json -->"
END = "<!-- End of the plots -->"
TABLE = "All the numbers are in [results.json](results.json)"


def splice(run_dir, sections):
    """Put the plot sections into the README of a retro run, before its notes, in place of the ones put there before."""
    path = os.path.join(run_dir, "README.md")
    text = open(path).read()
    block = f"{START}\n{sections.strip()}\n\n{END}"
    if START in text:
        text = text[:text.index(START)] + block + text[text.index(END) + len(END):]
    else:
        text = text.replace("\n## Notes\n", f"\n{block}\n\n## Notes\n", 1)
    # make_report.py writes results_table.md too, as for the other machines
    text = text.replace(f"{TABLE} and [browsers.json]", "All the numbers are in [results_table.md](results_table.md), [results.json](results.json) and [browsers.json]")
    text = text.replace(f"{TABLE},", "All the numbers are in [results_table.md](results_table.md) and [results.json](results.json),")
    open(path, "w").write(text)
