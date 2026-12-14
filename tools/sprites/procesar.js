// =============================================================
//  Procesa las hojas de sprites de assets/sprites/fuente/ y genera:
//    assets/sprites/<nombre>.png        atlas del personaje
//    assets/sprites/<nombre>-club.png   el mismo atlas con la camiseta del club
//    js/sprites-data.js                 posición de cada cuadro y dónde van los pies
//
//  Uso (necesita Node 20+ y Google Chrome instalado):
//    node --experimental-websocket tools/sprites/procesar.js
//  Para cambiar un personaje: reemplazar su PNG en assets/sprites/fuente/ y volver a correrlo.
// =============================================================
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const PERSONAJES = [
  { nombre: 'juancho', club: 'sanlorenzo' },
  { nombre: 'mariano', club: 'boca' },
  // Chipi: filas sentado, corriendo, ladrando, saltando. Sentado mide 58 px.
  { nombre: 'chipi', alto: 58, perro: true },
  // enemigos (sin camiseta). Las filas de cada uno se conectan en SPRITE_MAPAS (js/sprites.js)
  { nombre: 'vendedor' },
  { nombre: 'estafador' },
  { nombre: 'patovica' },
  { nombre: 'transito' },
  { nombre: 'guru' },
  { nombre: 'politico' },
  { nombre: 'funcionario' },
  { nombre: 'operador' },
  { nombre: 'guardaespaldas' },
  { nombre: 'valijas' },
  { nombre: 'tirador' },
  { nombre: 'escudo' },
  { nombre: 'veloz' },
  { nombre: 'grandote' },
  { nombre: 'estratega' },
  { nombre: 'peluca' },
  { nombre: 'peluca2' },
  { nombre: 'empleada' },
  { nombre: 'policia' },
  { nombre: 'cafetero' },
  { nombre: 'secuestrador' },
  // aliados (5 filas: parado, caminar, especial, hablar, agradecer)
  { nombre: 'diego' },
  { nombre: 'cartonero' },
  { nombre: 'julio' },
  { nombre: 'jubilado' },
  { nombre: 'manifestante' },
  { nombre: 'rosa', alto: 68 },
  { nombre: 'jubilada', alto: 68 },
  { nombre: 'madre', alto: 68 },
  // motos con los personajes ya dibujados arriba (Nivel 2). "alto" = alto de la moto con los que van arriba
  { nombre: 'moto-heroes', alto: 88, vehiculo: true },
  { nombre: 'moto-transito', alto: 84, vehiculo: true },
];
const ALTO = 72; // alto en píxeles del personaje parado (como el resto del juego)

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
  if (!chrome) throw new Error('No encontré Google Chrome');
  const dbg = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + dbg, '--user-data-dir=' + path.join(require('os').tmpdir(), 'chipi-sprites'), 'about:blank']);
  try {
    let targets;
    for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (targets.some((t) => t.type === 'page')) break; } catch (e) { /* todavía no */ } await sleep(250); }
    const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0; const pend = {};
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
    const call = (method, params) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });

    const esperar = async () => {
      for (let i = 0; i < 240; i++) {
        await sleep(500);
        const e = await call('Runtime.evaluate', { expression: "(document.getElementById('out')||{}).textContent||''", returnByValue: true });
        const t = (e.result && e.result.result && e.result.result.value) || '';
        if (t.startsWith('JSON')) return JSON.parse(t.slice(4, -3));
      }
      return null;
    };
    // "procesar.js objetos" rehace sólo la hoja de objetos (los personajes quedan como están)
    const soloObjetos = process.argv[2] === 'objetos';
    let datos = {};
    if (soloObjetos) datos = JSON.parse(/SPRITES_DATA = (.*);\n/.exec(fs.readFileSync(path.join(ROOT, 'js/sprites-data.js'), 'utf8'))[1]);
    for (const p of soloObjetos ? [] : PERSONAJES) {
      const src = `/assets/sprites/fuente/${p.nombre}.png`;
      if (!fs.existsSync(path.join(ROOT, src))) { console.log('falta', src); continue; }
      await call('Page.navigate', { url: `http://127.0.0.1:${port}/tools/sprites/procesar.html?src=${src}&club=${p.club || ''}&alto=${p.alto || ALTO}${p.perro ? '&perro=1' : ''}${p.vehiculo ? '&vehiculo=1' : ''}` });
      let r = null;
      for (let i = 0; i < 240 && !r; i++) {
        await sleep(500);
        const e = await call('Runtime.evaluate', { expression: "(document.getElementById('out')||{}).textContent||''", returnByValue: true });
        const t = (e.result && e.result.result && e.result.result.value) || '';
        if (t.startsWith('JSON')) r = JSON.parse(t.slice(4, -3));
      }
      if (!r || r.error) { console.log(p.nombre, 'ERROR', r && r.error); continue; }
      const png = (u) => Buffer.from(u.split(',')[1], 'base64');
      fs.writeFileSync(path.join(ROOT, 'assets/sprites', p.nombre + '.png'), png(r.base));
      if (r.club) fs.writeFileSync(path.join(ROOT, 'assets/sprites', p.nombre + '-club.png'), png(r.club));
      datos[p.nombre] = { filas: r.filas, club: !!r.club };
      console.log(p.nombre + ':', r.filas.map((f) => f.length).join(' + '), 'cuadros por fila');
    }
    // objetos, vehículos y escenografía: una sola hoja (fuente/objetos.png) → assets/sprites/objetos.png
    let objetos = {};
    if (fs.existsSync(path.join(ROOT, 'assets/sprites/fuente/objetos.png'))) {
      await call('Page.navigate', { url: `http://127.0.0.1:${port}/tools/sprites/objetos.html?src=/assets/sprites/fuente/objetos.png` });
      const r = await esperar();
      if (!r || r.error) console.log('objetos ERROR', r && r.error);
      else {
        fs.writeFileSync(path.join(ROOT, 'assets/sprites/objetos.png'), Buffer.from(r.base.split(',')[1], 'base64'));
        objetos = r.objetos; console.log('objetos:', Object.keys(objetos).length);
      }
    }
    const js = '// Generado por tools/sprites/procesar.js — no editar a mano.\n' +
      '// Cuadros de cada personaje (x, y, w, h en el atlas; ax, ay = dónde van los pies; aire = cuadro en el aire).\n' +
      'const SPRITES_DATA = ' + JSON.stringify(datos) + ';\n' +
      '// Objetos (x, y, w, h en assets/sprites/objetos.png)\n' +
      'const OBJETOS_DATA = ' + JSON.stringify(objetos) + ';\n';
    fs.writeFileSync(path.join(ROOT, 'js/sprites-data.js'), js);
    console.log('listo: js/sprites-data.js');
    ws.close();
  } finally { proc.kill(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
