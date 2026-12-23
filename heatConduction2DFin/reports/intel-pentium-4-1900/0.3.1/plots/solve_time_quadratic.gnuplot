set terminal pngcairo size 900,620 font 'Arial,13'
set border 3 lc rgb '#888888'; set tics nomirror tc rgb '#333333'
set grid lc rgb '#e6e6e6' lw 1; set key top left box lc rgb '#cccccc' opaque
set logscale xy; set format y '10^{%L}'; set format x '10^{%L}'
set output 'solve_time_quadratic.png'
set title 'Assembly + solve time (quadratic quads) (FEAScript 0.3.1, Intel(R) Pentium(R) 4 CPU 1.90GHz)' font 'Arial,15'
set xlabel 'Number of nodes'
set ylabel 'Time (s)'

plot 'solve_quadratic_FEAScript_sparse_LU.dat' u 1:2 w lp lw 2 pt 7 ps 1.2 lc rgb '#2a78d6' t 'FEAScript sparse LU', \
     'solve_quadratic_FEAScript_frontal.dat' u 1:2 w lp lw 2 pt 5 ps 1.2 lc rgb '#eb6834' t 'FEAScript frontal', \
     'solve_quadratic_FEAScript_Jacobi.dat' u 1:2 w lp lw 2 pt 15 ps 1.2 lc rgb '#7b52c7' t 'FEAScript Jacobi'
