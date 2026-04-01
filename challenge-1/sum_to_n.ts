

// =============================================================================
// Implementation A: 
// Positive n: sum = n*(n+1)/2
// Negative n: interpreting sum_to_n(-3) as -3+-2+-1 = -(1+2+3) = -(|n|*(|n|+1)/2)
// =============================================================================
function sum_to_n_a(n: number): number {
  if (n >= 0) {
    // Gauss formula: 1 + 2 + ... + n
    return (n * (n + 1)) / 2;
  }
  // For negative n, sum n..(−1) equals −(1 + 2 + ... + |n|)
  const abs = -n;
  return -(abs * (abs + 1)) / 2;
}

// =============================================================================
// Implementation B: while loop
// =============================================================================
function sum_to_n_b(n: number): number {
  let sum = 0;
  if (n >= 0) {
    let i = 1;
    while (i <= n) {
      sum += i;
      i++;
    }
  } else {
    // For negative n, walk upward from n to -1 (e.g. n=-3 => -3+-2+-1 = -6)
    let i = n;
    while (i <= -1) {
      sum += i;
      i++;
    }
  }
  return sum;
}

// =============================================================================
// Implementation C: Functional — Array.from + reduce
// =============================================================================
function sum_to_n_c(n: number): number {
  if (n === 0) return 0;
  if (n > 0) {
    // Build [1, 2, ..., n] then sum with reduce
    return Array.from({ length: n }, (_, i) => i + 1).reduce((acc, val) => acc + val, 0);
  }
  // Negative n: build [n, n+1, ..., -1] then sum with reduce
  return Array.from({ length: -n }, (_, i) => n + i).reduce((acc, val) => acc + val, 0);
}

// =============================================================================
// Runner — log results to verify all implementations produce the same output
// =============================================================================
const testCases = [0, 1, 5, 10, 100, -3, -5];

console.log("=".repeat(55));
console.log(" sum_to_n — Three Implementations Comparison");
console.log("=".repeat(55));
console.log(
  `${"n".padStart(6)} | ${"A (Gauss)".padStart(12)} | ${"B (while)".padStart(12)} | ${"C (reduce)".padStart(13)}`
);
console.log("-".repeat(55));

for (const n of testCases) {
  const a = sum_to_n_a(n);
  const b = sum_to_n_b(n);
  const c = sum_to_n_c(n);

  const match = a === b && b === c ? "✓" : "✗ MISMATCH";
  console.log(
    `${String(n).padStart(6)} | ${String(a).padStart(12)} | ${String(b).padStart(12)} | ${String(c).padStart(13)}  ${match}`
  );
}

console.log("=".repeat(55));

