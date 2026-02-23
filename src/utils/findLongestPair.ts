import { parseDate, overlapDays } from './parseDate';

interface Assignment {
  empId: string;
  dateFrom: Date;
  dateTo: Date;
}

export interface LongestPairRow {
  empId1: string;
  empId2: string;
  projectId: string;
  days: number;
}

export interface LongestPairResult {
  pair: [string, string] | null;
  totalDays: number;
  rows: LongestPairRow[];
  overlapMessage: { projectId: string; days: number } | null;
}

// get value for key, or set default and return it
function getOrSet<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
  if (!map.has(key)) map.set(key, defaultValue);
  return map.get(key)!;
}

// check if the string is only digits
function isNumeric(s: string): boolean {
  return /^\d+$/.test(String(s).trim());
}
export function findLongestPair(rows: string[][]): LongestPairResult {
  // skip header row if first column looks like a text
  const hasHeader = rows.length > 0 && !isNumeric(rows[0][0]);
  const dataRows = hasHeader ? rows.slice(1) : rows;

  // build project map
  const projects = new Map<string, Assignment[]>();

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    if (row.length < 4) continue;
    const empId = row[0].trim();
    const projectId = row[1].trim();
    if (!empId || !projectId) continue;

    const dateFrom = parseDate(row[2]);
    let dateTo = parseDate(row[3]);
    if (!dateTo) dateTo = new Date();
    if (!dateFrom || isNaN(dateFrom.getTime())) continue;
    if (dateFrom > dateTo) continue;

    const proj = getOrSet(projects, projectId, []);
    proj.push({ empId, dateFrom, dateTo });
  }

  const pairTotalDays = new Map<string, number>();
  const pairAllCommonProjects = new Map<string, LongestPairRow[]>();
  
  // find every pair of different employees for each project
  projects.forEach((assignments, projectId) => {
    for (let i = 0; i < assignments.length; i++) {
      for (let j = i + 1; j < assignments.length; j++) {
        const a = assignments[i];
        const b = assignments[j];
        if (a.empId === b.empId) continue;
        const days = overlapDays(a.dateFrom, a.dateTo, b.dateFrom, b.dateTo);
        const id1 = a.empId < b.empId ? a.empId : b.empId;
        const id2 = a.empId < b.empId ? b.empId : a.empId;
        const pairKey = `${id1},${id2}`;

        if (days > 0) {
          const total = (pairTotalDays.get(pairKey) || 0) + days;
          pairTotalDays.set(pairKey, total);
        }
        const list = getOrSet(pairAllCommonProjects, pairKey, []);
        list.push({ projectId, days, empId1: id1, empId2: id2 });
      }
    }
  });

  // pick the pair with the most total overlap
  let bestKey: string | null = null;
  let bestTotal = 0;
  pairTotalDays.forEach((total, key) => {
    if (total > bestTotal) {
      bestTotal = total;
      bestKey = key;
    }
  });
  if (bestKey === null) {
    // if no overlap fall back to the pair with the most common projects
    let maxCommon = 0;
    pairAllCommonProjects.forEach((rows, key) => {
      if (rows.length > maxCommon) {
        maxCommon = rows.length;
        bestKey = key;
      }
    });
  }

  if (!bestKey) return { pair: null, totalDays: 0, rows: [], overlapMessage: null };

  // build result for the chosen pair
  const chosenKey: string = bestKey;
  const [empId1, empId2] = chosenKey.split(',');
  const allRows = pairAllCommonProjects.get(chosenKey) || [];
  const rowsOut = allRows.map((r) => ({
    empId1: r.empId1,
    empId2: r.empId2,
    projectId: r.projectId,
    days: r.days,
  }));
  const bestProjectRow = allRows.reduce<LongestPairRow | null>(
    (best, r) => (r.days > (best?.days ?? 0) ? r : best),
    null,
  );
  const overlapMessage =
    bestProjectRow && bestProjectRow.days > 0
      ? { projectId: bestProjectRow.projectId, days: bestProjectRow.days }
      : null;
  return {
    pair: [empId1, empId2],
    totalDays: bestTotal,
    rows: rowsOut,
    overlapMessage,
  };
}
