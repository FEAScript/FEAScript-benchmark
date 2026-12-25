C     ================================================================
C     FEAScript Benchmark
C     Finite Element Simulation in JavaScript
C     https://github.com/FEAScript/FEAScript-benchmark
C     MIT License (c) 2026-2027 FEAScript
C     ================================================================
      PROGRAM FRONTL
C     Benchmark: Laplace's equation on the unit square, solved with
C     biquadratic finite elements and a frontal solver, in double
C     precision. It is the problem and the method of the FEAScript
C     runs in ../README.md, so the two languages can be compared.
C     u = 0 at the bottom, u = 5 at the top, insulated sides.
C     The exact solution is u = 5*y.
C     Needs the SYSTEM_CLOCK intrinsic; for Open Watcom, add
C     ../laplace/watclock.for.
      IMPLICIT NONE
C     Largest mesh (elements per side), and the arrays for it. The front
C     never holds more than MAXFR nodes (checked in FRONT)
      INTEGER MAXNEX, MAXNP, MAXNE, MAXFR, MAXST
      PARAMETER (MAXNEX=20)
      PARAMETER (MAXNP=(2*MAXNEX+1)*(2*MAXNEX+1))
      PARAMETER (MAXNE=MAXNEX*MAXNEX)
      PARAMETER (MAXFR=2*(2*MAXNEX+1)+9)
      PARAMETER (MAXST=MAXNP*MAXFR)
      INTEGER NSIZE, NROUND
      PARAMETER (NSIZE=6, NROUND=3)
C     TMIN: shortest timing in seconds, as old clocks tick slowly
C     TMAX: a mesh expected to need more seconds per solve is skipped
C     TONE: a timing longer than this, in seconds, is not repeated
      REAL TMIN, TMAX, TONE
      PARAMETER (TMIN=1.0, TMAX=300.0, TONE=20.0)
C     TOL: largest error allowed at any node
      DOUBLE PRECISION TOL
      PARAMETER (TOL=1.0D-9)
      DOUBLE PRECISION X(MAXNP), Y(MAXNP), U(MAXNP), BC(MAXNP)
      DOUBLE PRECISION RHS(MAXNP), A(MAXFR*MAXFR), F(MAXFR)
      DOUBLE PRECISION ROW(MAXFR), STORE(MAXST)
      INTEGER NOP(9,MAXNE), NCOD(MAXNP), LAST(MAXNP), IPOS(MAXNP)
      INTEGER LH(MAXFR), ISTORE(MAXST), NODE(MAXNP), LEN(MAXNP)
      INTEGER IPIV(MAXNP), NEXS(NSIZE)
      INTEGER IS, IR, I, NEX, NP, NREP, NBAD, NFAIL, NSKIP, NPOLD
      REAL T, TBEST, TPREV
      DOUBLE PRECISION ERR, EMAX
      CHARACTER*4 STAT
      DATA NEXS /2, 5, 8, 10, 15, 20/

      OPEN(1, FILE='frontal.txt')
      WRITE(*, 100)
      WRITE(1, 100)
      NFAIL = 0
      NSKIP = 0
      TPREV = 0.0
      NPOLD = 1
      DO IS = 1, NSIZE
        NEX = NEXS(IS)
        NP  = (2*NEX+1)*(2*NEX+1)
C       Expected time, from the previous mesh (work grows as NP**2)
        TPREV = TPREV * (FLOAT(NP)/FLOAT(NPOLD))**2
        NPOLD = NP
        IF (NEX .GT. MAXNEX .OR. TPREV .GT. TMAX) THEN
          NSKIP = NSKIP + 1
          WRITE(*, 120) NEX, NP
          WRITE(1, 120) NEX, NP
        ELSE
C         Double the repetitions until one timing takes TMIN
          NREP = 1
   10     CONTINUE
          CALL TIMFRO(NREP, NEX, NP, MAXFR, MAXST, X, Y, U, BC, RHS, A,
     &                F, ROW, STORE, NOP, NCOD, LAST, IPOS, LH, ISTORE,
     &                NODE, LEN, IPIV, TBEST)
          IF (TBEST .LT. TMIN .AND. NREP .LT. 100000000) THEN
            NREP = NREP*2
            GOTO 10
          ENDIF
          IF (TBEST .LE. TONE) THEN
            DO IR = 2, NROUND
              CALL TIMFRO(NREP, NEX, NP, MAXFR, MAXST, X, Y, U, BC,
     &                    RHS, A, F, ROW, STORE, NOP, NCOD, LAST, IPOS,
     &                    LH, ISTORE, NODE, LEN, IPIV, T)
              IF (T .LT. TBEST) TBEST = T
            ENDDO
          ENDIF
          TPREV = TBEST / FLOAT(NREP)
