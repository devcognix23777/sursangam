export function validateEmail(v: string): string | null {
  const s = v.trim();
  if (!s) return 'Enter your email.';
  if (s.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'That email doesn\u2019t look right.';
  return null;
}

export function validatePassword(v: string): string | null {
  if (v.length < 8) return 'Use at least 8 characters.';
  if (v.length > 128) return 'Use 128 characters or fewer.';
  if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return 'Mix letters and numbers.';
  return null;
}

/** Must match the DB check constraint on profiles.username. */
export const USERNAME_RE = /^[a-z0-9_.]{3,24}$/;
export function validateUsername(v: string): string | null {
  const s = v.trim().toLowerCase();
  if (!USERNAME_RE.test(s)) return '3\u201324 characters: a\u2013z, 0\u20139, underscore or dot.';
  if (/^[._]|[._]$/.test(s) || /\.\./.test(s)) return 'Can\u2019t start or end with a dot or underscore.';
  return null;
}
