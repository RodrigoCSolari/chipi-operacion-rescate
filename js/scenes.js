'use strict';
// =============================================================
//  Escenas: título, cinemáticas, juego, dígito del código, game over
// =============================================================
const Game = { scene: null, set(s) { this.scene = s; } };
const DIGITOS = [1, 9, 8, 6];
const otherChar = (c) => (c === 'juancho' ? 'mariano' : 'juancho');

function bar(x, y, w, h, v, col, bg = '#3b0d0d') {
  v = clamp(v, 0, 1);
  rect(x - 1, y - 1, w + 2, h + 2, '#000000'); rect(x, y, w, h, bg);
  rect(x, y, Math.round(w * v), h, col);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, Math.round(w * v), 1);
}
function messageBox(x, y, w, lines, icon) {
  const h = lines.length * 10 + 8;
  rect(x - 1, y - 1, w + 2, h + 2, '#f6c90e'); rect(x, y, w, h, 'rgba(12,12,30,0.92)');
  const tx = icon ? x + 24 : x + 6;
  if (icon === 'foto') drawItem('foto', x + 12, y + 18, 0);
  else if (icon === 'plato') drawItem('plato', x + 12, y + 16, 0);
  else if (icon === 'pista') drawPaw(x + 8, y + 8, '#f6c90e');
  lines.forEach((l, i) => txt(l, tx, y + 5 + i * 10, '#ffffff', 'left', 8));
}

// =============================================================
class PlayScene {
  constructor(level) {
    G = this;
    this.level = level; this.f = 0; this.camX = 0; this.lockX = null;
    this.entities = []; this.parts = []; this.bubbles = []; this.hitstop = 0;
    this.waveIdx = 0; this.waveOn = false; this.spawnQ = []; this.waveT = 0; this.goT = 0;
    this.eventsDone = new Set(); this.banners = []; this.toasts = []; this.toastCur = null; this.toastSeen = new Set();
    this.paused = false; this.event = null; this.boss = null; this.levelDone = false; this.doneT = 0;
    this.gameOver = false; this.continueT = 0; this.naranjas = 0; this.logoT = 0; this.logoShown = 0;
    Campaign.level = level.num;
    this.players = [null, null];
    this.join(0, Campaign.p1Char, 60, 160);
    if (Campaign.mode === '2p') this.join(1, otherChar(Campaign.p1Char), 40, 190);
    for (const p of level.props) this.add(new Prop(p.kind, p.x, p.y));
    for (const b of level.breakables) this.add(new Breakable(b.kind, b.x, b.y, b.drop));
    for (const t of level.throwables) this.add(new Throwable(t.kind, t.x, t.y));
    for (const it of level.items) this.add(new Item(it.kind, it.x, it.y));
    for (const n of level.npcs) this.add(new NPC(n));
    Music.play(level.music);
    this.banner(level.bannerA || 'NIVEL ' + level.num, level.name, 120);
    if (level.num === 1) {
      this.toast('P1: W A S D mover · J piña · K patada · L arma · ESPACIO salto. Combos: 3 golpes mezclando piña y patada.');
      this.toast('ESPECIAL: abajo, adelante + ARMA (se carga cada 3 enemigos). ATAQUE FUERTE: adelante + ARMA.');
    }
    for (const t of level.toasts || []) this.toast(t, 'pista');
    if (level.extras) level.extras(this);
  }
  // ---------- helpers usados por las entidades ----------
  add(e) { this.entities.push(e); return e; }
  activePlayers() { return this.players.filter((p) => p && !p.out); }
  enemiesList() { return this.entities.filter((e) => e.isEnemy && !e.dead); }
  playerTargets() { return this.entities.filter((e) => (e.isEnemy || e.isBreakable) && !e.dead); }
  enemyTargets() { return this.activePlayers(); }
  nearestPlayer(e) {
    let best = null, bd = 1e9;
    for (const p of this.activePlayers()) { if (p.state === 'dead' || p.state === 'summon') continue; const d = Math.abs(p.x - e.x) + Math.abs(p.y - e.y) * 2; if (d < bd) { bd = d; best = p; } }
    return best;
  }
  join(idx, char, x, y) {
    const p = new Player(idx, char, x, y);
    this.players[idx] = p; this.add(p);
    return p;
  }
  spawnEnemy(type, side) {
    const x = side === 'L' ? this.camX - 24 : this.camX + W + 24;
    const y = rand(this.level.yMin + 6, this.level.yMax - 6);
    const BC = typeof BOSS_CLASSES !== 'undefined' && BOSS_CLASSES[type];
    const e = type === 'guru' ? new Boss(x, y) : BC ? new BC(x, y) : new Enemy(type, x, y);
    // la dificultad sube con cada nivel: los enemigos aguantan más
    const mult = (this.activePlayers().length > 1 ? CONFIG.MULT_VIDA_2J : 1) * (1 + CONFIG.DIFICULTAD_POR_NIVEL * (this.level.num - 1));
    e.hp = e.maxHp = Math.round(e.maxHp * mult);
    if (e.maxHp2) e.maxHp2 = Math.round(e.maxHp2 * mult);
    if (e.isBoss) this.boss = e;
    if (type === 'vendedor' || type === 'guru') e.say(choose(e.def.lines), 100);
    return this.add(e);
  }
  spark(x, y, z, big) { this.parts.push({ k: 'spark', x, y, z, vx: 0, vz: 0, t: 0, life: big ? 10 : 7, big }); }
  smoke(x, y, z) { this.parts.push({ k: 'smoke', x, y, z, vx: rand(-0.2, 0.2), vz: 0.35, t: 0, life: 40 }); }
  dust(x, y) { for (let i = 0; i < 4; i++) this.parts.push({ k: 'dust', x, y, z: 1, vx: rand(-1, 1), vz: rand(0.3, 0.8), t: 0, life: 18 }); }
  popText(x, y, text, c = '#ffffff') { this.parts.push({ k: 'text', x, y, z: 44, vx: 0, vz: 0.5, t: 0, life: 50, text, c }); }
  banner(a, b = null, life = 120, c = '#f6c90e') { this.banners.push({ a, b, t: 0, life, c }); }
  toast(text, icon = null) { this.toasts.push({ text, icon }); }
  toastOnce(key, text, icon) { if (!this.toastSeen.has(key)) { this.toastSeen.add(key); this.toast(text, icon); } }
  showLogo() { this.logoT = 110; Sound.sfx('logo'); }
  addSolidarity(v) {
    const was = Campaign.solidaridad >= CONFIG.SOLIDARIDAD_MAX;
    Campaign.solidaridad = Math.min(CONFIG.SOLIDARIDAD_MAX, Campaign.solidaridad + v);
    Campaign.acciones++;
    this.popText(this.camX + W / 2, 170, '+SOLIDARIDAD', '#ff6b81');
    if (!was && Campaign.solidaridad >= CONFIG.SOLIDARIDAD_MAX) {
      this.banner('¡BARRA SOLIDARIA LLENA!', null, 140, '#74b9e8');
      if (Campaign.level >= CONFIG.MARADONA_NIVEL_MINIMO) this.toast('¡Pueden invocar a DIEGO! JUANCHO o MARIANO: abajo, arriba + ARMA.', 'pista');
      else this.toast('La barra está llena: desde el Nivel ' + CONFIG.MARADONA_NIVEL_MINIMO + ' podrán invocar a DIEGO.', 'pista');
    }
  }
  canMaradona() {
    return !this.event && Campaign.solidaridad >= CONFIG.SOLIDARIDAD_MAX && Campaign.level >= CONFIG.MARADONA_NIVEL_MINIMO &&
      !this.entities.some((e) => e instanceof DiegoActor);
  }
  startMaradona(m) { this.event = new MaradonaEvent(m); }
  onEnemyKilled(e) {
    const k = e.lastHitter;
    if (k && k.isPlayer) { k.score += e.def.score; k.onKill(); }
    if (e.isBoss && e.noEnd) { if (this.boss === e) this.boss = null; }
    else if (e.isBoss) {
      this.levelDone = true;
      for (const o of this.enemiesList()) if (o !== e) o.takeHit(999, 1, true, null);
    }
  }

