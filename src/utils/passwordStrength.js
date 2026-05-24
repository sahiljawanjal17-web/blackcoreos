export function analyzePassword(password) {
  if (!password) {
    return { score: 0, label: "Weak", checks: {} };
  }

  const checks = {
    length: password.length >= 12,
    minLength: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
    noRepeat: !/(.)\1{2,}/.test(password),
  };

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.length) score += 1;
  if (checks.upper) score += 1;
  if (checks.lower) score += 1;
  if (checks.number) score += 1;
  if (checks.symbol) score += 1;
  if (checks.noRepeat) score += 1;

  const labels = ["Weak", "Weak", "Medium", "Strong", "Very Strong", "Very Strong", "Very Strong"];
  const label = labels[Math.min(score, labels.length - 1)];

  return { score, label, checks, percent: Math.min(100, (score / 7) * 100) };
}
