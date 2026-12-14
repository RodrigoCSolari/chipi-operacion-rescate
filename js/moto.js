'use strict';
// =============================================================
//  NIVEL 2 — LA PERSECUCIÓN: Juancho maneja la moto y Mariano va atrás.
//  El jugador 1 maneja (arriba/abajo cambia de carril, izq/der frena y acelera,
//  SALTO salta pozos y conos). PIÑA/PATADA pegan desde la moto y ARMA escupe.
//  En 2 jugadores, el jugador 2 también pega y escupe.
//  Recorrido: avenida del barrio, Av. Corrientes, 9 de Julio (Obelisco) y Rivadavia.
//  Obstáculos: autos (algunos cambian de carril), embotellamientos, colectivos, pozos,
//  barreras de conos (hay que saltar), agentes de tránsito (a pie y en moto).
//  Pistas: el collar y el huesito de Chipi. Jefe: el patrullero.
// =============================================================

// El recorrido, por tramos: la avenida del barrio, Corrientes (teatros, librerías, Güerrín),
// la 9 de Julio con el Obelisco y Rivadavia (el cine Gaumont) rumbo al centro.
const MOTO_TRAMOS = [
  { from: 0, to: 6400, seq: [
    { type: 'edificio', w: 96, top: 10, wall: '#c2a68a' }, { type: 'cafe', w: 128, top: 22, wall: '#a3826c' },
    { type: 'kiosco', w: 88, top: 40, wall: '#e6d3b3' }, { type: 'edificio', w: 96, top: 4, wall: '#b0a18f' },
    { type: 'pizzeria', w: 112, top: 26, wall: '#cfa77c' }, { type: 'farmacia', w: 96, top: 30, wall: '#e3dccf' },
    { type: 'edificio', w: 96, top: 14, wall: '#d4c4b0' }, { type: 'financiera', w: 104, top: 16, wall: '#7f8c8d' },
    { type: 'almacen', w: 112, top: 36, wall: '#e0cda9' }, { type: 'edificio', w: 96, top: 8, wall: '#bca58c' },
    { type: 'persiana', w: 96, top: 36, wall: '#c9a27e' }, { type: 'verduleria', w: 104, top: 34, wall: '#e3c9a3' },
  ] },
  { from: 6400, to: 12400, nombre: 'AV. CORRIENTES', sub: 'TEATROS, LIBRERÍAS Y PIZZA', seq: [
    { type: 'granrex', w: 150, top: 8, wall: '#e8e4da', sinBalcon: true }, { type: 'edificio', w: 96, top: 6, wall: '#bfae98' },
    { type: 'guerrin', w: 132, top: 22, wall: '#d9b38c' }, { type: 'libreria', w: 100, top: 18, wall: '#c9b79c' },
    { type: 'teatro', w: 120, top: 14, wall: '#c9a27e' }, { type: 'cafe', w: 120, top: 20, wall: '#a3826c' },
    { type: 'edificio', w: 96, top: 2, wall: '#b0a18f' }, { type: 'libreria', w: 96, top: 26, wall: '#d8c3a5' },
    { type: 'teatro', w: 128, top: 10, wall: '#b98f6d' }, { type: 'pizzeria', w: 112, top: 24, wall: '#cfa77c' },
  ] },
  { from: 12400, to: 15400, nombre: 'AV. 9 DE JULIO', sub: 'Y EL OBELISCO', open: true },
  { from: 15400, to: 20400, nombre: 'AV. RIVADAVIA', sub: 'RUMBO AL CENTRO', seq: [
    { type: 'gaumont', w: 128, top: 12, wall: '#c9b79c', sinBalcon: true }, { type: 'edificio', w: 96, top: 4, wall: '#bca58c' },
    { type: 'banco', w: 112, top: 10, wall: '#d6cbb8' }, { type: 'cambio', w: 96, top: 26, wall: '#b8b0a0' },
    { type: 'cafe', w: 128, top: 18, wall: '#a3826c' }, { type: 'diario', w: 88, top: 36, wall: '#d7c9b0' },
    { type: 'ministerio', w: 136, top: 20, wall: '#d9d0bf' }, { type: 'edificio', w: 96, top: 8, wall: '#c2a68a' },
  ] },
];
function armarRecorrido(tramos) {
  const out = []; let x = 0;
  for (const t of tramos) {
    x = Math.max(x, t.from);
    let i = 0;
    while (x < t.to) {
      if (t.open) { out.push({ type: 'abierto', open: true, x, w: 200, top: GY, cartel: i === 1 ? t.nombre : null }); x += 200; }
      else { const s = t.seq[i % t.seq.length]; out.push(Object.assign({}, s, { x })); x += s.w; }
      i++;
    }
  }
  return out;
}

const LEVEL2 = {
  num: 2, name: 'LA PERSECUCIÓN', music: 'tango', yMin: 146, yMax: 214,
  length: 20000, facades: armarRecorrido(MOTO_TRAMOS), props: [],
  obelisco: { x: 13900, from: 12000, to: 15900 },
  drawBg(camX, f) { drawAvenida(LEVEL2, camX, f); },
};
const tramoEn = (x) => MOTO_TRAMOS.find((t) => x >= t.from && x < t.to) || MOTO_TRAMOS[MOTO_TRAMOS.length - 1];
const FRASE_ESCUPITAJO = '¡TOMÁ, NO ME VAS A AGARRAR MÁS, VOY A IR A BUSCAR A MI PERRO!';