  // ---------- bucle ----------
  update() {
    const startPressed = Pads.some((p, i) => this.players[i] && p.pressed('start'));
    if (this.gameOver) { this.updateContinue(); return; }
    if (this.paused) { if (startPressed) this.paused = false; return; }
    if (startPressed && !this.levelDone) { this.paused = true; Sound.sfx('select'); return; }
    this.f++;
    this.checkJoin();
    this.updateUI();
    if (this.event) { this.event.update(); if (this.event.done) this.event = null; this.updateParts(); return; }
    if (this.hitstop > 0) { this.hitstop--; return; }
    for (let i = 0; i < this.entities.length; i++) { const e = this.entities[i]; if (!e.dead) e.update(); }
    this.entities = this.entities.filter((e) => !e.dead);
    if (typeof runFrameTimers === 'function') runFrameTimers();
    if (this.f % 12 === 0) this.assignTokens();
    this.separate();
    this.updateCamera();
    this.updateWaves();
    this.updateEvents();
    this.updateMusic();
    if (typeof updateCafetero === 'function') updateCafetero(this);
    this.updateParts();
    if (this.players.every((p) => !p || p.out)) { this.gameOver = true; this.continueT = 600; Music.play('gameover'); }
    if (this.levelDone && ++this.doneT === 1) { Music.play('victory'); this.banner('¡GANARON!', null, 140); }
    if (this.levelDone && this.doneT > 150) this.finishLevel();
  }
  checkJoin() {
    if (this.players[1] || this.levelDone) return;
    const p = Pads[1];
    if (p.anyAction()) {
      const used = this.players[0].char;
      const pl = this.join(1, otherChar(used), this.camX + 40, 170);
      pl.z = 110; pl.setState('jump'); pl.inv = 120;
      Sound.sfx('confirm');
      this.banner('¡SE SUMA ' + pl.name + '!', null, 90, '#38d9ff');
    }
  }
  updateUI() {
    for (const b of this.banners) b.t++;
    this.banners = this.banners.filter((b) => b.t < b.life);
    if (!this.toastCur && this.toasts.length) this.toastCur = { ...this.toasts.shift(), t: 0 };
    if (this.toastCur && ++this.toastCur.t > 300) this.toastCur = null;
    if (this.logoT > 0) this.logoT--;
  }
  assignTokens() {
    const en = this.enemiesList();
    for (const e of en) e.hasToken = false;
    for (const p of this.activePlayers()) {
      const mine = en.filter((e) => this.nearestPlayer(e) === p).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      let n = 0;
      for (const e of mine) { if (e.isBoss) { e.hasToken = true; continue; } if (n < 2) { e.hasToken = true; n++; } }
    }
  }
  separate() {
    const en = this.enemiesList();
    for (let i = 0; i < en.length; i++) for (let j = i + 1; j < en.length; j++) {
      const a = en[i], b = en[j];
      if (Math.abs(a.x - b.x) < 10 && Math.abs(a.y - b.y) < 5) { const s = a.x < b.x ? -0.5 : 0.5; a.x += s; b.x -= s; }
    }
  }
  updateCamera() {
    let ps = this.activePlayers();
    if (!ps.length) return;
    // un jugador que no toca nada hace 5 segundos no frena la cámara: la pantalla lo arrastra
    for (const p of ps) p.idleT = Object.values(p.pad.held).some(Boolean) ? 0 : (p.idleT || 0) + 1;
    const awake = ps.filter((p) => p.idleT < 300);
    if (awake.length) ps = awake;
    const minX = Math.min(...ps.map((p) => p.x)), maxX = Math.max(...ps.map((p) => p.x));
    let target = maxX - W * 0.6;
    target = Math.min(target, minX - 14, this.lockX == null ? Infinity : this.lockX, this.level.length - W);
    if (target > this.camX) this.camX = Math.min(target, this.camX + 3);
    if (this.goT > 0) this.goT--;
  }
  // Con 1 jugador las oleadas comunes traen menos enemigos. Se sacan de forma salteada
  // (el 2.º, el 4.º...) para que la oleada conserve la variedad de tipos.
  waveEnemies(wv) {
    const list = wv.enemies;
    if (wv.boss || this.activePlayers().length > 1 || list.length <= 2) return list;
    let quitar = list.length - Math.max(2, Math.round(list.length * CONFIG.ENEMIGOS_1J));
    const fuera = new Set();
    for (let i = 1; i < list.length && quitar > 0; i += 2, quitar--) fuera.add(i);
    return list.filter((e, i) => !fuera.has(i));
  }