C         Compare with the exact solution (written to also catch NaN)
          EMAX = 0.0D0
          NBAD = 0
          DO I = 1, NP
            ERR = DABS(U(I) - 5.0D0*Y(I))
            IF (.NOT. (ERR .LE. TOL)) NBAD = NBAD + 1
            IF (.NOT. (ERR .LE. EMAX)) EMAX = ERR
          ENDDO
          STAT = 'PASS'
          IF (NBAD .GT. 0) THEN
            STAT  = 'FAIL'
            NFAIL = NFAIL + 1
          ENDIF
          WRITE(*, 110) NEX, NP, NREP, 1000.0*TPREV, EMAX, STAT
          WRITE(1, 110) NEX, NP, NREP, 1000.0*TPREV, EMAX, STAT
        ENDIF
      ENDDO
      WRITE(*, 130) NFAIL, NSKIP
      WRITE(1, 130) NFAIL, NSKIP
      CLOSE(1)
  100 FORMAT(1X, 'FRONTAL 1.0: 2D FEM BENCHMARK, DOUBLE PRECISION'/
     &       1X, ' NEX NODES  SOLVER  SOLVES      TIME_MS MAX_ERROR',
     &       ' CHECK')
  110 FORMAT(1X, I4, I6, ' FRONTAL', I8, F13.3, 1P, E10.1, 2X, A4)
  120 FORMAT(1X, I4, I6, ' FRONTAL  SKIPPED')
  130 FORMAT(1X, 'FAILED:', I3, '   SKIPPED:', I3)
      STOP
      END

C     --------------------------------------------------------------------
      SUBROUTINE TIMFRO(NREP, NEX, NP, MAXFR, MAXST, X, Y, U, BC, RHS,
     &                  A, F, ROW, STORE, NOP, NCOD, LAST, IPOS, LH,
     &                  ISTORE, NODE, LEN, IPIV, T)
C     Times NREP complete solutions: mesh, assembly and solve
      IMPLICIT NONE
      INTEGER NREP, NEX, NP, MAXFR, MAXST
      DOUBLE PRECISION X(NP), Y(NP), U(NP), BC(NP), RHS(NP)
      DOUBLE PRECISION A(MAXFR,MAXFR), F(MAXFR), ROW(MAXFR)
      DOUBLE PRECISION STORE(MAXST)
      INTEGER NOP(9,NEX*NEX), NCOD(NP), LAST(NP), IPOS(NP), LH(MAXFR)
      INTEGER ISTORE(MAXST), NODE(NP), LEN(NP), IPIV(NP)
      REAL T
      INTEGER I, IT0, IT1, IRATE, IMAX
      DOUBLE PRECISION D
      CALL SYSTEM_CLOCK(IT0, IRATE, IMAX)
      DO I = 1, NREP
        CALL MESH(NEX, NP, X, Y, NOP, NCOD, BC)
        CALL FRONT(NEX*NEX, NP, MAXFR, MAXST, X, Y, NOP, NCOD, BC, U,
     &             RHS, A, F, ROW, STORE, LAST, IPOS, LH, ISTORE, NODE,
     &             LEN, IPIV)
      ENDDO
      CALL SYSTEM_CLOCK(IT1, IRATE, IMAX)
      D = DBLE(IT1) - DBLE(IT0)
C     The counter went back to zero (e.g., at midnight)
      IF (D .LT. 0.0D0) D = D + DBLE(IMAX) + 1.0D0
      T = SNGL(D/DBLE(IRATE))
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE MESH(NEX, NP, X, Y, NOP, NCOD, BC)
C     Nodes, elements and fixed values. Nodes are numbered along y first
      IMPLICIT NONE
      INTEGER NEX, NP
      DOUBLE PRECISION X(NP), Y(NP), BC(NP)
      INTEGER NOP(9,NEX*NEX), NCOD(NP)
      INTEGER I, J, K, L, N, NNY, NEL
      NNY = 2*NEX + 1
      DO I = 1, NNY
        DO J = 1, NNY
          N = (I-1)*NNY + J
          X(N) = DBLE(I-1)/DBLE(2*NEX)
          Y(N) = DBLE(J-1)/DBLE(2*NEX)
          NCOD(N) = 0
          BC(N) = 0.0D0
          IF (J .EQ. 1) NCOD(N) = 1
          IF (J .EQ. NNY) THEN
            NCOD(N) = 1
            BC(N) = 5.0D0
          ENDIF
        ENDDO
      ENDDO
      NEL = 0
      DO I = 1, NEX
        DO J = 1, NEX
          NEL = NEL + 1
          DO K = 1, 3
            DO L = 1, 3
              NOP(3*(K-1)+L, NEL) = (2*I+K-3)*NNY + 2*J + L - 2
            ENDDO
          ENDDO
        ENDDO
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE FRONT(NE, NP, MAXFR, MAXST, X, Y, NOP, NCOD, BC, U,
     &                 RHS, A, F, ROW, STORE, LAST, IPOS, LH, ISTORE,
     &                 NODE, LEN, IPIV)