class MotoScene {
  constructor() {
    G = null;
    this.level = LEVEL2; Campaign.level = 2;
    this.f = 0; this.camX = 0; this.speed = 3.2;
    this.m = { sx: 80, y: 182, z: 0, vz: 0, hp: 100, inv: 120, atkT: 0, atkBy: 0, atkDir: 1, jAtk: false };
    this.lives = CONFIG.VIDAS; this.score = [Campaign.score[0] || 0, Campaign.score[1] || 0];
    this.objs = []; this.parts = []; this.banners = []; this.toasts = []; this.toastCur = null; this.bubbles = [];
    this.boss = null; this.done = false; this.doneT = 0; this.gameOver = false; this.continueT = 0; this.paused = false;
    this.spawnX = 520; this.rng = mulberry(19);
    this.itemsPlan = { 3200: 'coca', 5400: 'collar', 7600: 'cafe', 9800: 'hueso', 12000: 'coca', 14400: 'cafe', 17000: 'coca', 18800: 'cafe' };
    this.spits = []; this.spitAlt = 0; this.spitAnim = { t: 0 }; this.frase = { t: 0 }; this.fraseCd = 0; this.spitCd = [0, 0];
    this.tramosVistos = new Set(); this.dangerT = 0;
    Music.play('tango');
    this.banner('NIVEL 2', 'LA PERSECUCIÓN', 140);
    this.toast('MOTO: ARRIBA/ABAJO cambiás de carril · IZQ/DER frenás y acelerás · SALTO salta pozos y conos.');
    this.toast(Campaign.mode === '2p'
      ? 'PIÑA o PATADA: pegan de cerca. ARMA: ¡ESCUPITAJO! Los dos pueden pegar y escupir a los que se acercan.'
      : 'PIÑA o PATADA: pegan de cerca. ARMA: ¡ESCUPITAJO! a los que se acercan, adelante o atrás. ¡Buscá el collar y el huesito de Chipi!');
  }
  banner(a, b = null, life = 120, c = '#f6c90e') { this.banners.push({ a, b, t: 0, life, c }); }
  toast(text, icon = null) { this.toasts.push({ text, icon }); }
  popText(x, y, text, c = '#ffffff') { this.parts.push({ k: 'text', x, y, z: 44, vz: 0.5, t: 0, life: 50, text, c }); }
  smoke(x, y, z) { this.parts.push({ k: 'smoke', x, y, z, vz: 0.4, t: 0, life: 40 }); }
  spark(x, y, z) { this.parts.push({ k: 'spark', x, y, z, vz: 0, t: 0, life: 9 }); }
  mx() { return this.camX + this.m.sx; }
  add(o) { this.objs.push(o); return o; }

  // ---------- generación del recorrido ----------
  spawnNext() {
    const r = this.rng, x = this.spawnX, prog = x / this.level.length;
    const LANES = [158, 182, 206];
    const lane = () => LANES[Math.floor(r() * 3)] + Math.round((r() - 0.5) * 8);
    const autoCol = () => choose(['#c0392b', '#2980b9', '#7f8c8d', '#f1c40f', '#ecf0f1', '#16a085']);
    const nueve = !!tramoEn(x).open; // en la 9 de Julio hay mucho más tránsito
    const k = r();
    if (prog > 0.15 && k < 0.06) {
      // barrera de conos en los tres carriles: hay que SALTAR
      for (const ly of [154, 168, 182, 196, 210]) this.add({ type: 'conos', x: x + (ly % 3), y: ly, vx: 0, hw: 12, hh: 8, dmg: 8, msg: '¡CONO!', ground: true, hp: 1, score: 50, barrera: true });
      this.spawnX += 120;
    } else if (prog > 0.25 && k < 0.14) {
      // embotellamiento: autos lado a lado, queda un solo carril libre
      const libre = Math.floor(r() * 3), vx = this.speed * (0.45 + r() * 0.15);
      LANES.forEach((ly, i) => { if (i !== libre) this.add({ type: 'auto', x: x + 200 + Math.round(r() * 20), y: ly, vx, hw: 46, hh: 9, dmg: 14, msg: '¡CHOQUE!', color: autoCol() }); });
      this.spawnX += 80;
    } else if (k < (nueve ? 0.55 : 0.32)) {
      // algunos autos cambian de carril (ponen el guiño antes)
      this.add({ type: 'auto', x: x + 200, y: lane(), vx: this.speed * (0.45 + r() * 0.25), hw: 46, hh: 9, dmg: 14, msg: '¡CHOQUE!', color: autoCol(), cambia: prog > 0.08 && r() < 0.4 });
    } else if (k < 0.42 && prog > 0.12) this.add({ type: 'bus', x: x + 260, y: choose([182, 206]), vx: this.speed * 0.4, hw: 84, hh: 10, dmg: 20, msg: '¡COLECTIVO!' });
    else if (k < 0.58) this.add({ type: 'pozo', x, y: lane(), vx: 0, hw: 14, hh: 6, dmg: 10, msg: '¡POZO!', ground: true });
    else if (k < 0.70) this.add({ type: 'conos', x, y: lane(), vx: 0, hw: 12, hh: 6, dmg: 8, msg: '¡CONO!', ground: true, hp: 1, score: 50 });
    else if (k < 0.85 && prog > 0.06) this.add({ type: 'agente', x, y: lane(), vx: 0, hw: 9, hh: 7, dmg: 12, msg: '¡MULTA!', hp: 1, score: 250, t: 0 });
    else if (prog > 0.2 && this.objs.filter((o) => o.type === 'motoAgente' && !o.dying).length < (Campaign.mode === '2p' ? 2 : 1)) this.add({ type: 'motoAgente', x: this.camX - 60, y: lane(), vx: this.speed + 1.2, hw: 20, hh: 8, dmg: 0, hp: 2, score: 400, t: 0, cool: 60 });
    else this.add({ type: 'pozo', x, y: lane(), vx: 0, hw: 14, hh: 6, dmg: 10, msg: '¡POZO!', ground: true });
    for (const at in this.itemsPlan) if (this.itemsPlan[at] && x >= +at) { this.add({ type: 'item', kind: this.itemsPlan[at], x: x + 120, y: lane(), vx: 0 }); this.itemsPlan[at] = null; }
    this.spawnX += Math.round((nueve ? 210 : 250) - prog * 90 + r() * 110);
  }