  updateWaves() {
    const L = this.level;
    if (this.waveIdx >= L.waves.length) { this.lockX = L.length - W; return; }
    const wv = L.waves[this.waveIdx];
    this.lockX = wv.at;
    if (!this.waveOn && this.camX >= wv.at - 1) {
      this.waveOn = true; this.waveT = 0; this.goT = 0;
      this.spawnQ = this.waveEnemies(wv).map((e) => ({ type: e[0], side: e[1], t: e[2] || 0, done: false }));
      if (wv.enemies.some((e) => e[0] === 'vendedor' || e[0] === 'guru')) this.showLogo();
      if (wv.boss) { Music.play(wv.music || 'boss'); this.banner(wv.titulo || '¡JEFE!', wv.bossName || 'EL GURÚ MILLONARIO', 150, '#ff7675'); }
      if (wv.toast) this.toast(wv.toast, 'pista');
    }
    if (this.waveOn) {
      this.waveT++;
      for (const s of this.spawnQ) if (!s.done && this.waveT >= s.t) { s.done = true; this.spawnEnemy(s.type, s.side); }
      if (this.spawnQ.every((s) => s.done) && this.enemiesList().length === 0 && (!wv.boss || !this.boss)) {
        this.waveOn = false; this.waveIdx++; this.goT = 200;
      }
    }
  }
  // Música: tango de base; cuando aparecen enemigos, rock; cuando se termina el peligro, vuelve el tango.
  // Los jefes tienen su propia música.
  updateMusic() {
    const L = this.level;
    if (!L.tango || this.levelDone || this.gameOver) return;
    if (Music.name === 'maradona' || Music.name === 'victory' || Music.name === 'gameover') return;
    const wv = L.waves[this.waveIdx];
    if (this.boss || (this.waveOn && wv && wv.boss)) return;
    if (this.waveOn) { this.calmT = 0; if (Music.name !== 'rock') Music.play('rock', null, true); }
    else if ((this.calmT = (this.calmT || 0) + 1) > 90 && Music.name !== 'tango') Music.play('tango', null, true);
  }
  updateEvents() {
    this.level.events.forEach((ev, i) => {
      if (this.eventsDone.has(i) || this.camX < ev.at) return;
      this.eventsDone.add(i);
      if (ev.type === 'colectivo') this.add(new Colectivo(ev.dir));
      else if (typeof levelEvent === 'function') levelEvent(this, ev);
    });
  }
  updateParts() {
    for (const p of this.parts) {
      p.t++; p.x += p.vx || 0; p.z += p.vz || 0;
      if (p.k === 'dust' || p.k === 'shard') p.vz -= 0.15;
      if (p.z < 0) p.z = 0;
    }
    this.parts = this.parts.filter((p) => p.t < p.life);
  }
  updateContinue() {
    this.f++;
    this.continueT--;
    if (Campaign.continues > 0 && this.continueT < 580 && anyConfirm()) {
      Campaign.continues--;
      for (const p of this.players) if (p) { p.out = false; p.lives = CONFIG.VIDAS; p.respawn(); }
      this.gameOver = false; Music.play(this.boss ? 'boss' : this.level.music); Sound.sfx('confirm');
      return;
    }
    if (this.continueT <= 0 || Campaign.continues <= 0 && this.continueT < 420) Game.set(new GameOverScene());
  }
  finishLevel() {
    Campaign.camiseta = Campaign.camiseta || [0, 0];
    for (const p of this.players) if (p) { Campaign.score[p.idx] = p.score; Campaign.camiseta[p.idx] = p.camiseta; }
    if (this.level.num <= 4) Campaign.codigo[this.level.num - 1] = DIGITOS[this.level.num - 1];
    const lvl = this.level, cam = this.camX, bx = this.boss ? this.boss.x : cam + 200, by = this.boss ? this.boss.y : 170;
    const pos = this.players.filter(Boolean).map((p) => ({ char: p.char, x: p.x, y: p.y }));
    const outro = lvl.outro || outro1Script;
    const after = lvl.afterOutro || (() => Game.set(new DigitScene(lvl.num)));
    Game.set(new Cutscene(lvl, cam, (s) => outro(s, pos, bx, by), after));
  }

