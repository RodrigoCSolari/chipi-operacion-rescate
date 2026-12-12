'use strict';
// =============================================================
//  Bucle principal: lógica fija a 60 cuadros por segundo
// =============================================================
const STEP = 1000 / 60;
let last = performance.now(), acc = 0;

function frame(now) {
  acc += Math.min(100, now - last);
  last = now;
  let n = 0;
  while (acc >= STEP && n < 4) {
    pollInput();
    Game.scene.update();
    tick++;
    acc -= STEP; n++;
  }
  if (n === 4) acc = 0;
  Music.update();
  Game.scene.draw();
  requestAnimationFrame(frame);
}

// Hoja de personajes (index.html#demo=personajes): para revisar el arte de cerca.
// Flechas ← → cambian de pose.
class SheetScene {
  constructor() {
    this.f = 0; this.p = +(new URLSearchParams(location.hash.slice(1)).get('pose') || 0);
    this.poses = ['idle', 'walk', 'punch', 'kick', 'weapon', 'uppercut', 'jumpkick', 'hurt', 'cheer', 'down'];
    this.list = [
      ['JUANCHO', LOOKS.juancho, 'tijeras'], ['MARIANO', LOOKS.mariano, 'maquina'], ['DIEGO', LOOKS.diego, null],
      ['VENDEDOR', ENEMY_TYPES.vendedor.look, 'laptop'], ['ESTAFADOR', ENEMY_TYPES.estafador.look, 'phone'],
      ['PATOVICA', ENEMY_TYPES.patovica.look, null], ['TRANSITO', ENEMY_TYPES.transito.look, 'talonario'],
      ['GURU', ENEMY_TYPES.guru.look, 'laptop'], ['CARTONERO', LOOKS.cartonero, null], ['VECINA', LOOKS.vecina, 'bolsa'],
    ];
  }
  update() {
    this.f++;
    if (Pads[0].pressed('right') || Pads[1].pressed('right')) this.p = (this.p + 1) % this.poses.length;
    if (Pads[0].pressed('left') || Pads[1].pressed('left')) this.p = (this.p + this.poses.length - 1) % this.poses.length;
  }
  draw() {
    rect(0, 0, W, H, '#3b4a6b'); rect(0, 100, W, 4, '#2c3850'); rect(0, 206, W, 4, '#2c3850');
    const pose = this.poses[this.p];
    txt('POSE: ' + pose.toUpperCase() + '  (< >)', W / 2, 4, '#ffd32a', 'center', 8);
    this.list.forEach(([name, look, tool], i) => {
      const x = 32 + (i % 5) * 64, y = i < 5 ? 100 : 206;
      drawShadow(x, y, 12);
      drawPerson(x, y, 1, look, pose, this.f, { tool, toolAttack: pose === 'weapon', guard: true });
      txt(name, x, y + 2 + (i % 2) * 9, '#ffffff', 'center', 8);
    });
    drawDog(W - 24, 32, -1, this.f, true);
  }
}

