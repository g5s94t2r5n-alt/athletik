// Szenarien für den Wochen-Check: realistischere Verläufe als simulate.js – Ausfälle, Leistungsverlauf
// (Fortschritt, Stagnation, Ermüdung), Körpergewicht, Zusatztrainings. Jeden 7. Tag läuft der Regel-Check;
// sein Ergebnis fließt wie in der App in die folgenden Einheiten ein (geschlossener Kreis).
// Nutzung im Browser (lokaler Server): const s = await import('/tools/scenarios.js'); s.report()
import * as eng from '../js/engine.js';
import * as st from '../js/store.js';
import { goalOf, rotationFor } from '../js/goals.js';
import { EQUIPMENT, MUSCLES } from '../js/exercises.js';

const RealDate = Date;
let offset = 0;
class FakeDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + offset); }
  static now() { return RealDate.now() + offset; }
}
const ALL = EQUIPMENT.map((e) => e.id);
const PATTERN = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const BIG = ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess'];

// perf(week) → 'progress' | 'stall' | 'fatigue'; skip(day, rnd) → true = Einheit fällt aus
export function runScenario(cfg) {
  const { goal, days = 4, weeks = 6, duration = 75, seed = 7, sport = 'football', season = 'saison', matchRel = null, team = [],
    raceInDays = null, perf = () => 'progress', skip = () => false, bw = { start: 85, perWeek: 0 }, acts = [], profile = {} } = cfg;
  let rnd = seed; const R = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  window.Date = FakeDate; offset = 0;
  try {
    const d = st.load();
    Object.assign(d, { sessions: [], activities: [], bodyweight: [], slotMemory: {}, slotSince: {}, coach: null, active: null, location: 'gym', today: null, dislikes: [], painCleared: {}, strainCleared: {}, sore: null });
    const wd0 = new Date().getDay();
    d.profile = { ...d.profile, goal, days, duration, setup: true, age: 32, weight: bw.start, sex: 'männlich', level: 'fortgeschritten', zones: [], goalDate: raceInDays != null ? st.todayISO(new Date(RealDate.now() + raceInDays * 86400000)) : '', sport, season, matchDay: matchRel != null ? String((wd0 + matchRel) % 7) : '', ...profile };
    d.block = { start: st.todayISO() };
    const checks = [];
    for (let day = 0; day < weeks * 7; day++) {
      offset = day * 86400000;
      const week = Math.floor(day / 7) + 1;
      d.bodyweight.push({ date: st.todayISO(), kg: Math.round((bw.start + (bw.perWeek * day) / 7 + (R() - 0.5) * 0.6) * 10) / 10 });
      if (PATTERN[days].includes(day % 7) && !skip(day, R)) {
        const rec = eng.recommendTemplate(d);
        const s = eng.buildSession(d, { templateId: rec.id, equip: rec.id === 'RUN' ? [] : ALL, runType: 'auto' });
        s.estMin = eng.estimateMinutes(s);
        const mode = perf(week);
        s.blocks.forEach((b) => b.items.forEach((it) => {
          it.done = true;
          if (it.run) { const m = eng.RUN_MIN[it.exId] || 40; it.run.min = String(m); it.run.km = String(Math.round((m / 5.5) * 10) / 10); }
          it.sets.forEach((x) => {
            if (x.w === '' || x.w == null) x.w = x.tw != null && x.tw !== '' ? String(x.tw) : '30';
            const r = mode === 'progress' ? (R() < 0.7 ? it.hi : Math.max(it.lo, it.hi - 1))
              : mode === 'stall' ? it.lo + (R() < 0.3 ? 1 : 0)
                : Math.max(1, it.lo - 1 - (R() < 0.5 ? 1 : 0)); // Ermüdung: unter dem Wdh.-Ziel
            x.r = String(r); x.done = true;
          });
        }));
        s.status = 'done'; s.finishedAt = Date.now();
        s.blocks.forEach((b) => b.items.forEach((it) => { if (it.sets.length) it.planned = it.sets.length; }));
        d.sessions.push(s); eng.rememberSlots(d, s);
        s.autoEffort = eng.autoEffort(s);
      }
      acts.filter((a) => a.weekday === day % 7 && (!a.from || week >= a.from)).forEach((a) => d.activities.push({ id: st.uid(), type: a.type, date: st.todayISO(), minutes: a.minutes, intensity: a.intensity, note: '' }));
      if (team.includes(day % 7)) d.activities.push({ id: st.uid(), type: 'teamsport', date: st.todayISO(), minutes: 90, intensity: 'hart', note: '' });
      if (matchRel != null && day % 7 === matchRel) d.activities.push({ id: st.uid(), type: 'match', date: st.todayISO(), minutes: 90, intensity: 'hart', note: '' });
      if (day % 7 === 6 && week >= 2) {
        eng.clearCaches();
        const r = eng.ruleReview(d);
        const bi = eng.blockInfo(d);
        d.coach = { date: st.todayISO(), source: 'regel', summary: r.summary, focus: r.focus, tips: r.tips, findings: r.findings, volumeAdjust: r.volumeAdjust, avoid: [], deloadUntil: r.deloadNow ? st.todayISO(new Date(Date.now() + 6 * 86400000)) : null };
        const vol = eng.weeklyVolume(d, 7); const vt = eng.volumeTargets(d);
        const last7 = d.sessions.filter((s) => st.daysBetween(s.date, st.todayISO()) < 7);
        checks.push({
          week, blockWeek: bi.week, deload: bi.deload,
          units: last7.map((s) => s.template).join(' ') + (d.activities.filter((a) => st.daysBetween(a.date, st.todayISO()) < 7).map((a) => ` +${a.type}`).join('')),
          vol: BIG.map((m) => `${m.slice(0, 4)} ${vol[m]}/${vt[m].min}-${vt[m].max}`).join(' '),
          min: last7.filter((s) => s.estMin).map((s) => s.estMin).join('/'),
          efforts: last7.map(eng.effortOf).filter(Boolean).join(' '),
          findings: r.findings.map((f) => `${f.kind === 'warn' ? '!' : f.kind === 'good' ? '✓' : '•'} ${f.text}`),
          adj: r.volumeAdjust.map((v) => `${v.muscle}${v.delta > 0 ? '+' : ''}${v.delta}`).join(' '),
          deloadNow: r.deloadNow, focus: r.focus, tips: r.tips,
        });
      }
    }
    return { cfg, rot: rotationFor(d).join('/'), goalName: goalOf(d).name, checks };
  } finally { window.Date = RealDate; offset = 0; }
}

