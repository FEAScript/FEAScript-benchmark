# Frontal finite element benchmark

Solves the same meshes as [laplace](../laplace/), with 9-node elements, but with a frontal solver and in double precision. This is the method of [FEAScript](https://feascript.com/), so the two show the difference between Fortran and JavaScript.

## The method

The elements are added one by one to a small matrix, the front. When no later element touches a node, its equation is complete: it is eliminated, stored, and leaves the front. At the end, the stored equations give the solution in reverse order.

For the largest mesh, the full matrix has 1681 rows. The front never has more than 47.

The solver is written for this benchmark. It takes the pivot from the diagonal, which is safe for this problem but not for every one.

## Build and run

```
gfortran -O2 frontal.f -o frontal
./frontal
```

With Open Watcom 2.0, add the clock of the other program:

```
cp frontal.f frontal.for
wfl386 -ox -5 -l=dos32a frontal.for ../laplace/watclock.for -fe=frontal.exe
```

It needs about 2 MB of memory. The table goes to the screen and to `frontal.txt`, replacing any earlier one.

## Output

| Column | Meaning |
|---|---|
| `NEX` | Elements along each side |
| `NODES` | Nodes, which is also the number of equations |
| `SOLVES` | Solutions in each timing |
| `TIME_MS` | Time of one complete solution: mesh, assembly and solve |
| `MAX_ERROR` | Largest difference from the exact solution, u = 5y |
| `CHECK` | `PASS` if `MAX_ERROR` is at most 1e-9 |

Each timing takes at least 1 second, and the best of 3 counts. A timing longer than 20 seconds is not repeated, and a mesh expected to take more than 5 minutes is skipped.