  // ---------- dibujo ----------
  draw() {
    const camX = Math.round(this.camX);
    drawBackground(this.level, camX, this.f);
    const list = this.entities.slice().sort((a, b) => a.y - b.y);
    for (const e of list) if (e.shadow && !(e.isPlayer && e.state === 'summon') && e.x - camX > -40 && e.x - camX < W + 40) drawShadow(e.x - camX, e.y, (e.w || 8) * (e.scale || 1) * 1.1 - Math.min(5, (e.z || 0) / 12));
    this.bubbles = [];
    for (const e of list) if (!(this.event && e === this.event.m)) e.draw(camX);
    this.drawParts(camX);
    if (this.event) { this.bubbles = []; this.event.draw(camX); }
    for (const b of this.bubbles) drawBubble(b.x, b.y, b.text, b.col);
    if (this.goT > 0 && (this.goT >> 4) % 2 && !this.waveOn) { txt('¡DALE!', W - 60, 96, '#ffd32a', 'left', 8); txt('>>>', W - 52, 108, '#ffffff', 'left', 8); }
    if (this.logoT > 0) {
      const k = this.logoT > 95 ? (110 - this.logoT) / 15 : this.logoT < 15 ? this.logoT / 15 : 1;
      ctx.save(); ctx.globalAlpha = k; drawMillonarioLogo(W / 2, 80, 1, this.f); ctx.restore();
    }
    for (const b of this.banners) {
      const y = 92 - (this.banners.indexOf(b) * 30);
      txt(b.a, W / 2, y, b.c, 'center', 16, '#000000');
      if (b.b) txt(b.b, W / 2, y + 20, '#ffffff', 'center', 8);
    }
    this.drawHUD();
    if (this.toastCur && !this.event) {
      const lines = wrapText(this.toastCur.text, this.toastCur.icon ? 34 : 37).slice(0, 4);
      messageBox(4, 34, W - 8, lines, this.toastCur.icon);
    }
    if (this.paused) this.drawPause();
    if (this.gameOver) this.drawContinue();
  }
  drawParts(camX) {
    for (const p of this.parts) {
      const sx = Math.round(p.x - camX), sy = Math.round(p.y - p.z);
      switch (p.k) {
        case 'spark': {
          const s = p.big ? 9 : 6, k = p.t < 3 ? s : s - 3;
          rect(sx - k, sy - 1, k * 2, 2, '#ffffff'); rect(sx - 1, sy - k, 2, k * 2, '#ffffff');
          rect(sx - 3, sy - 3, 2, 2, '#ffd32a'); rect(sx + 2, sy + 2, 2, 2, '#ffd32a'); rect(sx + 2, sy - 3, 2, 2, '#ffd32a'); rect(sx - 3, sy + 2, 2, 2, '#ffd32a');
          break;
        }
        case 'smoke': { const r = 2 + p.t / 12; ctx.fillStyle = `rgba(220,220,220,${0.5 * (1 - p.t / p.life)})`; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); break; }
        case 'dust': rect(sx, sy, 3, 2, '#d8cbb8'); break;
        case 'shard': rect(sx, sy, 3, 2, p.c); break;
        case 'heart': drawHeart(sx - 2, sy, '#ff4d6d', 1); break;
        case 'star': rect(sx, sy - 1, 1, 3, '#fff6a0'); rect(sx - 1, sy, 3, 1, '#fff6a0'); break;
        case 'text': txt(p.text, sx, sy, p.c, 'center', 8); break;
      }
    }
  }
  drawHUD() {
    rect(0, 0, W, 33, 'rgba(0,0,0,0.62)');
    for (let i = 0; i < 2; i++) {
      const p = this.players[i], left = i === 0, x0 = left ? 31 : W - 31, al = left ? 'left' : 'right';
      const col = left ? '#ffd32a' : '#38d9ff';
      if (!p) {
        if ((this.f >> 5) % 2) { txt('P2: ¡SUMATE!', left ? 4 : W - 4, 4, col, al); txt('NUM1 O ,', left ? 4 : W - 4, 14, '#ffffff', al); }
        continue;
      }
      // retrato (hecho a partir de las fotos), titila en rojo al recibir un golpe
      const px = left ? 4 : W - 26;
      drawPortrait(p.char, 'small', px, 4, p.flash > 0 ? '#ff4d4d' : col);
      txt(p.name, x0, 3, col, al);
      if (p.out) { txt('AFUERA', x0, 14, '#ff7675', al); continue; }
      const bx = left ? 31 : W - 81;
      bar(bx, 13, 50, 6, p.hp / p.maxHp, p.hp / p.maxHp > 0.3 ? '#2ecc71' : '#e74c3c');
      // medidor de la camiseta (debajo de la vida): se llena con puntos; titila cuando está lista
      {
        const cm = CAMISETAS[p.char], on = p.camisetaT > 0, lista = p.camisetaLista();
        const v = on ? p.camisetaT / CONFIG.CAMISETA_DURACION : p.camiseta / CONFIG.CAMISETA_PUNTOS;
        rect(bx, 20, 50, 2, '#222233');
        rect(bx, 20, Math.round(50 * v), 2, on || lista ? ((this.f >> 3) % 2 ? cm.c1 : cm.c2) : cm.c1);
      }
      txt('x' + p.lives, left ? 84 : W - 84, 12, '#ffffff', al);
      txt(String(p.score).padStart(6, '0'), x0, 23, '#dddddd', al);
      // cargas del especial
      for (let c = 0; c < CONFIG.CARGAS_MAX; c++) {
        const cx = left ? 82 + c * 8 : W - 87 - c * 8;
        const on = c < p.charges;
        if (p.char === 'juancho') { rect(cx, 25, 6, 2, on ? '#ffffff' : '#444444'); rect(cx + 5, 25, 1, 2, on ? '#ff6a00' : '#444444'); }
        else { ctx.fillStyle = on ? '#ffffff' : '#444444'; ctx.beginPath(); ctx.arc(cx + 3, 26, 3, 0, 7); ctx.fill(); }
      }
    }
    // solidaridad + código + pistas
    const full = Campaign.solidaridad >= CONFIG.SOLIDARIDAD_MAX;
    const label = !full ? 'SOLIDARIDAD' : Campaign.level >= CONFIG.MARADONA_NIVEL_MINIMO ? '¡DIEGO LISTO!' : 'DIEGO: NIVEL ' + CONFIG.MARADONA_NIVEL_MINIMO;
    txt(label, W / 2, 3, full ? ((this.f >> 3) % 2 ? '#f6c90e' : '#74b9e8') : '#ff9fb0', 'center');
    drawHeart(W / 2 - 46, 13, '#ff4d6d', 1);
    bar(W / 2 - 38, 13, 80, 5, Campaign.solidaridad / CONFIG.SOLIDARIDAD_MAX, full ? ((this.f >> 3) % 2 ? '#f6c90e' : '#74b9e8') : '#ff6b81', '#3d1f2b');
    for (let i = 0; i < 4; i++) {
      const cx = W / 2 - 30 + i * 11;
      rect(cx, 21, 9, 10, '#222244');
      const d = Campaign.codigo[i];
      txt(d == null ? '?' : String(d), cx + 1, 22, d == null ? '#666688' : '#f6c90e', 'left', 8, null);
    }
    drawPaw(W / 2 + 18, 23, '#f5e6cc');
    txt(String(Campaign.pistas.length), W / 2 + 27, 22, '#f5e6cc', 'left');
    // jefe
    if (this.boss && !this.boss.dead) {
      const b = this.boss;
      rect(0, 206, W, 18, 'rgba(0,0,0,0.6)');
      txt(b.bossLabel || b.def.name, 6, 208, '#ff7675');
      if (b.maxHp2) { // jefe final: dos barras (una por fase)
        bar(170, 208, 144, 4, b.phase === 1 ? b.hp / b.maxHp : 0, '#e74c3c');
        bar(170, 215, 144, 4, b.phase === 1 ? 1 : b.hp / b.maxHp, '#ff9f43', '#3b2a0d');
      } else bar(170, 210, 144, 6, b.hp / b.maxHp, '#e74c3c');
    }
  }
  drawPause() {
    rect(0, 0, W, H, 'rgba(0,0,0,0.7)');
    txt('PAUSA', W / 2, 40, '#f6c90e', 'center', 16);
    const L = ['ENTER: seguir    M: sonido', '', 'COMBO: 3 golpes (piña/patada)', 'PIÑA+PATADA: giro', 'ADELANTE+ARMA: ataque fuerte',
      'ABAJO,ADELANTE+ARMA: especial', 'ARMA+SALTO: camiseta (cargada)', 'ABAJO,ARRIBA+ARMA: Diego', '  (barra solidaria llena)', 'PIÑA cerca de un objeto: levantar'];
    L.forEach((l, i) => txt(l, 24, 66 + i * 12, '#ffffff'));
  }
  drawContinue() {
    rect(0, 0, W, H, 'rgba(0,0,0,0.65)');
    txt('¿CONTINUAR?', W / 2, 70, '#ffffff', 'center', 16);
    if (Campaign.continues > 0) {
      txt(String(Math.ceil(this.continueT / 60)), W / 2, 100, '#f6c90e', 'center', 32);
      txt('CONTINUES: ' + Campaign.continues, W / 2, 150, '#ffffff', 'center');
      if ((this.f >> 4) % 2) txt('APRETÁ ENTER', W / 2, 166, '#74b9e8', 'center');
    } else txt('SIN CONTINUES', W / 2, 110, '#ff7675', 'center');
  }
}