  update() {
    const start = Pads.some((p) => p.pressed('start'));
    if (this.gameOver) { this.updateContinue(); return; }
    if (this.paused) { if (start) this.paused = false; return; }
    if (start && !this.done) { this.paused = true; Sound.sfx('select'); return; }
    this.f++;
    for (const b of this.banners) b.t++;
    this.banners = this.banners.filter((b) => b.t < b.life);
    if (!this.toastCur && this.toasts.length) this.toastCur = { ...this.toasts.shift(), t: 0 };
    if (this.toastCur && ++this.toastCur.t > 300) this.toastCur = null;

    const m = this.m, p = Pads[0];
    if (m.inv > 0) m.inv--;
    if (m.hurtT > 0) m.hurtT--;
    if (m.atkT > 0) m.atkT--;
    // manejo
    if (!this.done) {
      const mx = (p.held.right ? 1 : 0) - (p.held.left ? 1 : 0), my = (p.held.down ? 1 : 0) - (p.held.up ? 1 : 0);
      m.sx = clamp(m.sx + mx * 2, 40, 230);
      m.y = clamp(m.y + my * 1.7, this.level.yMin, this.level.yMax);
      if (p.pressed('jump') && m.z === 0) { m.vz = 4.4; Sound.sfx('jump'); }
      // ataques (cualquiera de los dos jugadores): PIÑA/PATADA pegan, ARMA escupe
      Pads.forEach((pd, i) => {
        if (i === 1 && Campaign.mode !== '2p') return;
        if (this.spitCd[i] > 0) this.spitCd[i]--;
        if (pd.pressed('weapon') && this.spitCd[i] <= 0) this.spit(i);
        else if (m.atkT <= 0 && (pd.pressed('punch') || pd.pressed('kick'))) this.attack(i);
      });
      // carteles de cada tramo del recorrido
      for (const t of MOTO_TRAMOS) if (t.nombre && !this.tramosVistos.has(t) && this.camX + W * 0.5 >= t.from) {
        this.tramosVistos.add(t); this.banner(t.nombre, t.sub, 130, '#ffffff');
      }
      this.updateMusic();
    }
    this.updateSpits();
    if (this.spitAnim.t > 0) this.spitAnim.t--;
    if (this.frase.t > 0) this.frase.t--;
    if (this.fraseCd > 0) this.fraseCd--;
    if (m.z > 0 || m.vz > 0) { m.z += m.vz; m.vz -= 0.3; if (m.z <= 0) { m.z = 0; m.vz = 0; } }
    // avanza la cámara
    if (!this.done) { this.speed = Math.min(4.2, 3.2 + this.camX / 15000); this.camX += this.speed; }
    else this.camX += Math.max(0, this.speed *= 0.985);
    if (this.f % 9 === 0) this.parts.push({ k: 'smoke', x: this.mx() - 26, y: m.y, z: 8 + m.z, vz: 0.2, t: 0, life: 24 });
    // generar obstáculos
    while (!this.boss && this.spawnX < this.camX + W + 120 && this.spawnX < this.level.length) this.spawnNext();
    if (!this.boss && this.camX >= this.level.length - W + 100 && !this.done) this.startBoss();
    // objetos
    for (const o of this.objs) this.updateObj(o);
    this.objs = this.objs.filter((o) => !o.dead && o.x > this.camX - 260);
    if (this.boss) this.updateBoss();
    // partículas
    for (const q of this.parts) { q.t++; q.x += q.vx || 0; q.z += q.vz || 0; if (q.z < 0) q.z = 0; }
    this.parts = this.parts.filter((q) => q.t < q.life);
    // vidas
    if (m.hp <= 0 && !this.done) {
      this.lives--; Sound.sfx('die');
      if (this.lives > 0) { m.hp = 100; m.inv = 150; this.banner('¡AGUANTÁ!', 'QUEDAN ' + this.lives + ' VIDAS', 90, '#ff7675'); }
      else { this.gameOver = true; this.continueT = 600; Music.play('gameover'); }
    }
    if (this.done && ++this.doneT === 1) { Music.play('victory'); }
    if (this.done && this.doneT > 200) this.finish();
  }

