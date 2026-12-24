# NOTICE

FEAScript-benchmark
Copyright (c) 2026-2027 FEAScript

The benchmarks run the following third-party software. None of it is included in this repository, except the libraries that are part of `retro/flashback/site/feascript-flashback.js`, as noted below. The `results/` and `reports/` folders contain numerical results produced by these programs, not their code.

1. **Babel**
   - License: MIT (https://github.com/babel/babel/blob/main/LICENSE), Copyright (c) 2014-present Sebastian McKenzie and other contributors
   - Source: https://github.com/babel/babel
   - Converts FEAScript for old browsers; its helper functions are included in `retro/flashback/site/feascript-flashback.js`

2. **Chromium**
   - License: BSD 3-Clause, with third-party components under their own licenses (https://chromium.googlesource.com/chromium/src/+/main/LICENSE)
   - Source: https://chromium.googlesource.com/chromium/src
   - One of the browsers that run FEAScript; installed separately and run as an external program

3. **Constrainautor**
   - License: ISC (https://github.com/kninnug/Constrainautor/blob/master/LICENSE)
   - Source: https://github.com/kninnug/Constrainautor
   - Part of the lite build of FEAScript, included in `retro/flashback/site/feascript-flashback.js`

4. **Delaunator**
   - License: ISC (https://github.com/mapbox/delaunator/blob/main/LICENSE)
   - Source: https://github.com/mapbox/delaunator
   - Part of the lite build of FEAScript, included in `retro/flashback/site/feascript-flashback.js`

5. **Elmer (ElmerSolver and ElmerGrid)**
   - License: GPL 2.0 or later, with parts of the solver library under LGPL 2.1 (https://github.com/ElmerCSC/elmerfem/tree/devel/license_texts), Copyright CSC - IT Center for Science Ltd.
   - Source: https://github.com/ElmerCSC/elmerfem
   - The reference finite element solver; installed separately and run as an external program

6. **Firefox**
   - License: Mozilla Public License 2.0 (https://www.mozilla.org/MPL/2.0/)
   - Source: https://github.com/mozilla-firefox/firefox
   - One of the browsers that run FEAScript; installed separately and run as an external program

7. **Gmsh**
   - License: GPL 2.0 or later (https://gitlab.onelab.info/gmsh/gmsh/-/blob/master/LICENSE.txt)
   - Source: https://gitlab.onelab.info/gmsh/gmsh
   - Generates the unstructured meshes; installed separately and run as an external program

8. **gnuplot**
   - License: gnuplot license (https://sourceforge.net/p/gnuplot/gnuplot-main/ci/master/tree/Copyright)
   - Source: http://www.gnuplot.info
   - Draws the plots

9. **meshio**
   - License: MIT (https://github.com/nschloe/meshio/blob/main/LICENSE.txt)
   - Source: https://github.com/nschloe/meshio
   - Reads the Gmsh meshes for scikit-fem

10. **Node.js**
    - License: MIT (https://github.com/nodejs/node/blob/main/LICENSE)
    - Source: https://github.com/nodejs/node
    - Runs FEAScript

11. **NumPy**
    - License: BSD 3-Clause (https://github.com/numpy/numpy/blob/main/LICENSE.txt)
    - Source: https://github.com/numpy/numpy
    - Used by the Python scripts for the exact solution and the comparisons

12. **robust-predicates**
    - License: Unlicense (https://github.com/mourner/robust-predicates/blob/main/LICENSE)
    - Source: https://github.com/mourner/robust-predicates
    - Part of the lite build of FEAScript, included in `retro/flashback/site/feascript-flashback.js`

13. **scikit-fem**
    - License: BSD 3-Clause (https://github.com/kinnala/scikit-fem/blob/master/LICENSE), Copyright scikit-fem developers
    - Source: https://github.com/kinnala/scikit-fem
    - A second reference finite element library; installed separately and run as an external program

14. **SciPy**
    - License: BSD 3-Clause (https://github.com/scipy/scipy/blob/main/LICENSE.txt)
    - Source: https://github.com/scipy/scipy
    - Sparse matrices and the SuperLU direct solver used by scikit-fem

15. **stdlib-js**
    - License: Apache 2.0 (https://github.com/stdlib-js/stdlib/blob/develop/LICENSE)
    - Source: https://github.com/stdlib-js/stdlib
    - Part of the lite build of FEAScript, included, converted by Babel, in `retro/flashback/site/feascript-flashback.js`
