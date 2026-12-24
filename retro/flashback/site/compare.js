/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

/* Compares a solution with the one of a modern PC, bit for bit */
function decodeNumber(high, low, exponent) {
  var value = high / 67108864 + low / 67108864 / 134217728; // Exact: divisions by powers of two
  for (; exponent > 0; exponent--) value *= 2;
  for (; exponent < 0; exponent++) value /= 2;
  return value;
}

function compareWithReference(values, mesh) {
  var reference = REFERENCE[mesh], same = 0, largest = 0, i, expected;
  for (i = 0; i < values.length; i++) {
    expected = decodeNumber(reference[3 * i], reference[3 * i + 1], reference[3 * i + 2]);
    if (values[i] === expected) same++;
    else if (!(Math.abs(values[i] - expected) <= largest)) largest = Math.abs(values[i] - expected);
  }
  return { nodes: reference.length / 3, same: same, largest: largest };
}
