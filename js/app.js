import { EX, EQUIPMENT, LOCATIONS, MUSCLES, ACTIVITIES, ACT, INTENSITY, videoSearchUrl, youtubeId } from './exercises.js';
import { load, save, todayISO, daysBetween, uid, exportJSON, importJSON, requestPersistence } from './store.js';
import {
  TEMPLATES, ROTATIONS, blockInfo, isStrengthTpl, reentryStep, reentryNote, REENTRY_SETS, recommendTemplate, buildSession, rememberSlots, alternatives,
  makeItem, estimateMinutes, bodyweightSeries, exerciseSeries, trackedExercises, weeklyVolume, isStagnating,
  activityAdjust, finisherAdvice, activitySummary, activityLoad, activityName, autoRunType,
  feedbackAdjust, sessionRecords, allRecords, PAIN_NAME, autoEffort,
  tempoText, intervalPhases, bodyCompSeries, compAdjust, TEMPLATE_GROUPS, groupOf, nextVariant,
  HR_ZONES, hrBase, hrRange, hrPlan, hrSummary, painFocus, ruleReview, defaultRest, goalRir,
  MUSCLE_NAME, strainFocus, soreActive, soreMuscles, performances, clearCaches, loggedTemplate, recordEligible, volumeTargets, volumeTargetsNow,
  COND_DIST, condLog,
} from './engine.js';
import { weeklyReview, reviewPromptText, parseReviewAnswer, CoachError, MODEL } from './coach.js';
import { GOALS, GOAL, goalOf, rotationFor, daysToRace, weightStatus, SPORTS, SPORT, SEASONS, SEASON, WEEKDAYS, matchInfo, LEVELS, levelOf, levelHint } from './goals.js';
import { lineChart, barChart } from './charts.js';
import { parseHealthText, SHORTCUT_NAME } from './health.js';

const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
let data = DEMO ? (await import('./demo.js')).demoData(params.get('view'), params.get('tpl')) : load();
let view = 'today';
let busy = null;
let todayTpl = null;
let runType = 'auto';
let finisher = null; // Antwort auf „Finisher einbauen?“, null = Empfehlung
let progressEx = null;
let openHistory = null;
const persist = () => { if (DEMO) return; if (!save(data)) toast('Speichern fehlgeschlagen – bitte Backup exportieren.'); };

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
const num = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE');
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function toast(msg, ms = 3500) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, ms);
}

// ---------- Navigation ----------
function setView(v) {
  view = v;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  window.scrollTo(0, 0); // erst nach oben, dann neue (evtl. kürzere) Seite – sonst verrutscht iOS die Leiste
  render();
  window.scrollTo(0, 0);
}

function render() {
  const root = $('#view');
  if (view === 'today') root.innerHTML = data.active ? renderSession() : renderToday();
  if (view === 'history') { root.innerHTML = renderHistory(); drawMonth(); }
  if (view === 'progress') { root.innerHTML = renderProgress(); drawCharts(); }
  if (view === 'coach') root.innerHTML = renderCoach();
  if (view === 'settings') { root.innerHTML = renderSettings(); fillVersion(); }
  renderTimer();
}

// ---------- Heute (Planung) ----------
const shortTpl = (id) => TEMPLATES[id].name.split(' – ')[0];
const FEELS = [['fit', 'Fit'], ['normal', 'Normal'], ['tired', 'Müde']];
const feelToday = () => (data.today && data.today.date === todayISO() ? data.today.feel : 'normal');

