export function currentMonthYear(): string {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${now.getUTCFullYear()}-${month}`;
}

export function isValidMonthYear(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