C     Frontal solver. Elements are added to a small matrix, the front. A
C     node that no later element touches is complete, so its equation is
C     eliminated and stored, and it leaves the front.
      IMPLICIT NONE
      INTEGER NE, NP, MAXFR, MAXST
      DOUBLE PRECISION X(NP), Y(NP), BC(NP), U(NP), RHS(NP)
      DOUBLE PRECISION A(MAXFR,MAXFR), F(MAXFR), ROW(MAXFR)
      DOUBLE PRECISION STORE(MAXST)
      INTEGER NOP(9,NE), NCOD(NP), LAST(NP), IPOS(NP), LH(MAXFR)
      INTEGER ISTORE(MAXST), NODE(NP), LEN(NP), IPIV(NP)
C     NF: nodes in the front, NQ: stored equations, NS: stored values
      INTEGER NF, NQ, NS, NEL, I, J, K, N, IP, JP
      DOUBLE PRECISION EK(9,9), PIVOT, R, S
C     The last element of each node
      DO NEL = 1, NE
        DO I = 1, 9
          LAST(NOP(I,NEL)) = NEL
        ENDDO
      ENDDO
      DO N = 1, NP
        IPOS(N) = 0
      ENDDO
      NF = 0
      NQ = 0
      NS = 0
      DO NEL = 1, NE
        CALL ELEM(NEL, NE, NP, X, Y, NOP, EK)
C       New nodes enter the front
        DO I = 1, 9
          N = NOP(I,NEL)
          IF (IPOS(N) .EQ. 0) THEN
            NF = NF + 1
            IF (NF .GT. MAXFR) THEN
              WRITE(*, *) 'THE FRONT IS TOO LARGE'
              STOP
            ENDIF
            IPOS(N) = NF
            LH(NF) = N
            F(NF) = 0.0D0
            DO K = 1, NF
              A(K,NF) = 0.0D0
              A(NF,K) = 0.0D0
            ENDDO
          ENDIF
        ENDDO
C       Add the element
        DO J = 1, 9
          JP = IPOS(NOP(J,NEL))
          DO I = 1, 9
            IP = IPOS(NOP(I,NEL))
            A(IP,JP) = A(IP,JP) + EK(I,J)
          ENDDO
        ENDDO
C       Eliminate the complete nodes
        DO I = 1, 9
          N = NOP(I,NEL)
          IF (LAST(N) .EQ. NEL) THEN
            IP = IPOS(N)
            IF (NCOD(N) .EQ. 1) THEN
C             Fixed value: the equation becomes u = BC
              DO J = 1, NF
                A(IP,J) = 0.0D0
              ENDDO
              A(IP,IP) = 1.0D0
              F(IP) = BC(N)
            ENDIF
            PIVOT = A(IP,IP)
            IF (DABS(PIVOT) .LT. 1.0D-12) THEN
              WRITE(*, *) 'ZERO PIVOT AT NODE', N
              STOP
            ENDIF
            R = F(IP)/PIVOT
            DO J = 1, NF
              ROW(J) = A(IP,J)/PIVOT
            ENDDO
C           Store the equation
            IF (NS + NF .GT. MAXST) THEN
              WRITE(*, *) 'NO SPACE FOR THE EQUATIONS'
              STOP
            ENDIF
            NQ = NQ + 1
            NODE(NQ) = N
            LEN(NQ) = NF
            IPIV(NQ) = IP
            RHS(NQ) = R
            DO J = 1, NF
              STORE(NS+J) = ROW(J)
              ISTORE(NS+J) = LH(J)
            ENDDO
            NS = NS + NF
