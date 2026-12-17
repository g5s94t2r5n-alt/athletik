// Szenarien für den Wochen-Check: realistischere Verläufe als simulate.js – Ausfälle, Leistungsverlauf
// (Fortschritt, Stagnation, Ermüdung), Körpergewicht, Zusatztrainings. Jeden 7. Tag läuft der Regel-Check;
// sein Ergebnis fließt wie in der App in die folgenden Einheiten ein (geschlossener Kreis).
// Nutzung im Browser (lokaler Server): const s = await import('/tools/scenarios.js'); s.report()
// Zufallstest: s.battery(['muscle'], 100) – je Ziel n zufällige Verläufe, automatisch gegen Coach-Regeln geprüft
import * as eng from '../js/engine.js';
import * as st from '../js/store.js';
import { goalOf, rotationFor, daysToRace } from '../js/goals.js';
import { EQUIPMENT, MUSCLES, ACT } from '../js/exercises.js';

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
    raceInDays = null, perf = () => 'progress', skip = () => false, bw = { start: 85, perWeek: 0 }, acts = [], profile = {},
    perfPlan = null, skipRate = 0, vacation = null } = cfg;
  const perfAt = (w) => (perfPlan ? perfPlan[Math.max(1, Math.min(w, perfPlan.length)) - 1] : perf(Math.max(1, w)));
  const vac = (day) => !!vacation && day >= vacation[0] && day < vacation[1];
  const NO_STR = ['RUN', 'REG', 'PRIME'];
  const sessionsLog = [];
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
      if (PATTERN[days].includes(day % 7) && !vac(day) && !(skipRate && R() < skipRate) && !skip(day, R)) {
        const rec = eng.recommendTemplate(d);
        const s = eng.buildSession(d, { templateId: rec.id, equip: rec.id === 'RUN' ? [] : ALL, runType: 'auto' });
        s.estMin = eng.estimateMinutes(s);
        sessionsLog.push({ day, tpl: rec.id, est: s.estMin });
        const mode = perfAt(week);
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
      if (!vac(day)) acts.filter((a) => a.weekday === day % 7 && (!a.from || week >= a.from)).forEach((a) => d.activities.push({ id: st.uid(), type: a.type, date: st.todayISO(), minutes: a.minutes, intensity: a.intensity, note: '' }));
      if (team.includes(day % 7) && !vac(day)) d.activities.push({ id: st.uid(), type: 'teamsport', date: st.todayISO(), minutes: 90, intensity: 'hart', note: '' });
      if (matchRel != null && day % 7 === matchRel && !vac(day)) d.activities.push({ id: st.uid(), type: 'match', date: st.todayISO(), minutes: 90, intensity: 'hart', note: '' });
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
          raw: {
            r, vol, vt, perf: perfAt(week), perfPrev: perfAt(week - 1), perfPrev2: perfAt(week - 2),
            // Urlaub erkennbar: mindestens 7 Urlaubstage vorbei und noch im 14-Tage-Fenster
            vac14: !!vacation && vacation[0] + 7 <= day + 1 && vacation[1] > day - 13,
            strength7: last7.filter((s) => !NO_STR.includes(s.template)).length,
            plannedStrength: rotationFor(d).filter((id) => !NO_STR.includes(id)).length,
            stim7: last7.filter((s) => s.blocks.some((b) => b.type === 'conditioning' && b.items.some((it) => it.done))).length
              + eng.recentActivities(d, 7).filter((a) => ACT[a.type]?.cardio && (a.intensity !== 'leicht' || Number(a.minutes) >= 30)).length,
            hardShare: (() => { const rr = eng.recentActivities(d, 14).filter((a) => a.type === 'jogging' && a.runType !== 'hx_runs'); return rr.length >= 4 ? rr.filter((a) => a.intensity === 'hart').length / rr.length : null; })(),
            dtr: goalOf(d).race ? daysToRace(d) : null,
          },
        });
      }
    }
    const g = goalOf(d);
    return { cfg, rot: rotationFor(d).join('/'), goalName: g.name, goal: g.id, volumeFocus: !!g.volumeFocus, finisher: !!g.finisher, checks, sessionsLog };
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

// ---------- Zufallstest: 100 Verläufe pro Ziel, automatisch gegen Coach-Regeln geprüft ----------
export const GOALS = ['muscle', 'strength', 'endurance', 'marathon', 'hyrox', 'sport', 'fitness', 'lose'];