  attack(by) {
    const m = this.m;
    // mira hacia el enemigo más cercano (adelante o atrás)
    let best = null, bd = 1e9;
    for (const o of this.objs) if (o.hp > 0 && !o.dead) { const d = Math.abs(o.x - this.mx()) + Math.abs(o.y - m.y) * 2; if (d < bd) { bd = d; best = o; } }
    m.atkDir = best && best.x < this.mx() - 10 ? -1 : 1;
    m.atkT = 16; m.atkBy = by;
    Sound.sfx(by === 0 && Campaign.mode === '2p' ? 'snip' : 'buzz');
    const targets = [...this.objs.filter((o) => o.hp > 0 && !o.dead), ...(this.boss && !this.boss.dead ? [this.boss] : [])];
    for (const o of targets) {
      const dx = o.x - this.mx(), dy = Math.abs(o.y - m.y);
      const reach = o === this.boss ? 70 : 50;
      if (Math.abs(dx) < reach + (o.hw || 0) * 0.3 && dy < 24 && Math.sign(dx || 1) === m.atkDir || (Math.abs(dx) < 22 && dy < 24)) {
        this.hitObj(o, by);
      }
    }
  }
  // tango de base; rock mientras te persiguen los agentes en moto
  updateMusic() {
    if (this.boss || this.gameOver) return;
    if (this.objs.some((o) => o.type === 'motoAgente' && !o.dying)) { this.dangerT = 150; if (Music.name !== 'rock') Music.play('rock', null, true); }
    else if (--this.dangerT <= 0 && Music.name !== 'tango') Music.play('tango', null, true);
  }

