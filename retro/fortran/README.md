# Fortran and FEAScript: the method and the language

The same heated plate, solved by FEAScript and by two Fortran programs, to see what the method is worth and what the language is worth. All of them use the same meshes of 9-node elements and check the solution against the exact one, u = 5y.

| Folder | What it is |
|---|---|
| [laplace/](laplace/) | Fortran with the simplest method: the full matrix and Gaussian elimination, in single precision |
| [frontal/](frontal/) | Fortran with a frontal solver, the method of FEAScript, in double precision |

## Results

The largest mesh (400 elements, 1,681 nodes) on an AMD Ryzen 5 9600X, on one core, with gfortran 13.3 (`-O2`), Node.js 18.19 and FEAScript 0.4.3, on 26 December 2026:

| Code | Method | Time (ms) |
|---|---|---:|
| Fortran | Full matrix, along the rows | 1,150 |
| Fortran | Full matrix, down the columns | 512 |
| FEAScript, converted for old browsers ([Flashback](../flashback/)) | Frontal | 11.3 |
| FEAScript, lite build | Frontal | 7.2 |
| FEAScript, full build | Frontal | 7.0 |
| Fortran | Frontal | 1.1 |

The FEAScript times are medians of four rounds. The full output is in [results.txt](reports/amd-ryzen-5-9600x/0.4.3/results.txt).

The full matrix is almost all zeros. A frontal solver keeps only the equations that are still open, so it needs about 500 times fewer calculations on this mesh. With the same method, Fortran is faster than JavaScript.

Keep in mind that the full-matrix program is the simplest one, not what a Fortran programmer would use for real work, and that FEAScript is a general library, while the Fortran programs solve only this problem.