C           Subtract it from the others, down the columns
            DO J = 1, NF
              S = ROW(J)
              IF (J .NE. IP .AND. S .NE. 0.0D0) THEN
                DO K = 1, NF
                  A(K,J) = A(K,J) - S*A(K,IP)
                ENDDO
              ENDIF
            ENDDO
            DO K = 1, NF
              F(K) = F(K) - R*A(K,IP)
            ENDDO
C           The last node of the front takes the free place
            IF (IP .NE. NF) THEN
              DO K = 1, NF
                A(K,IP) = A(K,NF)
              ENDDO
              DO K = 1, NF
                A(IP,K) = A(NF,K)
              ENDDO
              F(IP) = F(NF)
              LH(IP) = LH(NF)
              IPOS(LH(IP)) = IP
            ENDIF
            NF = NF - 1
          ENDIF
        ENDDO
      ENDDO
C     Back substitution, from the last equation to the first
      DO I = NQ, 1, -1
        NS = NS - LEN(I)
        R = RHS(I)
        DO J = 1, LEN(I)
          IF (J .NE. IPIV(I)) R = R - STORE(NS+J)*U(ISTORE(NS+J))
        ENDDO
        U(NODE(I)) = R
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE ELEM(NEL, NE, NP, X, Y, NOP, EK)
C     Element matrix, with 3 x 3 Gauss points
      IMPLICIT NONE
      INTEGER NEL, NE, NP
      DOUBLE PRECISION X(NP), Y(NP), EK(9,9)
      INTEGER NOP(9,NE)
      DOUBLE PRECISION GP(3), W(3), PC(9), PE(9), PX(9), PY(9)
      DOUBLE PRECISION X1, X2, Y1, Y2, DETT, C
      INTEGER I, J, K, L, N
      GP(1) = (1.0D0 - DSQRT(0.6D0))/2.0D0
      GP(2) = 0.5D0
      GP(3) = (1.0D0 + DSQRT(0.6D0))/2.0D0
      W(1) = 5.0D0/18.0D0
      W(2) = 8.0D0/18.0D0
      W(3) = W(1)
      DO J = 1, 9
        DO I = 1, 9
          EK(I,J) = 0.0D0
        ENDDO
      ENDDO
      DO K = 1, 3
        DO L = 1, 3
          CALL SHAPES(GP(K), GP(L), PC, PE)
          X1 = 0.0D0
          X2 = 0.0D0
          Y1 = 0.0D0
          Y2 = 0.0D0
          DO I = 1, 9
            N = NOP(I,NEL)
            X1 = X1 + X(N)*PC(I)
            X2 = X2 + X(N)*PE(I)
            Y1 = Y1 + Y(N)*PC(I)
            Y2 = Y2 + Y(N)*PE(I)
          ENDDO
          DETT = X1*Y2 - X2*Y1
          DO I = 1, 9
            PX(I) = (Y2*PC(I) - Y1*PE(I))/DETT
            PY(I) = (X1*PE(I) - X2*PC(I))/DETT
          ENDDO
          C = W(K)*W(L)*DETT
          DO J = 1, 9
            DO I = 1, 9
              EK(I,J) = EK(I,J) + C*(PX(I)*PX(J) + PY(I)*PY(J))
            ENDDO
          ENDDO
        ENDDO
      ENDDO
      RETURN
      END

C     --------------------------------------------------------------------
      SUBROUTINE SHAPES(C, E, PC, PE)
C     Derivatives of the biquadratic basis functions at (C, E)
      IMPLICIT NONE
      DOUBLE PRECISION C, E, PC(9), PE(9)
      DOUBLE PRECISION P(3), Q(3), DP(3), DQ(3)
      INTEGER I, J
      P(1) = 2.0D0*C*C - 3.0D0*C + 1.0D0
      P(2) = 4.0D0*C - 4.0D0*C*C
      P(3) = 2.0D0*C*C - C
      Q(1) = 2.0D0*E*E - 3.0D0*E + 1.0D0
      Q(2) = 4.0D0*E - 4.0D0*E*E
      Q(3) = 2.0D0*E*E - E
      DP(1) = 4.0D0*C - 3.0D0
      DP(2) = 4.0D0 - 8.0D0*C
      DP(3) = 4.0D0*C - 1.0D0
      DQ(1) = 4.0D0*E - 3.0D0
      DQ(2) = 4.0D0 - 8.0D0*E
      DQ(3) = 4.0D0*E - 1.0D0
      DO I = 1, 3
        DO J = 1, 3
          PC(3*(I-1)+J) = DP(I)*Q(J)
          PE(3*(I-1)+J) = P(I)*DQ(J)
        ENDDO
      ENDDO
      RETURN
      END
