// Plan-Simulator: spielt mehrere Wochen pro Trainingsziel durch, folgt dabei immer der
// Empfehlung (★) und prüft die entstandenen Einheiten gegen die Vorgaben des Ziels.
// Nutzung im Browser (lokaler Server): const m = await import('/tools/simulate.js'); m.runAll()
import * as eng from '../js/engine.js';
import * as st from '../js/store.js';
import { GOAL, rotationFor, goalOf, matchInfo, SPORT, SEASON } from '../js/goals.js';
import { EX, EQUIPMENT, MUSCLES } from '../js/exercises.js';

const RealDate = Date;
let offset = 0;
class FakeDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + offset); }
  static now() { return RealDate.now() + offset; }
}

const ALL = EQUIPMENT.map((e) => e.id);
const PATTERN = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const HARD = ['run_4x4', 'run_3030', 'run_tempo', 'run_sprints', 'hx_runs', 'run_1515', 'run_rsa', 'run_shuttle', 'run_hills'];
const BIG = ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess'];

// Sportart: sport, season, matchRel (Spieltag als Tag 0–6 der Simulationswoche), team (Teamtrainings, Tage 0–6)
export function simulate({ goal, days = 4, weeks = 8, raceInDays = null, duration = 75, seed = 3, sport = 'football', season = 'saison', matchRel = null, team = [], runDays = [] }) {
  let rnd = seed; const R = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  window.Date = FakeDate; offset = 0;
  try {
    const d = st.load();
    Object.assign(d, { sessions: [], activities: [], bodyweight: [], slotMemory: {}, slotSince: {}, coach: null, active: null, location: 'gym', today: null, dislikes: [], painCleared: {}, strainCleared: {}, sore: null });
    const wd0 = new Date().getDay();
    d.profile = { ...d.profile, goal, days, duration, setup: true, age: 32, weight: 90, goalDate: raceInDays != null ? st.todayISO(new Date(RealDate.now() + raceInDays * 86400000)) : '', sport, season, matchDay: matchRel != null ? String((wd0 + matchRel) % 7) : '' };
    const evening = (type, min) => d.activities.push({ id: st.uid(), type, date: st.todayISO(), minutes: min, intensity: 'hart' });
    d.block = { start: st.todayISO() };
    const log = []; const vol = [];
    for (let day = 0; day < weeks * 7; day++) {
      offset = day * 86400000;
      const forced = runDays.includes(day % 7); // zusätzlich gewünschte Laufeinheit (Lauf-Chip)
      if (PATTERN[days].includes(day % 7) || forced) {
        const mi = matchInfo(d);
        const prevHard = d.activities.some((a) => a.intensity === 'hart' && st.daysBetween(a.date, st.todayISO()) === 1);
        const rec = forced ? { id: 'RUN', why: 'Lauf-Wunsch' } : eng.recommendTemplate(d);
        const s = eng.buildSession(d, { templateId: rec.id, equip: rec.id === 'RUN' ? [] : ALL, runType: 'auto' });
        const runIt = s.blocks.flatMap((b) => b.items).find((it) => it.run);
        s.blocks.forEach((b) => b.items.forEach((it) => {
          it.done = true;
          if (it.run) { const m = eng.RUN_MIN[it.exId] || 40; it.run.min = String(m); it.run.km = String(Math.round((m / 5.5) * 10) / 10); }
          it.sets.forEach((x) => { if (x.w === '' || x.w == null) x.w = '30'; x.r = String(R() < 0.5 ? it.hi : Math.max(it.lo, it.hi - 1)); x.done = true; });
        }));
        s.status = 'done';
        d.sessions.push(s); eng.rememberSlots(d, s);
        log.push({
          day, week: Math.floor(day / 7) + 1, block: eng.blockInfo(d).block, tpl: rec.id, why: rec.why, deload: s.deload, note: s.note, mi, forced, prevHard,
          ex: s.blocks.flatMap((b) => b.items.map((i) => i.exId)),
          // wechselbare Ergänzungsübungen (ohne Hauptübungen, feste Prävention, Ausgleich)
          rot: s.blocks.filter((b) => ['power', 'strength'].includes(b.type)).flatMap((b) => b.items).filter((i) => !i.main && !i.keep).map((i) => i.exId),
          run: runIt ? runIt.exId : null, min: eng.estimateMinutes(s),
          blocks: s.blocks.map((b) => b.type),
          stations: s.blocks.filter((b) => b.type === 'conditioning').flatMap((b) => b.items.map((i) => i.exId)).filter((x) => x.startsWith('hx_')),
          strength: s.blocks.filter((b) => b.type === 'strength').flatMap((b) => b.items.map((i) => ({ ex: i.exId, sets: i.sets.length, lo: i.lo, hi: i.hi, main: i.main, ss: i.ss || '', tempo: i.tempo || '' }))),
        });
      }
      // Teamtraining und Spiel am Abend (nach einer evtl. App-Einheit)
      if (team.includes(day % 7)) evening('teamsport', 90);
      if (matchRel != null && day % 7 === matchRel) evening('match', 90);
      if (day % 7 === 6) vol.push(eng.weeklyVolume(d, 7));
    }
    return { goal, days, weeks, raceInDays, rot: rotationFor(d), g: goalOf(d), match: matchRel != null, team, forcedRuns: runDays.length > 0, log, vol };
  } finally { window.Date = RealDate; offset = 0; }
}