// =============================================================
//  Cinemáticas
// =============================================================
class Actor {
  constructor(type, x, y, opts = {}) {
    this.type = type; this.x = x; this.y = y; this.z = 0; this.facing = 1; this.pose = 'stand';
    this.visible = true; this.alpha = 1; this.tx = null; this.ty = null; this.speed = 1; this.moving = false;
    this.attach = null; this.bubble = null; this.bubbleT = 0;
    Object.assign(this, opts);
  }
  goTo(x, y, speed) { this.tx = x; this.ty = y == null ? this.y : y; this.speed = speed; this.moving = true; }
  update() {
    if (this.bubbleT > 0) this.bubbleT--;
    if (this.attach) { const a = this.attach; this.x = a.x + a.facing * 16; this.y = a.y + 1; this.z = 14; this.facing = a.facing; this.visible = a.visible; return; }
    if (!this.moving) return;
    const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy);
    if (d <= this.speed) { this.x = this.tx; this.y = this.ty; this.moving = false; return; }
    this.x += (dx / d) * this.speed; this.y += (dy / d) * this.speed;
    if (Math.abs(dx) > 0.5) this.facing = sign(dx);
  }
  draw(camX, f, bubbles) {
    if (!this.visible) return;
    const sx = this.x - camX, sy = this.y - this.z;
    switch (this.type) {
      case 'person': drawPerson(sx, sy, this.facing, this.look, this.moving ? (this.walkPose || 'walk') : this.pose, f, { tool: this.tool, alpha: this.alpha, scale: this.scale }); break;
      case 'dog': drawDog(sx, sy, this.facing, f, this.moving || !!this.attach, 1, this.attach ? null : this.bubbleT > 0 ? 'ladra' : this.accion); break; // si lo llevan, patalea // ladra mientras dice ¡GUAU!
      case 'car': drawCar(sx, sy, this.facing); break;
      case 'moto': drawMoto(sx, sy, this.facing, this.moving ? f : 0, this.riders); break;
    }
    if (this.bubbleT > 0) bubbles.push({ x: sx, y: sy - (this.type === 'dog' ? 58 : PERSON_H + 2) * (this.scale || 1), text: this.bubble });
  }
}

