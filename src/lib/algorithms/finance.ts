export interface Row { date: string; description: string; amount: number; category: string }
const rules: [string, RegExp][] = [["Income", /salary|stipend|refund|allowance|credit/i], ["Food", /cafe|food|tea|lunch|dinner|grocer|canteen|restaurant/i], ["Transport", /bus|train|fuel|auto|cab|metro|petrol/i], ["Study", /book|course|exam|print|stationery|fee/i], ["Bills", /recharge|electric|internet|rent|hostel|bill/i], ["Leisure", /movie|game|music|trip|photo/i]];
export const categorise = (d: string, amount: number) => rules.find(([, r]) => r.test(d))?.[0] ?? (amount > 0 ? "Income" : "Other");
/** Reads date, description, amount. Handles quoted fields, and reports lines it had to skip. */
export function parseCSV(text: string): { rows: Row[]; skipped: number } {
  let skipped = 0; const rows: Row[] = [];
  text.split(/\r?\n/).filter((l) => l.trim()).slice(0, 5000).forEach((l, i) => {
    const c = [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1]?.replace(/""/g, '"') ?? m[2] ?? "").trim()), amount = Number(c[2]?.replace(/[₹$,\s]/g, "")), iso = /^\d{4}-\d{2}-\d{2}$/.test(c[0]) ? c[0] : /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(c[0])?.slice(1).reverse().map((x) => x.padStart(2, "0")).join("-");
    if (!iso || Number.isNaN(Date.parse(iso)) || !c[1] || !c[2] || !Number.isFinite(amount)) { if (i || /\d/.test(l)) skipped++; return; }
    rows.push({ date: iso, description: c[1].slice(0, 120), amount, category: categorise(c[1], amount) });
  });
  return { rows: rows.sort((a, b) => a.date.localeCompare(b.date)), skipped };
}
export function summarise(rows: Row[]) {
  const by: Record<string, number> = {}, month: Record<string, { in: number; out: number }> = {};
  for (const r of rows) { const m = (month[r.date.slice(0, 7)] ??= { in: 0, out: 0 }); if (r.amount < 0) { by[r.category] = (by[r.category] ?? 0) - r.amount; m.out -= r.amount; } else m.in += r.amount; }
  const spend = rows.filter((r) => r.amount < 0).map((r) => -r.amount), mean = spend.reduce((a, b) => a + b, 0) / Math.max(1, spend.length), sd = Math.sqrt(spend.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, spend.length));
  return { categories: Object.entries(by).sort((a, b) => b[1] - a[1]), months: Object.entries(month), income: rows.reduce((s, r) => s + Math.max(0, r.amount), 0), spent: spend.reduce((a, b) => a + b, 0), unusual: rows.filter((r) => -r.amount > mean + 2 * sd && spend.length > 4) };
}
export const sampleCSV = `date,description,amount
2026-07-01,Monthly allowance,9000
2026-07-03,Canteen lunch,-140
2026-07-05,Bus pass,-450
2026-07-09,Database textbook,-620
2026-07-12,Mobile recharge,-299
2026-07-18,Grocery store,-780
2026-07-26,Movie ticket,-220
2026-08-01,Monthly allowance,9000
2026-08-04,Cafe,-180
2026-08-08,Train to home,-340
2026-08-11,Exam fee,-1450
2026-08-15,Mobile recharge,-299
2026-08-19,Grocery store,-860
2026-08-27,Photo prints,-400
2026-09-01,Monthly allowance,9000
2026-09-02,Course certificate,-2900
2026-09-06,Canteen lunch,-160
2026-09-10,Bus pass,-450
2026-09-14,Mobile recharge,-299
2026-09-21,Weekend trip,-1200
2026-09-25,Restaurant dinner,-520`;