// Prüfungen gegen die Ziel-Vorgaben → Liste von { ok, text }
export function evaluate(res) {
  const g = res.g || GOAL[res.goal];
  const out = [];
  const check = (ok, text) => out.push({ ok: !!ok, text });
  const target = {}; res.rot.forEach((t) => { target[t] = (target[t] || 0) + 1; });
  const weeksArr = [...Array(res.weeks).keys()].map((i) => i + 1);
  const raceWeek = res.raceInDays != null ? Math.floor((res.raceInDays - 14) / 7) + 1 : null;

  // 1. Wochenplan
  const mism = [];
  weeksArr.forEach((w) => {
    const cnt = {}; res.log.filter((l) => l.week === w).forEach((l) => { cnt[l.tpl] = (cnt[l.tpl] || 0) + 1; });
    const ok = Object.keys(target).every((t) => (cnt[t] || 0) === target[t]) && Object.keys(cnt).every((t) => target[t]);
    if (!ok) mism.push(`W${w}: ${Object.entries(cnt).map(([k, v]) => `${k}×${v}`).join(' ')}`);
  });
  // Mit festem Spieltag haben die Spieltag-Regeln Vorrang vor dem Wochenplan (eigene Prüfung unten)
  if (!res.match && !res.forcedRuns) check(mism.length <= 1, `Wochenplan wie Ziel (${Object.entries(target).map(([k, v]) => `${k}×${v}`).join(' ')}) – Abweichungen: ${mism.length ? mism.join('; ') : 'keine'}`);

  // 2. Keine Region < 48 h erneut hart (Athletik-Tag zählt nur für Beine, Regeneration/Lauf gar nicht)
  const regionsOf = (t) => (t === 'ATH' ? ['lower'] : ['REG', 'RUN', 'PRIME'].includes(t) ? [] : ({ lower: ['lower'], upper: ['upper'], full: ['lower', 'upper'] }[eng.TEMPLATES[t]?.focus] || []));
  const clashes = [];
  res.log.forEach((l, i) => {
    if (l.tpl === 'ATH') return; // Athletik-Tag ist leicht genug
    regionsOf(l.tpl).forEach((r) => {
      const prev = res.log.slice(0, i).reverse().find((p) => regionsOf(p.tpl).includes(r));
      if (prev && l.day - prev.day < 2) clashes.push(`Tag ${l.day}: ${l.tpl} nach ${prev.tpl} (Tag ${prev.day})`);
    });
  });
  check(clashes.length === 0, `Erholung ≥ 48 h je Region – Verstöße: ${clashes.length ? [...new Set(clashes)].join('; ') : 'keine'}`);

  // 3. Ausdauer-Finisher passend zum Ziel
  const withFin = res.log.filter((l) => l.blocks.includes('conditioning') && !['HYX', 'REG'].includes(l.tpl) && !eng.TEMPLATES[l.tpl].condMain).length; // Zone 2 am Regenerationstag ist Hauptinhalt, kein Finisher
  // Unter 60 min entfällt der Finisher bewusst zugunsten der Kraftübungen
  if ((res.duration || 75) >= 60 || !g.finisher) check(g.finisher ? withFin > 0 : withFin === 0, `Ausdauer-Finisher ${g.finisher ? 'vorhanden' : 'nicht vorhanden'} (Einheiten mit Finisher: ${withFin})`);

  // 4. Läufe: polarisiert, max. 2 harte pro Woche
  const runs = res.log.filter((l) => l.run);
  if (runs.length) {
    const hardWeeks = weeksArr.map((w) => runs.filter((r) => r.week === w && HARD.includes(r.run)).length);
    const plain = runs.filter((r) => r.run !== 'hx_runs');
    const easyShare = plain.length ? plain.filter((r) => ['run_easy', 'run_long'].includes(r.run)).length / plain.length : 1;
    check(hardWeeks.every((n) => n <= 2), `Höchstens 2 harte Lauf-Einheiten/Woche inkl. HYROX (pro Woche: ${hardWeeks.join(', ')})`);
    if ((target.RUN || 0) >= 2) check(easyShare >= 0.4, `Polarisiert: lockere/lange Läufe ${Math.round(easyShare * 100)} % (${plain.map((r) => r.run.replace('run_', '')).join(', ')})`);
  }

  // 5. Marathon: langer Lauf pro Woche (vor dem Tapering)
  if (g.longRun) {
    const pre = weeksArr.filter((w) => raceWeek == null || w < raceWeek);
    const missing = pre.filter((w) => !runs.some((r) => r.week === w && r.run === 'run_long'));
    check(missing.length === 0, `Langer Lauf jede Woche vor dem Tapering – fehlt in Woche: ${missing.length ? missing.join(', ') : '–'}`);
  }

  // 6. Tapering
  if (res.raceInDays != null) {
    const taper = res.log.filter((l) => res.raceInDays - l.day <= 14 && res.raceInDays - l.day >= 0);
    const strengthTaper = taper.filter((l) => l.strength.length);
    check(strengthTaper.every((l) => /Tapering/.test(l.note)), `Tapering-Hinweis in Krafteinheiten der letzten 14 Tage (${strengthTaper.length} Einheiten)`);
    const late = taper.filter((l) => res.raceInDays - l.day <= 10 && l.run === 'run_long');
    check(late.length === 0, 'Kein langer Lauf in den letzten 10 Tagen');
    const last3 = taper.filter((l) => res.raceInDays - l.day <= 3 && l.run);
    check(last3.every((l) => l.run === 'run_easy'), `Letzte 3 Tage nur locker (${last3.map((l) => l.run).join(', ') || 'kein Lauf'})`);
  }

  // 7. Wdh.-Schema
  const mains = res.log.flatMap((l) => l.strength.filter((s) => s.main && EX[s.ex].load === 'kg'));
  if (g.reps === 'strength') check(mains.length && mains.every((s) => s.lo === 3 && s.hi === 6), `Hauptübungen 3–6 Wdh. (${mains.length} geprüft)`);
  else if (mains.length) check(mains.every((s) => s.hi >= 8 || s.lo >= 4), `Hauptübungen im Hypertrophie-Bereich (${[...new Set(mains.map((s) => `${s.lo}-${s.hi}`))].join(', ')})`);

  // 8. Volumen (nur Ziele mit Volumen-Fokus, ohne Deload-Wochen)
  if (g.volumeFocus && (res.duration || 75) >= 75) {
    // Bei 2 Tagen sind 10+ Sätze pro Muskel nicht erreichbar → untere wirksame Grenze 6 (Hinweis in der App)
    const minSets = res.days <= 2 ? Math.min(g.minSets || 10, 6) : (g.minSets || 10);
    const low = [];
    res.vol.forEach((v, i) => {
      const w = i + 1; if (w % 5 === 0) return; // Deload
      BIG.forEach((m) => { if (v[m] < minSets - 0.5) low.push(`W${w} ${MUSCLES[m]} ${v[m]}`); });
    });
    check(low.length <= 2, `Wochenvolumen große Muskeln ≥ ${minSets} Sätze (unter Ziel: ${low.length ? low.slice(0, 6).join(', ') : 'keine'})`);
  } else if (!g.volumeFocus) {
    // Gesäß wird über alle Bein-Grundübungen mitgezählt und bleibt hier außen vor
    const maxStrength = Math.max(...res.vol.map((v) => Math.max(...BIG.filter((m) => m !== 'gesaess').map((m) => v[m]))));
    check(maxStrength <= (g.maxSets || 13), `Kraftvolumen moderat (max. ${maxStrength} Sätze/Muskel/Woche)`);
  }

  // 9. HYROX
  if (res.goal === 'hyrox') {
    const st8 = new Set(res.log.flatMap((l) => l.stations));
    check(st8.size === 8, `Alle 8 HYROX-Stationen geübt (${st8.size})`);
  }

  // 9b. Sportart: Spieltag, Aktivierung, Reihenfolge, Prävention
  if (res.goal === 'sport') {
    const legsTpl = (t) => !['REG', 'PRIME', 'RUN'].includes(t) && ['lower', 'full'].includes(eng.TEMPLATES[t].focus);
    if (res.match) {
      const bad = res.log.filter((l) => l.mi && !l.forced && (
        ((l.mi.toMatch === 0 || l.mi.sinceMatch === 0 || l.mi.sinceMatch === 1) && l.tpl !== 'REG')
        || (l.mi.toMatch === 1 && l.tpl !== 'PRIME')
        || (l.mi.toMatch === 2 && legsTpl(l.tpl))));
      check(bad.length === 0, `Spieltag-Regeln (MD/MD+1 Regeneration, MD-1 Aktivierung, MD-2 keine Beine) – Verstöße: ${bad.map((l) => `T${l.day} MD-${l.mi.toMatch}:${l.tpl}`).join(', ') || 'keine'}`);
      const md = res.log.filter((l) => l.mi && l.mi.toMatch === 0 && l.blocks.includes('conditioning'));
      check(md.length === 0, `Am Spieltag kein Ausdauerteil (${md.length})`);
    }
    // Läufe beim Sportart-Ziel: spielnah statt polarisiert, locker rund ums Spiel und nach harten Tagen
    const sruns = res.log.filter((l) => l.run);
    if (sruns.length) {
      const allowed = [...res.g.runCycle, 'run_easy'];
      const wrongType = sruns.filter((l) => !allowed.includes(l.run));
      check(wrongType.length === 0, `Lauftypen passend zu ${res.g.name} (${[...new Set(sruns.map((l) => l.run.replace('run_', '')))].join(', ')})`);
      const hardL = sruns.filter((l) => HARD.includes(l.run));
      const nearMatch = hardL.filter((l) => l.mi && ((l.mi.toMatch != null && l.mi.toMatch <= 2) || l.mi.sinceMatch <= 1));
      check(nearMatch.length === 0, `Kein harter Lauf 2 Tage vor bis 1 Tag nach dem Spiel (Verstöße: ${nearMatch.map((l) => `T${l.day}:${l.run}`).join(', ') || 'keine'})`);
      const afterHard = hardL.filter((l) => l.prevHard);
      check(afterHard.length === 0, `Kein harter Lauf am Tag nach hartem Teamtraining/Spiel (Verstöße: ${afterHard.map((l) => `T${l.day}`).join(', ') || 'keine'})`);
      const tooMany = hardL.filter((l) => hardL.filter((x) => x.day < l.day && l.day - x.day < 7).length >= res.g.hardRuns);
      check(tooMany.length === 0, `Höchstens ${res.g.hardRuns} harte(r) Lauf/Läufe pro 7 Tage (${hardL.length} harte von ${sruns.length})`);
      const close = hardL.filter((l) => hardL.some((x) => x.day < l.day && l.day - x.day < 2));
      check(close.length === 0, `Harte Läufe mit mind. 48 h Abstand (Verstöße: ${close.map((l) => `T${l.day}`).join(', ') || 'keine'})`);
      if (!res.match) check(hardL.length > 0, `Spielnahe Intervalle kommen vor (${hardL.length})`);
    }
    const prime = res.log.filter((l) => l.tpl === 'PRIME');
    check(prime.every((l) => l.min <= 40 && !l.blocks.includes('conditioning')), `Aktivierung kurz und ohne Ausdauer (${prime.map((l) => l.min + ' min').join(', ') || 'keine'})`);
    const spc = res.log.filter((l) => l.tpl === 'SP_C' && l.blocks.includes('conditioning') && l.blocks.includes('strength'));
    check(spc.every((l) => l.blocks.indexOf('conditioning') < l.blocks.indexOf('strength')), `Sprints vor Nordic Curls/Kraft (${spc.length} geprüft)`);
    const sp = res.g.sport;
    const has = (tpl, ids) => { const L = res.log.filter((l) => l.tpl === tpl); return { n: L.length, ok: L.every((l) => ids.some((id) => l.ex.includes(id))) }; };
    const prev = {
      football: [['SP_L', ['nordic_curl']], ['SP_L', ['copenhagen']]],
      handball: [['SP_U', ['ext_rotation_cable', 'ext_rotation_band', 'ext_rotation_db']]],
      volleyball: [['SP_U', ['ext_rotation_cable', 'ext_rotation_band', 'ext_rotation_db']], ['SP_L', ['sl_landing', 'sl_balance']]],
      basketball: [['SP_L', ['sl_landing', 'sl_balance']]],
      racket: [['SP_U', ['ext_rotation_cable', 'ext_rotation_band', 'ext_rotation_db']]],
    }[sp] || [];
    if (res.g.season !== 'pause') prev.forEach(([tpl, ids]) => { const r = has(tpl, ids); if (r.n) check(r.ok, `Prävention ${SPORT[sp].name}: ${ids[0]} in jeder ${tpl}-Einheit (${r.n})`); });
    if (res.g.season === 'pause' && sp === 'football') { const L = res.log.filter((l) => l.ex.some((x) => EX[x].slot === 'knee_flexion')); check(L.every((l) => l.ex.includes('nordic_curl')), `Fußball-Pause: Nordic Curls auch in den Aufbau-Einheiten (${L.length})`); }
  }

  // 9c. Supersätze: nur Oberkörper-Gegenspieler, direkt hintereinander, nie bei schweren Kraftsätzen
  const SS_OK = { hpush: 'hpull', vpush: 'vpull', biceps: 'triceps' };
  const ssBad = [];
  res.log.forEach((l) => {
    const st = l.strength;
    st.forEach((x, i) => {
      if (!x.ss || !x.ss.endsWith('1')) return;
      const y = st[i + 1];
      const a = EX[x.ex].slot; const b = y && EX[y.ex].slot;
      if (!y || y.ss !== x.ss[0] + '2' || SS_OK[a] !== b) ssBad.push(`T${l.day} ${x.ex}+${y ? y.ex : '–'}`);
    });
    if (g.reps === 'strength' && st.some((x) => x.ss)) ssBad.push(`T${l.day} Supersatz bei Kraftziel`);
  });
  check(ssBad.length === 0, `Supersätze nur als Oberkörper-Gegenspieler (${res.log.reduce((n, l) => n + l.strength.filter((x) => x.ss).length, 0) / 2} Paare) – Verstöße: ${ssBad.slice(0, 4).join(', ') || 'keine'}`);

  // 9d. Tempo: jede Kraftübung (außer Rumpf/Landung) hat ein Tempo; schwere Sätze explosiv zurück; Saison ohne 3-s-Exzentrik; Deload ruhig
  const tBad = [];
  res.log.forEach((l) => l.strength.forEach((x) => {
    const sl = EX[x.ex].slot;
    if (['core', 'prev_lower'].includes(sl)) return;
    if (!x.tempo) tBad.push(`T${l.day} ${x.ex} ohne Tempo`);
    else if (x.hi <= 6 && !l.deload && !x.tempo.endsWith('X')) tBad.push(`T${l.day} ${x.ex} ${x.tempo} (schwer, nicht explosiv)`);
    else if (res.g.season === 'saison' && res.g.id === 'sport' && x.tempo.startsWith('3')) tBad.push(`T${l.day} ${x.ex} ${x.tempo} in der Saison`);
    else if (l.deload && !['calf', 'prev_shoulder'].includes(sl) && !['nordic_curl', 'neg_pullup'].includes(x.ex) && x.tempo !== '2-0-1') tBad.push(`T${l.day} ${x.ex} ${x.tempo} im Deload`);
  }));
  const wk = (w) => [...new Set(res.log.filter((l) => l.week === w && !l.deload).flatMap((l) => l.strength.filter((x) => x.main).map((x) => x.tempo)))].join('/');
  check(tBad.length === 0, `Tempo passend zu Wdh., Blockwoche und Saison (W1: ${wk(1) || '–'}, W3: ${wk(3) || '–'}) – Verstöße: ${tBad.slice(0, 4).join(', ') || 'keine'}`);

  // 9e. Abwechslung je Block: Ergänzungsübungen (inkl. Sprung/Sprint) wechseln mit dem neuen Block, Hauptübungen
  // nicht (nur Ziele mit Abwechslung; Kurzeinheiten ohne Ergänzungsübungen zählen nicht)
  if (eng.rotatesExercises(g) && res.weeks > eng.BLOCK_WEEKS) {
    const mainsOf = (l) => l.strength.filter((x) => x.main).map((x) => x.ex);
    const acc = (l) => l.rot;
    const pairs = [...new Set(res.log.filter((l) => l.strength.length && !eng.TEMPLATES[l.tpl].light).map((l) => l.tpl))].map((t) => ({
      t, a: res.log.filter((l) => l.tpl === t && l.block === res.log[0].block).pop(), b: res.log.find((l) => l.tpl === t && l.block === res.log[0].block + 1),
    })).filter((p) => p.a && p.b && acc(p.a).length && acc(p.b).length);
    const same = pairs.filter((p) => acc(p.b).every((x) => acc(p.a).includes(x))).map((p) => p.t);
    check(same.length === 0, `Neue Varianten der Ergänzungsübungen im 2. Block (unverändert: ${same.join(', ') || 'keine'})`);
    const base = (id) => Object.keys(eng.STRENGTH_VARIANT).find((k) => eng.STRENGTH_VARIANT[k] === id) || id;
    const moved = pairs.filter((p) => mainsOf(p.a).map(base).join() !== mainsOf(p.b).map(base).join()).map((p) => `${p.t} ${mainsOf(p.a)}→${mainsOf(p.b)}`);
    check(moved.length === 0, `Hauptübungen wechseln nicht mit dem Block (geändert: ${moved.join(', ') || 'keine'})`);
  }
  // 9f. Laufziele/HYROX: Isolationsplätze ersetzt (Waden, Hüfte, Einbeinstand, Rumpf statt Bizeps & Co.)
  if (g.swap) {
    const gone = Object.keys(g.swap).filter((k) => g.swap[k].slot !== k); // ersetzte Plätze (calf → calf heißt nur „bleibt“)
    const bad = res.log.filter((l) => l.strength.length && l.ex.some((x) => gone.includes(EX[x].slot)));
    check(bad.length === 0, `Zielgerechte Ergänzungen statt ${gone.join('/')} (Verstöße: ${bad.map((l) => `T${l.day}`).join(', ') || 'keine'})`);
    if (g.swap.biceps) {
      const fb = res.log.filter((l) => l.strength.length);
      check(fb.every((l) => l.ex.some((x) => EX[x].slot === 'calf')), `Waden in jeder Krafteinheit für Läufer (${fb.length})`);
    }
  }

  // 10. Dauer
  // Lauf- und HYROX-Einheiten richten sich nach Strecke/Stationen, nicht nach der Zeitvorgabe für Kraft
  const tooLong = res.log.filter((l) => l.min > (res.duration || 75) + 15 && !((res.duration || 75) < 75 && ['RUN', 'HYX'].includes(l.tpl)));
  check(tooLong.length === 0, `Einheiten passen in die Zeit (zu lang: ${tooLong.map((l) => `${l.tpl} ${l.min} min`).join(', ') || 'keine'})`);
  return out;
}

