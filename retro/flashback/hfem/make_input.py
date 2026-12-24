# ════════════════════════════════════════════════════════════════
#  FEAScript Benchmark
#  Finite Element Simulation in JavaScript
#  https://github.com/FEAScript/FEAScript-benchmark
#  MIT License © 2026–2027 FEAScript
# ════════════════════════════════════════════════════════════════

# FEAScript Flashback: writes the 2D fin as an input file of HFEM (Reijo Kouhia, 2002)
# Run: python3 make_input.py 24 12 > fin24.inp
#
# HFEM has no convection boundary and only takes 0 as a fixed value, so the same problem is written in another way:
# - It solves for U = 200 - T, which is 0 on the walls
# - A thin row of elements on top, of thickness t and conductivity h t across it, gives the h U part of the
#   convection. This is exact, not an approximation
# - The rest, h (200 - 20), is a load on the nodes of the top edge
import sys

# Node numbering: rows along x from the bottom; film strip = two extra rows of nodes on top
def fin(nx,ny):
    NX=2*nx+1; NY=2*ny+3; h=1.0; t=0.01; hx=4/nx; o=[]
    n=lambda i,j: j*NX+i+1
    o+=[" TITLE",f" 2D fin of FEAScript, {nx} x {ny} biquadratic elements. U = 200 - T"," END"," EXEC"," ANALYSIS = STATIC"," SOLVER = BAND CHOLESKY"," END"," COORD"," 2"]
    o+=[" 1 4 2 0. 0."," 0 0 4. 0."," 0 0 4. 2."," 0 0 0. 2.",f" {2*nx} 1 {2*ny} {NX}"]
    a=n(0,2*ny+1); o+=[f" {a} 4 2 0. {2+t/2}",f" 0 0 4. {2+t/2}",f" 0 0 4. {2+t}",f" 0 0 0. {2+t}",f" {2*nx} 1 1 {NX}"," END"]
    o+=[" ELEMENTS"," 1"," HEAT",f" {nx*(ny+1)} 9 1 3 3 0"]
    e=0
    for j in range(ny+1):
        for i in range(nx):
            e+=1; I,J=2*i,2*j
            c=[(0,0),(2,0),(2,2),(0,2),(1,0),(2,1),(1,2),(0,1),(1,1)]
            o.append(f" {e} {1 if j<ny else 2} 1 "+" ".join(str(n(I+p,J+q)) for p,q in c))
    o+=[" MATER"," 1 SET"," CONDX = 1."," 2 SET"," CONDX = 1.E-12",f" CONDY = {h*t}"," END"]
    o+=[" BCON",f" 1 {NX} 1 1",f" {NX} {NX*NY} {NX} 1",f" {n(0,NY-1)} {n(NX-1,NY-1)} 1 1"," END"," CFORCE"]
    for i in range(NX-1):
        w=(4 if i%2 else 2 if i else 1)*hx/6*h*180
        o.append(f" {n(i,2*ny)} 1 {w!r}")
    o+=[" END"," ENDDATA"]
    return "\n".join(o)+"\n"
nx,ny=int(sys.argv[1]),int(sys.argv[2]); sys.stdout.write(fin(nx,ny))