export function randomScenario(goal, i) {
  let rnd = ((i + 1) * 7919 + goal.charCodeAt(0) * 104729 + goal.length * 31) % 233280;
  const R = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  const pick = (a) => a[Math.floor(R() * a.length)];
  const weeks = 6;
  const kind = pick(['progress', 'progress', 'progress', 'stall', 'fatigue']);
  const onset = 2 + Math.floor(R() * 4);
  const perfPlan = Array.from({ length: weeks }, (_, w) => (w + 1 >= onset ? kind : 'progress'));
  const vacation = R() < 0.2 ? (() => { const s0 = 7 + Math.floor(R() * 21); return [s0, s0 + 7 + Math.floor(R() * 4)]; })() : null;
  const pool = [['padel', 'hart', 90], ['jogging', 'mittel', 40], ['cycling', 'leicht', 60], ['hiit', 'hart', 30], ['yoga', 'leicht', 45], ['swimming', 'mittel', 45], ['teamsport', 'hart', 90]];
  const acts = Array.from({ length: pick([0, 0, 1, 2]) }, () => { const [type, intensity, minutes] = pick(pool); return { weekday: Math.floor(R() * 7), type, intensity, minutes }; });
  const sportCfg = {};
  if (goal === 'sport') {
    sportCfg.sport = pick(['football', 'handball', 'basketball', 'volleyball', 'racket']);
    sportCfg.season = pick(['saison', 'vorbereitung', 'pause']);
    if (sportCfg.season !== 'pause' && R() < 0.6) { sportCfg.matchRel = pick([5, 6]); sportCfg.team = [1, 3]; }
  }
  const kindText = kind === 'progress' ? 'Fortschritt' : `${kind === 'stall' ? 'Stagnation' : 'Ermüdung'} ab W${onset}`;
  const cfg = {
    goal, weeks, seed: 11 + i * 13, days: pick([2, 3, 4, 5, 6]), duration: pick([45, 60, 75, 90]),
    perfPlan, skipRate: pick([0, 0, 0, 0.15, 0.3]), vacation, acts,
    bw: { start: 60 + Math.round(R() * 40), perWeek: pick([-1.2, -0.6, -0.3, 0, 0.1, 0.25, 0.5]) },
    raceInDays: ['marathon', 'hyrox'].includes(goal) && R() < 0.8 ? 10 + Math.floor(R() * 50) : null,
    profile: { level: pick(['einsteiger', 'leicht', 'fortgeschritten', 'erfahren', 'leistungssport']), sex: pick(['männlich', 'weiblich']) },
    ...sportCfg,
  };
  cfg.name = `${goal} #${i + 1} (${cfg.days} T/${cfg.duration} min, ${kindText}${cfg.skipRate ? `, ${cfg.skipRate * 100} % Ausfall` : ''}${vacation ? ', Urlaub' : ''}${acts.length ? `, +${acts.map((a) => a.type).join('/')}` : ''}${cfg.raceInDays != null ? `, Wettkampf T${cfg.raceInDays}` : ''})`;
  return cfg;
}