// Sportart-Szenarien: Spieltag = Tag 6 der Woche („Sonntag“), Teamtraining Tag 1 und 3 („Di/Do“)
export const SPORT_CONFIGS = [
  { goal: 'sport', sport: 'football', season: 'saison', days: 3, matchRel: 6, team: [1, 3] },
  { goal: 'sport', sport: 'football', season: 'saison', days: 4, matchRel: 6, team: [1, 3] },
  { goal: 'sport', sport: 'football', season: 'saison', days: 2, matchRel: 6, team: [1, 3] },
  { goal: 'sport', sport: 'football', season: 'vorbereitung', days: 3, matchRel: 6, team: [1, 3] },
  { goal: 'sport', sport: 'football', season: 'pause', days: 4 },
  { goal: 'sport', sport: 'handball', season: 'vorbereitung', days: 4, team: [1, 3] },
  { goal: 'sport', sport: 'handball', season: 'saison', days: 2, matchRel: 5, team: [1, 3] },
  { goal: 'sport', sport: 'basketball', season: 'saison', days: 3, matchRel: 5, team: [1, 3] },
  { goal: 'sport', sport: 'basketball', season: 'vorbereitung', days: 5 },
  { goal: 'sport', sport: 'volleyball', season: 'saison', days: 4 },
  { goal: 'sport', sport: 'volleyball', season: 'pause', days: 3, duration: 90 }, // 3 Tage Aufbau: 90 min (Tipp in der App)
  { goal: 'sport', sport: 'racket', season: 'vorbereitung', days: 3, team: [2] },
  { goal: 'sport', sport: 'racket', season: 'saison', days: 6 },
  // Zusätzliche Laufeinheiten (Lauf-Chip) bei Sportarten
  { goal: 'sport', sport: 'handball', season: 'vorbereitung', days: 2, runDays: [1, 3, 5] },
  { goal: 'sport', sport: 'handball', season: 'saison', days: 2, matchRel: 6, team: [2], runDays: [1, 4, 5] },
  { goal: 'sport', sport: 'football', season: 'vorbereitung', days: 3, matchRel: 6, team: [1, 3], runDays: [2, 5] },
  { goal: 'sport', sport: 'basketball', season: 'saison', days: 2, runDays: [1, 3, 5] },
  { goal: 'sport', sport: 'volleyball', season: 'pause', days: 3, duration: 90, runDays: [1, 5] },
  { goal: 'sport', sport: 'racket', season: 'vorbereitung', days: 2, team: [2], runDays: [1, 4, 6] },
];
// Wenig Zeit: Supersätze statt gestrichener Übungen
export const SHORT_CONFIGS = [
  { goal: 'muscle', days: 4, duration: 60 }, { goal: 'muscle', days: 4, duration: 45 }, { goal: 'muscle', days: 2, duration: 60 },
  { goal: 'fitness', days: 5, duration: 45 }, { goal: 'strength', days: 4, duration: 45 }, { goal: 'lose', days: 3, duration: 45 },
  { goal: 'muscle', days: 4, duration: 30 }, { goal: 'fitness', days: 3, duration: 30 }, { goal: 'strength', days: 3, duration: 30 },
  { goal: 'sport', sport: 'football', season: 'saison', days: 4, duration: 30 },
];

