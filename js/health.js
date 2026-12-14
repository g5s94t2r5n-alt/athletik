// Waagen-Werte aus Apple Health übernehmen: Ein Kurzbefehl („Athletik Waage“) liest die neueste Messung
// von Gewicht und Körperfett aus Health und kopiert sie als Text. Die App liest den Text aus der
// Zwischenablage. Das Format ist bewusst locker, damit kleine Unterschiede im Kurzbefehl nicht stören:
//   Gewicht: 82,4 kg
//   Fett: 18,2 %          (oder 0,182 – Health liefert den Anteil je nach Version als Bruch)
//   Datum: 2026-12-14T07:12:00+01:00   (oder 14.12.2026, „14. Dez. 2026“, „Heute“)

export const SHORTCUT_NAME = 'Athletik Waage';

const MONTHS = { jan: 1, feb: 2, mär: 3, mae: 3, mar: 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const toNum = (s) => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
const NUM = '(\\d{1,3}(?:[.,]\\d+)?)';

function parseDate(text, today) {
  const t = text.toLowerCase();
  let m = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = t.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (m) return iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
  m = t.match(/(\d{1,2})\.?\s*([a-zä]{3,})\.?\s*(\d{4})/);
  if (m && MONTHS[m[2].slice(0, 3)]) return iso(+m[3], MONTHS[m[2].slice(0, 3)], +m[1]);
  m = t.match(/([a-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/); // Dec 13, 2026
  if (m && MONTHS[m[1].slice(0, 3)]) return iso(+m[3], MONTHS[m[1].slice(0, 3)], +m[2]);
  if (/gestern|yesterday/.test(t)) { const d = new Date(`${today}T12:00:00`); d.setDate(d.getDate() - 1); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  return today;
}

// → { date, kg, fat } oder { error }
export function parseHealthText(text, today) {
  const t = String(text || '');
  if (!t.trim()) return { error: 'empty' };
  const label = (re) => { const m = t.match(re); return m ? toNum(m[1]) : null; };
  let kg = label(new RegExp(`(?:gewicht|weight)[^\\d\\n]*${NUM}`, 'i'));
  // Ohne Beschriftung: erste Zahl mit kg
  if (kg == null) kg = label(new RegExp(`${NUM}\\s*kg`, 'i'));
  if (kg != null && /\blb|pfund|pound/i.test(t)) kg = Math.round(kg * 0.45359 * 10) / 10;
  let fat = label(new RegExp(`(?:fett|fat)[^\\d\\n]*${NUM}`, 'i'));
  if (fat != null && fat > 0 && fat < 1) fat *= 100; // Anteil 0,182 → 18,2 %
  if (fat != null) fat = Math.round(fat * 10) / 10;
  if (kg == null) return { error: 'nokg' };
  if (!(kg > 30 && kg < 300)) return { error: 'kg', kg };
  let date = parseDate(t, today);
  if (date > today) date = today;
  return { date, kg: Math.round(kg * 10) / 10, fat: fat != null && fat >= 3 && fat <= 60 ? fat : null };
}