  // ---------- escupitajos ----------
  spit(by) {
    const m = this.m;
    // en 2 jugadores: P1 = Juancho, P2 = Mariano. Con 1 jugador escupen los dos, alternándose.
    let who = Campaign.mode === '2p' ? (by === 0 ? 'juancho' : 'mariano') : (this.spitAlt++ % 2 ? 'mariano' : 'juancho');
    let best = null, bd = 1e9;
    for (const o of [...this.objs.filter((q) => q.hp > 0 && !q.dying), ...(this.boss && this.boss.st !== 'dead' ? [this.boss] : [])]) {
      const d = Math.abs(o.x - this.mx()) + Math.abs(o.y - m.y) * 2; if (d < bd) { bd = d; best = o; }
    }
    const dir = best && best.x < this.mx() - 10 ? -1 : 1;
    if (dir < 0) who = 'mariano'; // el que va atrás se da vuelta
    const mouth = this.mx() + (who === 'juancho' ? 11 : -14 + 9 * dir);
    this.spits.push({ x: mouth, y: m.y, z: m.z + 56, vx: this.speed + dir * 5.5, vz: 0.5, by, t: 0, dir });
    this.spitAnim = { t: 14, who, dir };
    this.spitCd[by] = 18;
    Sound.sfx('escupir');
    if (this.fraseCd <= 0) { this.frase = { t: 150, who }; this.fraseCd = 600; }
    else this.parts.push({ k: 'text', x: mouth + dir * 8, y: m.y, z: m.z + 66, vz: 0.4, t: 0, life: 24, text: 'PTUI', c: '#dff9fb' });
  }
  updateSpits() {
    for (const s of this.spits) {
      s.t++; s.x += s.vx; s.z += s.vz; s.vz -= 0.07;
      if (s.z <= 0 || s.t > 80) { s.dead = true; continue; }
      const targets = this.objs.filter((o) => o.hp > 0 && !o.dying && !o.dead && (o.type === 'agente' || o.type === 'motoAgente' || o.type === 'conoVolando'));
      for (const o of targets) {
        if (Math.abs(o.x - s.x) < (o.hw || 10) * 0.6 + 6 && Math.abs(o.y - s.y) < 16) {
          // ¡puaj! queda fuera de juego
          o.hp = 0; this.score[s.by] += o.score || 100; Sound.sfx('hit');
          o.dying = 40; o.vx = this.speed * 0.3; o.vz = 3; o.z = 1;
          this.popText(o.x, o.y, '¡PUAJ!', '#7bed9f'); s.dead = true; break;
        }
      }
      const b = this.boss;
      if (!s.dead && b && b.st !== 'dead' && Math.abs(b.x - s.x) < 60 && Math.abs(b.y - s.y) < 16) {
        // al patrullero lo ensucia: uno de cada dos escupitajos le hace daño (si no, sería muy fácil)
        this.popText(b.x, b.y, '¡PUAJ!', '#7bed9f'); s.dead = true;
        if ((this.bossSpits = (this.bossSpits || 0) + 1) % 2) this.hitObj(b, s.by); else { b.flash = 4; Sound.sfx('hit'); }
      }
    }
    this.spits = this.spits.filter((s) => !s.dead);
  }
  hitObj(o, by) {
    o.hp--; o.flash = 8; Sound.sfx('hit'); this.spark(o.x, o.y, 26);
    if (o === this.boss) { this.score[by] += 300; this.popText(o.x, o.y, '¡PUM!', '#ffd32a'); if (o.hp <= 0) this.bossDown(); return; }
    if (o.hp <= 0) {
      this.score[by] += o.score || 100; Sound.sfx('bighit');
      o.dying = 40; o.vx = this.speed * 0.3; o.vz = 3; o.z = 1;
      this.popText(o.x, o.y, '+' + (o.score || 100), '#ffffff');
    }
  }
  hurt(dmg, msg, x) {
    const m = this.m;
    if (m.inv > 0 || this.done) return;
    if (!Trucos.inmortal) m.hp -= dmg;
    m.inv = 80; m.hurtT = 28; m.sx = clamp(m.sx - 30, 40, 230);
    Sound.sfx('bighit'); this.spark(this.mx(), m.y, 24); this.popText(this.mx(), m.y, msg, '#ff7675');
  }
  updateObj(o) {
    const m = this.m;
    o.t = (o.t || 0) + 1;
    if (o.flash > 0) o.flash--;
    if (o.dying > 0) { o.dying--; o.x += o.vx; o.z = Math.max(0, (o.z || 0) + (o.vz -= 0.3)); if (o.dying === 0) o.dead = true; return; }
    if (o.type === 'motoAgente') {
      // se acerca por atrás, se pone al lado y te pega con el garrote
      // se pone en el carril de al lado (arriba o abajo), un poco adelante o atrás
      if (!o.side) {
        const otro = this.objs.find((q) => q !== o && q.type === 'motoAgente' && q.lane);
        o.lane = otro ? -otro.lane : (Math.random() < 0.5 ? -22 : 22);
        o.side = otro ? -otro.side : (Math.random() < 0.5 ? -48 : 42);
      }
      let lane = o.lane; if (m.y + lane < this.level.yMin || m.y + lane > this.level.yMax) lane = -lane;
      const tx = this.mx() + o.side, ty = m.y + lane;
      o.vx = this.speed + clamp((tx - o.x) * 0.05, -1.5, 1.5);
      o.y += clamp(ty - o.y, -1.1, 1.1);
      if (--o.cool <= 0 && Math.abs(o.x - this.mx()) < 60 && Math.abs(o.y - m.y) < 28) {
        o.cool = 70; o.atk = 14; Sound.sfx('swing');
        if (m.z < 10) this.hurt(9, '¡GARROTAZO!');
      }
      if (o.atk > 0) o.atk--;
      if (o.t % 240 === 120) o.say = 50;
    }
    if (o.type === 'agente') {
      if (o.t % 50 === 0 && Math.abs(o.x - this.mx()) < 260) Sound.sfx('whistle');
      // tira un cono hacia la moto
      if (!o.threw && o.x - this.mx() < 200 && o.x - this.mx() > 60) { o.threw = true; this.add({ type: 'conoVolando', x: o.x - 10, y: m.y + (Math.random() - 0.5) * 10, z: 30, vz: 1.5, vx: -1.6, hw: 8, hh: 7, dmg: 7, msg: '¡CONO!', hp: 1, score: 50 }); Sound.sfx('throw'); }
    }
    if (o.type === 'auto' && o.cambia) {
      // pone el guiño y se cambia al carril de la moto
      const ax = o.x - this.mx();
      if (o.ty == null && ax < 200 && ax > 50) { o.ty = clamp(o.y + (m.y > o.y ? 24 : -24), 158, 206); o.blink = 45; }
      if (o.ty != null) { if (o.blink > 0) o.blink--; else o.y += clamp(o.ty - o.y, -0.8, 0.8); }
    }
    if (o.type === 'conoVolando') { o.z += o.vz; o.vz -= 0.12; if (o.z <= 0) { o.type = 'conos'; o.z = 0; o.vx = 0; o.ground = true; } }
    o.x += o.vx;
    // choques
    if (o.type === 'item') {
      if (Math.abs(o.x - this.mx()) < 18 && Math.abs(o.y - m.y) < 12 && m.z < 14) this.pickItem(o);
      return;
    }
    if (o.dmg > 0 && !o.dead && Math.abs(o.x - this.mx()) < o.hw + 14 && Math.abs(o.y - m.y) < o.hh + 3) {
      const tall = o.type === 'auto' ? 22 : o.type === 'bus' ? 40 : 12;
      if (o.ground ? m.z < 5 : m.z < tall) {
        this.hurt(o.dmg, o.msg);
        if (o.type === 'conos' || o.type === 'agente') { o.hp = 0; o.dying = 30; o.vx = this.speed * 0.5; o.vz = 3; o.z = 1; }
      }
    }
  }
  pickItem(o) {
    o.dead = true;
    if (o.kind === 'coca') { this.m.hp = Math.min(100, this.m.hp + CONFIG.COCA_CURA); Sound.sfx('coca'); this.popText(o.x, o.y, '+VIDA', '#ff6b6b'); return; }
    if (o.kind === 'cafe') { this.m.hp = Math.min(100, this.m.hp + CONFIG.CAFE_CURA); Sound.sfx('cafe'); this.popText(o.x, o.y, '+CAFÉ', '#e0b080'); return; }
    Sound.sfx('pickup'); Campaign.pistas.push(o.kind); this.score[0] += 1000;
    if (o.kind === 'collar') this.toast('¡PISTA! El collar rojo de Chipi. Se le cayó por la ventanilla del auto negro: van para el centro.', 'pista');
    if (o.kind === 'hueso') this.toast('¡PISTA! El huesito de Chipi. ¡Chipi está cerca! El auto negro dobló hacia Plaza de Mayo.', 'pista');
  }