export function runAll(configs) {
  const list = configs || [
    { goal: 'muscle', days: 4 }, { goal: 'strength', days: 4 }, { goal: 'endurance', days: 4 },
    { goal: 'marathon', days: 4, raceInDays: 52 }, { goal: 'hyrox', days: 4, raceInDays: 52 }, { goal: 'fitness', days: 4 },
    { goal: 'muscle', days: 3, duration: 90 }, { goal: 'marathon', days: 5, raceInDays: 52 }, { goal: 'endurance', days: 3 }, { goal: 'hyrox', days: 3 },
    ...SPORT_CONFIGS, ...SHORT_CONFIGS,
  ];
  return list.map((c) => {
    const res = simulate(c);
    res.duration = c.duration || 75;
    const checks = evaluate(res);
    return { name: `${res.g.name} · ${c.days} Tage${c.raceInDays ? ' · Wettkampf Tag ' + c.raceInDays : ''}${c.matchRel != null ? ' · Spieltag' : ''}${c.team && c.team.length ? ` · ${c.team.length}× Teamtraining` : ''}`, checks, plan: res.log.map((l) => `T${l.day}:${l.tpl}${l.run ? '(' + l.run.replace('run_', '') + ')' : ''}`).join(' ') };
  });
}

// Ausstattungs-Batterie: jede Vorlage jedes Ziels mit jeder typischen Ausstattung bauen
// → genug Übungen, keine doppelten Übungen/Varianten, nur verfügbare Geräte
export const EQUIP_SETS = {
  Studio: ALL,
  'Home (Kurzhanteln, Bank, Band, Stange)': ['dumbbell', 'bench', 'band', 'pullup', 'space'],
  'Home (nur Kurzhanteln)': ['dumbbell'],
  'Home (Kettlebell, Band)': ['kettlebell', 'band', 'space'],
  'Unterwegs (Band)': ['band', 'space'],
  'Nur Körpergewicht': [],
};
export function equipmentBattery() {
  const out = [];
  const goals = ['muscle', 'strength', 'fitness', 'lose', 'endurance', 'marathon', 'hyrox', 'sport'];
  for (const goal of goals) {
    const d = st.load();
    Object.assign(d, { sessions: [], activities: [], bodyweight: [], slotMemory: {}, slotSince: {}, coach: null, active: null, today: null, dislikes: [], painCleared: {}, strainCleared: {}, sore: null });
    d.profile = { ...d.profile, goal, days: 4, duration: 75, setup: true, age: 32, weight: 90, sport: 'football', season: 'vorbereitung', matchDay: '', zones: [] };
    d.block = { start: st.todayISO() };
    const g = goalOf(d);
    const tpls = [...new Set(Object.values(g.rot).flat())].filter((t) => !['RUN', 'REG'].includes(t));
    for (const [where, equip] of Object.entries(EQUIP_SETS)) {
      const probs = [];
      for (const t of tpls) {
        const s = eng.buildSession(d, { templateId: t, equip, runType: 'auto' });
        const work = s.blocks.filter((b) => ['power', 'strength', 'conditioning'].includes(b.type)).flatMap((b) => b.items.map((i) => i.exId));
        const ids = s.blocks.flatMap((b) => b.items.map((i) => i.exId));
        const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
        const miss = ids.filter((x) => !EX[x].equip.every((q) => equip.includes(q)));
        const min = t === 'HYX' ? 3 : t === 'PRIME' ? 2 : 5;
        const n = t === 'HYX' ? s.blocks.filter((b) => b.type === 'conditioning').flatMap((b) => b.items).length : work.length;
        if (n < min) probs.push(`${t}: nur ${n} Übungen`);
        if (dup.length) probs.push(`${t}: doppelt ${dup.join(',')}`);
        if (miss.length) probs.push(`${t}: Gerät fehlt für ${miss.join(',')}`);
      }
      out.push({ ok: probs.length === 0, text: `${g.name} · ${where}: ${probs.length ? probs.join('; ') : 'ok'}` });
    }
  }
  return out;
}