// Backup-Erinnerung: ab 3 Einträgen, wenn das letzte Backup 14 Tage oder länger her ist (oder keins);
// „Später“ blendet sie für 3 Tage aus
const BACKUP_DAYS = 14;
function backupDue() {
  const n = data.sessions.length + (data.activities || []).length;
  if (n < 3) return false;
  const st = data.settings;
  if (st.backupSnooze && daysBetween(st.backupSnooze, todayISO()) < 3) return false;
  return !st.lastBackup || daysBetween(st.lastBackup, todayISO()) >= BACKUP_DAYS;
}
function backupAgeText() {
  const d = daysBetween(data.settings.lastBackup, todayISO());
  return d <= 0 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`;
}

// Wochenleiste Mo–So: Punkte für Einheiten aus dem Plan (Farbe nach Körperbereich), Läufe und Nachträge
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
function weekStrip(rec) {
  const now = new Date();
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const days = WD.map((_, i) => todayISO(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)));
  const today = todayISO();
  const kindOf = (s) => (s.template === 'RUN' || s.template === 'HYX' ? 'k-run' : s.logged ? ({ lower: 'k-lower', upper: 'k-upper' }[s.region] || 'k-full') : TEMPLATES[s.template]?.focus === 'lower' ? 'k-lower' : TEMPLATES[s.template]?.focus === 'upper' ? 'k-upper' : 'k-full');
  const inWeek = (d) => d >= days[0] && d <= days[6];
  const plan = data.sessions.filter((s) => inWeek(s.date));
  const acts = (data.activities || []).filter((a) => inWeek(a.date));
  const cells = days.map((d, i) => {
    const dots = [...plan.filter((s) => s.date === d).map((s) => kindOf(s)), ...acts.filter((a) => a.date === d).map(() => 'k-act')];
    return `<div class="wd ${d === today ? 'today' : ''} ${d > today ? 'future' : ''}"><span>${WD[i]}</span><i class="wd-dot">${dots.slice(0, 3).map((k) => `<b class="${k}"></b>`).join('')}</i></div>`;
  }).join('');
  const done = plan.length;
  const left = Math.max(0, data.profile.days - done);
  // Nächste Einheiten aus dem Wochenplan, beginnend mit der Empfehlung für heute
  const rot = rotationFor(data);
  const start = Math.max(0, rot.findIndex((k) => groupOf(k) === groupOf(rec.id)));
  const next = Array.from({ length: Math.min(left, rot.length) }, (_, i) => shortTpl(rot[(start + i) % rot.length]));
  const txt = left ? `${done} von ${data.profile.days} · noch: ${[...new Set(next)].map((n) => `${next.filter((x) => x === n).length > 1 ? `${next.filter((x) => x === n).length}× ` : ''}${n}`).join(', ')}` : 'Wochenziel erreicht ✓';
  return `<section class="week-strip" aria-label="Diese Woche"><div class="wd-row">${cells}</div><p class="wd-txt">${esc(txt)}</p></section>`;
}

// Nur der erste Satz einer Begründung (Abkürzungen wie „ca. 30“ trennen nicht)
const firstSentence = (t) => String(t || '').split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/)[0];

function renderToday() {
  const b = blockInfo(data);
  const rot0 = [...new Set(rotationFor(data))];
  const rec = recommendTemplate(data);
  // Empfehlung außerhalb des Wochenplans (z. B. Aktivierung vor dem Spiel) als eigener Chip
  const rot = rot0.includes(rec.id) || rec.id === 'RUN' ? rot0 : [...rot0, rec.id];
  todayTpl = todayTpl || rec.id;
  const others = Object.keys(TEMPLATES).filter((k) => !rot.map(groupOf).includes(groupOf(k)) && k !== 'RUN');
  const mi = matchInfo(data);
  const goal = goalOf(data);
  const dtr = daysToRace(data);
  const hasKey = data.settings.useClaude && data.settings.apiKey;
  const reviewDue = data.sessions.length + (data.activities || []).length >= 2 && (!data.coach || daysBetween(data.coach.date, todayISO()) >= 7);
  const last = data.sessions[data.sessions.length - 1];
  const loc = data.location || 'gym';
  const fin = finisherAdvice(data, { templateId: todayTpl, equip: equipFor(loc) });
  const finOn = fin && (finisher ?? fin.yes);
  return `
  <header class="page-head">
    <h1>Heute</h1>
    <span class="pill ${b.deload ? 'warn' : ''}">${b.deload ? 'Deload-Woche' : b.week <= 4 ? `Woche ${b.week}/4` : `Woche ${b.week}`}</span>
  </header>
  <p class="goal-line">Ziel: <strong>${esc(goal.name)}</strong>${dtr !== null ? ` · noch ${dtr} ${dtr === 1 ? 'Tag' : 'Tage'} bis zum Wettkampf` : ''}${mi ? ` · ${mi.toMatch === 0 || mi.sinceMatch === 0 ? 'heute Spiel' : mi.toMatch === 1 ? 'morgen Spiel' : mi.toMatch != null ? `Spiel in ${mi.toMatch} Tagen` : mi.sinceMatch === 1 ? 'gestern Spiel' : `letztes Spiel vor ${mi.sinceMatch} Tagen`}` : ''}${(() => {
    if (!goal.weightGoal) return '';
    const ws = weightStatus(data, bodyweightSeries(data));
    if (!ws.goalW || ws.toGo == null) return '';
    return ws.toGo > 0 ? ` · noch ${num(ws.toGo)} kg bis ${num(ws.goalW)} kg` : ' · Zielgewicht erreicht';
  })()}</p>
  ${weekStrip(rec)}
  ${!data.profile.setup ? `<button class="banner" data-action="setup">Profil & Home-Gym einrichten →</button>` : ''}
  ${reviewDue ? `<button class="banner" data-action="goto" data-to="coach">Wochen-Check fällig →</button>` : ''}

  <section class="card hero">
    <div class="hero-kicker">${todayTpl === rec.id ? '★ Empfehlung für heute' : 'Deine Wahl für heute'}</div>
    <h2 class="hero-title">${esc(shortTpl(todayTpl))}</h2>
    ${TEMPLATES[todayTpl].name.includes(' – ') ? `<p class="hero-sub">${esc(TEMPLATES[todayTpl].name.split(' – ').slice(1).join(' – '))}</p>` : ''}
    <p class="hero-why">${todayTpl === rec.id ? esc(firstSentence(rec.why)) : `Empfohlen wäre <button class="link" data-action="tpl" data-tpl="${rec.id}">${esc(shortTpl(rec.id))}</button>: ${esc(firstSentence(rec.why))}`}</p>
    ${data.coach && data.coach.focus ? `<p class="hero-focus"><b>Fokus der Woche</b> ${esc(data.coach.focus)}</p>` : ''}
    <div class="chips hero-chips">
      ${[...new Set(rot.map(groupOf))].map((g) => {
        // Varianten (A/B/C) zusammengefasst: Klick wählt die empfohlene bzw. fällige Variante
        const ids = TEMPLATE_GROUPS[g] ? TEMPLATE_GROUPS[g].filter((id) => rot.includes(id)) : [g];
        const tpl = ids.includes(rec.id) ? rec.id : ids.includes(todayTpl) ? todayTpl : nextVariant(data, ids);
        return `<button class="chip ${ids.includes(todayTpl) ? 'on' : ''}" data-action="tpl" data-tpl="${tpl}">${esc(shortTpl(tpl))}${ids.includes(rec.id) ? ' ★' : ''}</button>`;
      }).join('')}
      ${rot.includes('RUN') ? '' : `<button class="chip ${todayTpl === 'RUN' ? 'on' : ''}" data-action="tpl" data-tpl="RUN">Laufeinheit${rec.id === 'RUN' ? ' ★' : ''}</button>`}
    </div>
    ${todayTpl === 'RUN' ? (() => {
      // Vorschlag (★) wie bei den Einheiten: vorausgewählt, mit Begründung; andere Lauftypen frei wählbar
      const auto = autoRunType(data);
      const chosen = runType === 'auto' ? auto.id : runType;
      // Zum Ziel passende Läufe zuerst, die übrigen unter „Weitere Läufe“
      const main = [...new Set([auto.id, ...goal.runCycle, 'run_easy', ...(goal.longRun || goal.id === 'endurance' ? ['run_long'] : [])])].filter((id) => RUN_TYPES.includes(id));
      const rest = RUN_TYPES.filter((id) => !main.includes(id));
      const chip = (id) => `<button class="chip ${chosen === id ? 'on' : ''}" data-action="runtype" data-id="${id === auto.id ? 'auto' : id}">${esc(EX[id].name)}${id === auto.id ? ' ★' : ''}</button>`;
      return `<div class="label mt">Welcher Lauf?</div>
      <div class="chips">${main.map(chip).join('')}</div>
      ${rest.length ? `<details class="more" ${rest.includes(chosen) ? 'open' : ''}><summary>Weitere Läufe</summary><div class="chips">${rest.map(chip).join('')}</div></details>` : ''}
      <p class="rec"><span class="rec-star">★</span> ${chosen === auto.id ? `<strong>Vorschlag: ${esc(EX[auto.id].name)}.</strong> ${esc(auto.why)}` : `Vorschlag wäre <button class="link" data-action="runtype" data-id="auto">${esc(EX[auto.id].name)}</button>: ${esc(auto.why)}`}</p>
      <p class="muted small"><b>Ablauf:</b> ${esc(EX[chosen].presc)}</p>
`;
    })() : ''}
    <details class="more"><summary>Andere Einheit</summary>
      <div class="chips">${others.map((k) => `<button class="chip ${k === todayTpl ? 'on' : ''}" data-action="tpl" data-tpl="${k}">${esc(TEMPLATES[k].name)}</button>`).join('')}</div>
    </details>
  </section>

  <section class="card opts">
    ${todayTpl === 'RUN' ? '' : `<div class="opt">
      <div class="opt-label">Ort</div>
      <div class="chips">
        ${LOCATIONS.map((l) => `<button class="chip small ${loc === l.id ? 'on' : ''}" data-action="loc" data-id="${l.id}">${esc(l.name)}</button>`).join('')}
      </div>
      ${loc === 'travel' ? `
        <p class="muted small">Was ist verfügbar?</p>
        <div class="chips">
          ${EQUIPMENT.map((e) => `<button class="chip small ${(data.travelEquip || []).includes(e.id) ? 'on' : ''}" data-action="equip" data-id="${e.id}">${esc(e.name)}</button>`).join('')}
        </div>` : loc === 'gym' ? '' : `<p class="muted small">${locationSummary(loc)}</p>`}
    </div>`}
    <div class="opt">
      <div class="opt-label"><span>Wie fühlst du dich?</span><button class="chip small ${soreActive(data) ? 'on' : ''}" data-action="sore-toggle">${soreActive(data) ? 'Muskelkater ✓' : '+ Muskelkater'}</button></div>
      <div class="seg">${FEELS.map(([k, l]) => `<button class="${feelToday() === k ? 'on' : ''}" data-action="feel" data-v="${k}">${l}</button>`).join('')}</div>
      ${feelToday() === 'normal' ? '' : `<p class="muted small">${feelToday() === 'tired' ? `1 Satz weniger, weniger Sprünge${fin ? '' : ', kein Finisher'}.` : '1 Satz mehr bei den Hauptübungen.'}</p>`}
      ${soreActive(data) ? `<p class="muted small">${soreMuscles(data).length ? 'Bis morgen weniger Last für diese Muskeln.' : 'Wo hast du Muskelkater?'}</p>
      <div class="chips">${Object.entries(MUSCLE_NAME).map(([k, l]) => `<button class="chip small ${soreMuscles(data).includes(k) ? 'on' : ''}" data-action="sore-muscle" data-id="${k}">${l}</button>`).join('')}</div>` : ''}
    </div>
    <div class="opt">
      <div class="opt-label"><span>Zeit heute <span class="muted">in Minuten</span></span></div>
      <div class="seg">${[30, 45, 60, 75, 90, 105].map((m) => `<button class="${data.profile.duration === m ? 'on' : ''}" data-action="dur" data-min="${m}">${m}</button>`).join('')}</div>
    </div>
    ${fin ? `<div class="opt">
      <div class="opt-label">Finisher einbauen?</div>
      <div class="seg">${[[true, 'Ja'], [false, 'Nein']].map(([v, l]) => `<button class="${finOn === v ? 'on' : ''}" data-action="finisher" data-v="${v ? 1 : 0}">${l}${fin.yes === v ? ' ★' : ''}</button>`).join('')}</div>
      <p class="muted small"><b>${fin.yes ? 'Empfohlen' : 'Nicht empfohlen'}:</b> ${esc(fin.why)}</p>
    </div>` : ''}
  </section>

  ${(() => { const pf = painFocus(data); return pf.length ? `<div class="card soft"><div class="label">Ausgleich bei Beschwerden</div>
    <p>Zusatzübungen für ${pf.map((f) => `<b>${esc(PAIN_NAME[f.region])}</b>${f.permanent ? '' : ` (bis ${fmtDate(f.until)})`}`).join(', ')}. <button class="link" data-action="guide" data-sec="ausgleich">Erklärung</button></p>
    ${pf.some((f) => !f.permanent) ? `<div class="chips">${pf.filter((f) => !f.permanent).map((f) => `<button class="chip small" data-action="pain-clear" data-region="${f.region}">${esc(PAIN_NAME[f.region])} wieder gut ✓</button>`).join('')}</div>` : ''}</div>` : ''; })()}
  ${(() => {
    const sf = strainFocus(data);
    if (!sf.length) return '';
    const what = (f) => (f.phase === 1 ? 'Woche 1: belastende Übungen ersetzt, nicht dehnen, sanfte Halteübung' : f.phase === 2 ? 'Woche 2: Übungen mit −30 % Gewicht zurück' : 'ab Woche 3: wieder normal, Schmerz bis 4/10 ist okay');
    const fast = (f) => (f.phase < 3 && ['quadrizeps', 'beinbeuger', 'gesaess', 'waden', 'adduktoren'].includes(f.muscle) ? ', noch keine Sprints und Sprünge' : '');
    return `<div class="card soft"><div class="label">Zerrung</div>
    <p>${sf.map((f) => `<b>${esc(MUSCLE_NAME[f.muscle])}</b> – ${what(f)}${fast(f)} (bis ${fmtDate(f.until)}).`).join('<br>')} <button class="link" data-action="guide" data-sec="muskel">Erklärung</button></p>
    <div class="chips">${sf.map((f) => `<button class="chip small" data-action="strain-clear" data-m="${f.muscle}">${esc(MUSCLE_NAME[f.muscle])} wieder gut ✓</button>`).join('')}</div></div>`;
  })()}
  ${(() => { const act = activityAdjust(data, TEMPLATES[todayTpl].focus); const n = [...(todayTpl === 'REG' ? [] : [...(act.condWhy && !fin ? [`Kein Ausdauer-Finisher – ${act.condWhy}`] : []), ...act.notes]), ...(todayTpl === 'RUN' ? [] : feedbackAdjust(data, todayTpl).notes), ...(TEMPLATES[todayTpl].slots.length ? compAdjust(data).notes : [])]; return n.length ? `<div class="card soft"><div class="label">Berücksichtigt</div><p>${n.map((x) => esc(fin ? x.replace(/ und kein (intensiver )?Finisher| \(kein intensiver Finisher\)/, '') : x)).join('<br>')}</p></div>` : ''; })()}

  <div class="cta-bar"><button class="btn primary" data-action="plan-rule" ${busy ? 'disabled' : ''}>Training erstellen<small>${todayTpl === 'RUN' ? esc(EX[runType === 'auto' ? autoRunType(data).id : runType]?.name || 'Laufeinheit') : `${esc(shortTpl(todayTpl))} · ${data.profile.duration} min`}</small></button></div>
  <div class="actions">
    <button class="btn" data-action="act-new">+ Anderes Training nachtragen</button>
  </div>

  ${backupDue() ? `<section class="card soft backup-hint"><div class="label">Backup</div>
    <p>${data.settings.lastBackup ? `Letzte Sicherung ${backupAgeText()}.` : 'Du hast noch kein Backup.'} Deine Trainingsdaten liegen nur auf diesem iPhone – sichere sie z. B. in iCloud Drive.</p>
    <div class="row"><button class="btn small primary" data-action="export">Jetzt sichern</button><button class="btn small ghost" data-action="backup-later">Später</button></div></section>` : ''}
  ${(() => {
    const lastAct = [...(data.activities || [])].sort((x, y) => x.date.localeCompare(y.date)).pop();
    if (lastAct && (!last || lastAct.date > last.date)) {
      return `<section class="card soft"><div class="label">Letzte Einheit</div>
      <p><strong>${esc(activityName(lastAct))}</strong><br><span class="muted">${fmtDate(lastAct.date)} · ${lastAct.minutes} min · ${esc(lastAct.intensity)}${lastAct.km ? ` · ${num(lastAct.km)} km` : ''}</span></p></section>`;
    }
    return last ? `<section class="card soft"><div class="label">Letzte Einheit</div>
    <p><strong>${esc(last.title)}</strong><br><span class="muted">${fmtDate(last.date)} · ${last.logged ? loggedSummary(last) : `${sessionSummary(last)}${last.template === 'RUN' ? '' : ' bewegt'}`}</span></p></section>` : '';
  })()}
  `;
}

function equipFor(loc) {
  if (loc === 'home') return [...(data.homeGym || [])];
  if (loc === 'travel') return [...(data.travelEquip || [])];
  return [...((LOCATIONS.find((l) => l.id === loc) || LOCATIONS[0]).equip)];
}

function locationSummary(loc) {
  if (loc === 'gym') return 'Alle Geräte verfügbar.';
  if (loc === 'home') {
    const names = (data.homeGym || []).map((id) => EQUIPMENT.find((e) => e.id === id)?.name).filter(Boolean);
    return `${names.length ? esc(names.join(', ')) : 'Nur Körpergewicht'} · <button class="link" data-action="goto" data-to="settings">ändern</button>`;
  }
  if (loc === 'outdoor') return 'Freifläche zum Laufen und Springen, dazu Körpergewicht-Übungen.';
  return 'Nur Körpergewicht-Übungen, keine Geräte.';
}

function countSets(s) { return s.blocks.flatMap((b) => b.items).reduce((n, it) => n + (it.sets || []).filter((x) => x.done).length, 0); }
function tonnage(s) { return s.blocks.flatMap((b) => b.items).reduce((n, it) => n + (it.sets || []).filter((x) => x.done).reduce((m, x) => m + (Number(x.w) || 0) * (Number(x.r) || 0), 0), 0); }

function startPlan() {
  // Laufeinheit: kein Trainingsort, keine Geräte nötig
  const equip = todayTpl === 'RUN' ? [] : equipFor(data.location || 'gym');
  if (todayTpl !== 'RUN') data.equipment = equip;
  const session = buildSession(data, { templateId: todayTpl, equip, runType, finisher });
  session.estMin = estimateMinutes(session);
  data.active = session;
  finisher = null;
  runType = 'auto'; // nächstes Mal wieder den aktuellen Vorschlag vorauswählen
  persist();
  keepAwake(true);
  render();
}

// ---------- Aktive Einheit ----------
const BLOCK_ICON = { warmup: 'Aufwärmen', power: 'Schnellkraft', stability: 'Ausgleich', strength: 'Kraft', conditioning: 'Ausdauer', run: 'Laufen', cooldown: 'Cool-down' };
const RUN_TYPES = ['run_easy', 'run_4x4', 'run_3030', 'run_tempo', 'run_fartlek', 'run_sprints', 'run_long', 'run_hills', 'run_1515', 'run_rsa', 'run_shuttle'];

function pace(min, km) {
  const m = parseFloat(String(min).replace(',', '.')); const k = parseFloat(String(km).replace(',', '.'));
  if (!(m > 0 && k > 0)) return '';
  const p = m / k; const s = Math.round((p % 1) * 60);
  return `${Math.floor(p) + (s === 60 ? 1 : 0)}:${String(s === 60 ? 0 : s).padStart(2, '0')} min/km`;
}

function sessionSummary(s) {
  if (s.template !== 'RUN') return `${plural(countSets(s), 'Satz', 'Sätze')} · ${num(tonnage(s))} kg`;
  const r = runStats(s);
  return `${r.km ? num(r.km) + ' km · ' : ''}${r.min ? num(r.min) + ' min' : 'Lauf'}${pace(r.min, r.km) ? ' · ' + pace(r.min, r.km) : ''}${countSets(s) ? ` · ${plural(countSets(s), 'Satz', 'Sätze')}` : ''}`;
}

function runStats(s) {
  let min = 0; let km = 0;
  s.blocks.forEach((b) => b.items.forEach((it) => { if (it.run) { min += parseFloat(String(it.run.min).replace(',', '.')) || 0; km += parseFloat(String(it.run.km).replace(',', '.')) || 0; } }));
  return { min, km };
}

const PLAIN_TITLES = new Set(['Aufwärmen & Mobilität', 'Aufwärmen', 'Lauf-Aufwärmen', 'Schnellkraft', 'Kraft & Muskelaufbau', 'Kraft & Prävention', 'Cool-down & Beweglichkeit', 'Laufen']);
let sessionTempo = null;
let tempoShown = false;
function renderSession() {
  const s = data.active;
  const doneSets = countSets(s);
  const allSets = s.blocks.flatMap((b) => b.items).reduce((n, it) => n + it.sets.length, 0);
  // Tempo steht einmal über den Übungen statt bei jeder einzelnen; abweichendes Tempo weiter bei der Übung
  const tempos = s.blocks.flatMap((b) => b.items).map((it) => it.tempo).filter(Boolean);
  sessionTempo = tempos.length >= 2 ? [...new Set(tempos)].sort((x, y) => tempos.filter((t) => t === y).length - tempos.filter((t) => t === x).length)[0] : null;
  tempoShown = false;
  return `
  <header class="page-head">
    <div>
      <h1 class="h-session">${esc(s.title)}</h1>
      <div class="muted small">${s.deload ? 'Deload · ' : `Woche ${s.week} · `}${s.source === 'claude' ? 'von Claude · ' : s.source === 'repeat' ? 'Wiederholung · ' : ''}ca. ${s.estMin || estimateMinutes(s)} min</div>
    </div>
  </header>
  ${s.note ? `<div class="card soft"><p>${esc(s.note)}</p></div>` : ''}
  <div class="prog"><div class="progress-line"><div style="width:${allSets ? (doneSets / allSets) * 100 : 0}%"></div></div><span>${doneSets}/${allSets} Sätze</span></div>
  ${s.blocks.map((b, bi) => `
    <section class="block">
      <h2 class="block-title"><span class="tag t-${b.type}">${b.strain ? 'Zerrung' : BLOCK_ICON[b.type] || ''}</span> ${PLAIN_TITLES.has(b.title) ? '' : esc(b.title.replace(/^Ausgleich: /, ''))}${b.type === 'stability' ? ` <button class="link small" data-action="guide" data-sec="${b.strain ? 'muskel' : 'ausgleich'}">Erklärung</button>` : ''}</h2>
      ${(() => { if (!sessionTempo || tempoShown || !b.items.some((it) => it.tempo === sessionTempo)) return ''; tempoShown = true; return `<p class="tempo block-tempo"><b>Tempo</b> ${esc(tempoText(sessionTempo))}</p>`; })()}
      ${b.items.map((it, ii) => renderItem(it, bi, ii, b.type)).join('')}
    </section>`).join('')}
  <div class="actions">
    <button class="btn primary" data-action="finish">Training abschließen</button>
    <button class="btn ghost danger" data-action="discard">Einheit verwerfen</button>
  </div>`;
}

// ---------- Aufwärmsatz (Langhantel-Hauptübungen) ----------
// Ein Aufwärmsatz mit ca. 60 % des Arbeitsgewichts × 5 (auf 2,5 kg gerundet, mindestens die 20-kg-Stange)
const workWeight = (it) => { const s0 = it.sets[0] || {}; const w = Number(String(s0.w ?? '').replace(',', '.')); return w > 0 ? w : Number(s0.tw) || 0; };
function warmupSet(it) {
  const ex = EX[it.exId];
  if (!ex || !it.main || ex.cat !== 'strength' || ex.load !== 'kg' || !ex.equip.includes('barbell') || !it.sets.length) return null;
  const W = workWeight(it);
  if (W < 40) return null;
  return Math.max(20, Math.round((W * 0.6) / 2.5) * 2.5);
}

function renderItem(it, bi, ii, type) {
  const ex = EX[it.exId];
  if (!ex) return '';
  const tracked = it.sets.length > 0;
  // Zusatzgewicht nur bei Körpergewicht-Übungen ohne Band (beim Band zählt der Widerstand, nicht kg)
  const showW = hasWeightField(ex);
  const allDone = tracked ? it.sets.every((x) => x.done) : it.done;
  const partner = it.ss ? data.active.blocks[bi].items.find((x) => x !== it && x.ss && x.ss[0] === it.ss[0]) : null;
  return `
  <article class="ex ${allDone ? 'done' : ''}" id="it-${it.uid}">
    <div class="ex-head">
      ${!tracked ? `<button class="check ${it.done ? 'on' : ''}" data-action="item-done" data-b="${bi}" data-i="${ii}" aria-label="Erledigt"></button>` : ''}
      <div class="ex-name">
        <strong>${esc(ex.name)}</strong>${it.ss ? ` <span class="ss-tag">Supersatz ${esc(it.ss)}</span>` : ''}
        ${tracked ? '' : `<div class="muted small">${esc(it.presc || ex.presc)}</div>`}
      </div>
      <button class="icon-btn" data-action="video" data-ex="${ex.id}" aria-label="Video">${ICON_PLAY}</button>
    </div>
    ${tracked ? `<div class="meta">${showW && Number(it.sets[0]?.tw) > 0 ? `<span class="mc rw">Richtwert ${ex.load === 'bw' ? '+' : ''}${fmtW(it.sets[0].tw)} kg</span>` : ''}${it.delta ? `<span class="mc ${it.delta.startsWith('+') ? 'up' : 'down'}">${esc(it.delta)}</span>` : ''}<span class="mc">${it.sets.length} × ${it.lo}–${it.hi} ${ex.unit === 's' ? 's' : 'Wdh.'}</span><span class="mc">Pause ${it.rest < 120 ? `${it.rest} s` : `${num(it.rest / 60)} min`}</span></div>` : ''}
    ${it.tempo && it.tempo !== sessionTempo ? `<p class="tempo"><b>Tempo</b> ${esc(tempoText(it.tempo))}</p>` : ''}
    ${(() => { const w = warmupSet(it); return w ? `<p class="warm-line"><b>Aufwärmen</b> ${fmtW(w)} kg × 5</p>` : ''; })()}
    ${data.exNotes && data.exNotes[ex.id] ? `<p class="ex-note my-note"><b>Notiz</b> ${esc(data.exNotes[ex.id])}</p>` : ''}
    ${partner ? `<p class="ex-note ss-note">Im Wechsel mit <b>${esc(EX[partner.exId]?.name || '')}</b> · <button class="link" data-action="guide" data-sec="supersatz">Ablauf</button></p>` : ''}
    ${it.note ? `<p class="ex-note">${esc(it.note)}</p>` : ''}
    ${hrPlan(ex.id) ? `<p class="hr-line"><b>Zielpuls</b> ${esc(hrSummary(data.profile, ex.id))}</p>` : ''}
    ${ex.iv ? `<button class="btn small iv-btn" data-action="iv-open" data-b="${bi}" data-i="${ii}">${ICON_CLOCK} Intervall-Uhr</button>` : ''}
    ${it.run ? `
    <div class="run-log">
      <label class="field"><span>Dauer (min)</span><input class="in" inputmode="decimal" data-run="min" data-b="${bi}" data-i="${ii}" value="${esc(it.run.min)}" placeholder="min"></label>
      <label class="field"><span>Strecke (km)</span><input class="in" inputmode="decimal" data-run="km" data-b="${bi}" data-i="${ii}" value="${esc(it.run.km)}" placeholder="km"></label>
      <div class="pace" id="pace-${it.uid}">${pace(it.run.min, it.run.km) || 'Pace –'}</div>
    </div>` : ''}
    ${ex.cat === 'conditioning' ? `
    <div class="run-log">
      <label class="field"><span>Zeit (min)</span><input class="in" inputmode="decimal" data-cond="min" data-b="${bi}" data-i="${ii}" value="${esc(it.cond?.min ?? '')}" placeholder="min"></label>
      ${COND_DIST.has(ex.id) ? `<label class="field"><span>Strecke (m)</span><input class="in" inputmode="numeric" data-cond="m" data-b="${bi}" data-i="${ii}" value="${esc(it.cond?.m ?? '')}" placeholder="m"></label>` : ''}
    </div>` : ''}
    ${tracked ? `
    <div class="sets">
      <div class="set-row head"><span>Satz</span>${showW ? `<span>${ex.load === 'bw' ? 'Zusatz-kg' : 'kg'}</span>` : '<span></span>'}<span>${ex.unit === 's' ? 'Sek.' : 'Wdh.'}</span><span></span></div>
      ${it.sets.map((st, si) => `
      <div class="set-row ${st.done ? 'done' : ''}">
        <span class="set-n">${si + 1}</span>
        ${showW ? `<input inputmode="decimal" class="in" data-field="w" data-b="${bi}" data-i="${ii}" data-s="${si}" value="${ex.load === 'bw' && Number(st.w) === 0 ? '' : esc(fmtW(st.w))}" placeholder="${ex.load === 'bw' ? '0' : st.tw != null && st.tw !== '' ? esc(fmtW(st.tw)) : 'kg'}">` : '<span></span>'}
        <input inputmode="numeric" class="in" data-field="r" data-b="${bi}" data-i="${ii}" data-s="${si}" value="${esc(st.r)}" placeholder="${it.lo}–${it.hi}">
        <button class="check ${st.done ? 'on' : ''}" data-action="set-done" data-b="${bi}" data-i="${ii}" data-s="${si}" aria-label="Satz erledigt"></button>
      </div>`).join('')}
    </div>` : ''}
    <div class="ex-tools">
      <button class="tool" data-action="cues" data-ex="${ex.id}" data-uid="${it.uid}">Technik</button>
      ${type === 'strength' || type === 'power' || ex.slot === 'hyrox_station' ? `<button class="tool" data-action="swap" data-b="${bi}" data-i="${ii}">Tauschen</button>` : ''}
      ${tracked ? `<span class="tool pair"><button data-action="del-set" data-b="${bi}" data-i="${ii}" aria-label="Letzten Satz entfernen" ${it.sets.length > 1 ? '' : 'disabled'}>−</button><span>Satz</span><button data-action="add-set" data-b="${bi}" data-i="${ii}" aria-label="Satz hinzufügen">+</button></span>` : ''}
      <button class="tool icon" data-action="remove" data-b="${bi}" data-i="${ii}" aria-label="Übung entfernen" title="Übung entfernen">${ICON_TRASH}</button>
    </div>
    <div class="cues-wrap" id="cues-${it.uid}" hidden>
      <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <label class="field note-field"><span>Eigene Notiz</span>
        <input class="in wide" data-exnote="${ex.id}" maxlength="120" value="${esc((data.exNotes || {})[ex.id] || '')}" placeholder="z. B. Sitz Stufe 4, Griff eng"></label>
    </div>
  </article>`;
}

const ICON_CLOCK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v4.2l2.6 1.6M9.5 2.8h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICON_TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12.5h9l1-12.5M9.5 7V4.5h5V7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 8.2v7.6l6-3.8z" fill="currentColor"/></svg>';

let lastAuto = { key: '', at: 0 };
// Gewichtsspalte: kg-Übungen und Körpergewichtsübungen mit Zusatzgewicht (nicht Reha, nicht mit Band)
const hasWeightField = (ex) => ex.load === 'kg' || (ex.load === 'bw' && ex.cat === 'strength' && !['rehab', 'prev_lower'].includes(ex.slot) && !ex.equip.includes('band'));
const setFilled = (it, st) => st.r !== '' && Number(st.r) > 0 && (EX[it.exId]?.load !== 'kg' || (st.w !== '' && st.w != null));

// Gewicht in Folgesätze übernehmen, wenn dort noch nichts geändert wurde
function carryWeight(it, si, bi, ii) {
  const st = it.sets[si];
  it.sets.slice(si + 1).forEach((n, k) => {
    if (n.done || !(n.w === '' || n.w == null || String(n.w) === String(n.tw))) return;
    n.w = st.w;
    if (bi != null) {
      const inp = document.querySelector(`input[data-field="w"][data-b="${bi}"][data-i="${ii}"][data-s="${si + 1 + k}"]`);
      if (inp && document.activeElement !== inp) inp.value = fmtW(st.w);
    }
  });
}

// Automatisch abhaken, ohne die Ansicht neu aufzubauen (Fokus bleibt im nächsten Feld)
function autoComplete(t) {
  const bi = +t.dataset.b; const ii = +t.dataset.i; const si = +t.dataset.s;
  const it = data.active.blocks[bi].items[ii]; const st = it.sets[si];
  if (st.done || !setFilled(it, st)) return;
  st.done = true;
  lastAuto = { key: `${bi}:${ii}:${si}`, at: Date.now() };
  carryWeight(it, si, bi, ii);
  startTimer(it.rest);
  persist();
  const row = t.closest('.set-row');
  if (row) { row.classList.add('done'); row.querySelector('.check')?.classList.add('on'); }
  const card = t.closest('.ex');
  if (card && it.sets.every((x) => x.done)) card.classList.add('done');
  const bar = document.querySelector('.progress-line > div');
  if (bar) { const all = data.active.blocks.flatMap((b) => b.items).reduce((n, x) => n + x.sets.length, 0); bar.style.width = `${all ? (countSets(data.active) / all) * 100 : 0}%`; }
}

const fmtW = (w) => (w === '' || w == null ? '' : String(w).replace('.', ','));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function finishSession() {
  const s = data.active;
  s.blocks.forEach((b) => b.items.forEach((it) => it.sets.forEach((st) => { if (!st.done && setFilled(it, st)) st.done = true; })));
  if (!countSets(s) && !s.blocks.some((b) => b.items.some((i) => i.done))) {
    if (!confirm('Noch nichts abgehakt. Trotzdem abschließen?')) return;
  }
  s.blocks.forEach((b) => b.items.forEach((it) => { if ((it.run && parseFloat(String(it.run.min).replace(',', '.')) > 0) || condLog(it).min > 0) it.done = true; }));
  s.status = 'done';
  s.finishedAt = Date.now();
  s.blocks.forEach((b) => b.items.forEach((it) => { if (it.sets.length) it.planned = it.sets.length; it.sets = it.sets.filter((x) => x.done); }));
  data.sessions.push(s);
  rememberSlots(data, s);
  data.active = null;
  todayTpl = null;
  stopTimer();
  keepAwake(false);
  s.records = sessionRecords(data, s);
  s.autoEffort = autoEffort(s);
  persist();
  setView('history');
  openHistory = s.id;
  render();
  openFeedback(s);
}

// Einheit aus dem Verlauf wiederholen: gleiche Übungen, Sätze und Wdh.-Bereiche, Gewichte nach aktuellem Stand
function repeatSession(id) {
  const old = data.sessions.find((x) => x.id === id);
  if (!old) return;
  if (data.active) { toast('Schließe zuerst die laufende Einheit ab oder verwirf sie.'); return; }
  const { week, deload } = blockInfo(data);
  const reentry = isStrengthTpl(old.template) && reentryStep(data) > 0;
  const blocks = old.blocks.map((b) => ({
    type: b.type, title: b.title,
    items: b.items.map((it) => {
      const ex = EX[it.exId];
      if (!ex) return null;
      const tracked = ex.cat === 'strength' || ex.cat === 'power';
      const n = tracked ? Math.max(1, it.planned || 0, it.sets.length || (it.main ? 3 : 2)) : 0; // geplante Satzzahl
      const ni = makeItem(data, ex, reentry ? Math.min(n, REENTRY_SETS) : n, { lo: it.lo, hi: it.hi, main: it.main, rest: it.rest, deload, reentry });
      if (it.presc) ni.presc = it.presc;
      ['slotKey', 'prio', 'ss'].forEach((k) => { if (it[k] != null) ni[k] = it[k]; });
      return ni;
    }).filter(Boolean),
  })).filter((b) => b.items.length);
  const s = {
    id: uid(), date: todayISO(), template: old.template, title: old.title, week, deload, ...(reentry ? { reentry } : {}),
    source: 'repeat', repeatOf: old.id, equipment: [...(old.equipment || [])], status: 'active', startedAt: Date.now(),
    note: `Wiederholung der Einheit vom ${fmtDate(old.date)} – Gewichte nach deinem aktuellen Stand${deload ? ' (Deload: weniger Gewicht)' : ''}.${reentry ? ` ${reentryNote(reentryStep(data))}` : ''}`,
    blocks,
  };
  s.estMin = estimateMinutes(s);
  data.active = s;
  todayTpl = null;
  persist();
  keepAwake(true);
  setView('today');
  toast('Einheit übernommen – viel Erfolg!');
}

// ---------- Rekorde & Umfrage nach dem Training ----------
const kgTxt = (v) => num(Math.round(v * 10) / 10);
const paceTxt = (p) => `${Math.floor(p)}:${String(Math.round((p % 1) * 60)).padStart(2, '0')} min/km`;
function recordText(r) {
  const name = r.exId ? EX[r.exId]?.name || r.exId : '';
  const repTxt = (n, w) => `${n} ${EX[r.exId]?.unit === 's' ? 's' : 'Wdh.'}${w > 0 ? ` mit +${kgTxt(w)} kg` : ''}`;
  if (r.kind === 'reps') return { name, text: `${repTxt(r.r, r.w)} (vorher ${repTxt(r.prevR, r.prevW)})` };
  if (r.kind === '1rm' && r.bw) return { name, text: `${repTxt(r.r, r.w)} – neue Bestleistung` }; // ältere Einträge
  if (r.kind === '1rm') return { name, text: `1RM ca. ${kgTxt(r.value)} kg (+${kgTxt(r.value - r.prev)} kg) · ${kgTxt(r.w)} kg × ${r.r}` };
  if (r.kind === 'weight') return { name, text: `schwerster Satz ${r.bw ? '+' : ''}${kgTxt(r.value)} kg (vorher ${r.bw && !r.prev ? 'ohne Zusatzgewicht' : `${r.bw ? '+' : ''}${kgTxt(r.prev)} kg`})` };
  if (r.kind === 'distance') return { name: 'Längster Lauf', text: `${kgTxt(r.value)} km (vorher ${kgTxt(r.prev)} km)` };
  return { name: 'Schnellste Pace', text: `${paceTxt(r.value)} (vorher ${paceTxt(r.prev)})` };
}

let fbDraft = null;
function openFeedback(s) {
  fbDraft = { sid: s.id, liked: '', pain: [], strain: [], joint: false, muscle: false, dislikes: [], note: '' };
  feedbackModal();
}

function feedbackModal() {
  const s = data.sessions.find((x) => x.id === fbDraft.sid);
  if (!s) return;
  const f = fbDraft;
  const recs = shownRecords(s);
  const chips = (key, opts) => `<div class="chips">${opts.map(([v, l]) => `<button class="chip ${f[key] === v ? 'on' : ''}" data-action="fb" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const exs = [...new Set(s.blocks.filter((b) => b.type === 'strength' || b.type === 'power').flatMap((b) => b.items.map((i) => i.exId)))];
  openModal(`
    ${recs.length ? '<div class="confetti" aria-hidden="true">' + Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.12}s;background:var(--${['lav', 'mint', 'pink', 'sky', 'butter'][i % 5]})"></i>`).join('') + '</div>' : ''}
    <h2>Geschafft!</h2>
    <p class="muted">${esc(s.title)} · ${sessionSummary(s)}</p>
    ${recs.length ? `<div class="pr-box"><div class="pr-title">🏆 ${recs.length === 1 ? 'Neuer Rekord!' : `${recs.length} neue Rekorde!`}</div>${recs.map((r) => { const t = recordText(r); return `<div class="pr-row"><b>${esc(t.name)}</b><span>${esc(t.text)}</span></div>`; }).join('')}</div>` : ''}
    <div class="label mt">Hat dir das Training gefallen?</div>
    ${chips('liked', [['yes', 'Ja'], ['meh', 'Geht so'], ['no', 'Nein']])}
    ${(f.liked === 'no' || f.liked === 'meh') && exs.length ? `<div class="label">Welche Übungen magst du nicht? <span class="muted small">(werden künftig ersetzt)</span></div>
      <div class="chips">${exs.map((id) => `<button class="chip small ${f.dislikes.includes(id) ? 'on' : ''}" data-action="fb-dislike" data-id="${id}">${esc(EX[id]?.name || id)}</button>`).join('')}</div>` : ''}
    <div class="label">Beschwerden?</div>
    <div class="chips">
      <button class="chip ${!f.joint && !f.muscle ? 'on' : ''}" data-action="fb-pain" data-id="none">Keine</button>
      <button class="chip ${f.joint ? 'on' : ''}" data-action="fb-kind" data-k="joint">Gelenk</button>
      <button class="chip ${f.muscle ? 'on' : ''}" data-action="fb-kind" data-k="muscle">Muskel</button>
    </div>
    ${f.joint ? `<div class="label">Welches Gelenk?</div>
    <div class="chips">${Object.entries(PAIN_NAME).map(([k, l]) => `<button class="chip small ${f.pain.includes(k) ? 'on' : ''}" data-action="fb-pain" data-id="${k}">${l}</button>`).join('')}</div>` : ''}
    ${f.muscle ? `<div class="label">Welcher Muskel?</div>
    <div class="chips">${Object.entries(MUSCLE_NAME).map(([k, l]) => `<button class="chip small ${f.strain.includes(k) ? 'on' : ''}" data-action="fb-strain" data-id="${k}">${l}</button>`).join('')}</div>
    <p class="muted small">Für plötzliches Ziehen oder Stechen, z. B. eine Zerrung. Muskelkater gibst du vor dem nächsten Training unter „Wie fühlst du dich heute?“ an.</p>` : ''}
    <label class="field"><span>Notiz (optional)</span><textarea class="in wide" id="fb-note" rows="2" placeholder="z. B. Kniebeuge lief super, Schulter zwickt bei Überkopf">${esc(f.note)}</textarea></label>
    ${claudeHint('Steht im Verlauf als Tagebuch; beim Wochen-Check mit Claude wird sie zusätzlich berücksichtigt.')}
    <button class="btn primary" data-action="fb-save">Speichern</button>
    <button class="btn ghost" data-action="fb-skip">Überspringen</button>`);
}

function saveFeedback() {
  const s = data.sessions.find((x) => x.id === fbDraft.sid);
  if (s) {
    const { liked, pain, strain, joint, muscle, dislikes, note } = fbDraft;
    s.feedback = { liked, pain: joint ? [...pain] : [], strain: muscle ? [...strain] : [], dislikes: [...dislikes], note: note.trim(), at: todayISO() };
    data.dislikes = [...new Set([...(data.dislikes || []), ...dislikes])];
    persist();
  }
  fbDraft = null;
  closeModal();
  toast('Danke! Die nächsten Einheiten berücksichtigen deine Rückmeldung.');
  render();
}

// ---------- Pausen-Timer ----------
let timer = null;
function startTimer(sec) {
  timer = { end: Date.now() + sec * 1000, total: sec };
  clearInterval(startTimer._iv);
  startTimer._iv = setInterval(tick, 250);
  tick();
}
function stopTimer() { timer = null; clearInterval(startTimer._iv); renderTimer(); }
function tick() {
  if (!timer) return;
  if (Date.now() >= timer.end) { beep(); stopTimer(); toast('Pause vorbei – nächster Satz!', 2500); return; }
  renderTimer();
}
function renderTimer() {
  const t = $('#timer');
  if (!timer || !data.active) { t.hidden = true; return; }
  const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  t.hidden = false;
  $('#timer-val').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('#timer-bar').style.width = `${(left / timer.total) * 100}%`;
}
let audioCtx = null;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((d) => {
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.2, audioCtx.currentTime + d);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + d + 0.2);
      o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 0.2);
    });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch (e) { /* kein Audio */ }
}
function audioUnlock() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* kein Audio */ }
}
function tone(freq, dur = 0.15, delay = 0, vol = 0.25) {
  try {
    audioUnlock();
    const t0 = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.start(t0); o.stop(t0 + dur);
  } catch (e) { /* kein Audio */ }
}

// ---------- Intervall-Uhr ----------
// Zeigt Belastungs- und Pausenzeiten groß an, piept 3-2-1 vor jedem Wechsel und hakt die Übung am Ende ab.
let ivc = null;
const mmss = (sec) => { const v = Math.max(0, Math.ceil(sec)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
function ivEl() {
  let el = document.getElementById('ivclock');
  if (!el) { el = document.createElement('div'); el.id = 'ivclock'; el.className = 'ivclock'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Intervall-Uhr'); document.body.appendChild(el); }
  return el;
}
function ivOpen(bi, ii) {
  const it = data.active.blocks[bi].items[ii]; const ex = EX[it.exId];
  if (!ex || !ex.iv) return;
  stopTimer();
  ivc = { bi, ii, uid: it.uid, ex, iv: ex.iv, rounds: ex.iv.rounds, sets: ex.iv.sets || 1, phases: null, idx: 0, end: 0, paused: null, beeped: -1, done: false };
  ivRender();
}
const ivTotalSec = (c, from = 0) => (c.phases || intervalPhases(c.iv, c.rounds, c.sets)).slice(from).reduce((a, p) => a + p.sec, 0);
function ivStart() {
  audioUnlock();
  ivc.phases = intervalPhases(ivc.iv, ivc.rounds, ivc.sets);
  ivc.idx = 0; ivc.end = Date.now() + ivc.phases[0].sec * 1000; ivc.startedAt = Date.now();
  ivSignal(ivc.phases[0].kind);
  clearInterval(ivOpen._iv); ivOpen._iv = setInterval(ivTick, 200);
  ivRender();
}
function ivSignal(kind) {
  if (kind === 'work') { tone(1046, 0.18); tone(1318, 0.3, 0.2); } else tone(523, 0.45);
  if (navigator.vibrate) navigator.vibrate(kind === 'work' ? [150, 80, 150] : 300);
}
function ivTick() {
  if (!ivc || !ivc.phases || ivc.paused != null || ivc.done) return;
  const left = (ivc.end - Date.now()) / 1000;
  const s3 = Math.ceil(left);
  if (s3 >= 1 && s3 <= 3 && ivc.beeped !== s3 && ivc.phases[ivc.idx].sec > 5) { ivc.beeped = s3; tone(784, 0.1); }
  if (left <= 0) ivNext(); else ivRenderTime();
}
function ivNext() {
  ivc.idx++; ivc.beeped = -1;
  if (ivc.idx >= ivc.phases.length) { ivDone(); return; }
  const p = ivc.phases[ivc.idx];
  ivc.end = Date.now() + p.sec * 1000;
  ivSignal(p.kind);
  ivRender();
}
function ivDone() {
  clearInterval(ivOpen._iv);
  ivc.done = true;
  const it = data.active && data.active.blocks[ivc.bi]?.items[ivc.ii];
  if (it && it.uid === ivc.uid) {
    it.done = true;
    if (it.run && !(parseFloat(String(it.run.min).replace(',', '.')) > 0)) it.run.min = String(Math.round((Date.now() - ivc.startedAt) / 60000));
    if (EX[it.exId]?.cat === 'conditioning' && !(condLog(it).min > 0)) it.cond = { m: '', ...(it.cond || {}), min: String(Math.max(1, Math.round((Date.now() - ivc.startedAt) / 60000))) };
    persist();
  }
  tone(784, 0.15); tone(988, 0.15, 0.18); tone(1318, 0.4, 0.36);
  ivRender();
}
function ivClose() { clearInterval(ivOpen._iv); ivc = null; const el = document.getElementById('ivclock'); if (el) el.remove(); render(); }
function ivRenderTime() {
  const p = ivc.phases[ivc.idx];
  const left = ivc.paused != null ? ivc.paused / 1000 : (ivc.end - Date.now()) / 1000;
  const t = document.getElementById('ivc-time'); if (t) t.textContent = mmss(left);
  const b = document.getElementById('ivc-bar'); if (b) b.style.width = `${Math.max(0, Math.min(100, (left / p.sec) * 100))}%`;
  const tot = document.getElementById('ivc-total'); if (tot) tot.textContent = `Gesamt noch ${mmss(left + ivTotalSec(ivc, ivc.idx + 1))}`;
}
function ivRender() {
  const el = ivEl();
  const c = ivc; const iv = c.iv;
  if (c.done) {
    el.className = 'ivclock ivc-done';
    el.innerHTML = `<div class="ivc-inner"><div class="ivc-label">Geschafft!</div><p class="ivc-sub">${esc(c.ex.name)} ist abgehakt${c.ex.cat === 'run' ? ' – trag noch die Strecke ein' : ''}.</p><button class="btn primary" data-action="iv-close">Schließen</button></div>`;
    return;
  }
  if (!c.phases) {
    const parts = [iv.warm ? `${mmss(iv.warm)} Einlaufen` : '', `${c.sets > 1 ? `${c.sets} × ` : ''}${c.rounds} × ${mmss(iv.work)} ${iv.workLabel && iv.work <= 60 && iv.rest === 0 ? '(EMOM)' : 'Belastung'}`, iv.rest ? `${mmss(iv.rest)} Pause` : '', c.sets > 1 ? `${mmss(iv.setRest || iv.rest)} Serienpause` : '', iv.cool ? `${mmss(iv.cool)} Auslaufen` : ''].filter(Boolean);
    el.className = 'ivclock ivc-setup';
    el.innerHTML = `<div class="ivc-inner">
      <div class="ivc-title">${esc(c.ex.name)}</div>
      <p class="ivc-sub">${esc(parts.join(' · '))}</p>
      <div class="ivc-cfg"><span>Runden</span><button class="chip" data-action="iv-rounds" data-d="-1" aria-label="Weniger Runden">−</button><strong>${c.rounds}</strong><button class="chip" data-action="iv-rounds" data-d="1" aria-label="Mehr Runden">+</button></div>
      ${iv.sets ? `<div class="ivc-cfg"><span>Serien</span><button class="chip" data-action="iv-sets" data-d="-1" aria-label="Weniger Serien">−</button><strong>${c.sets}</strong><button class="chip" data-action="iv-sets" data-d="1" aria-label="Mehr Serien">+</button></div>` : ''}
      <p class="ivc-sub">Dauer ca. ${Math.round(ivTotalSec(c) / 60)} min · Signalton 3-2-1 vor jedem Wechsel</p>
      ${hrPlan(c.ex.id) ? `<p class="ivc-sub"><b>Zielpuls</b> ${esc(hrSummary(data.profile, c.ex.id))}<br><span class="ivc-small">${esc(hrBase(data.profile).name)} – ändern unter Mehr → Pulszonen</span></p>` : ''}
      <button class="btn primary" data-action="iv-start">Start</button>
      <button class="btn ghost" data-action="iv-close">Abbrechen</button>
    </div>`;
    return;
  }
  const p = c.phases[c.idx]; const nx = c.phases[c.idx + 1];
  el.className = `ivclock ivc-${p.kind}`;
  el.innerHTML = `<div class="ivc-inner">
    <div class="ivc-title">${esc(c.ex.name)}</div>
    <div class="ivc-label">${esc(p.label)}</div>
    ${(() => { const pl = hrPlan(c.ex.id); const z = pl && (pl[p.kind] || pl.all); const r = z && hrRange(data.profile, z); return r ? `<div class="ivc-hr">Zielpuls <b>${r.text}</b>${r.lag ? ' · Puls hinkt nach, Tempo zählt' : ''}</div>` : ''; })()}
    <div class="ivc-time" id="ivc-time">${mmss(p.sec)}</div>
    ${p.round ? `<div class="ivc-round">Runde ${p.round}/${p.rounds}${p.sets > 1 ? ` · Serie ${p.set}/${p.sets}` : ''}</div>` : '<div class="ivc-round">&nbsp;</div>'}
    <div class="ivc-bar"><div id="ivc-bar"></div></div>
    <div class="ivc-next">${nx ? `Danach: ${esc(nx.label)} ${mmss(nx.sec)}` : 'Letzte Phase'}</div>
    <div class="ivc-btns">
      <button class="btn" data-action="iv-pause">${c.paused != null ? 'Weiter' : 'Pause'}</button>
      <button class="btn" data-action="iv-skip">Nächste ›</button>
    </div>
    <button class="btn ghost" data-action="iv-stop">Beenden</button>
    <div class="ivc-total" id="ivc-total"></div>
  </div>`;
  ivRenderTime();
}

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* optional */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && data.active) keepAwake(true); });

// ---------- Modals ----------
function openModal(html) {
  $('#modal-body').innerHTML = html;
  $('#modal').hidden = false;
}
function closeModal() { $('#modal').hidden = true; $('#modal-body').innerHTML = ''; }

function videoModal(exId) {
  const ex = EX[exId];
  const vid = youtubeId(data.videos[exId]);
  openModal(`
    <h2>${esc(ex.name)}</h2>
    ${vid ? `<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${vid}?playsinline=1&rel=0" title="${esc(ex.name)}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`
      : `<p class="muted">Noch kein Video gespeichert. Such dir ein gutes Technik-Video und speichere den Link, dann läuft es künftig direkt hier.</p>`}
    <a class="btn" href="${videoSearchUrl(ex)}" target="_blank" rel="noopener">${vid ? 'Andere Videos auf YouTube' : 'Videos auf YouTube suchen'}</a>
    <div class="label mt">Technik</div>
    <ul class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <div class="label mt">Eigenes Video (YouTube-Link)</div>
    <div class="row">
      <input id="vid-url" class="in wide" placeholder="https://youtu.be/…" value="${esc(data.videos[exId] || '')}">
      <button class="btn small" data-action="save-video" data-ex="${exId}">Speichern</button>
    </div>
    <button class="btn ghost mt" data-action="close">Schließen</button>`);
}

// Erklärung der Trainingseinheiten (Mehr → Trainingseinheiten erklärt); sec öffnet einen Abschnitt direkt
function guideModal(sec = 'aufbau') {
  const pf = painFocus(data);
  const sfNow = strainFocus(data);
  const rir = goalRir(data);
  const part = (id, title, body) => `<details class="guide" data-sec="${id}" ${id === sec ? 'open' : ''}><summary>${title}</summary><div class="guide-body">${body}</div></details>`;
  openModal(`
    <h2>Trainingseinheiten erklärt</h2>
    ${part('aufbau', 'Aufbau einer Einheit', `
      <ol>
        <li><b>Aufwärmen</b> – einfach abhaken.</li>
        <li><b>Schnellkraft</b> – solange du frisch bist: maximal schnell, volle Pausen.</li>
        <li><b>Ausgleich</b> – nur bei Beschwerden.</li>
        <li><b>Kraft</b> – erst die Hauptübungen, dann Ergänzungen.</li>
        <li><b>Ausdauer</b> – am Ende.</li>
        <li><b>Cool-down</b> – Dehnen.</li>
      </ol>`)}
    ${part('timing', 'Tempo &amp; Pausen', `
      <p><b>Tempo</b> „3&nbsp;s ablassen – 1&nbsp;s Pause – 1&nbsp;s zurück“: Gewicht 3 s runter, unten 1 s halten, 1 s hoch. <b>Explosiv</b> = so schnell wie möglich.</p>
      <p>Woche 1–2 langsamer für die Technik, Woche 3–4 zügiger, im Deload ruhig.</p>
      <p><b>Pausen</b> starten beim Abhaken automatisch: Hauptübungen 3 min, Schnellkraft 2 min, sonst meist 90 s.</p>
      <p><b>Zu wenig Zeit?</b> Erst Supersätze, dann fallen Ergänzungen weg. Hauptübungen bleiben.</p>`)}
    ${part('supersatz', 'Supersätze A1 / A2', `
      <p><b>Gleicher Buchstabe = ein Paar.</b> Im Wechsel:</p>
      <p class="guide-now">A1 → Pause → A2 → Pause → A1 … bis alle Sätze fertig sind. Dann B1/B2.</p>
      <p>Ein Muskel erholt sich, während der Gegenspieler arbeitet: gleiche Wirkung, weniger Zeit. Nie bei Beinen, Sprüngen oder schweren Kraftsätzen.</p>`)}
    ${part('ausgleich', 'Gelenkbeschwerden', `
      ${pf.length ? `<p class="guide-now">Aktuell: ${pf.map((f) => `<b>${esc(PAIN_NAME[f.region])}</b> (${f.permanent ? 'dauerhaft' : `bis ${fmtDate(f.until)}`})`).join(', ')}</p>` : ''}
      <p>Nach gemeldeten Beschwerden 4 Wochen lang (oder bis „wieder gut“), bei Problemzonen im Profil immer: Stabilisation vor dem Krafttraining, Mobilität im Aufwärmen, Dehnen im Cool-down.</p>
      <p><b>Schmerz-Regel:</b> Bis 3–5 von 10 ist okay, wenn es bis zum nächsten Morgen abklingt. Sonst Gewicht reduzieren oder Übung tauschen. Bei anhaltenden oder starken Schmerzen zum Arzt.</p>`)}
    ${part('muskel', 'Zerrung &amp; Muskelkater', `
      ${sfNow.length ? `<p class="guide-now">Aktuell: ${sfNow.map((f) => `<b>${esc(MUSCLE_NAME[f.muscle])}</b> (${f.phase < 3 ? `Woche ${f.phase}` : 'ab Woche 3'})`).join(', ')}</p>` : ''}
      <p><b>Zerrung</b> (plötzliches Ziehen oder Stechen) – nach dem Training unter „Muskel“ melden:</p>
      <ul>
        <li><b>Woche 1:</b> Übungen für den Muskel werden ersetzt, nicht dehnen, dafür eine sanfte Halteübung.</li>
        <li><b>Woche 2:</b> die Übungen kommen mit −30&nbsp;% Gewicht zurück.</li>
        <li><b>Ab Woche 3:</b> wieder normal – erst jetzt auch Sprints, Sprünge und Nordic Curls.</li>
      </ul>
      <p>Schmerz bis 4 von 10 ist okay. Bluterguss, Delle im Muskel oder Schmerzen beim Gehen: zum Arzt.</p>
      <p><b>Muskelkater</b> – vor dem Training unter „Wie fühlst du dich heute?“ angeben: bis morgen 1 Satz weniger und ruhiges Ablassen für diese Muskeln. Lockere Bewegung hilft.</p>`)}
    ${part('fortschritt', 'Gewicht &amp; Fortschritt', `
      <ul>
        <li><b>3 × 8–12 Wdh.</b> = 3 Sätze à 8–12 Wiederholungen. <b>Richtwert</b> = vorgeschlagenes Gewicht (Medizinball: Ballgewicht).</li>
        <li>Jeden Satz mit ca. ${rir} Wdh. Reserve beenden.</li>
        <li>Alle Sätze am oberen Ende → nächstes Mal mehr Gewicht.</li>
        <li>Alle 5 Wochen Deload: weniger Sätze, −10&nbsp;% Gewicht.</li>
      </ul>`)}
    <button class="btn ghost mt" data-action="close">Schließen</button>`);
  const open = $(`#modal-body details[data-sec="${sec}"]`);
  if (open && sec !== 'aufbau') setTimeout(() => open.scrollIntoView({ block: 'start' }), 0);
}

function swapModal(bi, ii) {
  const s = data.active;
  const it = s.blocks[bi].items[ii];
  const used = s.blocks.flatMap((b) => b.items).map((x) => x.exId);
  const alts = alternatives(it.exId, s.equipment, used);
  openModal(`
    <h2>Übung tauschen</h2>
    <p class="muted">Statt <strong>${esc(EX[it.exId].name)}</strong>:</p>
    ${alts.length ? `<div class="list">${alts.map((a) => `<button class="list-item" data-action="do-swap" data-b="${bi}" data-i="${ii}" data-ex="${a.id}"><strong>${esc(a.name)}</strong><span class="muted small">${a.reps[0]}–${a.reps[1]} Wdh.${isStagnating(data, a.id) ? ' · stagniert' : ''}</span></button>`).join('')}</div>`
      : '<p>Keine Alternative mit deinem heutigen Equipment.</p>'}
    <button class="btn ghost mt" data-action="close">Abbrechen</button>`);
}

// ---------- Version & Update ----------
const APP_FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/design-d.css', 'js/app.js', 'js/store.js', 'js/engine.js', 'js/exercises.js', 'js/coach.js', 'js/charts.js', 'js/goals.js', 'js/demo.js', 'js/health.js', 'trailer.html', 'sw.js'];

async function fillVersion() {
  const el = document.getElementById('app-version');
  if (!el) return;
  let v = 0;
  try { (await caches.keys()).forEach((k) => { const m = /^athletik-v(\d+)$/.exec(k); if (m) v = Math.max(v, +m[1]); }); } catch (e) { /* kein Cache */ }
  el.textContent = v ? `Version ${v}` : 'Version unbekannt';
}

// Notfall-Knopf: Offline-Speicher leeren, alle App-Dateien frisch vom Server holen, neu laden.
// Trainingsdaten (localStorage) bleiben unberührt.
async function forceUpdate() {
  if (!confirm('App-Dateien neu vom Server laden? Deine Trainingsdaten bleiben erhalten.')) return;
  toast('Lade neue Version …', 8000);
  try {
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    for (const k of await caches.keys()) await caches.delete(k);
    await Promise.all(APP_FILES.map((u) => fetch(u, { cache: 'reload' }).catch(() => null)));
  } catch (e) { /* trotzdem neu laden */ }
  location.reload();
}

// ---------- Intro-Trailer ----------
function introSeen() { try { return localStorage.getItem('athletik.introSeen') === '1'; } catch (e) { return true; } }

function showIntro(then) {
  const ov = document.createElement('div');
  ov.className = 'intro';
  ov.innerHTML = '<iframe src="trailer.html?embed=1" title="Intro-Trailer"></iframe><button class="intro-skip">Überspringen ›</button>';
  document.body.appendChild(ov);
  const done = () => {
    window.removeEventListener('message', onMsg);
    ov.remove();
    try { localStorage.setItem('athletik.introSeen', '1'); } catch (e) { /* optional */ }
    if (then) then();
  };
  const onMsg = (e) => { if (e.origin === location.origin && e.data && e.data.type === 'trailer-end') done(); };
  window.addEventListener('message', onMsg);
  ov.querySelector('.intro-skip').addEventListener('click', done);
}

// ---------- Einrichtung: Profil & Home-Gym ----------
let setupDraft = null;
const ACCENTS = [
  { id: 'lavender', name: 'Lavendel', a: '#c7b8ff', b: '#ffb8d2' },
  { id: 'mint', name: 'Mint', a: '#a7ecc9', b: '#acd8ff' },
  { id: 'sky', name: 'Himmelblau', a: '#acd8ff', b: '#c7b8ff' },
  { id: 'rose', name: 'Rosa', a: '#ffb8d2', b: '#ffc6a5' },
  { id: 'butter', name: 'Butter', a: '#ffe59c', b: '#ffc6a5' },
];

function setAccent(id) {
  if (!ACCENTS.some((c) => c.id === id)) id = 'lavender';
  data.settings.accent = id;
  if (id === 'lavender') document.documentElement.removeAttribute('data-accent');
  else document.documentElement.setAttribute('data-accent', id);
  try { localStorage.setItem('athletik.accent', id); } catch (e) { /* optional */ }
  persist();
}

// Freitext-Felder, die nur Claude auswertet: ohne API-Key kurzer Hinweis (Eingaben bleiben gespeichert)
function claudeHint(text = 'Wird beim Wochen-Check mit Claude berücksichtigt.') {
  return `<p class="muted small claude-hint">${esc(text)}</p>`;
}

// Pulszonen: Max- und Ruhepuls eintragen, Bereiche ansehen
function renderHrSettings() {
  const p = data.profile;
  const b = hrBase(p);
  const field = (k, label, ph) => `<label class="field"><span>${label}</span><input class="in" data-prof="${k}" inputmode="numeric" placeholder="${ph}" value="${esc(p[k] || '')}"></label>`;
  return `<section class="card">
    <div class="label">Pulszonen</div>
    <div class="grid2">${field('hrMax', 'Max-Puls', `geschätzt ${Math.round(208 - 0.7 * (Number(p.age) || 30))}`)}${field('hrRest', 'Ruhepuls (optional)', 'z. B. 50')}</div>
    <div class="hr-table">${['recovery', 'easy', 'tempo', 'interval'].map((z) => { const r = hrRange(p, z); return `<div><span>${esc(HR_ZONES[z].name)}</span><b>${r.text}</b></div>`; }).join('')}</div>
    <p class="muted small">${b.estimated ? 'Max-Puls aus dem Alter geschätzt (±10 Schläge) – gemessen ist genauer.' : `Berechnung: ${esc(b.name)}.`} Bei kurzen Intervallen zählt das Tempo, der Puls hinkt hinterher.</p>
    <details class="more"><summary>So misst du Max- und Ruhepuls</summary>
      <p class="muted small"><b>Max-Puls:</b> nach gutem Aufwärmen 3 min zügig, dann 1–2 min so schnell wie möglich (am besten bergauf) – der höchste Wert von Uhr oder Brustgurt. <b>Ruhepuls:</b> morgens nach dem Aufwachen im Liegen, Mittel aus 3 Tagen.</p>
    </details>
  </section>`;
}

// Niveau-Auswahl (Dropdown); die Stufe bestimmt die Start-Richtwerte in kg
function levelSelect(attr, cur, sex) {
  return `<select class="in wide" ${attr}>${LEVELS.map((l) => `<option value="${l.id}" ${cur === l.id ? 'selected' : ''}>${esc(l.name)} – ${esc(levelHint(l, sex))}</option>`).join('')}</select>
    <p class="muted small">1 Wiederholung Kniebeuge im Verhältnis zum Körpergewicht (KG). Grob reicht – danach rechnet die App mit deinen eingetragenen Gewichten.</p>`;
}

// Wochentag-Auswahl für den festen Spieltag (Werte = getDay(), Anzeige Mo–So)
function matchDaySelect(attr, cur) {
  const opts = [1, 2, 3, 4, 5, 6, 0].map((d) => `<option value="${d}" ${String(cur) === String(d) ? 'selected' : ''}>${WEEKDAYS[d]}</option>`).join('');
  return `<select class="in" ${attr}><option value="" ${cur === '' || cur == null ? 'selected' : ''}>Kein fester Spieltag</option>${opts}</select>`;
}

function openSetup() {
  const p = data.profile;
  setupDraft = {
    age: p.setup ? p.age : '', weight: p.setup ? p.weight : '', sex: p.sex || '', level: levelOf(p).id,
    goal: p.goal || 'muscle', goalDate: p.goalDate || '', goalWeight: p.goalWeight || '',
    sport: p.sport || 'football', season: p.season || 'saison', matchDay: p.matchDay ?? '',
    days: p.days, duration: p.duration, notes: p.notes || '',
    homeGym: [...(data.homeGym || [])], homeMaxDb: p.homeMaxDb || '', zones: [...(p.zones || [])],
  };
  setupModal();
}

function setupModal() {
  const s = setupDraft;
  const chips = (action, values, cur, fmt = (v) => v) => values.map((v) => `<button class="chip small ${String(cur) === String(v) ? 'on' : ''}" data-action="${action}" data-v="${v}">${esc(fmt(v))}</button>`).join('');
  openModal(`
    <h2>Profil & Home-Gym</h2>
    <p class="muted small">Damit Plan und Claude zu dir passen. Alles bleibt nur auf diesem Gerät.</p>
    <div class="label">1. Dein Trainingsziel</div>
    <div class="chips">${GOALS.map((g) => `<button class="chip ${s.goal === g.id ? 'on' : ''}" data-action="su-goal" data-v="${g.id}">${esc(g.name)}</button>`).join('')}</div>
    <p class="muted small">${esc(GOAL[s.goal].desc)}</p>
    ${GOAL[s.goal].race ? `<label class="field"><span>Wettkampfdatum (optional)</span><input type="date" class="in" data-su="goalDate" min="${todayISO()}" value="${esc(s.goalDate)}"></label>` : ''}
    ${GOAL[s.goal].weightGoal ? `<label class="field"><span>Zielgewicht in kg (optional)</span><input class="in" data-su="goalWeight" inputmode="decimal" placeholder="z. B. 85" value="${esc(s.goalWeight)}"></label>` : ''}
    ${s.goal === 'sport' ? `
      <div class="label">Sportart</div>
      <div class="chips">${SPORTS.map((x) => `<button class="chip small ${s.sport === x.id ? 'on' : ''}" data-action="su-sport" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
      <p class="muted small">${esc(SPORT[s.sport].desc)}</p>
      <div class="label">Saisonphase</div>
      <div class="chips">${SEASONS.map((x) => `<button class="chip small ${s.season === x.id ? 'on' : ''}" data-action="su-season" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
      <p class="muted small">${esc(SEASON[s.season].desc)}</p>
      ${s.season !== 'pause' ? `<label class="field"><span>Fester Spieltag (optional)</span>${matchDaySelect('data-su="matchDay"', s.matchDay)}</label>
      <p class="muted small">Am Tag vor dem Spiel gibt es nur eine kurze Aktivierung, zwei Tage vorher keine schweren Beine, am Spieltag und danach Regeneration.</p>` : ''}
      <p class="muted small">Teamtrainings und Spiele trägst du über „Training nachtragen“ ein (Teamtraining bzw. Spiel / Match) – sie zählen zur Belastung.</p>` : ''}
    <div class="grid2">
      <label class="field"><span>Alter</span><input class="in" data-su="age" inputmode="numeric" value="${esc(s.age)}" placeholder="Jahre"></label>
      <label class="field"><span>Gewicht (kg)</span><input class="in" data-su="weight" inputmode="decimal" value="${esc(s.weight)}" placeholder="kg"></label>
    </div>
    <div class="label">Geschlecht</div>
    <div class="chips">${chips('su-sex', ['männlich', 'weiblich', 'divers'], s.sex)}</div>
    <label class="field"><span>Kraftniveau</span>${levelSelect('data-su="level"', s.level, s.sex)}</label>
    <div class="label">Trainingstage pro Woche</div>
    <div class="chips">${chips('su-days', [2, 3, 4, 5, 6], s.days)}</div>
    <div class="info-box"><span class="rec-star">★</span> <strong>Der Stern</strong> markiert beim Training die empfohlene Einheit für heute. Es gibt keine feste Reihenfolge: Die App schaut, welche Körperregion erholt ist (mind. 48 h), welche Muskeln diese Woche unter Zielvolumen liegen und welche Variante zuletzt dran war. Läufe und nachgetragene Trainings zählen mit. Du kannst jederzeit eine andere Einheit wählen.</div>
    <div class="label">Übliche Dauer</div>
    <div class="chips">${chips('su-dur', [45, 60, 75, 90, 105], s.duration, (v) => `${v} min`)}</div>
    ${GOAL[s.goal].volumeFocus && s.days <= 2 && s.goal !== 'fitness' ? '<p class="muted small">Hinweis: Mit 2 Tagen kommt jeder Muskel auf ca. 6–9 Sätze pro Woche – das wirkt, für optimalen Muskel- bzw. Kraftaufbau sind aber 3–4 Tage besser.</p>' : GOAL[s.goal].volumeFocus && s.duration < 90 && (s.days <= 2 || (s.days <= 3 && s.goal !== 'fitness')) ? '<p class="muted small">Tipp: Bei nur ' + s.days + ' Tagen sind für dieses Ziel 90 min sinnvoll, damit jeder Muskel auf ~10 Sätze pro Woche kommt.</p>' : ''}
    <div class="label">Dauerhafte Problemzonen (optional)</div>
    <div class="chips">${Object.entries(PAIN_NAME).map(([k, l]) => `<button class="chip small ${s.zones.includes(k) ? 'on' : ''}" data-action="su-zone" data-id="${k}">${l}</button>`).join('')}</div>
    <p class="muted small">Für diese Regionen enthält jede Einheit dauerhaft Stabilisations-, Mobilitäts- und Dehnübungen.</p>
    <div class="label mt">Dein Home-Gym</div>
    <p class="muted small">Was hast du zu Hause? Leer lassen, wenn du nur im Studio trainierst.</p>
    <div class="chips">${EQUIPMENT.map((e) => `<button class="chip ${s.homeGym.includes(e.id) ? 'on' : ''}" data-action="su-equip" data-id="${e.id}">${esc(e.name)}</button>`).join('')}</div>
    ${s.homeGym.includes('dumbbell') ? `<label class="field"><span>Schwerste Kurzhantel (kg pro Hand, optional)</span><input class="in" data-su="homeMaxDb" inputmode="decimal" placeholder="z. B. 24" value="${esc(s.homeMaxDb)}"></label>` : ''}
    <button class="btn primary" data-action="su-save">Speichern</button>
    <button class="btn ghost" data-action="close">Später</button>`);
}

function saveSetup() {
  const s = setupDraft;
  const age = parseInt(s.age, 10);
  const kg = parseFloat(String(s.weight).replace(',', '.'));
  if (!(age >= 14 && age <= 90)) { toast('Bitte ein Alter zwischen 14 und 90 eingeben.'); return; }
  if (!(kg > 35 && kg < 250)) { toast('Bitte ein gültiges Gewicht eingeben.'); return; }
  Object.assign(data.profile, { age, weight: kg, sex: s.sex, level: s.level, days: s.days, duration: s.duration, goal: s.goal, sport: s.sport, season: s.season, matchDay: s.matchDay, goalDate: GOAL[s.goal].race ? s.goalDate : '', goalWeight: GOAL[s.goal].weightGoal && parseFloat(String(s.goalWeight).replace(',', '.')) > 0 ? parseFloat(String(s.goalWeight).replace(',', '.')) : '', setup: true });
  setBodyweight({ kg });
  data.homeGym = s.homeGym.length ? [...s.homeGym] : null;
  if (data.location === 'home' && !data.homeGym) data.location = 'gym';
  const mdb = parseFloat(String(s.homeMaxDb).replace(',', '.'));
  data.profile.homeMaxDb = mdb > 0 ? mdb : '';
  data.profile.zones = [...s.zones];
  todayTpl = null;
  persist();
  closeModal();
  setupDraft = null;
  toast('Profil gespeichert.');
  render();
}

// Messung speichern (Standard: heute); leere optionale Werte behalten die Messung des Tages (z. B. Waage morgens, Gewicht später)
function setBodyweight({ kg, muscle = null, fat = null, date = todayISO() }) {
  const prev = data.bodyweight.find((x) => x.date === date) || {};
  const e = { date, kg };
  const m = muscle ?? prev.muscle; const f = fat ?? prev.fat;
  if (m) e.muscle = m;
  if (f) e.fat = f;
  data.bodyweight = data.bodyweight.filter((x) => x.date !== date);
  data.bodyweight.push(e);
  data.bodyweight.sort((a, b) => a.date.localeCompare(b.date));
  if (data.bodyweight[data.bodyweight.length - 1] === e) data.profile.weight = kg;
}

// ---------- Waage über Apple Health (Kurzbefehl „Athletik Waage“ → Zwischenablage) ----------
let healthPending = false;
function importHealth(text) {
  const r = parseHealthText(text, todayISO());
  if (r.error) {
    toast(r.error === 'kg' ? `Gewicht ${fmtW(r.kg)} kg sieht falsch aus – bitte prüfen.` : 'Keine Waagen-Werte in der Zwischenablage. Ist der Kurzbefehl eingerichtet?', 5000);
    return false;
  }
  const prev = data.bodyweight.find((x) => x.date === r.date);
  healthPending = false;
  if (prev && prev.kg === r.kg && (r.fat == null || prev.fat === r.fat)) { toast(`Schon übernommen (${fmtDate(r.date)}).`); render(); return true; }
  setBodyweight({ kg: r.kg, fat: r.fat, date: r.date });
  persist(); render();
  toast(`Übernommen: ${fmtW(r.kg)} kg${r.fat != null ? ` · ${fmtW(r.fat)} % Fett` : ''} (${r.date === todayISO() ? 'heute' : fmtDate(r.date)})`, 4000);
  return true;
}
async function pasteHealth() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('no clipboard');
    importHealth(await navigator.clipboard.readText());
  } catch {
    // Kein Zugriff auf die Zwischenablage → von Hand einfügen
    openModal(`<h2>Waagen-Werte einfügen</h2>
      <textarea class="in wide" id="health-text" rows="4" placeholder="Hier einfügen …"></textarea>
      <button class="btn primary" data-action="health-apply">Übernehmen</button>
      <button class="btn ghost" data-action="close">Abbrechen</button>`);
  }
}
function healthSetupModal() {
  openModal(`<h2>Waage über Apple Health</h2>
    <p class="muted small">Einmal einrichten. Danach holt „Aus Health“ Gewicht und Körperfett der letzten Messung.</p>
    <ol class="steps">
      <li>In der App deiner Waage (z. B. Withings) die Verbindung zu <b>Apple Health</b> einschalten.</li>
      <li>App <b>Kurzbefehle</b> → <b>+</b> → Name: <b>${SHORTCUT_NAME}</b> (genau so).</li>
      <li>Aktion <b>Health-Proben suchen</b>: Typ <b>Gewicht</b>, sortiert nach <b>Startdatum</b>, <b>Neueste zuerst</b>, Limit <b>1</b>.</li>
      <li>Dieselbe Aktion noch einmal mit Typ <b>Körperfettanteil</b> (weglassen, wenn deine Waage kein Fett misst).</li>
      <li>Aktion <b>Text</b> mit drei Zeilen, Variablen über die Leiste über der Tastatur:<br><code>Gewicht:</code> Health-Proben → Wert<br><code>Fett:</code> Health-Proben 2 → Wert<br><code>Datum:</code> Health-Proben → Startdatum</li>
      <li>Aktion <b>In Zwischenablage kopieren</b>.</li>
    </ol>
    <p class="muted small">Dann hier „Aus Health“ tippen, zurück zu Athletik wechseln und „Einfügen“ tippen. Du kannst den Kurzbefehl auch direkt starten (z. B. als Widget) und danach hier einfügen. Muskelmasse gibt es in Apple Health nicht, die trägst du weiter selbst ein.</p>
    <button class="btn ghost" data-action="close">Schließen</button>`);
}

// ---------- Training nachtragen ----------
let actDraft = null;
const INT_HELP = {
  leicht: 'Locker – Unterhaltung problemlos möglich (RPE 2–4)',
  mittel: 'Fordernd – Reden nur in kurzen Sätzen (RPE 5–6)',
  hart: 'Sehr anstrengend – kaum Reden möglich (RPE 7–10)',
};

// Krafttraining: Anstrengung über Wdh. in Reserve statt Sprechtest
const INT_HELP_STRENGTH = {
  leicht: 'Locker – noch viele Wdh. in Reserve (RPE 2–4)',
  mittel: 'Fordernd – ca. 3–4 Wdh. in Reserve (RPE 5–6)',
  hart: 'Sehr anstrengend – bis kurz vor Schluss (RPE 7–10)',
};
const LOG_REGIONS = [['lower', 'Unterkörper'], ['upper', 'Oberkörper'], ['full', 'Ganzkörper']];
const LOG_REGION_NAME = Object.fromEntries(LOG_REGIONS);
const LOWER_MS = ['quadrizeps', 'beinbeuger', 'gesaess', 'waden'];
// Körperbereich einer Übung (Sprünge ohne Hauptmuskel: nach den beteiligten Muskeln; reine Rumpfübungen passen überall)
const exRegion = (ex) => { const ms = ex.prim.length ? ex.prim : ex.sec; return ms.some((m) => LOWER_MS.includes(m)) ? 'lower' : ms.length && ms.every((m) => m === 'bauch') ? 'core' : 'upper'; };
const loggable = (ex) => ex.cat === 'strength' || ex.cat === 'power';
const sessionFocus = (s) => (s.logged ? s.region : TEMPLATES[s.template]?.focus);
const hasSets = (s) => s.blocks.some((b) => b.items.some((it) => (it.sets || []).some((x) => x.done)));
const pNum = (v) => parseFloat(String(v ?? '').replace(',', '.'));
const loggedSummary = (s) => `${s.minutes} min · ${s.intensity}${hasSets(s) ? ` · ${plural(countSets(s), 'Satz', 'Sätze')}` : ''} · nachgetragen`;

function newActivity() {
  actDraft = { type: 'jogging', date: todayISO(), minutes: 45, intensity: 'mittel', km: '', note: '', region: '', exs: [] };
  activityModal();
}

// Letzte Leistung einer Übung vor dem Datum des Eintrags (ohne die gerade bearbeitete Einheit)
const prevPerf = (exId) => performances(data, exId).find((x) => x.sid !== actDraft.id && x.date <= actDraft.date) || null;

// Letzte Kraft-Einheit desselben Körperbereichs (Plan oder nachgetragen) als Vorlage
function lastStrengthOf(region, exceptId) {
  return [...data.sessions].reverse().find((s) => s.id !== exceptId && sessionFocus(s) === region && !['RUN', 'HYX', 'REG', 'PRIME'].includes(s.template) && hasSets(s)) || null;
}

function newLogEx(exId) {
  const ex = EX[exId];
  const p = prevPerf(exId);
  const n = p ? Math.min(5, Math.max(2, p.sets.length)) : 3;
  const w = p && hasWeightField(ex) ? Math.max(...p.sets.map((x) => x.w)) : 0;
  return { exId, sets: Array.from({ length: n }, () => ({ w: w > 0 ? fmtW(w) : '', r: '' })) };
}

function logDraftOf(s) {
  return {
    id: s.id, type: 'strength', date: s.date, minutes: s.minutes, intensity: s.intensity, km: '', note: s.note || '', region: s.region,
    exs: s.blocks.flatMap((b) => b.items).map((it) => ({ exId: it.exId, sets: it.sets.map((st) => ({ w: st.w === '' || st.w == null || !Number(st.w) ? '' : fmtW(st.w), r: String(st.r) })) })),
  };
}

function activityModal() {
  const a = actDraft;
  if (a.pick) { pickModal(); return; }
  const def = ACT[a.type];
  const strength = a.type === 'strength';
  const editing = (data.activities || []).some((x) => x.id === a.id) || data.sessions.some((x) => x.logged && x.id === a.id);
  const tpl = strength && a.region && !a.exs.length ? lastStrengthOf(a.region, a.id) : null;
  const sc = $('#modal-body').scrollTop;
  openModal(`
    <h2>${editing ? 'Training bearbeiten' : 'Training nachtragen'}</h2>
    <div class="label">Art</div>
    <div class="chips">${ACTIVITIES.map((x) => `<button class="chip ${x.id === a.type ? 'on' : ''}" data-action="act-type" data-id="${x.id}">${esc(x.name)}</button>`).join('')}</div>
    ${strength ? `<div class="label mt">Was hast du trainiert?</div>
    <div class="seg">${LOG_REGIONS.map(([k, l]) => `<button class="${a.region === k ? 'on' : ''}" data-action="act-region" data-k="${k}">${l}</button>`).join('')}</div>` : ''}
    <div class="grid2">
      <label class="field"><span>Datum</span><input type="date" class="in" id="act-date" max="${todayISO()}" value="${esc(a.date)}"></label>
      <label class="field"><span>Dauer (min)</span><input class="in" id="act-min" inputmode="numeric" value="${esc(a.minutes)}"></label>
    </div>
    <div class="chips">${[20, 30, 45, 60, 90].map((m) => `<button class="chip small ${+a.minutes === m ? 'on' : ''}" data-action="act-min" data-min="${m}">${m} min</button>`).join('')}</div>
    <div class="label mt">Anstrengung</div>
    <div class="chips">${Object.keys(INTENSITY).map((k) => `<button class="chip ${a.intensity === k ? 'on' : ''}" data-action="act-int" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
    <p class="muted small">${(strength ? INT_HELP_STRENGTH : INT_HELP)[a.intensity]}</p>
    ${def.dist ? `<label class="field"><span>Strecke in km (optional)</span><input class="in" id="act-km" inputmode="decimal" value="${esc(a.km || '')}"></label>` : ''}
    ${strength ? `
    <div class="label mt">Übungen <span class="muted small">(optional)</span></div>
    ${!a.exs.length ? '<p class="muted small">Mit Sätzen fließen deine Gewichte in Richtwerte, Rekorde und das Wochenvolumen ein. Ohne Übungen zählt es als Einheit und für die Erholung des Körperbereichs.</p>' : ''}
    ${a.exs.map((e, ei) => logExHtml(e, ei)).join('')}
    <div class="log-add">
      <button class="btn small" data-action="act-pick">+ Übung hinzufügen</button>
      ${tpl ? `<button class="btn small" data-action="act-copy" data-id="${tpl.id}">Wie letzte Einheit (${fmtDate(tpl.date)})</button>` : ''}
    </div>` : ''}
    <label class="field"><span>${a.type === 'course' ? 'Welcher Kurs?' : 'Notiz (optional)'}</span><textarea class="in wide" id="act-note" rows="2" placeholder="${a.type === 'course' ? 'z. B. Spinning, Bodypump, Pilates, Zumba' : strength ? 'z. B. im Hotel-Gym, Schulter ok' : 'z. B. 6 × 400 m Intervalle, Knie ok'}">${esc(a.note || '')}</textarea></label>
    <button class="btn primary" data-action="act-save">Speichern</button>
    <button class="btn ghost" data-action="close">Abbrechen</button>
    ${editing ? `<button class="btn ghost danger" data-action="act-del" data-id="${a.id}">Training löschen</button>` : ''}`);
  $('#modal-body').scrollTop = sc;
}

function logExHtml(e, ei) {
  const ex = EX[e.exId];
  const w = hasWeightField(ex);
  const p = prevPerf(e.exId);
  const ph = (si) => (p ? String((p.sets[si] || p.sets[p.sets.length - 1]).r) : `${ex.reps[0]}–${ex.reps[1]}`);
  return `
    <div class="log-ex">
      <div class="log-ex-head"><strong>${esc(ex.name)}</strong><button class="tool icon" data-action="act-ex-del" data-ei="${ei}" aria-label="Übung entfernen" title="Übung entfernen">${ICON_TRASH}</button></div>
      ${p ? `<div class="muted small">Zuletzt ${fmtDate(p.date)}: ${p.sets.map((x) => `${w && x.w ? `${num(x.w)}×` : ''}${x.r}`).join(' · ')}</div>` : ''}
      <div class="set-row head"><span>Satz</span><span>${w ? (ex.load === 'bw' ? 'Zusatz-kg' : 'kg') : ''}</span><span>${ex.unit === 's' ? 'Sek.' : 'Wdh.'}</span><span></span></div>
      ${e.sets.map((st, si) => `
      <div class="set-row">
        <span class="set-n">${si + 1}</span>
        ${w ? `<input class="in" inputmode="decimal" data-lf="w" data-ei="${ei}" data-si="${si}" value="${esc(st.w)}" placeholder="${ex.load === 'bw' ? '0' : 'kg'}">` : '<span></span>'}
        <input class="in" inputmode="numeric" data-lf="r" data-ei="${ei}" data-si="${si}" value="${esc(st.r)}" placeholder="${esc(ph(si))}">
        ${e.sets.length > 1 ? `<button class="set-x" data-action="act-set-del" data-ei="${ei}" data-si="${si}" aria-label="Satz ${si + 1} entfernen">×</button>` : '<span></span>'}
      </div>`).join('')}
      <div class="ex-tools"><button class="tool" data-action="act-set-add" data-ei="${ei}">+ Satz</button></div>
    </div>`;
}

// Übungsauswahl: passend zum Körperbereich zuerst, bereits gemachte Übungen oben, Suche filtert ohne Neuaufbau
function pickModal() {
  const a = actDraft;
  const inDraft = new Set(a.exs.map((e) => e.exId));
  const count = {};
  data.sessions.forEach((s) => s.blocks.forEach((b) => b.items.forEach((it) => { if ((it.sets || []).some((x) => x.done)) count[it.exId] = (count[it.exId] || 0) + 1; })));
  const list = Object.values(EX).filter((ex) => loggable(ex) && !inDraft.has(ex.id))
    .sort((x, y) => (count[y.id] || 0) - (count[x.id] || 0) || x.name.localeCompare(y.name, 'de'));
  const fits = (ex) => !a.region || a.region === 'full' || [a.region, 'core'].includes(exRegion(ex));
  const item = (ex) => `<button class="list-item" data-action="act-add-ex" data-ex="${ex.id}" data-q="${esc(`${ex.name} ${ex.en}`.toLowerCase())}"><strong>${esc(ex.name)}</strong><span class="muted small">${count[ex.id] ? `${count[ex.id]}× gemacht · ` : ''}${esc((ex.prim.length ? ex.prim : ex.sec).map((m) => MUSCLES[m]).join(', '))}</span></button>`;
  const main = list.filter(fits); const rest = list.filter((ex) => !fits(ex));
  openModal(`
    <div class="pick-top">
      <h2>Übung hinzufügen</h2>
      <input class="in wide" id="act-q" type="search" placeholder="Suchen, z. B. Kniebeuge" autocomplete="off" enterkeyhint="search">
    </div>
    ${rest.length ? `<div class="label" data-grp-label>Passend zu ${esc(LOG_REGION_NAME[a.region])}</div>` : ''}
    <div class="list pick-list">${main.map(item).join('')}</div>
    ${rest.length ? `<div class="label mt" data-grp-label>Weitere Übungen</div><div class="list pick-list">${rest.map(item).join('')}</div>` : ''}
    <p class="muted center" id="act-q-none" hidden>Keine Übung gefunden.</p>
    <button class="btn ghost" data-action="act-pick-close">Zurück</button>`);
  $('#modal-body').scrollTop = 0;
}

function copyLogFrom(id) {
  const s = data.sessions.find((x) => x.id === id);
  if (!s) return;
  const seen = new Set();
  actDraft.exs = s.blocks.flatMap((b) => b.items)
    .filter((it) => EX[it.exId] && loggable(EX[it.exId]) && (it.sets || []).some((x) => x.done) && !seen.has(it.exId) && seen.add(it.exId))
    .map((it) => ({ exId: it.exId, sets: it.sets.filter((x) => x.done).map((x) => ({ w: hasWeightField(EX[it.exId]) && Number(x.w) ? fmtW(x.w) : '', r: String(x.r) })) }));
  activityModal();
}

// Gewicht bzw. Wdh. in die folgenden leeren Sätze übernehmen
function carryLog(t) {
  const e = actDraft && actDraft.exs[+t.dataset.ei];
  if (!e || t.value.trim() === '') return;
  const si = +t.dataset.si; const f = t.dataset.lf;
  e.sets.slice(si + 1).forEach((st, k) => {
    if (st[f] !== '') return;
    st[f] = t.value.trim();
    const inp = document.querySelector(`#modal-body input[data-lf="${f}"][data-ei="${t.dataset.ei}"][data-si="${si + 1 + k}"]`);
    if (inp) inp.value = st[f];
  });
}

function saveActivity() {
  const a = actDraft;
  const minutes = Math.round(parseFloat(String(a.minutes).replace(',', '.')));
  if (!(minutes > 0 && minutes <= 600)) { toast('Bitte eine Dauer zwischen 1 und 600 min eingeben.'); return; }
  if (!a.date || a.date > todayISO()) { toast('Bitte ein Datum bis heute wählen.'); return; }
  if (a.type === 'strength') { saveStrengthLog(minutes); return; }
  const km = parseFloat(String(a.km || '').replace(',', '.'));
  const entry = { id: a.id || uid(), type: a.type, date: a.date, minutes, intensity: a.intensity, note: (a.note || '').trim() };
  if (ACT[a.type].dist && km > 0) entry.km = Math.round(km * 100) / 100;
  data.activities = (data.activities || []).filter((x) => x.id !== entry.id);
  data.activities.push(entry);
  data.activities.sort((x, y) => x.date.localeCompare(y.date));
  // Art von Krafttraining auf etwas anderes geändert → nachgetragene Einheit entfernen
  if (data.sessions.some((x) => x.logged && x.id === entry.id)) { data.sessions = data.sessions.filter((x) => !(x.logged && x.id === entry.id)); clearCaches(); }
  if (!data.active) todayTpl = null; // Empfehlung für heute neu berechnen
  persist();
  closeModal();
  actDraft = null;
  toast(`${ACT[entry.type].name} gespeichert.`);
  render();
}

// Nachgetragenes Krafttraining wird als Einheit gespeichert (logged: true): Sätze zählen für Richtwerte,
// Rekorde und Wochenvolumen; die Vorlage des Körperbereichs steuert Erholung und Wochenziel
function saveStrengthLog(minutes) {
  const a = actDraft;
  if (!a.region) { toast('Bitte wählen, was du trainiert hast: Unter-, Ober- oder Ganzkörper.'); return; }
  const items = [];
  for (const e of a.exs) {
    const ex = EX[e.exId];
    if (!ex) continue;
    const w = hasWeightField(ex);
    const sets = e.sets.filter((st) => pNum(st.r) > 0).map((st) => ({ w: w && pNum(st.w) > 0 ? Math.round(pNum(st.w) * 100) / 100 : '', r: Math.round(pNum(st.r)), done: true }));
    if (!sets.length) { toast(`Bei „${ex.name}“ fehlen die ${ex.unit === 's' ? 'Sekunden' : 'Wdh.'} – eintragen oder Übung entfernen.`); return; }
    if (ex.load === 'kg' && sets.some((st) => st.w === '')) { toast(`Bei „${ex.name}“ fehlt bei einem Satz das Gewicht.`); return; }
    items.push({ uid: uid(), exId: ex.id, lo: ex.reps[0], hi: ex.reps[1], rest: defaultRest(ex, false), main: false, note: '', presc: '', done: true, planned: sets.length, sets });
  }
  const old = data.sessions.find((x) => x.logged && x.id === a.id);
  const template = old && old.region === a.region ? old.template : loggedTemplate(data, a.region);
  const { week, deload } = blockInfo(data, a.date);
  const s = {
    id: a.id || uid(), date: a.date, template, title: `Krafttraining · ${LOG_REGION_NAME[a.region]}`,
    logged: true, region: a.region, minutes, intensity: a.intensity, note: (a.note || '').trim(),
    week, deload, source: 'logged', equipment: [], status: 'done', finishedAt: old ? old.finishedAt : Date.now(),
    blocks: items.length ? [{ type: 'strength', title: 'Übungen', items }] : [],
  };
  data.activities = (data.activities || []).filter((x) => x.id !== s.id);
  data.sessions = data.sessions.filter((x) => x.id !== s.id);
  data.sessions.push(s);
  data.sessions.sort((x, y) => x.date.localeCompare(y.date)); // chronologisch: „letzte Leistung“ zählt richtig
  clearCaches();
  s.records = items.length ? sessionRecords(data, s) : [];
  if (!data.active) todayTpl = null;
  persist();
  closeModal();
  actDraft = null;
  const nRec = shownRecords(s).length;
  toast(nRec ? `Krafttraining gespeichert – ${nRec === 1 ? 'neuer Rekord' : `${nRec} neue Rekorde`}! 🏆` : 'Krafttraining gespeichert.');
  render();
}

// ---------- Verlauf ----------
function renderActivityCard(a) {
  const def = ACT[a.type] || { name: a.type };
  return `
    <article class="card hist">
      <button class="hist-head" data-action="act-edit" data-id="${a.id}">
        <div><strong><i class="kdot k-act"></i>${esc(def.name)}</strong>
          <div class="muted small">${fmtDate(a.date)} · ${a.minutes} min · ${esc(a.intensity)}${a.km ? ` · ${num(a.km)} km` : ''} · nachgetragen</div>
          ${a.note ? `<div class="small mt-s">${esc(a.note)}</div>` : ''}
        </div>
        <span class="chev">›</span>
      </button>
    </article>`;
}

// ---------- Monatsübersicht ----------
let histMonth = todayISO().slice(0, 7);
const monthName = (ym) => new Date(`${ym}-01T12:00:00`).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
const unitLabel = (s) => (s.logged ? 'Krafttraining' : s.template === 'RUN' ? 'Laufen' : s.template === 'HYX' ? 'HYROX' : (TEMPLATES[s.template]?.name || s.title).split(' – ')[0]);
const actLabel = (a) => (a.type === 'jogging' ? 'Laufen' : a.type === 'course' && a.note ? `Kurs: ${a.note.split(/[,\n]/)[0].trim()}` : ACT[a.type]?.name || a.type);

function monthCounts(ym) {
  const m = new Map();
  const add = (label) => { const e = m.get(label) || { label, value: 0 }; e.value += 1; m.set(label, e); };
  data.sessions.filter((s) => s.date.startsWith(ym)).forEach((s) => add(unitLabel(s)));
  (data.activities || []).filter((a) => a.date.startsWith(ym)).forEach((a) => add(actLabel(a)));
  return [...m.values()].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

function drawMonth() {
  const box = $('#chart-month');
  if (!box) return;
  const items = monthCounts(histMonth);
  const plan = data.sessions.filter((s) => s.date.startsWith(histMonth) && !s.logged).length;
  const act = (data.activities || []).filter((a) => a.date.startsWith(histMonth)).length + data.sessions.filter((s) => s.date.startsWith(histMonth) && s.logged).length;
  if (!items.length) { box.innerHTML = '<div class="chart-card"><p class="muted center">Keine Einheiten in diesem Monat.</p></div>'; return; }
  barChart(box, {
    title: `Einheiten im ${monthName(histMonth).split(' ')[0]}`,
    sub: `${plural(plan + act, 'Einheit', 'Einheiten')} · ${plan} Plan · ${act} nachgetragen`,
    items, band: null, color: cssVar('--series-1'), unit: 'Einheiten', labelHeader: 'Einheit', suffix: '×',
  });
}

function renderHistory() {
  const entries = [
    ...data.sessions.filter((s) => s.date.startsWith(histMonth)).map((s) => ({ date: s.date, ts: s.finishedAt || s.startedAt || 0, html: () => renderSessionCard(s) })),
    ...(data.activities || []).filter((a) => a.date.startsWith(histMonth)).map((a) => ({ date: a.date, ts: 0, html: () => renderActivityCard(a) })),
  ].sort((x, y) => y.date.localeCompare(x.date) || y.ts - x.ts);
  const isCurrent = histMonth >= todayISO().slice(0, 7);
  return `
  <header class="page-head"><h1>Verlauf</h1><button class="chip" data-action="act-new">+ Nachtragen</button></header>
  <div class="month-nav">
    <button class="chip small" data-action="hist-month" data-d="-1" aria-label="Vormonat">‹</button>
    <strong>${esc(monthName(histMonth))}</strong>
    <button class="chip small" data-action="hist-month" data-d="1" aria-label="Nächster Monat" ${isCurrent ? 'disabled' : ''}>›</button>
  </div>
  <div id="chart-month"></div>
  ${!entries.length ? '<p class="muted center mt">Noch keine Einheiten in diesem Monat.</p>' : ''}
  ${entries.map((e) => e.html()).join('')}`;
}

const condText = (it) => { const c = condLog(it); return [c.min ? `${num(c.min)} min` : '', c.m ? `${c.m.toLocaleString('de-DE')} m` : ''].filter(Boolean).join(' · '); };
const histExercises = (s) => s.blocks.flatMap((b) => b.items).filter((it) => it.sets.some((x) => x.done) || it.done || condLog(it).min > 0).map((it) => `
          <div class="hist-ex"><span>${esc(EX[it.exId]?.name || it.exId)}</span>
          <span class="muted">${it.sets.length ? it.sets.filter((x) => x.done).map((x) => `${x.w !== '' && x.w != null && EX[it.exId]?.load !== 'none' ? `${num(Number(x.w))}×` : ''}${x.r}`).join(' · ') : condText(it) || '✓'}</span></div>`).join('');
// Gespeicherte Rekorde nur für Kraftübungen anzeigen (ältere Einheiten enthalten noch Ausgleichsübungen)
const shownRecords = (s) => (s.records || []).filter((r) => !r.exId || (recordEligible(EX[r.exId]) && s.blocks.some((b) => b.type !== 'stability' && b.items.some((it) => it.exId === r.exId))));
const recordsBox = (s) => (shownRecords(s).length ? `<div class="pr-box small">${shownRecords(s).map((r) => { const t = recordText(r); return `<div class="pr-row"><b>${esc(t.name)}</b><span>${esc(t.text)}</span></div>`; }).join('')}</div>` : '');

// Nachgetragenes Krafttraining: ohne Sätze öffnet ein Tipp direkt das Bearbeiten
function renderLoggedCard(s) {
  const dot = { lower: 'k-lower', upper: 'k-upper', full: 'k-full' }[s.region] || 'k-full';
  const head = `<div><strong><i class="kdot ${dot}"></i>${esc(s.title)}</strong>${shownRecords(s).length ? ' <span class="tag t-pr">Rekord</span>' : ''}
          <div class="muted small">${fmtDate(s.date)} · ${loggedSummary(s)}</div>
          ${s.note ? `<div class="small mt-s">${esc(s.note)}</div>` : ''}
        </div>
        <span class="chev">›</span>`;
  if (!hasSets(s)) return `
    <article class="card hist"><button class="hist-head" data-action="act-edit" data-id="${s.id}">${head}</button></article>`;
  const open = openHistory === s.id;
  return `
    <article class="card hist ${open ? 'open' : ''}">
      <button class="hist-head" data-action="hist" data-id="${s.id}">${head}</button>
      ${open ? `<div class="hist-body">
        ${histExercises(s)}
        ${recordsBox(s)}
        <div class="hist-actions">
          <button class="btn small" data-action="act-edit" data-id="${s.id}">Bearbeiten</button>
          <button class="btn small" data-action="repeat" data-id="${s.id}">Nochmal machen</button>
          <button class="link danger" data-action="del-session" data-id="${s.id}">Löschen</button>
        </div>
      </div>` : ''}
    </article>`;
}

function renderSessionCard(s) {
  if (s.logged) return renderLoggedCard(s);
  return `
    <article class="card hist ${openHistory === s.id ? 'open' : ''}">
      <button class="hist-head" data-action="hist" data-id="${s.id}">
        <div><strong><i class="kdot ${s.template === 'RUN' || s.template === 'HYX' ? 'k-run' : TEMPLATES[s.template]?.focus === 'lower' ? 'k-lower' : TEMPLATES[s.template]?.focus === 'upper' ? 'k-upper' : 'k-full'}"></i>${esc(s.title)}</strong>${shownRecords(s).length ? ' <span class="tag t-pr">Rekord</span>' : ''}<div class="muted small">${fmtDate(s.date)} · ${sessionSummary(s)}${s.source === 'claude' ? ' · Claude' : ''}</div></div>
        <span class="chev">›</span>
      </button>
      ${openHistory === s.id ? `<div class="hist-body">
        ${histExercises(s)}
        ${recordsBox(s)}
        ${s.autoEffort ? `<p class="muted small mt-s">Belastung laut Wdh.: ${({ easy: 'eher zu leicht', right: 'passend', too_hard: 'eher zu schwer' })[s.autoEffort]}</p>` : ''}
        ${s.feedback ? `<p class="muted small mt-s">Rückmeldung: ${esc([s.feedback.liked ? ({ yes: 'gefallen', meh: 'geht so', no: 'nicht gefallen' })[s.feedback.liked] : '', ...(s.feedback.pain || []).map((p) => PAIN_NAME[p]), ...(s.feedback.strain || []).map((m) => `Zerrung ${MUSCLE_NAME[m]}`)].filter(Boolean).join(' · ') || '–')}${s.feedback.note ? ` – „${esc(s.feedback.note)}“` : ''}</p>` : `<button class="link mt" data-action="fb-later" data-id="${s.id}">Rückmeldung geben</button>`}
        <div class="hist-actions">
          ${s.blocks.some((b) => b.items.length) ? `<button class="btn small" data-action="repeat" data-id="${s.id}">Nochmal machen</button>` : ''}
          <button class="link danger" data-action="del-session" data-id="${s.id}">Einheit löschen</button>
        </div>
      </div>` : ''}
    </article>`;
}

// ---------- Fortschritt ----------
function renderProgress() {
  const tracked = trackedExercises(data);
  if (!progressEx || !tracked.some((e) => e.id === progressEx)) progressEx = tracked[0]?.id || null;
  const bw = bodyweightSeries(data);
  // Kalenderwoche Mo–So statt der letzten 7 Tage
  const now = new Date();
  const monday = todayISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
  const sunday = todayISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + 6));
  const inWeek = (d) => d >= monday && d <= sunday;
  const planWeek = data.sessions.filter((s) => inWeek(s.date) && !s.logged).length;
  const actWeek = (data.activities || []).filter((a) => inWeek(a.date)).length + data.sessions.filter((s) => inWeek(s.date) && s.logged).length;
  const thisWeek = planWeek + actWeek;
  const todayBw = data.bodyweight.find((e) => e.date === todayISO());
  return `
  <header class="page-head"><h1>Fortschritt</h1></header>
  <div class="tiles">
    <div class="tile"><div class="tile-label">Einheiten diese Woche · ${fmtDate(monday)} – ${fmtDate(sunday)}</div><div class="tile-val">${thisWeek}<span class="muted small"> / ${data.profile.days}</span></div>
      <div class="tile-delta">${planWeek} aus dem Plan · ${actWeek} nachgetragen</div></div>
  </div>

  <section class="card">
    <div class="label">Körpergewicht heute</div>
    <div class="grid3">
      <label class="field"><span>Gewicht kg</span><input id="bw-in" class="in" inputmode="decimal" placeholder="kg" value="${todayBw ? esc(fmtW(todayBw.kg)) : ''}"></label>
      <label class="field"><span>Muskel kg</span><input id="bw-muscle" class="in" inputmode="decimal" placeholder="optional" value="${todayBw && todayBw.muscle ? esc(fmtW(todayBw.muscle)) : ''}"></label>
      <label class="field"><span>Fett %</span><input id="bw-fat" class="in" inputmode="decimal" placeholder="optional" value="${todayBw && todayBw.fat ? esc(fmtW(todayBw.fat)) : ''}"></label>
    </div>
    <div class="bw-actions">
      <button class="btn small primary" data-action="save-bw">Speichern</button>
      <button class="btn small" data-action="health-run">Aus Health</button>
      <button class="btn small ${healthPending ? 'primary' : ''}" data-action="health-paste">Einfügen</button>
    </div>
    <p class="muted small">Morgens nüchtern messen. <button class="link small" data-action="health-setup">Waage über Health einrichten</button></p>
  </section>
  <div id="chart-bw"></div>
  <div id="chart-muscle"></div>
  <div id="chart-fat"></div>

  ${(() => {
    const rec = allRecords(data);
    if (!rec.lifts.length && !rec.longest) return '';
    const row = (name, sub, val, unit) => `<div class="rec-item"><div class="rec-name"><b>${esc(name)}</b><span>${sub}</span></div><div class="rec-val">${val}<small>${unit}</small></div></div>`;
    return `<section class="card"><div class="label">Deine Rekorde</div><p class="muted small rec-hint">Kraftübungen: geschätztes 1RM aus deinem besten Satz. Körpergewichtsübungen: meiste Wdh. in einem Satz.</p>
      <div class="rec-list">
      ${rec.lifts.slice(0, 8).map((r) => (r.bw
    ? row(r.name, `${r.w > 0 ? `mit +${kgTxt(r.w)} kg · ` : ''}${fmtDate(r.date)}`, r.r, r.unit === 's' ? ' s' : ' Wdh.')
    : row(r.name, `${kgTxt(r.w)} kg × ${r.r} · ${fmtDate(r.date)}`, Math.round(r.e1rm), ' kg'))).join('')}
      ${rec.longest ? row('Längster Lauf', fmtDate(rec.longest.date), kgTxt(rec.longest.km), ' km') : ''}
      ${rec.fastest ? row('Schnellste Pace', `ab 3 km · ${fmtDate(rec.fastest.date)}`, paceTxt(rec.fastest.min / rec.fastest.km).replace(' min/km', ''), ' /km') : ''}
      </div>
    </section>`;
  })()}

  <section class="card">
    <div class="label">Kraftentwicklung</div>
    ${tracked.length ? `<select id="ex-select" class="in wide">${tracked.map((e) => `<option value="${e.id}" ${e.id === progressEx ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select>` : '<p class="muted">Sobald du Sätze einträgst, siehst du hier deine Entwicklung.</p>'}
  </section>
  <div id="chart-ex"></div>
  <div id="chart-vol"></div>`;
}

function drawCharts() {
  const blue = cssVar('--series-1');
  const gray = cssVar('--series-muted');
  const bwRaw = bodyweightSeries(data);
  const gw = goalOf(data).weightGoal ? weightStatus(data, bwRaw).goalW : null;
  const bw = gw ? bwRaw.map((r) => ({ ...r, goal: gw })) : bwRaw;
  lineChart($('#chart-bw'), {
    title: 'Körpergewicht', sub: gw ? `Punkte = Messung, Linie = 7-Tage-Mittel, Ziel ${num(gw)} kg` : 'Punkte = Messung, Linie = 7-Tage-Mittel',
    rows: bw,
    series: [
      { name: 'Messung', key: 'kg', style: 'dots', color: gray },
      { name: '7-Tage-Mittel', key: 'avg', style: 'line', color: blue },
      ...(goalOf(data).weightGoal && weightStatus(data, bw).goalW ? [{ name: 'Zielgewicht', key: 'goal', style: 'line', color: cssVar(data.settings.accent === 'mint' ? '--lav' : '--mint') || gray }] : []),
    ],
    tableHeaders: ['Datum', 'kg', 'Ø 7 Tage'],
    tableRow: (r) => [r.date, num(r.kg), num(r.avg)],
    empty: 'Trag dein Gewicht ein, um den Verlauf zu sehen.',
  });
  const comp = bodyCompSeries(data);
  const box = (id) => { const b = $(id); if (b) b.innerHTML = ''; return b; };
  if (comp.some((r) => r.muscle) && box('#chart-muscle')) lineChart($('#chart-muscle'), {
    title: 'Muskelmasse', sub: 'Laut Waage – Trend über Wochen zählt', rows: comp.filter((r) => r.muscle),
    series: [{ name: 'Muskelmasse', key: 'muscle', style: 'line', color: cssVar('--mint') || blue }],
    tableHeaders: ['Datum', 'Muskel kg'], tableRow: (r) => [r.date, num(r.muscle)],
  });
  if (comp.some((r) => r.fat) && box('#chart-fat')) lineChart($('#chart-fat'), {
    title: 'Körperfett', sub: 'Laut Waage – Trend über Wochen zählt', unit: '%', rows: comp.filter((r) => r.fat),
    series: [{ name: 'Körperfett', key: 'fat', style: 'line', color: cssVar('--pink') || blue }],
    tableHeaders: ['Datum', 'Fett %', 'Fett kg'], tableRow: (r) => [r.date, num(r.fat), num(r.fatKg)],
  });
  if (progressEx) {
    const ex = EX[progressEx];
    const rows = exerciseSeries(data, progressEx);
    lineChart($('#chart-ex'), {
      title: ex.name, sub: ex.load === 'bw' ? 'Geschätztes 1RM inkl. Körpergewicht' : 'Geschätztes 1RM (Epley) aus dem besten Satz',
      rows,
      series: [{ name: 'geschätztes 1RM', key: 'e1rm', style: 'line', color: blue, fmt: (r) => `${num(r.e1rm)} kg · bester Satz ${r.bw ? '+' : ''}${num(r.w)} kg × ${r.r}` }],
      tableHeaders: ['Datum', 'Bester Satz', '1RM ca.'],
      tableRow: (r) => [r.date, `${r.bw ? '+' : ''}${num(r.w)} kg × ${r.r}`, `${num(r.e1rm)} kg`],
    });
  }
  const vol = weeklyVolume(data, 7);
  // Zielbereich je Muskel und Situation: Häufigkeit im Wochenplan (2×: 10–16, 3×: 10–20 …), Arme ab 6,
  // Erhalt-Ziele 3–12, in Deload-Woche und Tapering entsprechend niedriger
  const vn = volumeTargetsNow(data);
  const boxV = $('#chart-vol');
  if (!vn.sessions && !vn.notes.length) {
    if (boxV) boxV.innerHTML = '<div class="chart-card"><div class="chart-title">Wochenvolumen pro Muskel</div><p class="muted small">Keine Krafteinheit in den letzten 7 Tagen – das Wochenvolumen erscheint wieder nach dem nächsten Training.</p></div>';
    return;
  }
  const tg = vn.targets;
  const volColor = (k, v) => cssVar(!tg[k] ? '--series-muted' : v < tg[k].min ? '--peach' : v > tg[k].max ? '--butter' : '--mint') || blue;
  const freqs = [...new Set(Object.values(tg).filter(Boolean).map((t) => t.freq))].sort();
  barChart(boxV, {
    title: 'Wochenvolumen pro Muskel',
    sub: `Harte Sätze, letzte 7 Tage · ${vn.keep ? 'Erhaltungsbereich' : 'Zielbereich'} je Muskel${freqs.length === 1 && freqs[0] ? ` bei ${freqs[0]}× pro Woche` : ' nach Trainingshäufigkeit'}${vn.notes.length ? ` · ${vn.notes.join(' · ')}` : ''}`,
    items: Object.entries(MUSCLES).map(([k, label]) => ({ label, value: vol[k], band: tg[k] ? [tg[k].min, tg[k].max] : null, color: volColor(k, vol[k]) })),
    color: blue,
    legend: [[vn.keep ? 'im Erhaltungsbereich' : 'im Ziel', cssVar('--mint') || blue], ['zu wenig', cssVar('--peach') || blue], ['mehr als sinnvoll', cssVar('--butter') || blue], ...(Object.values(tg).some((t) => !t) ? [['ohne Ziel', cssVar('--series-muted') || blue]] : [])],
  });
}

// ---------- Coach ----------
function renderCoach() {
  const c = data.coach;
  const hasKey = data.settings.useClaude && data.settings.apiKey;
  const icon = { good: '✓', warn: '!', info: '•' };
  return `
  <header class="page-head"><h1>Coach</h1></header>
  <section class="card">
    <div class="label">Wochen-Check</div>
    <p>Wertet deine letzten zwei Wochen aus und passt den Plan für die nächste Woche an – Sätze pro Muskel, Kraft, Ermüdung, Läufe, Gewicht. Ohne KI, auch offline.</p>
    <div class="actions">
      <button class="btn primary" data-action="review-rule">Wochen-Check starten</button>
    </div>
  </section>
  <section class="card">
    <div class="label">Wochen-Check mit Claude</div>
    <p class="muted small">Ohne API-Key über dein Claude-Konto, am Mac oder am iPhone. Claude liest zusätzlich deine Notizen und schlägt Regeln vor, die später fest in die App kommen.</p>
    <ol class="steps">
      <li><b>Check kopieren</b> – deine Daten und die Anleitung für Claude.</li>
      <li><b>In Claude einfügen</b> – neuer Chat in der Claude-App oder auf claude.ai.</li>
      <li><b>Antwort einfügen</b> – Claudes ganze Antwort kopieren und hier einfügen.</li>
    </ol>
    <div class="row2">
      <button class="btn" data-action="claude-copy">Check kopieren</button>
      <button class="btn" data-action="claude-paste">Antwort einfügen</button>
    </div>
    ${hasKey ? `<button class="btn ghost mt" data-action="review" ${busy ? 'disabled' : ''}>${busy === 'review' ? '<span class="spinner"></span> Claude analysiert …' : 'Direkt mit API-Key (ca. 5–10 Cent)'}</button>` : ''}
  </section>
  ${c ? `
  <section class="card">
    <div class="label">Check vom ${fmtDate(c.date)} · ${c.source === 'regel' ? 'Regel-Logik' : 'Claude'}</div>
    ${c.summary ? `<p>${esc(c.summary)}</p>` : ''}
    ${(c.findings || []).length ? `<ul class="findings">${c.findings.map((f) => `<li class="f-${f.kind}"><span>${icon[f.kind] || '•'}</span>${esc(f.text)}</li>`).join('')}</ul>` : ''}
    ${c.focus ? `<div class="label mt">Fokus nächste Woche</div><p>${esc(c.focus)}</p>` : ''}
    ${c.deloadUntil && c.deloadUntil >= todayISO() ? `<p class="pill warn">Deload aktiv bis ${fmtDate(c.deloadUntil)}</p>` : ''}
    ${(c.volumeAdjust || []).length ? `<div class="label mt">Volumen-Anpassung</div>
      <ul class="adj">${c.volumeAdjust.map((v) => `<li><strong>${esc(MUSCLES[v.muscle] || v.muscle)} ${v.delta > 0 ? '+' : ''}${esc(v.delta)} Sätze/Woche</strong><br><span class="muted small">${esc(v.reason)}</span></li>`).join('')}</ul>` : ''}
    ${(c.avoid || []).length ? `<div class="label mt">Vorerst ersetzen</div><p>${c.avoid.map((id) => esc(EX[id]?.name || id)).join(', ')}</p>` : ''}
    ${(c.tips || []).length ? `<div class="label mt">Tipps</div><ul class="cues">${c.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <button class="link danger mt" data-action="reset-coach">Anpassungen zurücksetzen</button>
  </section>` : ''}
  ${renderRuleProgress()}
  <section class="card soft">
    <div class="label">So passt sich dein Plan an</div>
    <ul class="cues">
      <li><strong>Jede Einheit:</strong> Schaffst du in allen Sätzen das obere Wdh.-Ziel, steigt das Gewicht. Zweimal darunter: −5 %.</li>
      <li><strong>Blöcke:</strong> 4 Wochen Belastung mit steigendem Volumen, dann 1 Woche Deload.</li>
      <li><strong>Stagnation:</strong> Kommt eine Übung 3 Einheiten nicht voran, wird eine Variante gewählt.</li>
      <li><strong>Wochen-Check:</strong> justiert Sätze pro Muskel, löst bei Ermüdung einen Deload aus und setzt den Fokus – nach festen Regeln oder optional mit Claude.</li>
    </ul>
  </section>`;
}

// Weg zum reinen Regel-Check: Deckt sich Claude mit den festen Regeln? Welche Regeln schlägt Claude vor?
function renderRuleProgress() {
  const log = data.coachLog || [];
  const ideas = (data.ruleIdeas || []).filter((x) => !x.done);
  if (!log.length && !ideas.length) return '';
  const recent = log.slice(-6);
  const same = (e) => e.agree.deload && e.agree.volume === 1;
  const n = recent.filter(same).length;
  return `
  <section class="card">
    <div class="label">Weg zum Regel-Check</div>
    ${recent.length ? `<p>${n} von ${recent.length} ${recent.length === 1 ? 'Claude-Check deckte' : 'Claude-Checks deckten'} sich mit dem Regel-Check.</p>
    <div class="chips agree">${recent.map((e) => `<span class="chip small ${same(e) ? 'on' : ''}" title="${esc(fmtDate(e.date))}">${same(e) ? '✓' : '≠'} ${esc(fmtDate(e.date).replace(/^\S+ /, ''))}</span>`).join('')}</div>` : ''}
    <p class="muted small">Ziel: Wenn Claude über mehrere Wochen nichts anderes entscheidet als die festen Regeln, brauchst du den Schritt über Claude nicht mehr.</p>
    ${ideas.length ? `<div class="label mt">Regel-Ideen von Claude (${ideas.length})</div>
    <ul class="cues">${ideas.map((x) => `<li><b>${esc(x.rule)}</b>${x.why ? `<br><span class="muted small">${esc(x.why)}</span>` : ''}</li>`).join('')}</ul>
    <div class="row wrap">
      <button class="btn small" data-action="ideas-copy">Ideen kopieren</button>
      <button class="btn small ghost" data-action="ideas-done">Als eingebaut markieren</button>
    </div>
    <p class="muted small center">Gib die kopierten Ideen an Claude Code – dort werden sie geprüft und fest eingebaut.</p>` : ''}
  </section>`;
}

// Claude-Ergebnis übernehmen (API oder eingefügte Antwort) und mit dem Regel-Check vergleichen
function applyClaudeReview(r, via) {
  const rule = ruleReview(data);
  const date = todayISO();
  data.coach = {
    date, source: 'claude', via, summary: r.summary, focus: r.focus, tips: r.tips,
    volumeAdjust: r.volumeAdjust, avoid: r.avoid.filter((id) => EX[id]), ruleIdeas: r.ruleIdeas,
    deloadUntil: r.deloadNow ? todayISO(new Date(Date.now() + 6 * 86400000)) : null,
  };
  const delta = (list, m) => Math.sign((list.find((v) => v.muscle === m) || { delta: 0 }).delta);
  const muscles = [...new Set([...r.volumeAdjust, ...rule.volumeAdjust].map((v) => v.muscle))];
  const agree = {
    deload: r.deloadNow === !!rule.deloadNow,
    volume: muscles.length ? muscles.filter((m) => delta(r.volumeAdjust, m) === delta(rule.volumeAdjust, m)).length / muscles.length : 1,
  };
  data.coachLog = [...(data.coachLog || []), { date, via, agree, ideas: r.ruleIdeas.length }].slice(-30);
  const known = new Set((data.ruleIdeas || []).map((x) => x.rule.toLowerCase()));
  data.ruleIdeas = [...(data.ruleIdeas || []), ...r.ruleIdeas.filter((x) => !known.has(x.rule.toLowerCase())).map((x) => ({ ...x, date }))].slice(-40);
  persist();
}

// Text in die Zwischenablage; wenn das nicht geht, zum Markieren anzeigen
function copyText(text, okMsg) {
  const fallback = () => openModal(`
    <h2>Text kopieren</h2>
    <p class="muted small">Automatisches Kopieren ging nicht. Tippe auf „Markieren & kopieren“ oder markiere den Text selbst.</p>
    <textarea class="in wide" id="copy-text" rows="10" readonly>${esc(text)}</textarea>
    <button class="btn primary" data-action="copy-select">Markieren & kopieren</button>
    <button class="btn ghost" data-action="close">Schließen</button>`);
  if (!navigator.clipboard || !navigator.clipboard.writeText) { fallback(); return; }
  navigator.clipboard.writeText(text).then(() => toast(okMsg, 4000), fallback);
}

function pasteModal() {
  openModal(`
    <h2>Antwort von Claude einfügen</h2>
    <p class="muted small">Kopiere in Claude die ganze Antwort (Kopieren-Knopf unter der Nachricht) und füge sie hier ein. Die App liest nur den Block mit den Anpassungen.</p>
    <textarea class="in wide" id="claude-answer" rows="8" placeholder="Hier einfügen …"></textarea>
    ${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn" data-action="claude-clip">Aus Zwischenablage einfügen</button>' : ''}
    <button class="btn primary" data-action="claude-apply">Übernehmen</button>
    <button class="btn ghost" data-action="close">Abbrechen</button>`);
}

function applyPasted() {
  const text = $('#claude-answer')?.value || '';
  let r;
  try { r = parseReviewAnswer(text); } catch (e) { toast(e instanceof CoachError ? e.message : 'Antwort konnte nicht gelesen werden.', 6000); return; }
  applyClaudeReview(r, 'paste');
  closeModal();
  toast(r.volumeAdjust.length || r.deloadNow ? 'Claudes Check übernommen – Plan angepasst.' : 'Claudes Check übernommen.', 4000);
  render();
}

function runRuleReview() {
  const r = ruleReview(data);
  data.coach = {
    date: todayISO(), source: 'regel', summary: r.summary, focus: r.focus, tips: r.tips, findings: r.findings,
    volumeAdjust: r.volumeAdjust, avoid: [],
    deloadUntil: r.deloadNow ? todayISO(new Date(Date.now() + 6 * 86400000)) : null,
  };
  persist();
  render();
  toast(r.volumeAdjust.length || r.deloadNow ? 'Plan für die nächste Woche angepasst.' : r.findings.some((f) => f.kind === 'warn') ? 'Wochen-Check fertig – schau dir die Hinweise an.' : 'Wochen-Check fertig – alles im grünen Bereich.');
}

async function runReview() {
  busy = 'review'; render();
  try {
    const r = await weeklyReview(data);
    applyClaudeReview(r, 'api');
    toast('Plan angepasst.');
  } catch (e) {
    toast(e instanceof CoachError ? e.message : 'Unerwarteter Fehler.', 5000);
    console.error(e);
  } finally {
    busy = null; render();
  }
}

// ---------- Einstellungen ----------
function renderSettings() {
  const p = data.profile;
  return `
  <header class="page-head"><h1>Mehr</h1></header>
  <section class="card">
    <div class="label">Profil & Ziel</div>
    <div class="grid2">
      <label class="field"><span>Alter</span><input class="in" data-prof="age" inputmode="numeric" value="${esc(p.age)}"></label>
      <label class="field"><span>Gewicht (kg)</span><input class="in" data-prof="weight" inputmode="decimal" value="${esc(p.weight)}"></label>
      <label class="field"><span>Trainingstage/Woche</span>
        <select class="in" data-prof="days">${[2, 3, 4, 5, 6].map((d) => `<option ${p.days === d ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
      <label class="field"><span>Dauer (min)</span>
        <select class="in" data-prof="duration">${[30, 45, 60, 75, 90, 105, 120].map((d) => `<option ${p.duration === d ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    </div>
    <label class="field"><span>Trainingsziel</span><select class="in" data-prof="goal">${GOALS.map((g) => `<option value="${g.id}" ${goalOf(data).id === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
    ${goalOf(data).race ? `<label class="field"><span>Wettkampfdatum (optional)</span><input type="date" class="in" data-prof="goalDate" min="${todayISO()}" value="${esc(p.goalDate || '')}"></label>` : ''}
    ${goalOf(data).weightGoal ? `<label class="field"><span>Zielgewicht in kg (optional)</span><input class="in" data-prof="goalWeight" inputmode="decimal" placeholder="z. B. 85" value="${esc(p.goalWeight || '')}"></label>` : ''}
    ${p.goal === 'sport' ? `<div class="grid2">
      <label class="field"><span>Sportart</span><select class="in" data-prof="sport">${SPORTS.map((x) => `<option value="${x.id}" ${goalOf(data).sport === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="field"><span>Saisonphase</span><select class="in" data-prof="season">${SEASONS.map((x) => `<option value="${x.id}" ${goalOf(data).season === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    </div>
    ${goalOf(data).season !== 'pause' ? `<label class="field"><span>Fester Spieltag (optional)</span>${matchDaySelect('data-prof="matchDay"', p.matchDay)}</label>` : ''}` : ''}
    <label class="field"><span>Geschlecht</span><select class="in" data-prof="sex">${['', 'männlich', 'weiblich', 'divers'].map((s) => `<option value="${s}" ${p.sex === s ? 'selected' : ''}>${s || '– bitte wählen –'}</option>`).join('')}</select></label>
    <label class="field"><span>Kraftniveau</span>${levelSelect('data-prof="level"', levelOf(p).id, p.sex)}</label>
    <div class="label mt">Dauerhafte Problemzonen</div>
    <div class="chips">${Object.entries(PAIN_NAME).map(([k, l]) => `<button class="chip small ${(p.zones || []).includes(k) ? 'on' : ''}" data-action="prof-zone" data-id="${k}">${l}</button>`).join('')}</div>
    <p class="muted small">Jede Einheit enthält dafür dauerhaft Ausgleichsübungen.</p>
    <button class="btn small" data-action="setup">Einrichtungs-Assistent öffnen</button>
    <p class="muted small">Wochenplan bei ${p.days} Tagen (${esc(goalOf(data).name)}): ${(() => { const c = new Map(); rotationFor(data).forEach((k) => c.set(shortTpl(k), (c.get(shortTpl(k)) || 0) + 1)); return [...c].map(([n, x]) => `${x > 1 ? `${x}× ` : ''}${n}`).join(', '); })()}. Die Reihenfolge empfiehlt der Stern ★ jeden Tag neu.</p>
  </section>
  <section class="card">
    <div class="label">Mein Home-Gym</div>
    <div class="chips">${EQUIPMENT.map((e) => `<button class="chip ${(data.homeGym || []).includes(e.id) ? 'on' : ''}" data-action="home-equip" data-id="${e.id}">${esc(e.name)}</button>`).join('')}</div>
    ${(data.homeGym || []).includes('dumbbell') ? `<label class="field"><span>Schwerste Kurzhantel (kg pro Hand, optional)</span><input class="in" data-prof="homeMaxDb" inputmode="decimal" placeholder="z. B. 24" value="${esc(data.profile.homeMaxDb || '')}"></label>
    <p class="muted small">Zu Hause werden Richtwerte darauf begrenzt, dafür mehr Wiederholungen.</p>` : ''}
  </section>
  ${renderHrSettings()}
  <section class="card">
    <div class="label">Trainingsblock</div>
    ${(() => { const bi = blockInfo(data); return `<p class="muted small">${bi.deload ? 'Deload-Woche, danach neuer Block.' : bi.deloadNext ? `Woche ${bi.week} · nächste Woche Deload, wenn du diese Woche wie geplant trainierst.` : bi.lowLoad ? `Woche ${bi.week} · bei ${data.profile.days} Einheiten pro Woche kein geplanter Deload, nur bei Ermüdung (Wochen-Check).` : `Woche ${bi.week} · Deload nach 4 belasteten Wochen in Folge (bisher ${bi.loadWeeks}).`} Block seit ${fmtDate(bi.start)}</p>
    <p class="muted small">Deload nur bei Ø mind. 3 Einheiten pro Woche, jede Woche mind. die Hälfte des Plans, zusammen mind. 75 %. Nachgetragene Trainings zählen mit.</p>`; })()}
    <button class="btn small" data-action="new-block">Neuen Block starten</button>
  </section>
  ${(data.dislikes || []).length ? `<section class="card">
    <div class="label">Ausgeblendete Übungen</div>
    <p class="muted small">Werden bei der Planung ersetzt. Tippen zum Wieder-Einblenden.</p>
    <div class="chips">${data.dislikes.map((id) => `<button class="chip small" data-action="undislike" data-id="${id}">${esc(EX[id]?.name || id)} ✕</button>`).join('')}</div>
  </section>` : ''}
  <section class="card">
    <div class="label">Claude-API-Key (optional)</div>
    <p class="muted small">Für den Wochen-Check mit Claude brauchst du keinen Key: Coach → Check kopieren und in Claude einfügen. Mit Key geht es direkt aus der App.</p>
    <label class="field"><span>API-Key</span><input id="api-key" class="in wide" type="password" autocomplete="off" placeholder="sk-ant-…" value="${esc(data.settings.apiKey)}"></label>
    <label class="switch"><input type="checkbox" id="use-claude" ${data.settings.useClaude ? 'checked' : ''}> Claude für den KI-Wochen-Check nutzen</label>
    <p class="muted small">Die App plant komplett ohne KI. Der Key bleibt auf diesem Gerät und geht nur an api.anthropic.com (${MODEL}, ca. 5–10 Cent pro Check).</p>
  </section>
  <section class="card">
    <div class="label">Hilfe</div>
    <div class="row wrap">
      <button class="btn small" data-action="guide">Trainingseinheiten erklärt</button>
      <button class="btn small" data-action="intro">▶ Intro-Trailer</button>
    </div>
  </section>
  <section class="card">
    <div class="label">Akzentfarbe</div>
    <div class="swatches">${ACCENTS.map((c) => `<div class="swatch-wrap"><button class="swatch ${(data.settings.accent || 'lavender') === c.id ? 'on' : ''}" style="background:linear-gradient(135deg, ${c.a}, ${c.b})" data-action="accent" data-v="${c.id}" aria-label="${c.name}"></button><span class="swatch-label">${c.name}</span></div>`).join('')}</div>
  </section>
  <section class="card">
    <div class="label">Daten</div>
    <p class="muted small">Alles liegt nur auf diesem iPhone. Sichere regelmäßig ein Backup: „Backup sichern“ öffnet das Teilen-Menü, dort „In Dateien sichern“ → iCloud Drive.</p>
    <p class="small">Letztes Backup: <b>${data.settings.lastBackup ? `${fmtDate(data.settings.lastBackup)} (${backupAgeText()})` : 'noch keins'}</b></p>
    <div class="row wrap">
      <button class="btn small" data-action="export">Backup sichern</button>
      <label class="btn small">Backup importieren<input type="file" id="import-file" accept="application/json" hidden></label>
      <button class="btn small ghost danger" data-action="wipe">Alles löschen</button>
    </div>
  </section>
  <p class="muted small center foot"><span id="app-version">Version …</span> · Updates kommen automatisch · <button class="link small" data-action="force-update">Update erzwingen</button></p>`;
}

// ---------- Events ----------
function itemAt(el) { return data.active.blocks[+el.dataset.b].items[+el.dataset.i]; }

document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-action], .tab');
  if (!t) return;
  if (t.classList.contains('tab')) { setView(t.dataset.view); return; }
  const a = t.dataset.action;
  switch (a) {
    case 'goto': setView(t.dataset.to); break;
    case 'tpl': todayTpl = t.dataset.tpl; render(); break;
    case 'runtype': runType = t.dataset.id; render(); break;
    case 'dur': data.profile.duration = +t.dataset.min; persist(); render(); break;
    case 'loc': {
      const id = t.dataset.id;
      if (id === 'home' && !data.homeGym) { toast('Richte zuerst dein Home-Gym ein.'); openSetup(); break; }
      data.location = id; data.equipment = equipFor(id); persist(); render(); break;
    }
    case 'setup': openSetup(); break;
    case 'intro': showIntro(null); break;
    case 'guide': guideModal(t.dataset.sec); break;
    case 'force-update': forceUpdate(); break;
    case 'fb': fbDraft[t.dataset.k] = fbDraft[t.dataset.k] === t.dataset.v ? '' : t.dataset.v; feedbackModal(); break;
    case 'fb-pain': {
      const id = t.dataset.id;
      if (id === 'none') Object.assign(fbDraft, { pain: [], strain: [], joint: false, muscle: false });
      else fbDraft.pain = fbDraft.pain.includes(id) ? fbDraft.pain.filter((x) => x !== id) : [...fbDraft.pain, id];
      feedbackModal(); break;
    }
    case 'fb-kind': fbDraft[t.dataset.k] = !fbDraft[t.dataset.k]; feedbackModal(); break;
    case 'fb-strain': { const id = t.dataset.id; fbDraft.strain = fbDraft.strain.includes(id) ? fbDraft.strain.filter((x) => x !== id) : [...fbDraft.strain, id]; feedbackModal(); break; }
    case 'strain-clear': data.strainCleared = { ...(data.strainCleared || {}), [t.dataset.m]: todayISO() }; persist(); render(); toast('Schön! Die Zerrungs-Anpassung endet.'); break;
    case 'sore-toggle': data.sore = soreActive(data) ? null : { date: todayISO(), muscles: [] }; persist(); render(); break;
    case 'sore-muscle': {
      const ms = soreMuscles(data); const id = t.dataset.id;
      data.sore = { date: todayISO(), muscles: ms.includes(id) ? ms.filter((x) => x !== id) : [...ms, id] };
      persist(); render(); break;
    }
    case 'fb-dislike': { const id = t.dataset.id; fbDraft.dislikes = fbDraft.dislikes.includes(id) ? fbDraft.dislikes.filter((x) => x !== id) : [...fbDraft.dislikes, id]; feedbackModal(); break; }
    case 'fb-save': saveFeedback(); break;
    case 'fb-skip': fbDraft = null; closeModal(); toast('Okay – du kannst die Rückmeldung im Verlauf nachholen.'); break;
    case 'fb-later': { const s = data.sessions.find((x) => x.id === t.dataset.id); if (s) openFeedback(s); break; }
    case 'undislike': data.dislikes = (data.dislikes || []).filter((x) => x !== t.dataset.id); persist(); render(); toast('Übung wieder eingeblendet.'); break;
    case 'su-sex': setupDraft.sex = t.dataset.v; setupModal(); break;
    case 'su-days': setupDraft.days = +t.dataset.v; setupModal(); break;
    case 'su-goal': setupDraft.goal = t.dataset.v; setupModal(); break;
    case 'su-sport': setupDraft.sport = t.dataset.v; setupModal(); break;
    case 'su-season': setupDraft.season = t.dataset.v; setupModal(); break;
    case 'su-dur': setupDraft.duration = +t.dataset.v; setupModal(); break;
    case 'su-zone': { const id = t.dataset.id; setupDraft.zones = setupDraft.zones.includes(id) ? setupDraft.zones.filter((x) => x !== id) : [...setupDraft.zones, id]; setupModal(); break; }
    case 'prof-zone': { const id = t.dataset.id; const z = data.profile.zones || []; data.profile.zones = z.includes(id) ? z.filter((x) => x !== id) : [...z, id]; persist(); render(); break; }
    case 'su-equip': { const id = t.dataset.id; setupDraft.homeGym = setupDraft.homeGym.includes(id) ? setupDraft.homeGym.filter((x) => x !== id) : [...setupDraft.homeGym, id]; setupModal(); break; }
    case 'su-save': saveSetup(); break;
    case 'home-equip': {
      const id = t.dataset.id; const hg = data.homeGym || [];
      data.homeGym = hg.includes(id) ? hg.filter((x) => x !== id) : [...hg, id]; persist(); render(); break;
    }
    case 'accent': setAccent(t.dataset.v); render(); break;
    case 'equip': {
      const id = t.dataset.id; const tr = data.travelEquip || [];
      data.travelEquip = tr.includes(id) ? tr.filter((x) => x !== id) : [...tr, id];
      data.equipment = [...data.travelEquip];
      persist(); render(); break;
    }
    case 'plan-rule': startPlan(); break;
    case 'finisher': finisher = t.dataset.v === '1'; render(); break;
    case 'feel': data.today = { date: todayISO(), feel: t.dataset.v }; persist(); render(); break;
    case 'set-done': {
      const it = itemAt(t); const st = it.sets[+t.dataset.s];
      const missing = st.r === '' ? 'r' : (EX[it.exId].load === 'kg' && st.w === '' ? 'w' : null);
      if (!st.done && missing) {
        const inp = document.querySelector(`input[data-field="${missing}"][data-b="${t.dataset.b}"][data-i="${t.dataset.i}"][data-s="${t.dataset.s}"]`);
        if (inp) { inp.focus(); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); }
        return;
      }
      const key = `${t.dataset.b}:${t.dataset.i}:${t.dataset.s}`;
      if (st.done && lastAuto.key === key && Date.now() - lastAuto.at < 1500) { render(); break; } // gerade automatisch abgehakt
      st.done = !st.done;
      if (st.done) { carryWeight(it, +t.dataset.s); startTimer(it.rest); }
      persist(); render(); break;
    }
    case 'item-done': { const it = itemAt(t); it.done = !it.done; persist(); render(); break; }
    case 'add-set': { const it = itemAt(t); const lastS = it.sets[it.sets.length - 1]; it.sets.push({ tw: lastS?.w ?? '', w: lastS?.w ?? '', r: '', done: false }); persist(); render(); break; }
    case 'del-set': {
      const it = itemAt(t);
      if (it.sets.length <= 1) break;
      const last = it.sets[it.sets.length - 1];
      if (last.done && !confirm('Der letzte Satz ist schon abgehakt. Trotzdem löschen?')) break;
      it.sets.pop(); persist(); render(); break;
    }
    case 'remove': {
      if (!confirm('Übung aus der heutigen Einheit entfernen?')) return;
      const items = data.active.blocks[+t.dataset.b].items;
      const [gone] = items.splice(+t.dataset.i, 1);
      // Supersatz-Partner wird wieder ein normaler Satz mit normaler Pause
      const p = gone && gone.ss && items.find((x) => x.ss && x.ss[0] === gone.ss[0]);
      if (p) { delete p.ss; p.rest = defaultRest(EX[p.exId], p.main); }
      persist(); render(); break;
    }
    case 'cues': { const u = $(`#cues-${t.dataset.uid}`); if (u) u.hidden = !u.hidden; break; }
    case 'video': videoModal(t.dataset.ex); break;
    case 'save-video': {
      const url = $('#vid-url').value.trim();
      if (url && !youtubeId(url)) { toast('Bitte einen YouTube-Link einfügen.'); return; }
      if (url) data.videos[t.dataset.ex] = url; else delete data.videos[t.dataset.ex];
      persist(); videoModal(t.dataset.ex); toast(url ? 'Video gespeichert.' : 'Video entfernt.'); break;
    }
    case 'swap': swapModal(+t.dataset.b, +t.dataset.i); break;
    case 'do-swap': {
      const old = itemAt(t); const ex = EX[t.dataset.ex];
      const n = makeItem(data, ex, Math.max(1, old.sets.length), { main: old.main, deload: data.active.deload, reentry: data.active.reentry });
      n.slotKey = old.slotKey; n.prio = old.prio;
      if (old.ss) { n.ss = old.ss; n.rest = old.rest; }
      data.active.blocks[+t.dataset.b].items[+t.dataset.i] = n;
      persist(); closeModal(); render(); break;
    }
    case 'close': closeModal(); actDraft = null; setupDraft = null; fbDraft = null; break;
    case 'act-new': newActivity(); break;
    case 'act-type': actDraft.type = t.dataset.id; activityModal(); break;
    case 'act-region': actDraft.region = t.dataset.k; activityModal(); break;
    case 'act-pick': actDraft.sc = $('#modal-body').scrollTop; actDraft.pick = true; activityModal(); break;
    case 'act-pick-close': actDraft.pick = false; activityModal(); $('#modal-body').scrollTop = actDraft.sc || 0; break;
    case 'act-add-ex': {
      actDraft.exs.push(newLogEx(t.dataset.ex)); actDraft.pick = false; activityModal();
      const card = [...document.querySelectorAll('#modal-body .log-ex')].pop();
      if (card) card.scrollIntoView({ block: 'center' });
      break;
    }
    case 'act-ex-del': actDraft.exs.splice(+t.dataset.ei, 1); activityModal(); break;
    case 'act-set-add': { const e = actDraft.exs[+t.dataset.ei]; const l = e.sets[e.sets.length - 1]; e.sets.push({ w: l ? l.w : '', r: '' }); activityModal(); break; }
    case 'act-set-del': actDraft.exs[+t.dataset.ei].sets.splice(+t.dataset.si, 1); activityModal(); break;
    case 'act-copy': copyLogFrom(t.dataset.id); break;
    case 'act-min': actDraft.minutes = +t.dataset.min; activityModal(); break;
    case 'act-int': actDraft.intensity = t.dataset.k; activityModal(); break;
    case 'act-save': saveActivity(); break;
    case 'act-edit': {
      const a = (data.activities || []).find((x) => x.id === t.dataset.id);
      const ls = !a && data.sessions.find((x) => x.logged && x.id === t.dataset.id);
      if (a) { actDraft = { region: '', exs: [], ...a }; activityModal(); } else if (ls) { actDraft = logDraftOf(ls); activityModal(); }
      break;
    }
    case 'act-del': if (confirm('Dieses Training löschen?')) { data.activities = (data.activities || []).filter((x) => x.id !== t.dataset.id); data.sessions = data.sessions.filter((x) => !(x.logged && x.id === t.dataset.id)); clearCaches(); persist(); closeModal(); actDraft = null; render(); } break;
    case 'finish': finishSession(); break;
    case 'discard': if (confirm('Einheit verwerfen? Eingetragene Sätze gehen verloren.')) { data.active = null; stopTimer(); keepAwake(false); persist(); render(); } break;
    case 'timer-minus': if (timer) { timer.end -= 15000; tick(); } break;
    case 'timer-plus': if (timer) { timer.end += 15000; timer.total += 15; tick(); } break;
    case 'timer-stop': stopTimer(); break;
    case 'hist-month': {
      const [y, mo] = histMonth.split('-').map(Number);
      const d = new Date(y, mo - 1 + Number(t.dataset.d), 1);
      const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (next <= todayISO().slice(0, 7)) { histMonth = next; render(); }
      break;
    }
    case 'repeat': repeatSession(t.dataset.id); break;
    case 'pain-clear': data.painCleared = { ...(data.painCleared || {}), [t.dataset.region]: todayISO() }; persist(); render(); toast('Schön! Der Ausgleich für diese Region endet.'); break;
    case 'iv-open': ivOpen(+t.dataset.b, +t.dataset.i); break;
    case 'iv-start': ivStart(); break;
    case 'iv-rounds': if (ivc && !ivc.phases) { ivc.rounds = Math.min(30, Math.max(1, ivc.rounds + Number(t.dataset.d))); ivRender(); } break;
    case 'iv-sets': if (ivc && !ivc.phases) { ivc.sets = Math.min(6, Math.max(1, ivc.sets + Number(t.dataset.d))); ivRender(); } break;
    case 'iv-pause':
      if (ivc && ivc.phases) {
        if (ivc.paused != null) { ivc.end = Date.now() + ivc.paused; ivc.paused = null; } else ivc.paused = Math.max(0, ivc.end - Date.now());
        ivRender();
      }
      break;
    case 'iv-skip': if (ivc && ivc.phases) { if (ivc.paused != null) ivc.paused = null; ivNext(); } break;
    case 'iv-stop': if (ivc && confirm('Intervall-Uhr beenden?')) ivClose(); break;
    case 'iv-close': ivClose(); break;
    case 'hist': openHistory = openHistory === t.dataset.id ? null : t.dataset.id; render(); break;
    case 'del-session': if (confirm('Diese Einheit endgültig löschen?')) { data.sessions = data.sessions.filter((s) => s.id !== t.dataset.id); clearCaches(); persist(); render(); } break;
    case 'health-run': healthPending = true; location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT_NAME)}`; break;
    case 'health-paste': pasteHealth(); break;
    case 'health-apply': if (importHealth($('#health-text')?.value || '')) closeModal(); break;
    case 'health-setup': healthSetupModal(); break;
    case 'save-bw': {
      const val = (id) => { const v = ($(id)?.value || '').trim(); return v === '' ? null : parseFloat(v.replace(',', '.')); };
      const kg = val('#bw-in'); const muscle = val('#bw-muscle'); const fat = val('#bw-fat');
      if (!(kg > 30 && kg < 300)) { toast('Bitte ein gültiges Gewicht eingeben.'); return; }
      if (muscle != null && !(muscle >= 10 && muscle < kg)) { toast('Muskelmasse in kg bitte prüfen (kleiner als das Körpergewicht).'); return; }
      if (fat != null && !(fat >= 3 && fat <= 60)) { toast('Körperfett bitte in % eingeben (3–60).'); return; }
      setBodyweight({ kg, muscle, fat });
      persist(); render(); toast(muscle || fat ? 'Gewicht und Körperwerte gespeichert.' : 'Gewicht gespeichert.'); break;
    }
    case 'review': runReview(); break;
    case 'claude-copy': copyText(reviewPromptText(data), 'Check kopiert – jetzt in einen neuen Claude-Chat einfügen.'); break;
    case 'claude-paste': pasteModal(); break;
    case 'copy-select': {
      const ta = $('#copy-text');
      if (!ta) break;
      ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      toast(ok ? 'Kopiert.' : 'Text ist markiert – jetzt „Kopieren“ wählen.', 4000);
      break;
    }
    case 'claude-clip': navigator.clipboard.readText().then((txt) => { const a = $('#claude-answer'); if (a) a.value = txt; }, () => toast('Kein Zugriff auf die Zwischenablage – bitte ins Feld tippen und einfügen.', 5000)); break;
    case 'claude-apply': applyPasted(); break;
    case 'ideas-copy': copyText(`Regel-Ideen aus den Claude-Wochen-Checks der Athletik-App – bitte prüfen und, wo sinnvoll, fest in den Regel-Check (ruleReview) und REGELWERK.md einbauen:\n\n${(data.ruleIdeas || []).filter((x) => !x.done).map((x) => `- ${x.rule}${x.why ? ` (Begründung: ${x.why})` : ''} [${x.date}]`).join('\n')}`, 'Ideen kopiert.'); break;
    case 'ideas-done': if (confirm('Alle Regel-Ideen als eingebaut markieren? Sie verschwinden aus der Liste.')) { (data.ruleIdeas || []).forEach((x) => { x.done = true; }); persist(); render(); } break;
    case 'review-rule': runRuleReview(); break;
    case 'reset-coach': if (confirm('Anpassungen aus dem Wochen-Check zurücksetzen?')) { data.coach = null; persist(); render(); } break;
    case 'new-block': if (confirm('Neuen Block ab heute starten?')) { data.block = { start: todayISO(), n: blockInfo(data).block + 1 }; clearCaches(); persist(); render(); } break;
    case 'export': exportJSON(data).then((ok) => { if (!ok) return; data.settings.lastBackup = todayISO(); delete data.settings.backupSnooze; persist(); render(); toast('Backup gesichert.'); }); break;
    case 'backup-later': data.settings.backupSnooze = todayISO(); persist(); render(); break;
    case 'wipe': if (confirm('Wirklich ALLE Daten löschen? Das kann nicht rückgängig gemacht werden.') && confirm('Sicher? Vorher Backup exportiert?')) { const key = data.settings.apiKey; localStorage.clear(); data = load(); data.settings.apiKey = key; persist(); render(); } break;
    default: break;
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.run && data.active) {
    const it = itemAt(t);
    it.run[t.dataset.run] = t.value;
    const p = document.getElementById(`pace-${it.uid}`);
    if (p) p.textContent = pace(it.run.min, it.run.km) || 'Pace –';
    persist();
  }
  if (t.dataset.cond && data.active) {
    const it = itemAt(t);
    it.cond = { min: '', m: '', ...(it.cond || {}) };
    it.cond[t.dataset.cond] = t.value;
    if (condLog(it).min > 0 && !it.done) {
      it.done = true;
      const card = document.getElementById(`it-${it.uid}`);
      if (card) { card.classList.add('done'); const c = card.querySelector('.ex-head .check'); if (c) c.classList.add('on'); }
    }
    persist();
  }
  if (t.dataset.field && data.active) {
    const st = itemAt(t).sets[+t.dataset.s];
    const v = t.value.replace(',', '.');
    st[t.dataset.field] = v === '' ? '' : (isNaN(+v) ? st[t.dataset.field] : v);
    persist();
  }
  if (t.dataset.exnote) {
    data.exNotes = data.exNotes || {};
    const v = t.value.trim().slice(0, 120);
    if (v) data.exNotes[t.dataset.exnote] = v; else delete data.exNotes[t.dataset.exnote];
    persist();
  }
  if (t.id === 'fb-note' && fbDraft) fbDraft.note = t.value;
  if (setupDraft && t.dataset.su) setupDraft[t.dataset.su] = t.value;
  if (actDraft && t.id && t.id.startsWith('act-')) {
    const map = { 'act-date': 'date', 'act-min': 'minutes', 'act-km': 'km', 'act-note': 'note' };
    if (map[t.id]) actDraft[map[t.id]] = t.value;
  }
  if (actDraft && t.dataset.lf) { const st = actDraft.exs[+t.dataset.ei]?.sets[+t.dataset.si]; if (st) st[t.dataset.lf] = t.value; }
  if (t.id === 'act-q') {
    const words = t.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let any = false;
    document.querySelectorAll('#modal-body [data-q]').forEach((b) => { const hit = words.every((w) => b.dataset.q.includes(w)); b.hidden = !hit; any = any || hit; });
    document.querySelectorAll('#modal-body [data-grp-label]').forEach((l) => { l.hidden = words.length > 0; });
    const none = $('#act-q-none'); if (none) none.hidden = any;
  }
});

document.addEventListener('change', async (e) => {
  if (e.target.dataset && e.target.dataset.exnote) { render(); return; }
  const t = e.target;
  if (t.dataset.field && data.active) autoComplete(t);
  if (t.dataset.lf && actDraft) carryLog(t);
  if (setupDraft && t.dataset.su) setupDraft[t.dataset.su] = t.value; // Auswahlfelder (Spieltag) zuverlässig übernehmen
  if (t.id === 'api-key') { data.settings.apiKey = t.value.trim(); persist(); toast(t.value.trim() ? 'API-Key gespeichert.' : 'API-Key entfernt.'); render(); }
  if (t.id === 'use-claude') { data.settings.useClaude = t.checked; persist(); render(); }
  if (t.dataset.prof) {
    const k = t.dataset.prof;
    const numeric = ['age', 'weight', 'days', 'duration', 'goalWeight', 'hrMax', 'hrRest', 'homeMaxDb'].includes(k);
    const optional = ['goalWeight', 'hrMax', 'hrRest', 'homeMaxDb'].includes(k);
    const v = optional && t.value.trim() === '' ? '' : numeric ? parseFloat(t.value.replace(',', '.')) : t.value;
    if (numeric && v !== '' && isNaN(v)) return;
    data.profile[k] = v;
    data.profile.setup = true;
    const replan = ['days', 'goal', 'sport', 'season', 'matchDay'].includes(k);
    if (replan) todayTpl = null;
    persist();
    if (replan || k.startsWith('hr') || k === 'age' || k === 'sex') render();
  }
  if (t.id === 'ex-select') { progressEx = t.value; render(); }
  if (t.id === 'import-file' && t.files[0]) {
    try { data = await importJSON(t.files[0], data); clearCaches(); persist(); toast('Backup importiert.'); render(); }
    catch (err) { toast(err.message || 'Import fehlgeschlagen.'); }
  }
});

// Vorgeschlagenes Gewicht beim Antippen leeren (wie bei den Wdh.) – bleibt als grauer Platzhalter sichtbar;
// ohne Eingabe wird es beim Verlassen wiederhergestellt
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (!t.dataset || t.dataset.field !== 'w' || !data.active) return;
  const st = itemAt(t).sets[+t.dataset.s];
  if (st.done || t.value === '') return;
  t.dataset.prev = t.value; t.placeholder = t.value; t.value = '';
});
document.addEventListener('focusout', (e) => {
  const t = e.target;
  if (!t.dataset || t.dataset.field !== 'w' || !data.active || t.dataset.prev == null) return;
  if (t.value.trim() === '') {
    t.value = t.dataset.prev;
    const st = itemAt(t).sets[+t.dataset.s];
    st.w = t.dataset.prev.replace(',', '.');
    persist();
  }
  delete t.dataset.prev;
});

// iOS: Solange die Tastatur offen ist, Navigationsleiste und Start-Knopf ausblenden (sonst schweben sie über
// der Tastatur oder bleiben danach versetzt stehen). Nach dem Schließen die Scroll-Position neu setzen –
// das lässt iOS feste Leisten wieder ganz unten zeichnen.
const isTyping = (el) => !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'file', 'button', 'submit'].includes(el.type)));
const nudgeFixed = () => requestAnimationFrame(() => window.scrollTo(window.scrollX, window.scrollY));
let kbTimer = null;
document.addEventListener('focusin', (e) => { if (isTyping(e.target)) { clearTimeout(kbTimer); document.body.classList.add('kb'); } });
document.addEventListener('focusout', (e) => {
  if (!isTyping(e.target)) return;
  clearTimeout(kbTimer);
  kbTimer = setTimeout(() => {
    if (isTyping(document.activeElement)) return; // nur ins nächste Feld gewechselt
    document.body.classList.remove('kb');
    nudgeFixed();
  }, 150);
});
if (window.visualViewport) {
  // Tastatur zu (Ansicht wieder fast so hoch wie das Fenster) → feste Leisten neu ausrichten
  window.visualViewport.addEventListener('resize', () => { if (window.visualViewport.height > window.innerHeight * 0.85) nudgeFixed(); });
}
window.addEventListener('orientationchange', () => setTimeout(nudgeFixed, 300));
document.addEventListener('visibilitychange', () => { if (!document.hidden) nudgeFixed(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && healthPending && view === 'progress') { render(); toast('Jetzt „Einfügen“ tippen.'); } });

$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
window.addEventListener('resize', () => { if (view === 'progress') drawCharts(); });

// ---------- Start ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !DEMO) {
  // Updates: neuen Service Worker suchen (beim Start und beim Zurückkehren in die App);
  // wird er aktiv, lädt die App einmal neu – nie mitten in einem Training.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    if (data.active) { toast('Update geladen – aktiv beim nächsten Öffnen.'); return; }
    reloaded = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}
setAccent(data.settings.accent || 'lavender');
if (!DEMO) requestPersistence();
if (data.active && !DEMO) keepAwake(true);
// Allererster Start: erst der Trailer, dann die Einrichtung
const firstLaunch = !DEMO && !data.profile.setup && !data.sessions.length && !introSeen();
if (['history', 'progress', 'coach', 'settings'].includes(params.get('view'))) setView(params.get('view')); else render();
if (firstLaunch) showIntro(() => openSetup());
if (DEMO && params.get('view') === 'setup') openSetup();
if (DEMO && params.get('view') === 'session') {
  const b = document.querySelector('.t-power') || document.querySelector('.t-strength');
  if (b) window.scrollTo(0, b.closest('.block').offsetTop - 12);
}
