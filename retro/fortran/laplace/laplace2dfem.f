C     ================================================================
C     FEAScript Benchmark
C     Finite Element Simulation in JavaScript
C     https://github.com/FEAScript/FEAScript-benchmark
C     MIT License (c) 2026-2027 FEAScript
C     ================================================================
      PROGRAM LAPLACE
C     Benchmark: Laplace's equation on the unit square, solved with
C     biquadratic finite elements and dense Gaussian elimination, in
C     single precision. Several mesh sizes are timed, and each solution
C     is checked against the exact one, u = 5*y.
C     The elimination runs in two loop orders: ROW goes along the rows
C     of the matrix, COL down its columns, the way Fortran stores them.
C     Designed for Windows 9x/Me with Fortran compilers of the time
C     (e.g., PowerStation 4.0). Needs the SYSTEM_CLOCK intrinsic; for
C     Open Watcom, add watclock.for.
      IMPLICIT NONE
C     Largest mesh (elements per side). The matrix takes
C     4*(2*MAXNEX+1)**4 bytes: 11 MB for MAXNEX=20
      INTEGER MAXNEX, MAXNP, MAXNE
      PARAMETER (MAXNEX=20)
      PARAMETER (MAXNP=(2*MAXNEX+1)*(2*MAXNEX+1))
      PARAMETER (MAXNE=MAXNEX*MAXNEX)
C     Mesh sizes to run, NROUND timings of each (the best one counts)
      INTEGER NSIZE, NROUND
      PARAMETER (NSIZE=6, NROUND=3)
C     TMIN: shortest timing in seconds, as old clocks tick slowly
C     TMAX: a mesh expected to need more seconds per solve is skipped
C     TONE: a timing longer than this, in seconds, is not repeated
C     TOL:  largest error allowed at any node
      REAL TMIN, TMAX, TONE, TOL
      PARAMETER (TMIN=1.0, TMAX=300.0, TONE=20.0, TOL=0.01)
C     Arrays
      REAL SK(MAXNP*MAXNP)
      REAL X3(MAXNP), R3(MAXNP), WORK(MAXNP)
      REAL AXPT(MAXNP), AYPT(MAXNP)
      INTEGER INDX(MAXNP), NOP(MAXNE,9), NTOP(MAXNE)
      INTEGER NEXS(NSIZE)
C     Local variables
      INTEGER IS, IR, I, NEX, NNX, NP, NE, NREP, NBAD, NFAIL, NSKIP
      INTEGER LORD
      REAL TALL, TASM, T, TSOLVE, TBEST, ABEST, ERR, EMAX
      REAL RATE, XKB, TPREV(2)
      DOUBLE PRECISION DN, FLOPS
      CHARACTER*4 STAT
      CHARACTER*3 ORDER(2)
      DATA NEXS /2, 5, 8, 10, 15, 20/
      DATA ORDER /'ROW', 'COL'/

      OPEN(1, FILE='laplace.txt')
      WRITE(*, 100)
      WRITE(1, 100)
      NFAIL = 0
      NSKIP = 0
      TPREV(1) = 0.0
      TPREV(2) = 0.0
      DO IS = 1, NSIZE
        NEX = NEXS(IS)
        NNX = 2*NEX + 1
        NP  = NNX*NNX
        NE  = NEX*NEX
        XKB = 4.0*FLOAT(NP)*FLOAT(NP)/1024.0
        DO LORD = 1, 2
C         Expected time, from the previous mesh (work grows as NP**3)
          IF (IS .GT. 1) THEN
            I = 2*NEXS(IS-1) + 1
            TPREV(LORD) = TPREV(LORD) * (FLOAT(NP)/FLOAT(I*I))**3
          ENDIF
          IF (NEX .GT. MAXNEX .OR. TPREV(LORD) .GT. TMAX) THEN
            NSKIP = NSKIP + 1
            WRITE(*, 120) NEX, NP, XKB, ORDER(LORD)
            WRITE(1, 120) NEX, NP, XKB, ORDER(LORD)
          ELSE
            CALL DISCR(AXPT, AYPT, NNX, NNX, NEX, NEX, NOP, NP, NE)
C           Double the repetitions until one timing takes TMIN
            NREP = 1
   10       CONTINUE
            CALL TIMALL(NREP, SK, NOP, AXPT, AYPT, R3, X3, INDX, WORK,
     &                  NTOP, NNX, NEX, NP, NE, LORD, TALL)
            IF (TALL .LT. TMIN .AND. NREP .LT. 100000000) THEN
              NREP = NREP*2
              GOTO 10
            ENDIF