// Muskelbeschwerden: Zerrung je Muskel in Woche 1/2/3 und Muskelkater – für jedes Ziel und jede Vorlage
const STRETCH_OF = {
  beinbeuger: ['ham_stretch', 'supine_ham', 'seated_fold', 'down_dog'], waden: ['calf_stretch', 'down_dog'], adduktoren: ['adductor_stretch', 'butterfly', 'side_lunge_hold'],
  quadrizeps: ['couch_stretch', 'hip_flexor_kneel', 'standing_quad'], gesaess: ['pigeon', 'figure4_stretch', 'knee_to_shoulder', 'hip_9090_hold'], brust: ['doorway_stretch', 'hands_behind_back'],
  ruecken: ['lat_stretch', 'side_stretch'], schultern: ['sleeper_stretch', 'cross_body_shoulder'], bizeps: ['biceps_wall'], trizeps: ['triceps_stretch'], bauch: ['cobra'],
};
const FAST_SLOTS = ['power_lower', 'sprint_short', 'cod'];
export function complaintBattery() {
  const out = [];
  const ago = (n) => st.todayISO(new RealDate(RealDate.now() - n * 86400000));
  const muscles = Object.keys(eng.MUSCLE_NAME);
  for (const goal of ['muscle', 'strength', 'fitness', 'endurance', 'hyrox', 'sport']) {
    const base = st.load();
    Object.assign(base, { activities: [], bodyweight: [], slotMemory: {}, slotSince: {}, coach: null, active: null, today: null, dislikes: [], painCleared: {}, strainCleared: {}, sore: null });
    base.profile = { ...base.profile, goal, days: 4, duration: 75, setup: true, age: 32, weight: 90, sport: 'football', season: 'vorbereitung', matchDay: '', zones: [] };
    base.block = { start: st.todayISO() };
    const g = goalOf(base);
    const tpls = [...new Set(Object.values(g.rot).flat())].filter((t) => t !== 'REG');
    const probs = []; let n = 0;
    const work = (s) => s.blocks.filter((b) => ['power', 'strength', 'conditioning'].includes(b.type)).flatMap((b) => b.items);
    for (const m of muscles) {
      const leg = eng.isLegMuscle(m);
      for (const [phase, days] of [[1, 2], [2, 9], [3, 16]]) {
        const d = { ...base, sessions: [{ id: 'strain', date: ago(days), template: 'X', blocks: [], feedback: { strain: [m] } }] };
        for (const t of tpls) {
          const s = eng.buildSession(d, { templateId: t, equip: t === 'RUN' ? [] : ALL, runType: 'auto' });
          n += 1;
          const w = work(s);
          const hold = s.blocks.some((b) => b.strain);
          const tag = `${eng.MUSCLE_NAME[m]} W${phase} ${t}`;
          if (phase === 1) {
            const bad = w.filter((i) => eng.loadsMuscle(EX[i.exId], m)).map((i) => i.exId);
            if (bad.length) probs.push(`${tag}: belastet noch ${bad.join(',')}`);
            const str = s.blocks.flatMap((b) => b.items).filter((i) => (STRETCH_OF[m] || []).includes(i.exId)).map((i) => i.exId);
            if (str.length) probs.push(`${tag}: Dehnung ${str.join(',')}`);
          }
          if (phase < 3) {
            if (leg && w.some((i) => FAST_SLOTS.includes(EX[i.exId].slot) || ['sprints', 'shuttle_runs', 'rsa_sprints'].includes(i.exId))) probs.push(`${tag}: Sprints/Sprünge`);
            if (!hold) probs.push(`${tag}: keine Halteübung`);
            if (t === 'RUN' && leg) { const r = s.blocks.flatMap((b) => b.items).find((i) => i.run); if (r && r.exId !== 'run_easy') probs.push(`${tag}: Lauf ${r.exId}`); }
          }
          if (phase === 2) {
            const unred = w.filter((i) => EX[i.exId].cat === 'strength' && eng.loadsMuscle(EX[i.exId], m) && i.sets.some((x) => Number(x.tw) > 0) && !i.reduced).map((i) => i.exId);
            if (unred.length) probs.push(`${tag}: nicht reduziert ${unred.join(',')}`);
            const ecc = w.filter((i) => ['nordic_curl', 'reverse_nordic', 'neg_pullup'].includes(i.exId) && eng.loadsMuscle(EX[i.exId], m)).map((i) => i.exId);
            if (ecc.length) probs.push(`${tag}: maximal exzentrisch ${ecc.join(',')}`);
          }
          if (phase === 3 && (hold || w.some((i) => i.reduced))) probs.push(`${tag}: Anpassung noch aktiv`);
        }
      }
      // Ersatz wegen Zerrung wird nicht gemerkt
      const d0 = { ...base, sessions: [], slotMemory: {} };
      const s0 = eng.buildSession(d0, { templateId: tpls[0], equip: ALL, runType: 'auto' }); eng.rememberSlots(d0, s0);
      const mem = { ...d0.slotMemory };
      const d1 = { ...d0, slotMemory: { ...mem }, sessions: [{ id: 'strain', date: ago(1), template: 'X', blocks: [], feedback: { strain: [m] } }] };
      const s1 = eng.buildSession(d1, { templateId: tpls[0], equip: ALL, runType: 'auto' }); s1.date = st.todayISO(); eng.rememberSlots(d1, s1);
      const changed = Object.keys(mem).filter((k) => d1.slotMemory[k] !== mem[k]);
      if (changed.length) probs.push(`${eng.MUSCLE_NAME[m]}: Übungs-Erinnerung geändert (${changed.join(',')})`);
      // Muskelkater: 1 Satz weniger, ruhiges Ablassen
      const dn = { ...base, sessions: [] };
      const ds = { ...base, sessions: [], sore: { date: st.todayISO(), muscles: [m] } };
      for (const t of tpls.filter((x) => !['RUN', 'HYX'].includes(x))) {
        const a = work(eng.buildSession(dn, { templateId: t, equip: ALL, runType: 'auto' }));
        const b = work(eng.buildSession(ds, { templateId: t, equip: ALL, runType: 'auto' }));
        n += 1;
        for (const it of b) {
          const ex = EX[it.exId];
          if (!eng.loadsMuscle(ex, m) || !it.sets.length) continue;
          const ref = a.find((x) => x.exId === it.exId);
          if (ref && ref.sets.length > 2 && it.sets.length >= ref.sets.length) probs.push(`Muskelkater ${eng.MUSCLE_NAME[m]} ${t}: ${it.exId} nicht reduziert`);
          if (it.tempo && it.tempo !== '4-0-X' && Number(it.tempo.split('-')[0]) > 2) probs.push(`Muskelkater ${eng.MUSCLE_NAME[m]} ${t}: ${it.exId} Tempo ${it.tempo}`);
        }
      }
    }
    // Empfehlung meidet die Region mit Muskelkater
    const hist = tpls.map((t, i) => ({ id: `h${i}`, date: ago(10 + i), template: t, blocks: [] }));
    for (const [m, region] of [['beinbeuger', 'lower'], ['brust', 'upper']]) {
      const rec = eng.recommendTemplate({ ...base, sessions: hist, sore: { date: st.todayISO(), muscles: [m] } });
      const alt = tpls.some((t) => eng.TEMPLATES[t].focus !== region && !['RUN', 'HYX', 'REG'].includes(t));
      n += 1;
      if (alt && eng.TEMPLATES[rec.id].focus === region) probs.push(`Empfehlung trotz Muskelkater ${eng.MUSCLE_NAME[m]}: ${rec.id}`);
    }
    out.push({ ok: probs.length === 0, text: `${g.name}: ${n} Fälle – ${probs.length ? probs.slice(0, 6).join('; ') + (probs.length > 6 ? ` … (+${probs.length - 6})` : '') : 'ok'}` });
  }
  return out;
}