// Was ein guter Wochen-Check nie tun darf bzw. immer tun muss
export function evaluateScenario(res) {
  const out = [];
  const bad = (type, c, text) => out.push({ type, week: c.week, text });
  const over = {};
  res.checks.forEach((c) => {
    const { r, vol, vt, perf, perfPrev, perfPrev2, vac14, strength7, dtr, hardShare } = c.raw;
    const has = (re) => r.findings.some((f) => re.test(f.text));
    const plus = r.volumeAdjust.filter((x) => x.delta > 0);
    const texts = [...r.findings.map((f) => f.text), r.focus, r.summary, ...r.tips, ...r.volumeAdjust.map((x) => x.reason)];
    const broken = texts.find((t) => /undefined|NaN|null|\[object/.test(String(t)));
    if (broken) bad('Textfehler', c, broken);
    if (!r.focus || !r.summary) bad('Fokus/Zusammenfassung leer', c, '');
    const seen = new Set();
    r.volumeAdjust.forEach((x) => {
      if (!MUSCLES[x.muscle] || !Number.isInteger(x.delta) || !x.delta || Math.abs(x.delta) > 4 || seen.has(x.muscle)) bad('Anpassung ungültig', c, JSON.stringify(x));
      seen.add(x.muscle);
    });
    const taper = dtr !== null && dtr <= 14;
    if (perf === 'progress' && perfPrev === 'progress' && perfPrev2 === 'progress' && !vac14 && (has(/Leistung gesunken/) || r.deloadNow)) bad('Fehlalarm Leistungsabfall', c, r.findings.filter((f) => /gesunken|Ermüdung/.test(f.text)).map((f) => f.text).join(' | '));
    const hard7 = (c.efforts.match(/too_hard/g) || []).length;
    if (perf === 'fatigue' && perfPrev === 'fatigue' && hard7 >= 2 && !c.deload && !taper && !r.deloadNow && !has(/Ermüdung/)) bad('Ermüdung übersehen', c, `Anstr. ${c.efforts}`);
    if (plus.length && (c.deload || r.deloadNow || taper || has(/Ermüdung/) || (vac14 && !has(/wieder auf dem Stand/)))) bad('Erhöhung trotz Sperre', c, `${c.adj} | deload ${c.deload} taper ${taper} vac ${vac14}`);
    if (taper && !has(/Wettkampf|Tapering/)) bad('Tapering-Hinweis fehlt', c, `dtr ${dtr}`);
    if (taper && r.deloadNow) bad('Deload im Tapering', c, `dtr ${dtr}`);
    if (!res.volumeFocus && (has(/Zielvolumen/) || plus.length)) bad('Volumen-Bewertung bei Erhalt-Ziel', c, c.adj);
    if (vac14 && r.tips.some((t) => t.startsWith('Regelmäßigkeit vor Umfang'))) bad('Mahnung nach Urlaub', c, '');
    if (has(/Seit mindestens 10 Tagen/) && (!res.volumeFocus || strength7 >= c.raw.plannedStrength * 2 / 3)) bad('Fehlalarm lange Pause', c, r.findings.find((f) => /Seit mindestens/.test(f.text)).text);
    if (['endurance', 'marathon'].includes(res.goal) && hardShare != null && hardShare > 0.5 && !res.cfg.acts.some((a) => a.intensity === 'hart')) bad('Zu viele harte Läufe', c, `${Math.round(hardShare * 100)} %`);
    if (res.volumeFocus && !c.deload) BIG.forEach((m) => {
      over[m] = vol[m] > vt[m].max + 2 ? (over[m] || 0) + 1 : 0;
      if (over[m] === 3) bad('Obergrenze 3 Wochen überschritten', c, `${m} ${vol[m]} > ${vt[m].max}`);
    });
  });
  const long = res.sessionsLog.find((x) => !['RUN', 'HYX', 'REG', 'PRIME'].includes(x.tpl) && x.est > res.cfg.duration + 5);
  if (long) out.push({ type: 'Einheit zu lang', week: Math.floor(long.day / 7) + 1, text: `${long.tpl} ${long.est} min > ${res.cfg.duration}` });
  return out;
}

export function battery(goals = GOALS, n = 100) {
  const out = {};
  for (const goal of goals) {
    const types = {}; let checks = 0; let cardioWeeks = 0; let cardioOk = 0;
    const note = (type, text) => { const t = (types[type] = types[type] || { n: 0, ex: [] }); t.n += 1; if (t.ex.length < 3) t.ex.push(text); };
    for (let i = 0; i < n; i++) {
      const cfg = randomScenario(goal, i);
      let res;
      try { res = runScenario(cfg); } catch (e) { note('Absturz', `${cfg.name}: ${e.message}`); continue; }
      checks += res.checks.length;
      evaluateScenario(res).forEach((x) => note(x.type, `${cfg.name} W${x.week}: ${x.text}`));
      if (res.finisher && cfg.duration >= 45 && !cfg.skipRate && !cfg.vacation) res.checks.filter((c) => !c.deload).forEach((c) => { cardioWeeks += 1; if (c.raw.stim7 >= 2) cardioOk += 1; });
    }
    out[goal] = { runs: n, checks, problems: Object.values(types).reduce((a, t) => a + t.n, 0), types, ausdauer2: cardioWeeks ? `${Math.round((cardioOk / cardioWeeks) * 100)} %` : '–' };
  }
  return out;
}
