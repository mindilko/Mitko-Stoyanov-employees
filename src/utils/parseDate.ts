const FORMATS = [
  { reg: /^(\d{4})-(\d{2})-(\d{2})$/, y: 1, m: 2, d: 3 },
  { reg: /^(\d{2})\/(\d{2})\/(\d{4})$/, y: 3, m: 2, d: 1 },
  { reg: /^(\d{2})\/(\d{2})\/(\d{4})$/, y: 3, m: 1, d: 2 },
  { reg: /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, y: 3, m: 2, d: 1 },
  { reg: /^(\d{4})\/(\d{2})\/(\d{2})$/, y: 1, m: 2, d: 3 },
  { reg: /^(\d{2})-(\d{2})-(\d{4})$/, y: 3, m: 2, d: 1 },
  { reg: /^(\d{2})-(\d{2})-(\d{4})$/, y: 3, m: 1, d: 2 },
];

// parse date string (or NULL).
export function parseDate(data: string | null | undefined): Date | null {
  if (!data || String(data).toUpperCase().trim() === 'NULL') return null;
  const stringData = String(data).trim();
  for (const format of FORMATS) {
    const m = stringData.match(format.reg);
    if (m) {
      const y = parseInt(m[format.y], 10);
      const month = parseInt(m[format.m], 10) - 1;
      const d = parseInt(m[format.d], 10);
      const date = new Date(y, month, d);
      if (!isNaN(date.getTime()) && date.getFullYear() === y && date.getMonth() === month && date.getDate() === d) {
        return date;
      }
    }
  }
  return null;
}

export function daysBetween(from: Date, to: Date): number {
  const a = from.getTime();
  const b = to.getTime();
  return Math.max(0, Math.floor((b - a) / (24 * 60 * 60 * 1000)));
}

// returns the number of days two date ranges overlap
export function overlapDays(from1: Date, to1: Date, from2: Date, to2: Date): number {
  const start = from1 > from2 ? from1 : from2;
  const end = to1 < to2 ? to1 : to2;
  // 0 if they don't 
  if (start >= end) return 0;
  return daysBetween(start, end);
}