C           Solve time = (assembly + solve) - assembly
            TBEST = TALL
            ABEST = 1.0E30
            DO IR = 1, NROUND
              CALL TIMASM(NREP, SK, NOP, AXPT, AYPT, R3, WORK, INDX,
     &                    NTOP, NNX, NEX, NP, NE, TASM)
              IF (TASM .LT. ABEST) ABEST = TASM
              IF (IR .GT. 1 .AND. TALL .LE. TONE) THEN
                CALL TIMALL(NREP, SK, NOP, AXPT, AYPT, R3, X3, INDX,
     &                      WORK, NTOP, NNX, NEX, NP, NE, LORD, T)
                IF (T .LT. TBEST) TBEST = T
              ENDIF
            ENDDO
            TSOLVE = (TBEST - ABEST) / FLOAT(NREP)
            TPREV(LORD) = TBEST / FLOAT(NREP)
C           Compare with the exact solution (written to also catch NaN)
            EMAX = 0.0
            NBAD = 0
            DO I = 1, NP
              ERR = ABS(X3(I) - 5.0*AYPT(I))
              IF (.NOT. (ERR .LE. TOL)) NBAD = NBAD + 1
              IF (.NOT. (ERR .LE. EMAX)) EMAX = ERR
            ENDDO
            STAT = 'PASS'
            IF (NBAD .GT. 0) THEN
              STAT  = 'FAIL'
              NFAIL = NFAIL + 1
            ENDIF
C           Operations of LEGS and ELGS, without the pivot search
            DN    = DBLE(NP)
            FLOPS = DN*(DN-1.0D0)/2.0D0
     &            + DN*(DN-1.0D0)*(2.0D0*DN-1.0D0)/3.0D0
     &            + 2.0D0*DN*(DN-1.0D0) + DN
            RATE = 0.0
            IF (TSOLVE .GT. 0.0) RATE = SNGL(FLOPS/1.0D6)/TSOLVE
            WRITE(*, 110) NEX, NP, XKB, ORDER(LORD), NREP,
     &                    1000.0*ABEST/FLOAT(NREP), 1000.0*TSOLVE,
     &                    RATE, EMAX, STAT
            WRITE(1, 110) NEX, NP, XKB, ORDER(LORD), NREP,
     &                    1000.0*ABEST/FLOAT(NREP), 1000.0*TSOLVE,
     &                    RATE, EMAX, STAT
          ENDIF
        ENDDO
      ENDDO
      WRITE(*, 130) NFAIL, NSKIP
      WRITE(1, 130) NFAIL, NSKIP
      CLOSE(1)
  100 FORMAT(1X, 'LAPLACE 1.0: 2D FEM BENCHMARK, SINGLE PRECISION'/
     &       1X, ' NEX NODES MATRIX_KB ORDER    REPS  ASSEMBLY_MS',
     &       '     SOLVE_MS   MFLOPS MAX_ERROR CHECK')
  110 FORMAT(1X, I4, I6, F10.1, 3X, A3, I8, F13.4, F13.4, F9.1,
     &       E10.2, 2X, A4)
  120 FORMAT(1X, I4, I6, F10.1, 3X, A3, '  SKIPPED')
  130 FORMAT(1X, 'FAILED:', I3, '   SKIPPED:', I3)
      STOP
      END

C     --------------------------------------------------------------------
      SUBROUTINE TIMALL(NREP, SK, NOP, AXPT, AYPT, R3, X3, INDX, WORK,
     &                  NTOP, NNX, NEX, NP, NE, LORD, T)
C     Times NREP assemblies and solves
      IMPLICIT NONE
      INTEGER NREP, NNX, NEX, NP, NE, LORD
      REAL SK(NP,NP), AXPT(NP), AYPT(NP), R3(NP), X3(NP), WORK(NP), T
      INTEGER NOP(NE,9), INDX(NP), NTOP(NE)
      INTEGER I, IT0, IRATE, IMAX
      REAL ELAPSD
      CALL SYSTEM_CLOCK(IT0, IRATE, IMAX)
      DO I = 1, NREP
        CALL AXB(SK, NOP, AXPT, AYPT, R3, NNX, NNX, NEX, NEX,
     &           NP, NE, WORK, INDX, NTOP)
        CALL LEGS(SK, NP, R3, X3, INDX, WORK, LORD)
      ENDDO
      T = ELAPSD(IT0)
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE TIMASM(NREP, SK, NOP, AXPT, AYPT, R3, WORK, INDX,
     &                  NTOP, NNX, NEX, NP, NE, T)
