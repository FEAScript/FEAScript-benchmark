# Laplace 2D finite element benchmark

Solves Laplace's equation on the unit square with 9-node (biquadratic) elements and dense Gaussian elimination, in single precision. It times six meshes and checks every solution against the exact one, u = 5y.

The matrix grows from 2.4 KB to 11 MB, so the results show how the speed changes when it no longer fits in the CPU's cache.

## Two loop orders

Fortran stores a matrix column by column. Each mesh is solved twice, with the two inner loops of the elimination in a different order:

- `ROW` goes along the rows, so each step jumps to another part of memory. This is the original solver.
- `COL` goes down the columns, so it reads numbers that are close together in memory.

Both do the same operations and gave bit-for-bit identical solutions in our test with gfortran. Only the order of the memory accesses changes.

On an AMD Ryzen 5 9600X (1 MB of L2 cache per core, gfortran 13.3, `-O2`):

| Matrix | `ROW` (MFLOPS) | `COL` (MFLOPS) |
|---:|---:|---:|
| 2.4 KB | 5,032 | 4,444 |
| 57 KB | 7,465 | 5,637 |
| 326 KB | 6,983 | 5,884 |
| 760 KB | 6,000 | 6,015 |
| 3.6 MB | 3,030 | 6,114 |
| 11 MB | 2,753 | 6,133 |

While the matrix fits in the L2 cache, `ROW` is as fast or faster. Once it doesn't, `ROW` loses half its speed, `COL` keeps its own, and `COL` is about twice as fast.

This is the simplest solver, not the best one: it calculates with the full matrix, which is almost all zeros. [FEAScript](https://feascript.com/) solves the same problem with a frontal solver, and is much faster on the larger meshes.

## Build and run

With gfortran:

```
gfortran -O2 laplace2dfem.f -o laplace
./laplace
```

With Open Watcom 2.0, which has no `SYSTEM_CLOCK`, add `watclock.for`. This builds a DOS program on Linux; `-l=nt` builds one for Windows:

```
cp laplace2dfem.f laplace.for
wfl386 -ox -5 -l=dos32a laplace.for watclock.for -fe=laplace.exe
```

With Microsoft Fortran PowerStation 4.0 (not tested yet):

```
fl32 /Ox laplace2dfem.f
laplace2dfem
```

The program needs about 11 MB of free memory. It prints a table and writes the same table to `laplace.txt`, replacing any earlier one. Write down the CPU, memory, operating system, compiler and options with each result: times from different compilers or options compare those too, not only the machines.

## Output

| Column | Meaning |
|---|---|
| `NEX` | Elements along each side |
| `NODES` | Nodes, which is also the number of equations |
| `MATRIX_KB` | Size of the matrix |
| `ORDER` | Loop order of the elimination, `ROW` or `COL` |
| `REPS` | Repetitions in each timing |
| `ASSEMBLY_MS` | Time to build the matrix once |
| `SOLVE_MS` | Time to solve once |
| `MFLOPS` | Millions of floating-point operations per second in the solve |
| `MAX_ERROR` | Largest difference from the exact solution at any node |
| `CHECK` | `PASS` if `MAX_ERROR` is at most 0.01 |

## How it is timed

- Each mesh and loop order is repeated until one timing takes at least 1 second, because old clocks tick slowly. The best of 3 timings counts. A timing longer than 20 seconds is not repeated.
- The times are wall-clock times, so close other programs first.
- The solve time is the time of assembly and solve together, minus the time of assembly alone.
- A mesh expected to take more than 5 minutes per solve is skipped.
- `ASSEMBLY_MS` is rough on the two largest meshes, where few repetitions are needed.

These settings, and the list of meshes, are at the top of `laplace2dfem.f`. For a mesh above 20, raise `MAXNEX` too.
