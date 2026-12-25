C     ================================================================
C     FEAScript Benchmark
C     Finite Element Simulation in JavaScript
C     https://github.com/FEAScript/FEAScript-benchmark
C     MIT License (c) 2026-2027 FEAScript
C     ================================================================
C     SYSTEM_CLOCK for Open Watcom Fortran 77, which does not have it.
C     Counts hundredths of a second since midnight. On DOS the time
C     moves in steps of about 0.055 s.
      SUBROUTINE SYSTEM_CLOCK(ICOUNT, IRATE, IMAX)
      IMPLICIT NONE
      INTEGER ICOUNT, IRATE, IMAX
      INTEGER*2 IH, IM, IS, IHUN
      CALL GETTIM(IH, IM, IS, IHUN)
      ICOUNT = ((IH*60 + IM)*60 + IS)*100 + IHUN
      IRATE  = 100
      IMAX   = 8639999
      RETURN
      END
