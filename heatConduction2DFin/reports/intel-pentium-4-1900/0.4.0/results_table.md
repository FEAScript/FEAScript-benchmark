| case | nodes | code | solve | linsolve | process | warmWall | peakMemoryMB | rmsErr | maxErr | maxDiffVsElmerUMFPACK | nruns |
|---|---|---|---|---|---|---|---|---|---|---|---|
| linear-20x10 | 231 | FEAScript frontal | 0.341 | 0.272 | 1.52 | 0.531 | 50 | 0.113 | 1.02 |  | 5 |
| linear-20x10 | 231 | FEAScript sparse LU | 1.42 | 1.2 | 2.23 | 0.385 | 48.4 | 0.113 | 1.02 |  | 5 |
| linear-20x10 | 231 | FEAScript Jacobi | 0.437 | 0.224 | 1.22 | 0.189 | 44.9 | 0.113 | 1.02 |  | 5 |
| linear-40x20 | 861 | FEAScript frontal | 1.84 | 1.64 | 2.95 | 0.623 | 49.4 | 0.0316 | 0.574 |  | 5 |
| linear-40x20 | 861 | FEAScript sparse LU | 2.51 | 2.02 | 3.25 | 0.862 | 53.7 | 0.0316 | 0.574 |  | 5 |
| linear-40x20 | 861 | FEAScript Jacobi | 1.3 | 0.9 | 2.03 | 0.961 | 47.2 | 0.0316 | 0.574 |  | 5 |
| linear-80x40 | 3321 | FEAScript frontal | 3.49 | 3.09 | 4.26 | 1.03 | 52.5 | 0.00883 | 0.307 |  | 5 |
| linear-80x40 | 3321 | FEAScript sparse LU | 4.17 | 3.45 | 4.88 | 3.73 | 59.9 | 0.00883 | 0.307 |  | 5 |
| linear-80x40 | 3321 | FEAScript Jacobi | 12 | 11.2 | 12.7 | 12.9 | 50.1 | 0.00885 | 0.307 |  | 5 |
| linear-160x80 | 13041 | FEAScript frontal | 7.51 | 6.67 | 8.32 | 7.48 | 70.5 | 0.00244 | 0.159 |  | 5 |
| linear-160x80 | 13041 | FEAScript sparse LU | 10.6 | 9.48 | 11.5 | 10.8 | 80.6 | 0.00244 | 0.159 |  | 5 |
| linear-160x80 |  | FEAScript Jacobi | not converged |  |  |  |  |  |  |  |  |
| linear-320x160 | 51681 | FEAScript frontal | 69.6 | 67.5 | 71.1 | 69.1 | 193 | 0.000666 | 0.0812 |  | 1 |
| linear-320x160 | 51681 | FEAScript sparse LU | 41 | 38.6 | 42.4 | 53.7 | 165 | 0.000666 | 0.0812 |  | 1 |
| linear-320x160 |  | FEAScript Jacobi | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| linear-77x39 | 3120 | FEAScript frontal | 3.17 | 2.77 | 4.07 | 0.896 | 52 | 0.00938 | 0.312 |  | 5 |
| linear-77x39 | 3120 | FEAScript sparse LU | 3.99 | 3.36 | 4.87 | 3 | 57.8 | 0.00938 | 0.312 |  | 5 |
| quadratic-10x5 | 231 | FEAScript frontal | 0.337 | 0.271 | 1.42 | 0.402 | 48.8 | 0.0667 | 0.8 |  | 5 |
| quadratic-10x5 | 231 | FEAScript sparse LU | 1.54 | 1.22 | 2.24 | 0.462 | 51.1 | 0.0667 | 0.8 |  | 5 |
| quadratic-10x5 | 231 | FEAScript Jacobi | 0.592 | 0.311 | 1.22 | 0.292 | 46.8 | 0.0667 | 0.8 |  | 5 |
| quadratic-20x10 | 861 | FEAScript frontal | 1.83 | 1.67 | 2.85 | 0.576 | 48.7 | 0.0169 | 0.394 |  | 5 |
| quadratic-20x10 | 861 | FEAScript sparse LU | 2.76 | 2.25 | 3.45 | 0.843 | 50.2 | 0.0169 | 0.394 |  | 5 |
| quadratic-20x10 | 861 | FEAScript Jacobi | 2.1 | 1.65 | 2.84 | 1.59 | 47.1 | 0.0169 | 0.394 |  | 5 |
| quadratic-40x20 | 3321 | FEAScript frontal | 2.88 | 2.63 | 3.86 | 1.26 | 51.3 | 0.00426 | 0.196 |  | 5 |
| quadratic-40x20 | 3321 | FEAScript sparse LU | 4.26 | 3.61 | 5.07 | 3.42 | 58.8 | 0.00426 | 0.196 |  | 5 |
| quadratic-40x20 |  | FEAScript Jacobi | not converged |  |  |  |  |  |  |  |  |
| quadratic-80x40 | 13041 | FEAScript frontal | 7.08 | 6.5 | 7.51 | 13.2 | 65.8 | 0.00107 | 0.0975 |  | 5 |
| quadratic-80x40 | 13041 | FEAScript sparse LU | 11.5 | 10.4 | 12.5 | 11.8 | 79.8 | 0.00107 | 0.0975 |  | 5 |
| quadratic-80x40 |  | FEAScript Jacobi | skipped (a smaller case failed or was too slow) |  |  |  |  |  |  |  |  |
| quadratic-160x80 | 51681 | FEAScript frontal | 51.7 | 50.5 | 53.2 | 51.7 | 198 | 0.000268 | 0.0487 |  | 1 |
| quadratic-160x80 | 51681 | FEAScript sparse LU | 49.1 | 46.9 | 50.5 | 48.6 | 173 | 0.000268 | 0.0487 |  | 1 |
| linear-77x39 | 3120 | FEAScript Jacobi | 10.7 | 10 | 11.6 | 10.5 | 48 | 0.0094 | 0.312 |  | 5 |
| quadratic-160x80 |  | FEAScript Jacobi | not converged |  |  |  |  |  |  |  |  |