  // ---------- jefe: el patrullero ----------
  startBoss() {
    this.boss = { x: this.camX - 120, y: 182, vx: 0, hp: Campaign.mode === '2p' ? 26 : 20, maxHp: Campaign.mode === '2p' ? 26 : 20, st: 'enter', t: 0, flash: 0, hw: 60, tilt: 0 };
    Music.play('boss'); this.banner('¡JEFE!', 'EL PATRULLERO', 150, '#ff7675');
    this.toast('¡Un patrullero! Pegale cuando esté al lado. Cuidado con las embestidas y los conos que tira.', 'pista');
  }
  updateBoss() {
    const b = this.boss, m = this.m;
    if (b.flash > 0) b.flash--;
    b.t++;
    if (b.st === 'dead') { b.tilt += 0.05; b.x += this.speed * 0.2; if (b.t % 4 === 0) this.smoke(b.x + rand(-30, 30), b.y, rand(10, 40)); return; }
    const mx = this.mx();
    const go = (tx, ty, k = 0.06, vmax = 2.2) => { b.x += this.speed + clamp((tx - b.x) * k, -vmax, vmax); b.y += clamp(ty - b.y, -1.4, 1.4); };
    const fast = b.hp < b.maxHp / 2;
    switch (b.st) {
      case 'enter': go(mx + 90, m.y < 182 ? m.y + 26 : m.y - 26); if (b.t > 120) { b.st = 'chase'; b.t = 0; } break;
      case 'chase': {
        const off = m.y < 182 ? 26 : -26;
        go(mx + 40, clamp(m.y + off, this.level.yMin, this.level.yMax));
        if (b.t > (fast ? 120 : 170)) { b.st = choose(['ram', 'ram', 'conos', 'freno']); b.t = 0; if (b.st === 'ram') Sound.sfx('horn'); }
        break;
      }
      case 'ram': // aviso y embestida lateral
        if (b.t < 40) go(mx + 10, b.y);
        else { b.y += clamp(m.y - b.y, -3.2, 3.2); b.x += this.speed + clamp((mx - b.x) * 0.1, -3, 3); }
        if (b.t > 80) { b.st = 'chase'; b.t = 0; }
        break;
      case 'conos': // se adelanta y tira conos por atrás
        go(this.camX + 270, clamp(m.y, this.level.yMin, this.level.yMax), 0.08, 3);
        if (b.t > 50 && b.t % 22 === 0 && b.t < 130) { this.add({ type: 'conos', x: b.x - 70, y: b.y, vx: 0, hw: 12, hh: 6, dmg: 8, msg: '¡CONO!', ground: true, hp: 1, score: 50 }); Sound.sfx('throw'); }
        if (b.t > 150) { b.st = 'chase'; b.t = 0; }
        break;
      case 'freno': // se adelanta y frena de golpe en tu carril
        if (b.t < 70) go(this.camX + 280, clamp(m.y, this.level.yMin, this.level.yMax), 0.08, 3);
        else { b.x += this.speed - 3.4; if (b.t === 70) Sound.sfx('screech'); }
        if (b.t > 140 || b.x < this.camX + 10) { b.st = 'chase'; b.t = 0; }
        break;
    }
    b.y = clamp(b.y, this.level.yMin, this.level.yMax);
    if (Math.abs(b.x - mx) < 70 && Math.abs(b.y - m.y) < 12 && m.z < 24) this.hurt(b.st === 'ram' ? 18 : 12, '¡EMBESTIDA!');
  }
  bossDown() {
    const b = this.boss; b.st = 'dead'; b.t = 0;
    Sound.sfx('bighit'); Sound.sfx('screech');
    this.banner('¡PATRULLERO', 'FUERA DE SERVICIO!', 160, '#74b9e8');
    this.done = true; Campaign.score = this.score.slice();
  }
  finish() {
    if (this.finished) return; this.finished = true;
    Campaign.score = this.score.slice();
    Campaign.codigo[1] = DIGITOS[1];
    Game.set(new Cutscene(LEVEL3, 0, outro2Script, () => Game.set(new DigitScene(2))));
  }
  updateContinue() {
    this.f++; this.continueT--;
    if (Campaign.continues > 0 && this.continueT < 580 && anyConfirm()) {
      Campaign.continues--; this.gameOver = false; this.lives = CONFIG.VIDAS; this.m.hp = 100; this.m.inv = 150;
      Music.play(this.boss ? 'boss' : 'tango'); Sound.sfx('confirm'); return;
    }
    if (this.continueT <= 0 || (Campaign.continues <= 0 && this.continueT < 420)) Game.set(new GameOverScene());
  }