class Cutscene {
  constructor(level, camX, script, onEnd) {
    this.level = level; this.camX = camX; this.actors = []; this.f = 0;
    this.onEnd = onEnd; this.wait = 0; this.cond = null; this.dialog = null; this.caption = null; this.card = null;
    this.finished = false; this.fade = 30;
    this.props = level.props.map((p) => ({ ...p }));
    this.gen = script(this);
  }
  person(lookKey, x, y, extra = {}) { const a = new Actor('person', x, y, Object.assign({ look: LOOKS[lookKey] }, extra)); this.actors.push(a); return a; }
  dog(x, y) { const a = new Actor('dog', x, y); this.actors.push(a); return a; }
  car(x, y) { const a = new Actor('car', x, y); this.actors.push(a); return a; }
  moto(x, y) { const a = new Actor('moto', x, y, { facing: -1 }); this.actors.push(a); return a; }
  say(name, text, col = '#f6c90e') { this.dialog = { name, text, col, t: 0 }; }
  bubble(a, text, frames = 80) { a.bubble = text; a.bubbleT = frames; }
  update() {
    this.f++;
    if (this.fade > 0) this.fade--;
    if (Pads.some((p) => p.pressed('start'))) { this.finish(); return; }
    for (const a of this.actors) a.update();
    if (this.card) this.card.t++;
    if (this.dialog) {
      this.dialog.t++;
      const maxT = 90 + this.dialog.text.length * 3;
      if ((this.dialog.t > 12 && Pads.some((p) => p.pressed('punch') || p.pressed('jump'))) || this.dialog.t > maxT) this.dialog = null;
      else return;
    }
    if (this.wait > 0) { this.wait--; return; }
    if (this.cond) { if (!this.cond()) return; this.cond = null; }
    const r = this.gen.next();
    if (r.done) { this.finish(); return; }
    if (typeof r.value === 'number') this.wait = r.value;
    else if (typeof r.value === 'function') this.cond = r.value;
  }
  finish() { if (this.finished) return; this.finished = true; this.onEnd(); }
  draw() {
    const camX = Math.round(this.camX);
    drawBackground(this.level, camX, this.f);
    const list = [...this.actors.filter((a) => a.visible), ...this.props.map((p) => ({ prop: p, y: p.y }))].sort((a, b) => a.y - b.y);
    for (const a of list) if (!a.prop && a.type !== 'car') drawShadow(a.x - camX, a.y, a.type === 'moto' ? 18 : 8);
    const bubbles = [];
    for (const a of list) { if (a.prop) drawProp(a.prop.kind, Math.round(a.prop.x - camX), a.prop.y, this.f); else a.draw(camX, this.f, bubbles); }
    for (const b of bubbles) drawBubble(b.x, b.y, b.text);
    if (this.caption) {
      rect(0, 30, W, 36, 'rgba(0,0,0,0.7)');
      wrapText(this.caption, 38).forEach((l, i) => txt(l, W / 2, 36 + i * 11, '#ffffff', 'center'));
    }
    if (this.dialog) {
      const lines = wrapText(this.dialog.text, 37).slice(0, 3);
      rect(3, 166, W - 6, 54, '#f6c90e'); rect(4, 167, W - 8, 52, 'rgba(12,12,30,0.95)');
      txt(this.dialog.name, 10, 171, this.dialog.col);
      lines.forEach((l, i) => txt(l, 10, 184 + i * 11, '#ffffff'));
      if ((this.f >> 4) % 2) txt('>', W - 16, 208, '#f6c90e');
    }
    if (this.card) {
      const a = Math.min(1, this.card.t / 20);
      rect(0, 0, W, H, `rgba(0,0,0,${a})`);
      if (this.card.t > 20) {
        txt(this.card.a, W / 2, 80, '#f6c90e', 'center', 16);
        txt(this.card.b, W / 2, 108, '#ffffff', 'center', 16);
        if (this.card.c) txt(this.card.c, W / 2, 140, '#74b9e8', 'center', 8);
      }
    }
    if (this.fade > 0) rect(0, 0, W, H, `rgba(0,0,0,${this.fade / 30})`);
    txt('ENTER: SALTEAR', W - 4, H - 10, 'rgba(255,255,255,0.5)', 'right', 8, null);
  }
}

// ---------- intro: el secuestro ----------
function* introScript(s) {
  Music.play('intro');
  const J = s.person('juancho', 60, 150), M = s.person('mariano', 94, 160), C = s.dog(124, 166);
  C.facing = 1;
  s.caption = 'BUENOS AIRES. UN DÍA CUALQUIERA EN EL SALÓN DEL SIR.';
  yield 150;
  s.caption = null;
  s.say('MARIANO', 'Juancho, cerramos un rato y sacamos a pasear a Chipi.');
  yield 1;
  s.say('JUANCHO', 'Dale. Así me fumo uno.');
  yield 1;
  Sound.sfx('bark'); s.bubble(C, '¡GUAU!');
  yield 30;
  J.goTo(170, 154, 0.7); M.goTo(200, 162, 0.7); C.goTo(232, 170, 0.8);
  yield () => !C.moving && !J.moving && !M.moving;
  yield 30;
  const car = s.car(420, 204); car.facing = -1;
  Sound.sfx('car');
  car.goTo(268, 204, 5);
  yield () => !car.moving;
  Sound.sfx('screech');
  yield 20;
  const t1 = s.person('secuestrador', 262, 196), t2 = s.person('secuestrador', 286, 198);
  t1.facing = t2.facing = -1;
  t2.pose = 'idle';
  t1.goTo(C.x + 10, C.y, 1.8);
  yield () => !t1.moving;
  Sound.sfx('bark'); s.bubble(C, '¡GUAU! ¡GUAU!');
  C.attach = t1; t1.pose = 'carry'; t1.walkPose = 'carryWalk';
  s.bubble(M, '¡¿QUÉ HACEN?!', 70);
  t1.goTo(266, 197, 1.8);
  yield () => !t1.moving;
  t1.visible = false; t2.visible = false;
  Sound.sfx('car');
  car.goTo(-140, 204, 6);
  yield () => !car.moving;
  J.facing = M.facing = -1;
  yield 40;
  s.say('JUANCHO', '...');
  yield 1;
  s.say('MARIANO', '...¿Vos viste lo mismo que yo?');
  yield 1;
  s.say('JUANCHO', '¡SE LLEVARON A CHIPI!');
  yield 1;
  J.goTo(118, 150, 1.8); M.goTo(118, 156, 1.8);
  yield () => !J.moving && !M.moving;
  J.visible = M.visible = false;
  yield 40;
  Sound.sfx('snip');
  yield 25;
  Sound.sfx('buzz');
  yield 35;
  J.visible = M.visible = true; J.tool = 'tijeras'; M.tool = 'maquina'; J.pose = M.pose = 'idle';
  J.goTo(170, 152, 1.2); M.goTo(176, 172, 1.2);
  yield () => !J.moving && !M.moving;
  J.facing = M.facing = 1;
  s.say('JUANCHO', 'Agarré las tijeras.');
  yield 1;
  s.say('MARIANO', 'Y yo la máquina. Vamos a buscarlo.');
  yield 1;
  s.say('JUANCHO', 'Nadie toca a Chipi.');
  yield 1;
  s.card = { a: 'NIVEL 1', b: 'EL BARRIO', c: 'CHIPI: OPERACIÓN RESCATE', t: 0 };
  yield 140;
}