C     Times NREP assemblies
      IMPLICIT NONE
      INTEGER NREP, NNX, NEX, NP, NE
      REAL SK(NP,NP), AXPT(NP), AYPT(NP), R3(NP), WORK(NP), T
      INTEGER NOP(NE,9), INDX(NP), NTOP(NE)
      INTEGER I, IT0, IRATE, IMAX
      REAL ELAPSD
      CALL SYSTEM_CLOCK(IT0, IRATE, IMAX)
      DO I = 1, NREP
        CALL AXB(SK, NOP, AXPT, AYPT, R3, NNX, NNX, NEX, NEX,
     &           NP, NE, WORK, INDX, NTOP)
      ENDDO
      T = ELAPSD(IT0)
      RETURN
      END

C     --------------------------------------------------------------------
      REAL FUNCTION ELAPSD(IT0)
C     Wall-clock seconds since the SYSTEM_CLOCK count IT0
      IMPLICIT NONE
      INTEGER IT0, IT1, IRATE, IMAX
      DOUBLE PRECISION D
      CALL SYSTEM_CLOCK(IT1, IRATE, IMAX)
      D = DBLE(IT1) - DBLE(IT0)
C     The counter went back to zero (e.g., at midnight)
      IF (D .LT. 0.0D0) D = D + DBLE(IMAX) + 1.0D0
      ELAPSD = SNGL(D/DBLE(IRATE))
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE DISCR(AXPT, AYPT, NNX, NNY, NEX, NEY, NOP, NP, NE)
C     Sets up the grid and element connectivity
      IMPLICIT NONE
C     Input/Output variables
      INTEGER NP, NE               ! Total nodes, elements
      REAL AXPT(NP), AYPT(NP)      ! Node x, y coordinates
      INTEGER NNX, NNY             ! Nodes in x, y directions
      INTEGER NEX, NEY             ! Elements in x, y directions
      INTEGER NOP(NE,9)            ! Element-to-node mapping
C     Local variables
      REAL XFIRST, XLAST, DELTAX   ! x-domain parameters
      REAL YFIRST, YLAST, DELTAY   ! y-domain parameters
      INTEGER I, J, NEL, K, L      ! Loop indices
      INTEGER NNODE                ! Node index
C     Define domain: 0 <= x, y <= 1
      XFIRST = 0.0
      YFIRST = 0.0
      XLAST  = 1.0
      YLAST  = 1.0
      DELTAX = (XLAST - XFIRST) / FLOAT(NEX)
      DELTAY = (YLAST - YFIRST) / FLOAT(NEY)
C     Set node coordinates
      AXPT(1) = XFIRST
      AYPT(1) = YFIRST
      DO I = 1, NNX
        NNODE = (I-1)*NNY + 1
        AXPT(NNODE) = XFIRST + FLOAT(I-1)*DELTAX/2.0
        AYPT(NNODE) = YFIRST
        DO J = 2, NNY
          AXPT(NNODE+J-1) = AXPT(NNODE)
          AYPT(NNODE+J-1) = AYPT(NNODE) + FLOAT(J-1)*DELTAY/2.0
        ENDDO
      ENDDO
C     Set element-to-node connectivity (quadratic elements, 9 nodes each)
      NEL = 0
      DO I = 1, NEX
        DO J = 1, NEY
          NEL = NEL + 1
          DO K = 1, 3
            L = 3*K - 2
            NOP(NEL,L)   = NNY*(2*I+K-3) + 2*J - 1
            NOP(NEL,L+1) = NOP(NEL,L) + 1
            NOP(NEL,L+2) = NOP(NEL,L) + 2
          ENDDO
        ENDDO
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE AXB(SK, NOP, AXPT, AYPT, R3, NNX, NNY, NEX, NEY,
     &               NP, NE, BC, NCOD, NTOP)
C     Assembles stiffness matrix (SK) and RHS (R3) with boundary conditions
      IMPLICIT NONE