// ---------- Deload nur nach belasteten Wochen ----------
// Verläufe mit 4 Plan-Tagen pro Woche: wann kommt der Deload, wann beginnt ein neuer Block?
export function deloadBattery() {
  const S = '2026-01-05';
  const at = (w, d = 0) => st.todayISO(new RealDate(new RealDate(S + 'T12:00:00').getTime() + ((w - 1) * 7 + d) * 86400000));
  const mk = (perWeek, opts = {}) => {
    const sessions = []; const activities = [];
    perWeek.forEach((n, i) => {
      for (let k = 0; k < n; k++) {
        const sets = opts.half ? [{ r: '8', done: true }, { r: '', done: false }] : [];
        sessions.push({ id: `s${i}-${k}`, date: at(i + 1, k), template: 'UK_A', blocks: sets.length ? [{ type: 'strength', items: [{ exId: 'back_squat', sets }] }] : [] });
      }
      for (let k = 0; k < ((opts.acts || [])[i] || 0); k++) activities.push({ id: `a${i}-${k}`, type: 'hiit', date: at(i + 1, 5), minutes: 45, intensity: 'hart' });
    });
    return { block: { start: S, n: 0 }, profile: { days: 4 }, sessions, activities, coach: opts.coach || null };
  };
  const bi = (d, w) => { eng.clearCaches(); return eng.blockInfo(d, at(w, 2)); };
  const out = [];
  const check = (ok, text) => out.push({ ok: !!ok, text });
  let d = mk([4, 4, 4, 4]);
  check(bi(d, 5).deload && bi(d, 4).deloadNext && bi(d, 6).week === 1 && bi(d, 6).block === 1, 'Voll trainiert: Deload in Woche 5, danach neuer Block');
  d = mk([4, 0, 4, 4, 4, 4]);
  check(!bi(d, 5).deload && !bi(d, 6).deload && bi(d, 7).deload && bi(d, 6).deloadNext, 'Urlaubswoche 2: kein Deload in Woche 5/6, erst nach 4 belasteten Wochen (Woche 7)');
  d = mk([4, 4, 4, 0]);
  check(!bi(d, 5).deload && bi(d, 5).week === 5 && !bi(d, 4).deload, 'Krank in Woche 4: kein Deload in Woche 5');
  d = mk([2, 3, 2, 3, 2, 3, 2, 3, 2]);
  check([5, 6, 7, 8].every((w) => !bi(d, w).deload) && bi(d, 9).week === 1 && bi(d, 9).block === 1 && !bi(d, 9).deload, 'Dauerhaft ~60 %: kein Deload, nach 8 Wochen neuer Block ohne Deload');
  d = mk([2, 2, 2, 2], { acts: [2, 2, 2, 2] });
  check(bi(d, 5).deload, 'Ausgefallene Einheiten durch harte nachgetragene Trainings ersetzt: Deload in Woche 5');
  d = mk([4, 4, 4, 4], { half: true });
  check(!bi(d, 5).deload, 'Einheiten nur zur Hälfte erledigt: kein Deload');
  d = mk([4, 4], { coach: { deloadUntil: at(3, 6) } });
  check(bi(d, 3).deload && bi(d, 3).forced && !bi(d, 3).deloadNext, 'Deload vom Wochen-Check gilt sofort');
  d = mk([4, 4, 4, 4, 4, 4]);
  d.sessions.filter((s) => s.date >= at(2) && s.date < at(3)).forEach((s) => { s.deload = true; });
  check(!bi(d, 5).deload && !bi(d, 6).deload && bi(d, 7).deload, 'Vorgezogener Deload in Woche 2 zählt als Erholung: nächster Deload erst nach 4 weiteren Wochen');
  const two = (perWeek, acts) => { const x = mk(perWeek, { acts }); x.profile.days = 2; return x; };
  d = two([2, 2, 2, 2, 2, 2, 2, 2, 2]);
  check([5, 6, 7, 8].every((w) => !bi(d, w).deload) && bi(d, 5).lowLoad && bi(d, 9).week === 1, '2 Einheiten pro Woche, voll trainiert: kein geplanter Deload, nach 8 Wochen neuer Block');
  d = two([2, 2, 2, 2], [2, 2, 2, 2]);
  check(bi(d, 5).deload, '2 Einheiten + 2 harte Zusatztrainings pro Woche: Deload in Woche 5');
  d = mk([3, 3, 3, 3]); d.profile.days = 3;
  check(bi(d, 5).deload, '3 Einheiten pro Woche, voll trainiert: Deload in Woche 5');
  d = mk([3, 3, 2, 3]); d.profile.days = 3;
  check(!bi(d, 5).deload, '3 geplant, eine Woche nur 2: unter Ø 3 pro Woche, kein Deload');
  // Umstellung bestehender Daten: Woche und Block bleiben gleich
  const old = st.normalize({ block: { start: st.todayISO(new RealDate(RealDate.now() - 80 * 86400000)) }, sessions: [], profile: { days: 4 } });
  eng.clearCaches();
  const nb = eng.blockInfo(old);
  check(old.block.n === 2 && nb.block === 2 && nb.week === 2, `Umstellung: Block ${nb.block}, Woche ${nb.week} (vorher Block 2, Woche 2)`);
  eng.clearCaches();
  return out;
}