// ---------- fin del nivel 1: la moto ----------
function* outro1Script(s, pos, bx, by) {
  const has = (c) => pos.find((p) => p.char === c);
  const pj = has('juancho') || { x: s.camX + 120, y: 160 }, pm = has('mariano') || { x: s.camX + 100, y: 180 };
  const J = s.person('juancho', pj.x, pj.y, { tool: 'tijeras', pose: 'idle' });
  const M = s.person('mariano', pm.x, pm.y, { tool: 'maquina', pose: 'idle' });
  const B = s.person('juancho', bx, by, { look: ENEMY_TYPES.guru.look, pose: 'down', scale: 1.35 });
  B.facing = -1;
  const moto = s.moto(2500, 200);
  s.props = s.props.filter((p) => p.kind !== 'moto');
  yield 40;
  s.say('EL GURÚ', '¡Pará, pará! ¡Yo sólo vendo cursos! "Querer ser millonario", nada más...');
  yield 1;
  s.say('EL GURÚ', 'El del auto negro trabaja para alguien MUY arriba. Se llevaron al perro para el centro.');
  yield 1;
  s.say('MARIANO', '¿Al centro? Eso es lejísimos...');
  yield 1;
  s.say('JUANCHO', 'Tranqui. Ahí está mi moto. ¡Subí!');
  yield 1;
  J.goTo(moto.x + 4, moto.y - 1, 1.4); M.goTo(moto.x - 8, moto.y - 1, 1.4);
  yield () => !J.moving && !M.moving;
  J.visible = M.visible = false;
  moto.riders = ['juancho', 'mariano']; moto.facing = 1;
  Sound.sfx('car');
  yield 30;
  s.say('MARIANO', '¡Aguantá, Chipi! ¡Ahí vamos!');
  yield 1;
  Sound.sfx('car');
  moto.goTo(s.camX + W + 80, moto.y, 4);
  yield () => !moto.moving;
  yield 20;
}

// =============================================================
class DigitScene {
  constructor(n) { this.n = n; this.f = 0; Music.play('victory'); }
  update() {
    this.f++;
    if (this.f === 70) Sound.sfx('logo');
    if (this.f > 100 && anyConfirm()) { Sound.sfx('confirm'); if (typeof nextAfterDigit === 'function') nextAfterDigit(this.n); else Game.set(new ComingSoonScene()); }
  }
  draw() {
    rect(0, 0, W, H, '#0c1230');
    for (let i = 0; i < 14; i++) rect(0, i * 16, W, 8, i % 2 ? '#101a40' : '#0c1230');
    txt('NIVEL ' + this.n + ' COMPLETO', W / 2, 16, '#ffffff', 'center', 8);
    txt('SOLIDARIDAD: ' + Campaign.acciones + ' ACCIONES', W / 2, 32, '#ff9fb0', 'center');
    txt('PISTAS DE CHIPI: ' + Campaign.pistas.length, W / 2, 44, '#f5e6cc', 'center');
    if (this.f > 40) {
      const d = String(DIGITOS[this.n - 1]);
      const s = Math.min(1, (this.f - 40) / 30);
      ctx.save(); ctx.globalAlpha = s;
      ctx.fillStyle = 'rgba(246,201,14,0.25)'; ctx.beginPath(); ctx.arc(W / 2, 100, 30 + Math.sin(this.f * 0.1) * 3, 0, 7); ctx.fill();
      txt(d, W / 2, 78, '#f6c90e', 'center', 48, '#7a5200');
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      const x = W / 2 - 54 + i * 28;
      rect(x - 1, 145, 26, 26, '#f6c90e'); rect(x, 146, 24, 24, '#1a1a2e');
      const v = Campaign.codigo[i];
      txt(v == null ? '?' : String(v), x + 4, 150, v == null ? '#555577' : '#f6c90e', 'left', 16, null);
    }
    txt(['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO'][this.n - 1] + ' DÍGITO DEL CÓDIGO DE ACCESO', W / 2, 180, '#ffffff', 'center');
    if (this.n === 4 && this.f > 60) txt('1986: MÉXICO, EL AÑO DE DIEGO', W / 2, 192, '#f6c90e', 'center');
    if (this.f > 100 && (this.f >> 4) % 2) txt('APRETÁ ENTER', W / 2, 206, '#74b9e8', 'center');
  }
}

class ComingSoonScene {
  constructor() { this.f = 0; }
  update() { this.f++; if (this.f > 60 && anyConfirm()) Game.set(new TitleScene()); }
  draw() {
    drawSky(['#1b2a4e', '#243b6b', '#2f4c86', '#4a6aa8', '#7f93c4', '#e8a87c']);
    drawSkyline(this.f * 2);
    drawStreet(this.f * 6);
    const x = ((this.f * 2) % (W + 160)) - 80;
    drawMoto(x, 200, 1, this.f, ['juancho', 'mariano']);
    rect(0, 20, W, 70, 'rgba(0,0,0,0.6)');
    txt('PRÓXIMAMENTE', W / 2, 28, '#f6c90e', 'center', 16);
    txt('NIVEL 2: LA PERSECUCIÓN', W / 2, 52, '#ffffff', 'center');
    txt('GRACIAS POR JUGAR EL PROTOTIPO', W / 2, 68, '#74b9e8', 'center');
    if ((this.f >> 4) % 2) txt('APRETÁ ENTER', W / 2, 140, '#ffffff', 'center');
  }
}

class GameOverScene {
  constructor() { this.f = 0; Music.play('gameover'); }
  update() { this.f++; if (this.f > 90 && anyConfirm()) Game.set(new TitleScene()); }
  draw() {
    rect(0, 0, W, H, '#000000');
    txt('GAME OVER', W / 2, 80, '#ff7675', 'center', 24);
    drawDog(W / 2, 150, 1, this.f, false, 1);
    txt('CHIPI TE ESPERA...', W / 2, 170, '#ffffff', 'center');
    if (this.f > 90 && (this.f >> 4) % 2) txt('APRETÁ ENTER', W / 2, 196, '#74b9e8', 'center');
  }
}

// =============================================================
// ¿se está jugando sólo con la pantalla táctil (sin joysticks conectados)?
function soloTactil() {
  if (typeof TouchInput === 'undefined' || !TouchInput.active) return false;
  try { return !(navigator.getGamepads && Array.from(navigator.getGamepads()).some(Boolean)); } catch (e) { return true; }
}

