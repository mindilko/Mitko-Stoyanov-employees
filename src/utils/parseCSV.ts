// parse the file text into a grid of strings (rows and columns).
export function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return [];

  const rows: string[][] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      // handle quoted fields
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (inQuotes) {
        current += char;
      } else if (char === ',' || char === ';') {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    rows.push(values);
  }
  return rows;
}