C     Input/Output variables
      INTEGER NP, NE               ! Total nodes, elements
      REAL SK(NP,NP)               ! Stiffness matrix
      REAL AXPT(NP), AYPT(NP)      ! Node coordinates
      REAL R3(NP)                  ! RHS vector
      INTEGER NOP(NE,9)            ! Element connectivity
      INTEGER NNX, NNY             ! Nodes in x, y
      INTEGER NEX, NEY             ! Elements in x, y
C     Local variables
      REAL PH(9)                   ! Basis functions
      REAL BC(NP)                  ! Dirichlet boundary values
      INTEGER I, J, NELL           ! Loop variables
      INTEGER NCOD(NP)             ! Boundary condition flags
      INTEGER NTOP(NE)             ! Neumann boundary flags
C     Initialize arrays
      DO I = 1, NP
        R3(I) = 0.0
        DO J = 1, NP
          SK(I,J) = 0.0
        ENDDO
      ENDDO
C     Neumann boundary conditions (top edge, y=1)
      DO I = 1, NE
        NTOP(I) = 0
      ENDDO
      DO I = NEY, NE, NEY
        NTOP(I) = 1
      ENDDO
C     Assemble matrix over all elements
      DO NELL = 1, NE
        CALL ABFIND(NELL, NOP, AXPT, AYPT, SK, R3, PH, NTOP,
     &              NP, NE)
      ENDDO
C     Dirichlet boundary conditions (y=0 fixed at 0)
      DO I = 1, NP
        NCOD(I) = 0
        BC(I) = 0.0
      ENDDO
      DO I = 1, NP-NNY+1, NNY
        NCOD(I) = 1
        BC(I) = 0.0
      ENDDO
C     Impose Dirichlet conditions
      DO I = 1, NP
        IF (NCOD(I) .EQ. 1) THEN
          R3(I) = BC(I)
          DO J = 1, NP
            SK(I,J) = 0.0
          ENDDO
          SK(I,I) = 1.0
        ENDIF
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE TSFUN(X, Y, PH, PHIC, PHIE)
C     Computes quadratic basis functions and their derivatives
      IMPLICIT NONE
C     Input/Output variables
      REAL X, Y                    ! Local coordinates (0 to 1)
      REAL PH(9)                   ! Basis functions
      REAL PHIC(9), PHIE(9)        ! Derivatives w.r.t. xi, eta
C     Local variables
      REAL L1X, L2X, L3X           ! x-direction basis
      REAL DL1X, DL2X, DL3X        ! x-direction derivatives
      REAL L1Y, L2Y, L3Y           ! y-direction basis
      REAL DL1Y, DL2Y, DL3Y        ! y-direction derivatives
C     Compute basis and derivatives in x
      L1X  = 2.0*X*X - 3.0*X + 1.0
      L2X  = -4.0*X*X + 4.0*X
      L3X  = 2.0*X*X - X
      DL1X = 4.0*X - 3.0
      DL2X = -8.0*X + 4.0
      DL3X = 4.0*X - 1.0
C     Compute basis and derivatives in y
      L1Y  = 2.0*Y*Y - 3.0*Y + 1.0
      L2Y  = -4.0*Y*Y + 4.0*Y
      L3Y  = 2.0*Y*Y - Y
      DL1Y = 4.0*Y - 3.0
      DL2Y = -8.0*Y + 4.0
      DL3Y = 4.0*Y - 1.0
C     Assemble basis functions
      PH(1) = L1X * L1Y
      PH(2) = L1X * L2Y
      PH(3) = L1X * L3Y
      PH(4) = L2X * L1Y
      PH(5) = L2X * L2Y
      PH(6) = L2X * L3Y
      PH(7) = L3X * L1Y
      PH(8) = L3X * L2Y
      PH(9) = L3X * L3Y
C     Derivatives w.r.t. xi
      PHIC(1) = L1Y * DL1X
      PHIC(2) = L2Y * DL1X
      PHIC(3) = L3Y * DL1X
      PHIC(4) = L1Y * DL2X
      PHIC(5) = L2Y * DL2X
      PHIC(6) = L3Y * DL2X
      PHIC(7) = L1Y * DL3X
      PHIC(8) = L2Y * DL3X
      PHIC(9) = L3Y * DL3X