class TitleScene {
  constructor() {
    this.f = 0; this.sel = 0; this.controls = false;
    this.items = ['1 JUGADOR: JUANCHO', '1 JUGADOR: MARIANO', '2 JUGADORES', 'CONTROLES'];
    Music.play('title');
  }
  update() {
    this.f++;
    if (this.controls) { if (anyConfirm() || Pads.some((p) => p.pressed('kick'))) { this.controls = false; Sound.sfx('select'); } return; }
    // en el celular, sin joystick, '2 JUGADORES' no se puede elegir (el segundo no tendría con qué jugar)
    const skip2 = soloTactil();
    this.updateTruco();
    for (const p of Pads) {
      const d = p.pressed('up') ? -1 : p.pressed('down') ? 1 : 0;
      if (!d) continue;
      this.sel = (this.sel + d + this.items.length) % this.items.length;
      if (skip2 && this.sel === 2) this.sel = (this.sel + d + this.items.length) % this.items.length;
      Sound.sfx('select');
    }
    if (this.f > 20 && anyConfirm()) {
      Sound.sfx('confirm');
      if (this.sel === 3) { this.controls = true; return; }
      Campaign = newCampaign(this.sel === 2 ? '2p' : '1p', this.sel === 1 ? 'mariano' : 'juancho');
      startLevel1();
    }
  }
  // truco: izquierda, derecha, abajo, arriba + PATADA → vida infinita (otra vez lo apaga)
  updateTruco() {
    const SEQ = ['left', 'right', 'down', 'up', 'kick'];
    if (!this.code) this.code = [];
    for (const p of Pads) for (const b of SEQ) if (p.pressed(b)) this.code.push({ b, f: this.f });
    this.code = this.code.filter((c) => this.f - c.f < 150).slice(-SEQ.length);
    if (this.code.length === SEQ.length && this.code.every((c, i) => c.b === SEQ[i])) {
      this.code = [];
      Trucos.inmortal = !Trucos.inmortal;
      Sound.sfx(Trucos.inmortal ? 'hinchada' : 'select');
      this.trucoT = 90;
    }
    if (this.trucoT > 0) this.trucoT--;
  }
  draw() {
    drawSky(['#141b3a', '#1b2a4e', '#243b6b', '#2f4c86', '#4a6aa8', '#e8a87c']);
    drawSkyline(this.f * 0.5);
    drawObelisco(W / 2, 126, 92);
    rect(0, 126, W, 98, '#2b2b35');
    rect(0, 126, W, 2, '#7f8c8d');
    if (this.controls) { this.drawControls(); return; }
    txt('CHIPI', W / 2 + 2, 14, '#c0392b', 'center', 40, null);
    txt('CHIPI', W / 2, 12, '#f6c90e', 'center', 40, '#7a1f1f');
    txt('OPERACIÓN RESCATE', W / 2, 58, '#ffffff', 'center', 8);
    drawPerson(W / 2 - 112, 136, 1, LOOKS.juancho, 'idle', this.f, { tool: 'tijeras', scale: 1.25, guard: true });
    drawPerson(W / 2 + 112, 136, -1, LOOKS.mariano, 'idle', this.f + 9, { tool: 'maquina', scale: 1.25, guard: true });
    drawDog(W / 2 - 8, 136, 1, this.f, false, 1);
    // retratos de los protagonistas (se iluminan según la opción elegida)
    const jOn = this.sel === 0 || this.sel === 2, mOn = this.sel === 1 || this.sel === 2;
    drawPortrait('juancho', 'big', 6, 146, jOn ? '#ffd32a' : '#555566');
    drawPortrait('mariano', 'big', W - 54, 146, mOn ? '#38d9ff' : '#555566');
    if (!jOn) rect(6, 146, 48, 57, 'rgba(0,0,0,0.5)');
    if (!mOn) rect(W - 54, 146, 48, 57, 'rgba(0,0,0,0.5)');
    this.items.forEach((it, i) => {
      const y = 146 + i * 13, on = i === this.sel;
      const off = i === 2 && soloTactil();
      txt((on ? '> ' : '  ') + (off ? '2 JUG. (JOYSTICK)' : it), W / 2 - 84, y, on ? '#f6c90e' : off ? '#5c5c6a' : '#bbbbbb');
    });
    txt('HECHO EN EL SALÓN DEL SIR', W / 2, 206, '#74b9e8', 'center');
    if (this.trucoT > 0 || Trucos.inmortal) {
      const on = Trucos.inmortal, blink = this.trucoT > 0 && (this.f >> 2) % 2;
      txt(on ? 'TRUCO: VIDA INFINITA' : 'TRUCO DESACTIVADO', W / 2, 196, blink ? '#ffffff' : on ? '#2ecc71' : '#ff7675', 'center');
    }
    if ((!Sound.ctx || Sound.ctx.state !== 'running') && (this.f >> 4) % 2) txt('(TOCÁ UNA TECLA PARA EL SONIDO)', W / 2, 72, '#aaaaaa', 'center');
  }
  drawControls() {
    rect(0, 0, W, H, 'rgba(0,0,0,0.85)');
    const L = [
      ['CONTROLES', '#f6c90e'], ['            P1        P2', '#74b9e8'],
      ['MOVER     W A S D   FLECHAS'], ['PIÑA         J      NUM1 / ,'], ['PATADA       K      NUM2 / .'], ['ARMA         L      NUM3 / -'],
      ['SALTO     ESPACIO   NUM0 / SHIFT'], ['PAUSA      ENTER    NUM ENTER'],
      ['JOYSTICK: X PIÑA  Y PATADA', '#74b9e8'], ['          B ARMA   A SALTO', '#74b9e8'],
      ['COMBO: 3 GOLPES PIÑA/PATADA', '#ffd32a'], ['PIÑA+PATADA JUNTAS: GIRO', '#ffd32a'], ['ADELANTE+ARMA: ATAQUE FUERTE', '#ffd32a'],
      ['ABAJO,ADELANTE+ARMA: ESPECIAL', '#ffd32a'], ['ABAJO,ARRIBA+ARMA: DIEGO', '#ffd32a'], ['PIÑA AL LADO DE UN OBJETO: LEVANTAR', '#ffd32a'], ['M: SONIDO ON/OFF'],
    ];
    L.forEach(([l, c], i) => txt(l, 8, 6 + i * 12, c || '#ffffff'));
  }
}

function startLevel1() {
  Game.set(new Cutscene(LEVEL1, 0, introScript, () => Game.set(new PlayScene(LEVEL1))));
}