  // ---------- dibujo ----------
  draw() {
    const camX = Math.round(this.camX), m = this.m, f = this.f;
    drawBackground(this.level, camX, f);
    // pozos y conos primero (están en el piso)
    const list = [...this.objs, { me: true, y: m.y }, ...(this.boss ? [{ boss: true, y: this.boss.y }] : [])].sort((a, b) => a.y - b.y);
    for (const o of this.objs) if (o.type === 'pozo') this.drawObj(o, camX);
    this.bubbles = [];
    for (const o of list) {
      if (o.me) this.drawMoto(camX);
      else if (o.boss) { const b = this.boss; drawShadow(b.x - camX, b.y, 50); drawPatrullero(b.x - camX, b.y, 1, f, { flash: b.flash > 0 && f % 2 === 0, tilt: b.st === 'dead' ? Math.sin(b.tilt) * 0.3 : 0 }); if (b.st === 'ram' && b.t < 40 && (f >> 2) % 2) txt('!', b.x - camX, b.y - 70, '#ff3b3b', 'center', 16); }
      else if (o.type !== 'pozo') this.drawObj(o, camX);
    }
    // escupitajos
    for (const s of this.spits) {
      const sx = Math.round(s.x - camX), sy = Math.round(s.y - s.z);
      drawShadow(sx, s.y, 2);
      rect(sx - 4, sy - 3, 8, 6, OUTLINE); rect(sx - 3, sy - 2, 6, 4, '#c7ecee'); rect(sx - 2, sy - 2, 2, 1, '#ffffff');
      rect(sx - s.dir * 8 - 1, sy - 1, 3, 2, '#c7ecee'); rect(sx - s.dir * 12, sy, 2, 1, 'rgba(199,236,238,0.7)');
    }
    // avisos de lo que viene por la derecha en tu carril
    for (const o of this.objs) if (o.dmg > 0 && o.x - camX > W && o.x - camX < W + 160 && Math.abs(o.y - m.y) < 16 && (f >> 3) % 2) txt('!', W - 10, o.y - 20, '#ffd32a', 'center', 8);
    // barrera de conos adelante: ¡saltá!
    if (this.objs.some((o) => o.barrera && !o.dying && o.x - this.mx() > 30 && o.x - this.mx() < 230) && (f >> 3) % 2) txt('¡SALTÁ!', W / 2 + 40, 128, '#ffd32a', 'center', 16, '#000000');
    // la frase del escupitajo
    if (this.frase.t > 0) {
      const fx = this.frase.who === 'juancho' ? m.sx + 2 : m.sx - 14;
      this.bubbles.push({ x: fx, y: m.y - m.z - PERSON_H - 4, text: FRASE_ESCUPITAJO });
    }
    for (const q of this.parts) {
      const sx = Math.round(q.x - camX), sy = Math.round(q.y - q.z);
      if (q.k === 'smoke') { const r = 2 + q.t / 10; ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - q.t / q.life)})`; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); }
      else if (q.k === 'spark') { rect(sx - 7, sy - 1, 14, 2, '#ffffff'); rect(sx - 1, sy - 7, 2, 14, '#ffffff'); rect(sx - 3, sy - 3, 2, 2, '#ffd32a'); rect(sx + 2, sy + 2, 2, 2, '#ffd32a'); }
      else if (q.k === 'text') txt(q.text, sx, sy, q.c, 'center', 8);
    }
    for (const b of this.bubbles) drawBubble(b.x, b.y, b.text, '#111111');
    this.banners.forEach((b, i) => { const y = 92 - i * 30; txt(b.a, W / 2, y, b.c, 'center', 16, '#000000'); if (b.b) txt(b.b, W / 2, y + 20, '#ffffff', 'center', 8); });
    this.drawHUD();
    if (this.toastCur) messageBox(4, 34, W - 8, wrapText(this.toastCur.text, this.toastCur.icon ? 34 : 37).slice(0, 4), this.toastCur.icon);
    if (this.paused) { rect(0, 0, W, H, 'rgba(0,0,0,0.7)'); txt('PAUSA', W / 2, 80, '#f6c90e', 'center', 16); txt('ENTER: SEGUIR', W / 2, 110, '#ffffff', 'center'); }
    if (this.gameOver) {
      rect(0, 0, W, H, 'rgba(0,0,0,0.65)'); txt('¿CONTINUAR?', W / 2, 70, '#ffffff', 'center', 16);
      if (Campaign.continues > 0) { txt(String(Math.ceil(this.continueT / 60)), W / 2, 100, '#f6c90e', 'center', 32); txt('CONTINUES: ' + Campaign.continues, W / 2, 150, '#ffffff', 'center'); }
      else txt('SIN CONTINUES', W / 2, 110, '#ff7675', 'center');
    }
  }
  drawMoto(camX) {
    const m = this.m, f = this.f;
    drawShadow(m.sx, m.y, 22 - Math.min(8, m.z / 4));
    if (m.inv > 0 && !m.hurtT && !this.done && (f >> 1) % 2 === 0) return;
    const atk = m.atkT > 0;
    const sp = this.spitAnim.t > 0 ? this.spitAnim : null;
    drawMoto(m.sx, m.y - m.z, 1, f, ['juancho', 'mariano'], {
      mAtk: atk && (m.atkBy === 1 || Campaign.mode !== '2p'), mDir: sp && sp.who === 'mariano' ? sp.dir : m.atkDir, jAtk: atk && m.atkBy === 0 && Campaign.mode === '2p',
      mSpit: !!(sp && sp.who === 'mariano'), jSpit: !!(sp && sp.who === 'juancho'), herido: m.hurtT > 0,
    });
    if (atk && m.atkT > 10) { const ax = m.sx + m.atkDir * 34; rect(ax - 6, m.y - 40 - m.z, 12, 2, '#ffffff'); rect(ax - 1, m.y - 46 - m.z, 2, 12, '#ffffff'); }
  }
  drawObj(o, camX) {
    const sx = Math.round(o.x - camX), f = this.f;
    if (sx < -200 || sx > W + 200) return;
    const fl = o.flash > 0 && f % 2 === 0;
    const sy = o.y - (o.z || 0);
    switch (o.type) {
      case 'auto':
        drawShadow(sx, o.y, 46); drawCar(sx, sy, 1, o.color);
        if (o.ty != null && Math.abs(o.ty - o.y) > 1 && (f >> 3) % 2) { rect(sx + 46, sy - 22, 4, 4, '#ff9f1a'); rect(sx - 50, sy - 22, 4, 4, '#ff9f1a'); } // guiño
        break;
      case 'bus': drawShadow(sx, o.y, 80); drawBus(sx, sy, 1, f); break;
      case 'pozo': if (OBJ('pozo', sx, o.y + 2)) break; ctx.fillStyle = '#1e1e24'; ctx.beginPath(); ctx.ellipse(sx, o.y - 2, 15, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#55555f'; ctx.fillRect(sx - 15, o.y - 3, 4, 1); ctx.fillRect(sx + 9, o.y - 1, 5, 1); break;
      case 'conos': case 'conoVolando':
        drawShadow(sx, o.y, 7);
        if (OBJ('cono', sx, sy)) break;
        rect(sx - 6, sy - 2, 13, 2, '#e8590c'); rect(sx - 4, sy - 15, 9, 13, OUTLINE); rect(sx - 3, sy - 14, 7, 12, '#ff7f27'); rect(sx - 3, sy - 9, 7, 2, '#ffffff');
        break;
      case 'agente':
        drawShadow(sx, o.y, 9);
        drawPerson(sx, sy, -1, ENEMY_TYPES.transito.look, o.dying ? 'hurt' : (o.t >> 4) % 2 ? 'wave' : 'stand', o.t, { tool: 'talonario', flash: fl });
        if (!o.dying && (o.t >> 5) % 3 === 0) this.bubbles.push({ x: sx, y: sy - PERSON_H - 4, text: '¡ALTO!' });
        break;
      case 'motoAgente':
        drawShadow(sx, o.y, 20);
        drawMotoAgente(sx, sy, 1, f, ENEMY_TYPES.transito.look, { atk: o.atk > 0, flash: fl, herido: o.flash > 0, grita: o.say > 0, muere: o.dying > 0 ? 40 - o.dying : null });
        if (o.say > 0) { o.say--; this.bubbles.push({ x: sx, y: sy - PERSON_H - 4, text: '¡PARE LA MOTO!' }); }
        break;
      case 'item': drawShadow(sx, o.y, 6); drawItem(o.kind, sx, o.y, f + o.x); break;
    }
  }
  drawHUD() {
    rect(0, 0, W, 33, 'rgba(0,0,0,0.62)');
    drawPortrait('juancho', 'small', 4, 4, this.m.inv > 60 ? '#ff4d4d' : '#ffd32a');
    drawPortrait('mariano', 'small', W - 26, 4, this.m.inv > 60 ? '#ff4d4d' : '#38d9ff');
    txt('MOTO', 31, 3, '#ffd32a');
    bar(31, 13, 50, 6, this.m.hp / 100, this.m.hp > 30 ? '#2ecc71' : '#e74c3c');
    txt('x' + this.lives, 84, 12, '#ffffff');
    txt(String(this.score[0]).padStart(6, '0'), 31, 23, '#dddddd');
    if (Campaign.mode === '2p') txt(String(this.score[1]).padStart(6, '0'), W - 31, 23, '#dddddd', 'right');
    txt(Campaign.mode === '2p' ? 'MARIANO' : '', W - 31, 3, '#38d9ff', 'right');
    // recorrido: del barrio al centro
    const pr = clamp(this.camX / this.level.length, 0, 1);
    txt(tramoEn(this.camX + W / 2).nombre || 'RUMBO AL CENTRO', W / 2, 3, '#bbbbbb', 'center');
    rect(W / 2 - 50, 14, 100, 3, '#444455'); rect(W / 2 - 50, 14, Math.round(100 * pr), 3, '#f6c90e');
    rect(W / 2 - 52 + Math.round(100 * pr), 11, 5, 8, '#e74c3c');
    for (let i = 0; i < 4; i++) { const cx = W / 2 - 30 + i * 11; rect(cx, 21, 9, 10, '#222244'); const d = Campaign.codigo[i]; txt(d == null ? '?' : String(d), cx + 1, 22, d == null ? '#666688' : '#f6c90e', 'left', 8, null); }
    drawPaw(W / 2 + 18, 23, '#f5e6cc'); txt(String(Campaign.pistas.length), W / 2 + 27, 22, '#f5e6cc', 'left');
    if (this.boss && this.boss.st !== 'dead') {
      rect(0, 206, W, 18, 'rgba(0,0,0,0.6)'); txt('EL PATRULLERO', 6, 208, '#ff7675');
      bar(170, 210, 144, 6, this.boss.hp / this.boss.maxHp, '#e74c3c');
    }
  }
}