C     Derivatives w.r.t. eta
      PHIE(1) = L1X * DL1Y
      PHIE(2) = L1X * DL2Y
      PHIE(3) = L1X * DL3Y
      PHIE(4) = L2X * DL1Y
      PHIE(5) = L2X * DL2Y
      PHIE(6) = L2X * DL3Y
      PHIE(7) = L3X * DL1Y
      PHIE(8) = L3X * DL2Y
      PHIE(9) = L3X * DL3Y
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE ABFIND(NELL, NOP, AXPT, AYPT, SK, R3, PH, NTOP,
     &                  NP, NE)
C     Computes element contributions to stiffness matrix and RHS
      IMPLICIT NONE
C     Input/Output variables
      INTEGER NP, NE               ! Total nodes, elements
      REAL SK(NP,NP)               ! Stiffness matrix
      REAL AXPT(NP), AYPT(NP)      ! Node coordinates
      REAL R3(NP)                  ! RHS vector
      REAL PH(9)                   ! Basis functions
      INTEGER NELL                 ! Element number
      INTEGER NOP(NE,9)            ! Element connectivity
      INTEGER NTOP(NE)             ! Neumann boundary flags
C     Local variables
      REAL PHX(9), PHY(9)          ! Derivatives in x, y
      REAL PHIC(9), PHIE(9)        ! Local derivatives
      REAL GP(3), WGP(3)           ! Gauss points and weights
      REAL X, Y, X1, X2, Y1, Y2    ! Mapped coordinates and Jacobians
      REAL DETT                    ! Jacobian determinant
      INTEGER I, K, M, N, M1, N1   ! Loop indices
      INTEGER NGL(9)               ! Global node numbers
C     Set global node numbers for this element
      DO I = 1, 9
        NGL(I) = NOP(NELL,I)
      ENDDO
C     Gauss points and weights (3-point rule)
      GP(1)  = (1.0 - SQRT(3.0/5.0)) / 2.0
      GP(2)  = 0.5
      GP(3)  = (1.0 + SQRT(3.0/5.0)) / 2.0
      WGP(1) = 5.0 / 18.0
      WGP(2) = 8.0 / 18.0
      WGP(3) = 5.0 / 18.0
C     Loop over Gauss points
      DO I = 1, 3
        DO K = 1, 3
          CALL TSFUN(GP(I), GP(K), PH, PHIC, PHIE)
C         Compute mapping and Jacobian
          X  = 0.0
          Y  = 0.0
          X1 = 0.0
          X2 = 0.0
          Y1 = 0.0
          Y2 = 0.0
          DO N = 1, 9
            X  = X  + AXPT(NGL(N)) * PH(N)
            Y  = Y  + AYPT(NGL(N)) * PH(N)
            X1 = X1 + AXPT(NGL(N)) * PHIC(N)
            X2 = X2 + AXPT(NGL(N)) * PHIE(N)
            Y1 = Y1 + AYPT(NGL(N)) * PHIC(N)
            Y2 = Y2 + AYPT(NGL(N)) * PHIE(N)
          ENDDO
          DETT = X1*Y2 - X2*Y1
C         Compute physical derivatives
          DO N = 1, 9
            PHX(N) = (Y2*PHIC(N) - Y1*PHIE(N)) / DETT
            PHY(N) = (X1*PHIE(N) - X2*PHIC(N)) / DETT
          ENDDO
C         Assemble stiffness and RHS
          DO M = 1, 9
            M1 = NGL(M)
            R3(M1) = R3(M1) + WGP(I)*WGP(K)*DETT*PH(M)*0.0
            DO N = 1, 9
              N1 = NGL(N)
              SK(M1,N1) = SK(M1,N1) - WGP(I)*WGP(K)*DETT*
     &                    (PHX(M)*PHX(N) + PHY(M)*PHY(N))
            ENDDO
          ENDDO
        ENDDO
      ENDDO
C     Neumann condition on top boundary (y=1)
      IF (NTOP(NELL) .EQ. 1) THEN
        DO I = 1, 3
          CALL TSFUN(GP(I), 1.0, PH, PHIC, PHIE)
          X  = 0.0
          X1 = 0.0
          DO K = 1, 9
            X  = X  + AXPT(NGL(K)) * PH(K)
            X1 = X1 + AXPT(NGL(K)) * PHIC(K)
          ENDDO
          DO M1 = 3, 9, 3
            R3(NGL(M1)) = R3(NGL(M1)) - WGP(I)*X1*PH(M1)*5.0
          ENDDO
        ENDDO
      ENDIF
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE LEGS(A, N, B, X3, INDX, C, LORD)
C     Solves A*X = B using Gaussian elimination with partial pivoting
      IMPLICIT NONE