// ---------- Regeln aus dem Wochen-Check vom 30.12.2026 ----------
export function reentryBattery() {
  const out = [];
  const check = (ok, text) => out.push({ ok: !!ok, text });
  const ago = (n) => st.todayISO(new RealDate(RealDate.now() - n * 86400000));
  const lift = (id, w, n = 3, r = 8) => ({ exId: id, main: true, lo: 6, hi: 10, sets: Array.from({ length: n }, () => ({ w, r: String(r), done: true })) });
  const S = (d, items, extra = {}) => ({ id: `r${d}`, date: ago(d), template: d % 2 ? 'OK_A' : 'UK_A', autoEffort: 'right', blocks: [{ type: 'strength', items }], ...extra });
  const mk = (sessions, prof = {}, more = {}) => { eng.clearCaches(); return { ...st.normalize({ sessions: [], activities: [], profile: { days: 4, goal: 'muscle', setup: true, duration: 90, ...prof } }), sessions, ...more }; };
  const build = (d) => eng.buildSession(d, { templateId: 'OK_A', equip: ALL });
  const work = (s) => s.blocks.filter((b) => ['power', 'strength'].includes(b.type)).flatMap((b) => b.items);
  const txt = (r) => r.findings.map((x) => x.text).join(' ');
  // 1. Wiedereinstieg
  const [lo, hi] = EX.bench_press.reps;
  const own = (w, r) => ({ ...lift('bench_press', w, 3, r), lo, hi });
  const bench = (g) => mk([S(g + 4, [own(80, lo)]), S(g, [own(80, hi)])]);
  let s = build(bench(10));
  let b = work(s).find((i) => i.exId === 'bench_press');
  check(s.reentry && work(s).every((i) => i.sets.length <= 2) && /3 Wdh. in Reserve/.test(s.note), `10 Tage Pause: höchstens ${Math.max(...work(s).map((i) => i.sets.length))} Sätze pro Übung, Hinweis in der Einheit`);
  check(!b || b.sets[0].tw === 72.5, `10 Tage Pause: Bankdrücken 80 → ${b ? b.sets[0].tw : 'nicht im Plan'} kg`);
  s = build(bench(9));
  check(!s.reentry && work(s).some((i) => i.sets.length > 2), '9 Tage Pause: normale Einheit');
  check(!build(mk([])).reentry, 'Ohne Verlauf: kein Wiedereinstieg');
  const back = mk([S(16, [lift('bench_press', 80)]), S(2, [lift('bench_press', 72.5, 2)], { reentry: true, autoEffort: 'easy' })]);
  const t = eng.target(back, EX.bench_press, 6, 10, false);
  check(t.w === 80 && !eng.feedbackAdjust(back, 'OK_A').mainDelta, `Nach dem Wiedereinstieg: wieder ${t.w} kg, kein Zusatzsatz wegen „zu leicht“`);
  check(eng.reentryStep(back) === 2 && build(back).reentry, 'Zweite Einheit nach der Pause: noch Wiedereinstieg');
  check(eng.reentryStep(mk([...back.sessions, S(0, [lift('bench_press', 72.5, 2)], { reentry: true })])) === 0, 'Dritte Einheit: wieder normal');
  check(/^FB_/.test(eng.recommendTemplate(bench(10)).id) && /^FB_/.test(eng.recommendTemplate(back).id) && !/^FB_/.test(eng.recommendTemplate(bench(9)).id), 'Wiedereinstieg: Ganzkörper empfohlen, sonst geteilt');
  // Deload-Zähler: 4 belastete Wochen, dann Pause bis heute (Woche 5 wäre Deload)
  const load = (gap, n = 4) => Array.from({ length: n * 7 }, (_, i) => i).filter((i) => PATTERN[4].includes(i % 7)).map((i) => S(n * 7 - i + gap, [lift('bench_press', 80)]));
  let d = mk(load(3), {}, { block: { start: ago(31), n: 0 } });
  check(eng.blockInfo(d).deload, 'Nach 4 belasteten Wochen ohne Pause: Deload fällig');
  d = mk(load(3).filter((x) => x.date < ago(9)), {}, { block: { start: ago(31), n: 0 } });
  let bi = eng.blockInfo(d);
  check(!bi.deload && !bi.deloadNext && bi.loadWeeks === 0, `Pause ≥ 10 Tage: kein Deload, Zähler ${bi.loadWeeks}`);
  let r = eng.ruleReview(d);
  check(/Wiedereinstieg/.test(r.focus) && !r.deloadNow, `Fokus: ${r.focus}`);
  d = mk([S(14, [lift('bench_press', 80, 3, 4)], { autoEffort: 'too_hard' }), S(13, [lift('bench_press', 80, 3, 4)], { autoEffort: 'too_hard' }), S(12, [lift('bench_press', 80, 3, 4)], { autoEffort: 'too_hard' })]);
  check(!eng.ruleReview(d).deloadNow, 'Zu schwere Einheiten vor der Pause: kein Deload nach der Pause');
  // Gespeicherte Einheiten enthalten nur erledigte Sätze; it.planned = geplante
  const part = (n) => load(3).map((x) => ({ ...x, blocks: [{ type: 'strength', items: [{ ...lift('bench_press', 80, n), planned: 4 }] }] }));
  bi = eng.blockInfo(mk(part(1), {}, { block: { start: ago(31), n: 0 } }));
  check(!bi.deload && bi.loadWeeks === 0, 'Einheiten mit 1 von 4 Sätzen: keine belasteten Wochen');
  bi = eng.blockInfo(mk(load(3).map((x) => ({ ...x, logged: true, intensity: 'hart', minutes: 60 })), {}, { block: { start: ago(31), n: 0 } }));
  check(bi.deload, 'Nachgetragenes hartes Krafttraining zählt als Belastung');
  // Ausdauer: keine lockere Einheit in 14 Tagen
  const act = (n, intensity) => ({ id: `e${n}`, type: 'jogging', date: ago(n), minutes: 60, intensity });
  const lose = (activities, extra = {}) => mk([S(3, [lift('bench_press', 80)])], { goal: 'lose', days: 4, goalWeight: '' }, { activities, ...extra });
  const cond = (x) => eng.buildSession(x, { templateId: 'FB_A', equip: ALL }).blocks.some((k) => k.type === 'conditioning');
  d = lose([act(12, 'hart'), act(9, 'mittel')]);
  check(eng.easyCardioDue(d) === 2 && eng.autoRunType(d).id === 'run_easy' && !cond(d) && eng.ruleReview(d).tips.some((x) => /Zone 2 \(30–45/.test(x)), 'Zwei Ausdauereinheiten, keine locker: nächste Zone 2, kein Finisher');
  d = lose([act(12, 'hart'), act(9, 'leicht')]);
  check(!eng.easyCardioDue(d) && cond(d), 'Eine davon locker: Finisher wie gewohnt');
  // Abnehmen: Gewicht steht seit 4 Wochen
  const kgs = (a, z) => ({ bodyweight: Array.from({ length: 30 }, (_, i) => ({ date: ago(29 - i), kg: a + ((z - a) * i) / 29 })) });
  const deficit = (x) => eng.ruleReview(x).tips.some((q) => /300–500 kcal/.test(q));
  check(deficit(lose([], kgs(69, 69))) && !deficit(lose([], kgs(70, 68))), 'Gewicht steht seit 4 Wochen: Hinweis aufs Kaloriendefizit, bei −2 kg nicht');
  d = lose([], kgs(69, 69)); d.profile.goalWeight = '70';
  check(!deficit(d), 'Zielgewicht erreicht: kein Defizit-Hinweis');
  // 2. Krafttrend
  const series = (days) => mk(days.map(([x, w]) => S(x, [lift('bench_press', w)])));
  let tx = txt(eng.ruleReview(series([[8, 60], [5, 60], [3, 60], [1, 80]])));
  check(/Vorläufig, noch kein Krafttrend: [^.]*Bankdrücken/.test(tx) && !/Kraft steigt/.test(tx), 'Sprung in 7 Tagen: vorläufig, kein Trend');
  tx = txt(eng.ruleReview(series([[16, 60], [1, 80]].concat([[8, 62.5]]).sort((x, y) => y[0] - x[0]))));
  check(!/Kraft steigt/.test(tx), '15 Tage, aber nur 2 Einheiten Abstand: kein Trend');
  tx = txt(eng.ruleReview(series([[18, 60], [14, 60], [11, 62.5], [7, 62.5], [4, 65], [1, 65]])));
  check(/Kraft steigt: [^.]*Bankdrücken[^.]*\+8,3/.test(tx) && !/Vorläufig/.test(tx), '17 Tage und 5 Einheiten: echter Trend');
  // 3. Volumen: Lücke im Plan oder verpasste Einheiten
  const full = (days, chest) => days.map((x) => S(x, [lift('bench_press', 80, chest), lift('back_squat', 100, 4), lift('bb_row', 70, 4)]));
  const chestAdj = (sessions) => { const q = eng.ruleReview(mk(sessions, { duration: 120 })); return { v: q.volumeAdjust.find((x) => x.muscle === 'brust'), t: txt(q) }; };
  let q = chestAdj([...full([13, 12, 10, 8], 1), ...full([3], 1)]);
  check(q.v && q.v.delta === 2 && /Lücke im Plan/.test(q.v.reason), `Brust auch in vollständiger Woche < 50 %: ${q.v ? `+${q.v.delta}` : 'keine Erhöhung'} trotz Ausfällen`);
  q = chestAdj([...full([20, 19, 17, 15], 4), ...full([12, 10, 5, 4, 2], 1)]);
  check(!(q.v && q.v.delta > 0), 'Brust in vollständiger Woche im Ziel, danach Ausfälle: keine Erhöhung');
  eng.clearCaches();
  return out;
}

// ---------- Regel-Ideen aus den Claude-Checks (Dez. 2026) ----------
export function ruleIdeasBattery() {
  const out = [];
  const check = (ok, text) => out.push({ ok: !!ok, text });
  const ago = (n) => st.todayISO(new RealDate(RealDate.now() - n * 86400000));
  const base = st.normalize({ sessions: [], activities: [], profile: { days: 4, goal: 'muscle', setup: true } });
  // Gewichtssprung > 10 % mit Wdh. unter dem Ziel → Mitte zwischen altem und neuem Gewicht
  const mkS = (d, w, reps) => ({ id: `j${d}${w}`, date: ago(d), template: 'OK_A', blocks: [{ type: 'strength', items: [{ exId: 'bench_press', lo: 6, hi: 10, sets: reps.map((x) => ({ w, r: String(x), done: true })) }] }] });
  const T = (sessions) => { eng.clearCaches(); return eng.target({ ...base, sessions }, EX.bench_press, 6, 10, false); };
  let t = T([mkS(7, 50, [8, 8, 8]), mkS(3, 60, [3, 3])]);
  check(t.w === 55 && t.delta === '−5 kg', `50 → 60 kg mit 3 Wdh.: nächstes Mal ${t.w} kg (${t.delta})`);
  t = T([mkS(7, 50, [8, 8, 8]), mkS(3, 52.5, [5, 5])]);
  check(t.w === 52.5, `50 → 52,5 kg (kein großer Sprung) mit 5 Wdh.: bleibt ${t.w} kg`);
  t = T([mkS(7, 50, [8, 8, 8]), mkS(3, 60, [7, 6])]);
  check(t.w === 60, `50 → 60 kg mit 7/6 Wdh. (im Ziel): bleibt ${t.w} kg`);
  // Ausdauerreize: nur echte Ausdauer mit Dauer, Schnellkraft zählt nicht
  const d1 = { ...base, sessions: [
    { id: 'c1', date: ago(2), template: 'UK_A', blocks: [{ type: 'power', items: [{ exId: 'box_jump', done: true, sets: [{ r: '5', done: true }] }] }, { type: 'conditioning', items: [{ exId: 'kb_emom', done: true, sets: [] }] }] },
    { id: 'c2', date: ago(4), template: 'OK_A', blocks: [{ type: 'conditioning', items: [{ exId: 'bike_sprints', done: false, sets: [] }] }] },
  ], activities: [
    { id: 'a1', type: 'cycling', date: ago(1), minutes: 15, intensity: 'mittel' },
    { id: 'a2', type: 'cycling', date: ago(3), minutes: 25, intensity: 'mittel' },
    { id: 'a3', type: 'hiit', date: ago(5), minutes: '', intensity: 'hart' },
    { id: 'a4', type: 'cycling', date: ago(6), minutes: 25, intensity: 'leicht' },
  ] };
  const cs = eng.cardioStimuli(d1).map((x) => x.name);
  check(cs.length === 2 && cs.includes('Radfahren') && !cs.includes('Box Jumps'), `Ausdauerreize: ${cs.join(', ')} (nicht: Box Jumps, offener Finisher, Rad 15 min, HIIT ohne Dauer, lockeres Rad 25 min)`);
  check((eng.aiContext(d1).ausdauerreize_7_tage || []).some((x) => x.quelle), 'Export für Claude enthält die Finisher aus dem Plan');
  // Finisher mit eingetragener Zeit/Strecke: echte Zeit zählt, abgebrochene Finisher nicht
  const fin = (d, exId, min, m = '') => ({ id: `f${d}${exId}`, date: ago(d), template: 'UK_A', blocks: [{ type: 'conditioning', items: [{ exId, done: false, sets: [], cond: { min, m } }] }] });
  const d2 = { ...base, activities: [], sessions: [fin(1, 'row_2k', '14', '3200'), fin(2, 'bike_sprints', '5'), fin(3, 'zone2_cardio', '15'), fin(4, 'zone2_cardio', '35', '12000')] };
  const cs2 = eng.cardioStimuli(d2);
  check(cs2.length === 2 && cs2.some((x) => x.name === 'Ruder-Pyramide' && x.min === 14 && x.m === 3200) && cs2.some((x) => x.kind === 'easy' && x.min === 35),
    `Finisher mit Zeit: ${cs2.map((x) => `${x.name} ${x.min} min${x.m ? ` ${x.m} m` : ''}`).join(', ')} (nicht: 5 min Intervalle, 15 min Zone 2)`);
  const ex2 = eng.aiContext(d2);
  check(ex2.ausdauerreize_7_tage.some((x) => x.minuten === 14 && x.meter === 3200) && ex2.letzte_einheiten.some((x) => (x.ausdauer || []).some((a) => a.meter === 3200)), 'Export für Claude enthält Zeit und Meter der Finisher');
  // Nach einer Pause: Leistung wieder da → Sperre aufgehoben, Muskeln unter dem Ziel +2
  const lift = (id, w, n = 2) => ({ exId: id, main: true, lo: 6, hi: 10, sets: Array.from({ length: n }, () => ({ w, r: '8', done: true })) });
  const sess = (d, f, effort = 'ok') => ({ id: `p${d}`, date: ago(d), template: d % 2 ? 'OK_A' : 'UK_A', autoEffort: effort,
    blocks: [{ type: 'strength', items: [lift('bench_press', 80 * f), lift('back_squat', 100 * f), lift('bb_row', 70 * f)] }] });
  const pauseData = (f, effort) => ({ ...st.normalize({ sessions: [], activities: [], profile: { days: 3, goal: 'muscle', setup: true, duration: 90 } }),
    sessions: [24, 22, 20, 9, 6, 4, 2].map((d) => sess(d, d < 10 ? f : 1, d === 2 ? effort : 'ok')) });
  const rp = (f, effort = 'ok') => { eng.clearCaches(); const r = eng.ruleReview(pauseData(f, effort), ago(0)); return { txt: r.findings.map((x) => x.text).join(' '), plus: r.volumeAdjust.filter((v) => v.delta > 0) }; };
  let pr = rp(1);
  check(/wieder auf dem Stand/.test(pr.txt) && pr.plus.length > 0 && pr.plus.every((v) => v.delta === 2), `Pause, Leistung zurück: Sperre aufgehoben, ${pr.plus.map((v) => `${v.muscle} +${v.delta}`).join(', ') || 'keine Erhöhung'}`);
  pr = rp(0.9);
  check(/noch keine Satz-Erhöhung/.test(pr.txt) && !pr.plus.length, 'Pause, Leistung 10 % unter vorher: Sperre bleibt');
  pr = rp(1, 'too_hard');
  check(!/wieder auf dem Stand/.test(pr.txt) && !pr.plus.length, 'Pause, Leistung zurück, aber zu schwer: Sperre bleibt');
  eng.clearCaches();
  return out;
}

// ---------- Finisher-Abfrage vor dem Training ----------
export function finisherBattery() {
  const out = [];
  const check = (ok, text) => out.push({ ok: !!ok, text });
  const ago = (n) => st.todayISO(new RealDate(RealDate.now() - n * 86400000));
  const mk = (profile = {}, extra = {}) => ({ ...st.normalize({ sessions: [], activities: [], profile: { days: 4, goal: 'muscle', setup: true, duration: 75, ...profile } }), ...extra });
  const has = (s) => s.blocks.some((b) => b.type === 'conditioning');
  const run = (d, templateId, finisher, equip = ALL) => { eng.clearCaches(); return eng.buildSession(d, { templateId, equip, finisher }); };
  const adv = (d, templateId, equip = ALL) => { eng.clearCaches(); return eng.finisherAdvice(d, { templateId, equip }); };
  const cases = [
    ['Muskelaufbau, noch keine Ausdauer', mk(), 'UK_A', true],
    ['Einheit ohne Finisher im Plan', mk(), 'OK_A', false],
    ['müde', mk({}, { today: { date: ago(0), feel: 'tired' } }), 'UK_A', false],
    ['HIIT hart gestern', mk({}, { activities: [{ id: 'a', type: 'hiit', date: ago(1), minutes: 30, intensity: 'hart' }] }), 'UK_A', false],
    ['keine lockere Ausdauer', mk({}, { activities: [5, 9].map((n) => ({ id: `z${n}`, type: 'cycling', date: ago(n), minutes: 30, intensity: 'mittel' })) }), 'UK_A', false],
    ['Kraftaufbau', mk({ goal: 'strength' }), 'UK_A', false],
    ['30 min', mk({ duration: 30 }), 'UK_A', false],
  ];
  for (const [name, d, tpl, want] of cases) {
    const before = JSON.stringify(d);
    const a = adv(d, tpl);
    check(a && a.yes === want && a.why, `${name}: ${a?.yes ? 'empfohlen' : 'nicht empfohlen'} (${a?.why})`);
    check(has(run(d, tpl)) === want, `${name}: ohne Antwort gilt die Empfehlung`);
    check(has(run(d, tpl, true)) && !has(run(d, tpl, false)), `${name}: Ja baut ein, Nein lässt weg`);
    check(JSON.stringify(d) === before, `${name}: Abfrage ändert keine Daten`);
  }
  for (const t of ['RUN', 'HYX', 'REG', 'SP_C', 'PRIME']) check(adv(mk({ goal: 'sport' }), t) === null, `${t}: keine Frage`);
  // Empfehlung und Plan stimmen für jede Einheit, jedes Ziel und jede Dauer überein; „Ja“ wirkt immer
  let n = 0; const bad = [];
  for (const goal of Object.keys(GOAL)) for (const duration of [30, 45, 60, 75, 105]) for (const t of Object.keys(eng.TEMPLATES)) for (const equip of [ALL, []]) {
    const d = mk({ goal, duration }); const a = adv(d, t, equip);
    if (!a) continue;
    n += 1;
    if (a.yes !== has(run(d, t, null, equip)) || !has(run(d, t, true, equip)) || has(run(d, t, false, equip))) bad.push(`${goal}/${t}/${duration}`);
  }
  check(n > 0 && !bad.length, `${n} Kombinationen geprüft${bad.length ? `, falsch: ${bad.slice(0, 5).join(', ')}` : ''}`);
  eng.clearCaches();
  return out;
}