export const SCENARIOS = [
  { name: 'Muskelaufbau 4 Tage, Fortschritt, Gewicht stagniert', goal: 'muscle', days: 4, bw: { start: 85, perWeek: 0 } },
  { name: 'Muskelaufbau 4 Tage, ab Woche 4 Ermüdung', goal: 'muscle', days: 4, perf: (w) => (w >= 4 ? 'fatigue' : 'progress'), bw: { start: 85, perWeek: 0.2 } },
  { name: 'Muskelaufbau 6 Tage (3× Unter/Ober)', goal: 'muscle', days: 6, bw: { start: 85, perWeek: 0.25 } },
  { name: 'Muskelaufbau 3 Tage, unregelmäßig + Padel 2× hart', goal: 'muscle', days: 3, skip: (day, R) => R() < 0.35, acts: [{ weekday: 1, type: 'padel', minutes: 90, intensity: 'hart' }, { weekday: 5, type: 'padel', minutes: 90, intensity: 'hart' }] },
  { name: 'Muskelaufbau 4 Tage, Urlaub in Woche 3', goal: 'muscle', days: 4, skip: (day) => day >= 14 && day < 21, bw: { start: 85, perWeek: 0.2 } },
  { name: 'Kraftaufbau 4 Tage, stagniert ab Woche 3', goal: 'strength', days: 4, perf: (w) => (w >= 3 ? 'stall' : 'progress') },
  { name: 'Ausdauer 4 Tage + Radfahren', goal: 'endurance', days: 4, acts: [{ weekday: 6, type: 'cycling', minutes: 90, intensity: 'leicht' }] },
  { name: 'Marathon 5 Tage, Rennen in 5 Wochen', goal: 'marathon', days: 5, raceInDays: 35 },
  { name: 'HYROX 4 Tage, Wettkampf in 6 Wochen', goal: 'hyrox', days: 4, raceInDays: 42 },
  { name: 'Fußball Saison 3 Tage, Spiel + 2 Teamtrainings', goal: 'sport', sport: 'football', season: 'saison', days: 3, matchRel: 6, team: [1, 3] },
  { name: 'Fitness 3 Tage à 45 min, leichte Abnahme', goal: 'fitness', days: 3, duration: 45, bw: { start: 80, perWeek: -0.15 } },
  { name: 'Abnehmen 4 Tage, nimmt zu schnell ab', goal: 'lose', days: 4, bw: { start: 95, perWeek: -1.3 }, acts: [{ weekday: 2, type: 'hiit', minutes: 30, intensity: 'hart' }] },
  { name: 'Muskelaufbau 2 Tage à 60 min', goal: 'muscle', days: 2, duration: 60 },
];

// Kompakter Bericht: Woche, Einheiten, Volumen (ist/Ziel), Befunde, Anpassungen, Fokus
export function report(list = SCENARIOS, weeksShown = [2, 4, 6]) {
  return list.map((sc) => {
    const r = runScenario(sc);
    const lines = [`### ${sc.name} (${r.rot})`];
    r.checks.filter((c) => weeksShown.includes(c.week)).forEach((c) => {
      lines.push(`W${c.week} (Block-W${c.blockWeek}${c.deload ? ' Deload' : ''}) | ${c.units} | min ${c.min} | Anstr. ${c.efforts}`);
      lines.push(`  Vol: ${c.vol}`);
      c.findings.forEach((f) => lines.push(`  ${f}`));
      lines.push(`  → Anpassung: ${c.adj || '–'}${c.deloadNow ? ' · DELOAD' : ''} · Fokus: ${c.focus}`);
      if (c.tips.length) lines.push(`  → Tipps: ${c.tips.join(' | ')}`);
    });
    return lines.join('\n');
  }).join('\n\n');
}
