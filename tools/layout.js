// Prüft, dass die untere Leiste auf jeder Seite immer sichtbar ist (vor jedem Update ausführen).
// Im Browser (lokaler Server): (await import('/tools/layout.js')).runAll() → { ok, fails, checks }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = [[375, 667], [393, 852]]; // kleines und aktuelles iPhone

export async function runAll() {
  const fails = []; let checks = 0;
  for (const [w, h] of SIZES) {
    for (const page of ['today', 'session', 'history', 'progress', 'coach', 'settings']) {
      const f = document.createElement('iframe');
      f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;border:0;z-index:999`;
      f.src = `/index.html?demo&view=${page}`;
      document.body.appendChild(f);
      await new Promise((r) => { f.onload = r; });
      const win = f.contentWindow, doc = f.contentDocument;
      for (let i = 0; i < 100 && !doc.querySelector('#view')?.children.length; i++) await wait(50);
      const view = doc.querySelector('#view'), nav = doc.querySelector('.tabs'), timer = doc.querySelector('#timer');
      const check = (when) => {
        checks++;
        const r = nav.getBoundingClientRect();
        const onTop = [...nav.querySelectorAll('.tab')].every((t) => {
          const b = t.getBoundingClientRect();
          return t.contains(doc.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
        });
        if (r.height < 40 || Math.abs(r.bottom - win.innerHeight) > 1 || !onTop) fails.push(`${page} ${w}×${h}: Leiste fehlt (${when})`);
        if (win.scrollY || doc.documentElement.scrollHeight > win.innerHeight + 1) fails.push(`${page} ${w}×${h}: Fenster scrollt (${when})`);
      };
      if (!view.children.length) fails.push(`${page} ${w}×${h}: Seite leer`);
      check('Start');
      view.scrollTop = 1e6; await wait(50);
      check('ganz unten');
      // Letzter Inhalt darf nicht unter der Leiste liegen
      const last = [...view.children].filter((e) => !e.matches('.cta-bar') && e.offsetHeight).pop();
      if (last && last.getBoundingClientRect().bottom > nav.getBoundingClientRect().top + 1) fails.push(`${page} ${w}×${h}: Inhalt verdeckt`);
      timer.hidden = false; check('Pausen-Timer'); timer.hidden = true;
      // Feld antippen, dann Seite neu aufbauen, ohne dass das Feld verlassen wird (Fehler bis Version 68)
      const inp = doc.createElement('input'); view.appendChild(inp);
      inp.focus(); inp.dispatchEvent(new win.FocusEvent('focusin', { bubbles: true })); await wait(50);
      check('Tippen');
      inp.remove(); await wait(250);
      check('nach dem Tippen');
      f.remove();
    }
  }
  return { ok: !fails.length, checks, fails };
}