// Atajos para desarrollo: index.html#demo=intro | pelea | jefe | diego | final | personajes
function devBoot() {
  const d = new URLSearchParams(location.hash.slice(1)).get('demo');
  if (!d) return false;
  Campaign = newCampaign('2p', 'juancho');
  const run = (n) => { for (let i = 0; i < n; i++) { pollInput(); Game.scene.update(); tick++; } };
  const play = (camX, wave) => {
    Game.set(new PlayScene(LEVEL1));
    G.toasts = []; G.toastCur = null; G.banners = [];
    G.camX = camX; G.waveIdx = wave;
    G.players.forEach((p, i) => { p.x = camX + 90 + i * 30; p.y = 160 + i * 25; });
  };
  if (d === 'intro') { startLevel1(); run(900); }
  else if (d === 'pelea') { play(1180, 3); run(260); }
  else if (d === 'jefe') { play(2240, 6); run(420); }
  else if (d === 'diego') { play(1180, 3); run(200); Campaign.solidaridad = 100; G.startMaradona(G.players[1]); run(130); }
  else if (d === 'controles') { Game.set(new TitleScene()); Game.scene.controls = true; }
  else if (d === 'logo') { play(80, 0); run(30); }
  else if (d === 'final') { Campaign.codigo[0] = 1; Game.set(new DigitScene(1)); run(120); }
  else if (d === 'personajes') Game.set(new SheetScene());
  // niveles nuevos: #demo=nivel2 | nivel3 | nivel4 | jefefinal | teclado | fin  (y &x=posición de cámara, &ola=n)
  else if (/^nivel[234]$|^jefefinal$/.test(d)) {
    const q = new URLSearchParams(location.hash.slice(1)), n = d === 'jefefinal' ? 5 : +d.slice(5);
    Campaign.codigo = [1, 9, 8, 6].map((v, i) => (i < n - 1 ? v : null));
    if (n === 2) {
      const s = new MotoScene(); Game.set(s);
      if (q.get('x')) { s.camX = +q.get('x'); s.toasts = []; s.banners = []; for (const t of MOTO_TRAMOS) if (t.from < s.camX) s.tramosVistos.add(t); }
    }
    else {
      const L = { 3: LEVEL3, 4: LEVEL4, 5: LEVEL_FINAL }[n];
      Game.set(new PlayScene(L)); G.toasts = []; G.toastCur = null;
      const x = +(q.get('x') || 0), ola = +(q.get('ola') || 0);
      G.camX = x; G.waveIdx = ola; G.players.forEach((p, i) => { p.x = x + 90 + i * 30; p.y = 160 + i * 25; });
    }
    run(+(q.get('run') || 200));
    if (q.get('fase') === '2' && G.boss) { G.boss.takeHit(99999, 1, true, null); run(+(q.get('run2') || 260)); }
  }
  // agregados: #demo=camiseta | cafe | escupir
  else if (d === 'camiseta') { play(1180, 3); run(120); G.entities = G.entities.filter((e) => !(e instanceof Colectivo)); G.toastCur = null; G.toasts = []; G.players.forEach((p) => { p.camiseta = CONFIG.CAMISETA_PUNTOS; p.tryCamiseta(); }); run(40); }
  else if (d === 'cafe') { play(1180, 4); G.waveOn = true; G.spawnQ = []; G.cafeT = 1; run(+(new URLSearchParams(location.hash.slice(1)).get('run') || 160)); }
  else if (d === 'escupir') { Game.set(new MotoScene()); Game.scene.toasts = []; run(120); Game.scene.spit(0); run(10); }
  else if (d === 'teclado') { Campaign.codigo = [1, 9, 8, 6]; Game.set(new KeypadScene()); run(+(new URLSearchParams(location.hash.slice(1)).get('run') || 230)); }
  else if (d === 'fin') { Game.set(new EndScene()); run(260); }
  else if (d === 'retratos') Game.set({ update() {}, draw() {
    rect(0, 0, W, H, '#2a2f45');
    drawPortrait('juancho', 'big', 30, 30, '#ffd32a'); drawPortrait('mariano', 'big', 100, 30, '#38d9ff');
    drawPortrait('juancho', 'small', 180, 30, '#ffd32a'); drawPortrait('mariano', 'small', 220, 30, '#38d9ff');
    ['normal', 'angry', 'hurt', 'happy'].forEach((v, i) => {
      drawPixmap(CABEZAS.juancho[v], 10 + i * 76, 100, { scale: 3 });
      drawPixmap(CABEZAS.mariano[v], 10 + i * 76, 160, { scale: 3 });
    });
  } });
  else return false;
  requestAnimationFrame(frame);
  return true;
}

function boot() {
  if (devBoot()) return;
  Game.set(new TitleScene());
  requestAnimationFrame(frame);
}

// Esperamos la fuente pixel (máximo 2 segundos)
const fontReady = document.fonts && document.fonts.load ? document.fonts.load('8px "Press Start 2P"') : Promise.resolve();
Promise.race([fontReady, new Promise((r) => setTimeout(r, 2000))]).then(boot, boot);
