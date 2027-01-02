// Startet tools/layout.js in einem echten Browser: node tools/layout-ci.cjs [chromium|webkit] (Server auf Port 8765 nötig)
const pw = require('playwright');
(async () => {
  const b = await pw[process.argv[2] || 'chromium'].launch();
  const p = await b.newPage({ viewport: { width: 800, height: 900 } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/README.md');
  await p.setContent('<!doctype html><body></body>');
  const r = await p.evaluate(async () => (await import('/tools/layout.js')).runAll());
  await b.close();
  console.log(JSON.stringify({ ...r, errors }, null, 1));
  process.exit(r.ok && !errors.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
