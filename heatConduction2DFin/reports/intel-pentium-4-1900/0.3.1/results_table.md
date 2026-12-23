| case | nodes | code | solve | linsolve | process | warmWall | peakMemoryMB | rmsErr | maxErr | maxDiffVsElmerUMFPACK | nruns |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-20x10 | 231 | FEAScript frontal | 2.87 | 2.85 | 4.06 | 3.87 | 70.5 |  |  |  | 5 |
| linear-20x10 | 231 | FEAScript sparse LU | 1.43 | 1.27 | 2.34 | 0.494 | 51.8 |  |  |  | 5 |
| linear-20x10 | 231 | FEAScript Jacobi | 0.453 | 0.256 | 1.33 | 0.146 | 47.3 |  |  |  | 5 |
| linear-40x20 | 861 | FEAScript frontal | 4.74 | 4.7 | 5.68 | 4.37 | 71.9 |  |  |  | 5 |
| linear-40x20 | 861 | FEAScript sparse LU | 2.48 | 2.16 | 3.45 | 0.772 | 53 |  |  |  | 5 |
| linear-40x20 | 861 | FEAScript Jacobi | 1.12 | 0.834 | 2.03 | 0.686 | 50.4 |  |  |  | 5 |
| linear-80x40 | 3321 | FEAScript frontal | 10.9 | 10.8 | 11.9 | 10.2 | 118 |  |  |  | 5 |
| linear-80x40 | 3321 | FEAScript sparse LU | 4.3 | 3.85 | 5.08 | 4.07 | 59.5 |  |  |  | 5 |
| linear-80x40 | 3321 | FEAScript Jacobi | 10.4 | 9.86 | 11.2 | 9.81 | 51.9 |  |  |  | 5 |
| linear-160x80 |  | FEAScript frontal | out of memory |  |  |  |  |  |  |  |  |
| linear-160x80 | 13041 | FEAScript sparse LU | 11.6 | 10.6 | 12.6 | 16.4 | 82.2 |  |  |  | 5 |
| linear-160x80 |  | FEAScript Jacobi | not converged |  |  |  |  |  |  |  |  |
| linear-320x160 |  | FEAScript frontal | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| linear-320x160 | 51681 | FEAScript sparse LU | 48 | 44.9 | 49.5 | 91.1 | 182 |  |  |  | 1 |
| linear-320x160 |  | FEAScript Jacobi | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| linear-77x39 |  | FEAScript frontal | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| linear-77x39 | 3120 | FEAScript sparse LU | 4.02 | 3.61 | 4.97 | 3.13 | 59.7 |  |  |  | 5 |
| linear-77x39 |  | FEAScript Jacobi | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| quadratic-10x5 | 231 | FEAScript frontal | 4.72 | 4.69 | 5.59 | 4.63 | 75.7 |  |  |  | 5 |
| quadratic-10x5 | 231 | FEAScript sparse LU | 1.56 | 1.34 | 2.44 | 0.602 | 51.9 |  |  |  | 5 |
| quadratic-10x5 | 231 | FEAScript Jacobi | 0.55 | 0.311 | 1.42 | 0.27 | 49.1 |  |  |  | 5 |
| quadratic-20x10 | 861 | FEAScript frontal | 12.9 | 12.9 | 13.7 | 9.02 | 99.4 |  |  |  | 5 |
| quadratic-20x10 | 861 | FEAScript sparse LU | 2.54 | 2.17 | 3.46 | 0.984 | 51.5 |  |  |  | 5 |
| quadratic-20x10 | 861 | FEAScript Jacobi | 1.82 | 1.47 | 2.63 | 1.35 | 50.6 |  |  |  | 5 |
| quadratic-40x20 |  | FEAScript frontal | out of memory |  |  |  |  |  |  |  |  |
| quadratic-40x20 | 3321 | FEAScript sparse LU | 4.36 | 3.92 | 5.37 | 4.46 | 62.3 |  |  |  | 5 |
| quadratic-40x20 |  | FEAScript Jacobi | not converged |  |  |  |  |  |  |  |  |
| quadratic-80x40 |  | FEAScript frontal | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| quadratic-80x40 | 13041 | FEAScript sparse LU | 12.1 | 11.1 | 13.2 | 17.4 | 86.7 |  |  |  | 5 |
| quadratic-80x40 |  | FEAScript Jacobi | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| quadratic-160x80 |  | FEAScript frontal | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| quadratic-160x80 | 51681 | FEAScript sparse LU | 55.8 | 52.1 | 57.4 | 127 | 208 |  |  |  | 1 |