C     Input/Output variables
      INTEGER N                    ! Matrix size
      REAL A(N,N)                  ! Coefficient matrix
      REAL B(N)                    ! RHS vector
      REAL X3(N)                   ! Solution vector
      INTEGER INDX(N)              ! Pivot indices
      REAL C(N)                    ! Scaling factors
      INTEGER LORD                 ! Loop order: 1 = row, 2 = column
C     Local variables
      INTEGER I, J
C     Perform elimination
      IF (LORD .EQ. 1) THEN
        CALL ELGS(A, N, INDX, C)
      ELSE
        CALL ELGSC(A, N, INDX, C)
      ENDIF
      DO I = 1, N-1
        DO J = I+1, N
          B(INDX(J)) = B(INDX(J)) - A(INDX(J),I)*B(INDX(I))
        ENDDO
      ENDDO
C     Back substitution
      X3(N) = B(INDX(N)) / A(INDX(N),N)
      DO I = N-1, 1, -1
        X3(I) = B(INDX(I))
        DO J = I+1, N
          X3(I) = X3(I) - A(INDX(I),J)*X3(J)
        ENDDO
        X3(I) = X3(I) / A(INDX(I),I)
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE ELGS(A, N, INDX, C)
C     Performs partial-pivoting Gaussian elimination, row by row
      IMPLICIT NONE
C     Input/Output variables
      INTEGER N                    ! Matrix size
      REAL A(N,N)                  ! Coefficient matrix
      INTEGER INDX(N)              ! Pivot indices
C     Local variables
      INTEGER I, J, K, ITMP
      REAL C1, PI, PI1, PJ
      REAL C(N)                    ! Scaling factors
C     Initialize pivot indices
      DO I = 1, N
        INDX(I) = I
      ENDDO
C     Compute scaling factors
      DO I = 1, N
        C1 = 0.0
        DO J = 1, N
          C1 = AMAX1(C1, ABS(A(I,J)))
        ENDDO
        C(I) = C1
      ENDDO
C     Eliminate with pivoting
      DO J = 1, N-1
        PI1 = 0.0
        DO I = J, N
          PI = ABS(A(INDX(I),J)) / C(INDX(I))
          IF (PI .GT. PI1) THEN
            PI1 = PI
            K   = I
          ENDIF
        ENDDO
        ITMP    = INDX(J)
        INDX(J) = INDX(K)
        INDX(K) = ITMP
        DO I = J+1, N
          PJ = A(INDX(I),J) / A(INDX(J),J)
          A(INDX(I),J) = PJ
          DO K = J+1, N
            A(INDX(I),K) = A(INDX(I),K) - PJ*A(INDX(J),K)
          ENDDO
        ENDDO
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE ELGSC(A, N, INDX, C)
C     Performs partial-pivoting Gaussian elimination, column by column
C     The same operations as ELGS, with the two inner loops swapped
      IMPLICIT NONE
C     Input/Output variables
      INTEGER N                    ! Matrix size
      REAL A(N,N)                  ! Coefficient matrix
      INTEGER INDX(N)              ! Pivot indices
C     Local variables
      INTEGER I, J, K, ITMP
      REAL C1, PI, PI1, PJ
      REAL C(N)                    ! Scaling factors
C     Initialize pivot indices
      DO I = 1, N
        INDX(I) = I
      ENDDO
C     Compute scaling factors
      DO I = 1, N
        C1 = 0.0
        DO J = 1, N
          C1 = AMAX1(C1, ABS(A(I,J)))
        ENDDO
        C(I) = C1
      ENDDO
C     Eliminate with pivoting
      DO J = 1, N-1
        PI1 = 0.0
        DO I = J, N
          PI = ABS(A(INDX(I),J)) / C(INDX(I))
          IF (PI .GT. PI1) THEN
            PI1 = PI
            K   = I
          ENDIF
        ENDDO
        ITMP    = INDX(J)
        INDX(J) = INDX(K)
        INDX(K) = ITMP
        DO I = J+1, N
          PJ = A(INDX(I),J) / A(INDX(J),J)
          A(INDX(I),J) = PJ
        ENDDO
        DO K = J+1, N
          PJ = A(INDX(J),K)
          DO I = J+1, N
            A(INDX(I),K) = A(INDX(I),K) - A(INDX(I),J)*PJ
          ENDDO
        ENDDO
      ENDDO
      RETURN
      END
