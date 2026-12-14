'use strict';
// =============================================================
//  Enemigos y jefes de los niveles 3, 4 y Casa de Gobierno.
//  Todos los personajes políticos son ficticios, salvo el jefe final
//  (caricatura confirmada por el equipo).
// =============================================================

// ---------- vecinos, jubilados y personajes de las cinemáticas ----------
Object.assign(LOOKS, {
  jubilado:  { piel: '#e0b48f', pelo: '#d5d8dc', hair: 'short', barba: '#d5d8dc', barbaTipo: 'bigote', remera: '#7f8c8d', pantalon: '#4d5656', zapas: '#3e2723', mangas: true, lentes: '#2d3436', build: 'flaco' },
  jubilada:  { piel: '#efc6a6', pelo: '#e5e7e9', hair: 'bun', remera: '#a569bd', pantalon: '#5b2c6f', zapas: '#2d3436', mangas: true, lentes: '#7f8c8d' },
  madre:     { piel: '#efc6a6', pelo: '#e5e7e9', hair: 'panuelo', remera: '#5d6d7e', pantalon: '#34495e', zapas: '#2d3436', mangas: true },
  empleada:  { piel: '#f0c8a0', pelo: '#6e2c00', hair: 'long', remera: '#d6eaf8', pantalon: '#1b2631', zapas: '#111111', mangas: true, lentes: '#2d3436' },
  manifestante: { piel: '#c68a5a', pelo: '#1c1c1c', hair: 'short', remera: '#75aadb', pantalon: '#2c3e50', zapas: '#ecf0f1' },
  peluca:    { piel: '#f2c6a8', pelo: '#5a3d2b', hair: 'revuelto', patillas: true, remera: '#1b1b1f', mangas: true, campera: true, pantalon: '#1b1b1f', zapas: '#0e0e10', ceño: true, ojos: '#3a6ea5' },
  pelucaMonstruo: { piel: '#e8957f', pelo: '#3d2418', hair: 'revuelto', patillas: true, remera: '#1b1b1f', mangas: true, campera: true, pantalon: '#1b1b1f', zapas: '#0e0e10', ceño: true, ojos: '#ff2a2a', build: 'fornido' },
});

// ---------- enemigos nuevos ----------
Object.assign(ENEMY_TYPES, {
  politico: {
    name: 'POLÍTICO DE CARTÓN', hp: 26, speed: 0.8, dmg: 6, reach: 26, tool: 'boleta', atkPose: 'weapon', score: 350,
    ranged: 'boleta', keepAway: true, keepDist: 80,
    look: { piel: '#f0c090', pelo: '#c8a165', hair: 'jopo', suit: '#5d6d7e', tie: '#2c5fa8', pantalon: '#5d6d7e', zapas: '#111111', banda: '#8e44ad', mangas: true },
    lines: ['¡VOTAME!', '¡ESTA VEZ SÍ CUMPLO!', '¡PROMETO TODO!', '¡LA CULPA ES DEL ANTERIOR!', '¡SOY EL CAMBIO!'],
  },
  funcionario: {
    name: 'FUNCIONARIO CORRUPTO', hp: 34, speed: 0.7, dmg: 8, reach: 30, tool: 'valija', atkPose: 'weapon', score: 400, atkDur: 26, a0: 12,
    look: { piel: '#e8b796', pelo: '#3b2b20', hair: 'bald', barba: '#3b2b20', barbaTipo: 'bigote', suit: '#4a4a4a', tie: '#c0392b', pantalon: '#4a4a4a', zapas: '#111111', build: 'gordo', lentes: '#2d3436', mangas: true },
    lines: ['¡ESO NO ES MÍO!', '¡TENGO FUEROS!', '¡ES UN GASTO RESERVADO!', '¡NO ME CONSTA!'],
  },
  operador: {
    name: 'OPERADOR POLÍTICO', hp: 22, speed: 1.25, dmg: 5, reach: 24, tool: 'phone', score: 300, callsHelp: true,
    look: { piel: '#d8a47f', pelo: '#1c1c1c', hair: 'slick', remera: '#2c3e50', pantalon: '#1c2833', zapas: '#f4f4f4', mangas: true, chain: true, glasses: true },
    lines: ['¡MANDÁ GENTE!', '¡ESTO SE ARREGLA!', '¡YO NO ESTUVE ACÁ!', 'TE LLAMO DESPUÉS...'],
  },
  guardaespaldas: {
    name: 'GUARDAESPALDAS', hp: 46, speed: 0.6, dmg: 10, reach: 28, heavy: true, knockHit: true, score: 500, atkDur: 30, a0: 16,
    look: { piel: '#c68642', pelo: '#222222', hair: 'rapado', suit: '#111111', tie: '#111111', pantalon: '#111111', zapas: '#111111', glasses: true, wide: true, mangas: true },
    lines: ['NO PASAN.', 'EL JEFE NO RECIBE.', 'CIRCULEN.'],
  },
  policia: {
    name: 'POLICÍA DE LA CIUDAD', hp: 30, speed: 0.95, dmg: 8, reach: 32, tool: 'garrote', atkPose: 'weapon', score: 350, atkDur: 24, a0: 11,
    look: { piel: '#e0ac69', pelo: '#2c2c2c', hair: 'cap', gorra: '#1f2e4d', remera: '#22314f', pantalon: '#22314f', zapas: '#111111', mangas: true, vest: true, vestColor: '#d4ff3a' },
    lines: ['¡CIRCULEN!', '¡DESPEJEN LA CALLE!', '¡PROTOCOLO!', '¡ATRÁS DE LA LÍNEA!'],
  },
  tirador: {
    name: 'POLICÍA CON BALAS DE GOMA', hp: 26, speed: 0.8, dmg: 6, reach: 26, tool: 'escopeta', atkPose: 'weapon', score: 400,
    ranged: 'bala', keepAway: true, keepDist: 110, rangedMove: { dur: 30, projFrame: 14, windup: 12 },
    look: { piel: '#d8a47f', pelo: '#2c2c2c', hair: 'cap', gorra: '#1f2e4d', remera: '#22314f', pantalon: '#22314f', zapas: '#111111', mangas: true, vest: true, vestColor: '#d4ff3a' },
    lines: ['¡DISPÉRSENSE!', '¡ATRÁS!', '¡FUEGO!'],
  },
  escudo: {
    name: 'UNIDAD DE SEGURIDAD', hp: 40, speed: 0.5, dmg: 9, reach: 26, tool: 'escudo', score: 500, shield: true,
    ranged: 'rafaga', keepAway: true, keepDist: 92, coolMin: 120, coolMax: 180, rangedMove: { dur: 44, projFrame: 12, windup: 14, pose: 'weapon' },
    look: { piel: '#d8a47f', pelo: '#2c2c2c', hair: 'bald', casco: '#2d3436', remera: '#2d3436', pantalon: '#2d3436', zapas: '#111111', mangas: true, wide: true },
    lines: ['¡FORMACIÓN!', '¡AVANCEN!', '¡LÍNEA!'],
  },
  // ---- jefes ----
  funcionarioJefe: {
    name: 'EL DE LAS VALIJAS', hp: 210, speed: 0.8, dmg: 12, reach: 30, heavy: true, tool: 'valija', score: 6000,
    look: { piel: '#e8b796', pelo: '#bdc3c7', hair: 'slick', barba: '#bdc3c7', barbaTipo: 'bigote', suit: '#2c3e50', tie: '#f1c40f', pantalon: '#2c3e50', zapas: '#111111', build: 'gordo', mangas: true, chain: true },
    lines: ['¡ESTAS VALIJAS NO SON MÍAS!', '¡ES TODO LEGAL!', '¡TENGO AMIGOS ARRIBA!', '¡EL PERRO ES ASUNTO DE ESTADO!'],
  },
  veloz: {
    name: 'EL VELOZ', hp: 120, speed: 1.7, dmg: 7, reach: 28, score: 4000,
    look: { piel: '#e0ac69', pelo: '#111111', hair: 'slick', suit: '#0e0e10', tie: '#0e0e10', pantalon: '#0e0e10', zapas: '#111111', glasses: true, build: 'flaco', mangas: true },
    lines: ['¡MUY LENTOS!', '¡POR ACÁ!', '¡NI ME TOCARON!'],
  },
  grandote: {
    name: 'EL GRANDOTE', hp: 200, speed: 0.45, dmg: 16, reach: 30, heavy: true, score: 5000,
    look: { piel: '#b07a4f', pelo: '#111111', hair: 'bald', suit: '#0e0e10', tie: '#0e0e10', pantalon: '#0e0e10', zapas: '#111111', glasses: true, build: 'gordo', mangas: true },
    lines: ['...', 'APLASTAR.', 'NADIE PASA.'],
  },
  estratega: {
    name: 'EL ESTRATEGA', hp: 150, speed: 0.9, dmg: 8, reach: 26, tool: 'tablet', score: 5000,
    ranged: 'tablet', keepAway: true, keepDist: 100, coolMin: 70, coolMax: 110,
    look: { piel: '#f0c090', pelo: '#7f8c8d', hair: 'slick', suit: '#34495e', tie: '#111111', pantalon: '#34495e', zapas: '#111111', lentes: '#111111', mangas: true },
    lines: ['TODO SEGÚN EL PLAN.', '¡SEPÁRENLOS!', 'CALCULADO.', 'JAQUE.'],
  },
  peluca: {
    name: 'EL PELUCA', hp: 190, speed: 0.8, dmg: 12, reach: 30, heavy: true, tool: 'microfono', score: 20000,
    look: LOOKS.peluca,
    lines: ['¡AFUERA!', '¡NO HAY PLATA!', '¡VIVA LA LIBERTAD, CARAJO!', '¡LA CASTA TIENE MIEDO!', '¡ZURDOS!', '¡EL PERRO ES MÍO, ES PROPIEDAD PRIVADA!'],
    lines2: ['¡AJUSTE!', '¡MOTOSIERRA!', '¡AFUERA, AFUERA, AFUERA!', '¡NO HAY PLATA!', '¡LES VOY A RECORTAR TODO!'],
  },
});
// hojas de sprites generadas con IA (js/sprites.js)
for (const n of ['politico', 'funcionario', 'operador', 'guardaespaldas']) ENEMY_TYPES[n].look.sprite = n;
ENEMY_TYPES.funcionarioJefe.look.sprite = 'valijas';
LOOKS.secuestrador.sprite = 'secuestrador';
for (const n of ['policia', 'tirador', 'escudo', 'veloz', 'grandote', 'estratega']) ENEMY_TYPES[n].look.sprite = n;
LOOKS.peluca.sprite = 'peluca'; LOOKS.pelucaMonstruo.sprite = 'peluca2'; LOOKS.empleada.sprite = 'empleada';
// aliados (Don Julio va por nivel: su aspecto lo comparte Tomás)
for (const [l, s] of [['vecina', 'rosa'], ['cartonero', 'cartonero'], ['diego', 'diego'], ['jubilado', 'jubilado'],
  ['jubilada', 'jubilada'], ['madre', 'madre'], ['manifestante', 'manifestante']]) if (LOOKS[l]) LOOKS[l].sprite = s;

// ---------- proyectiles de los enemigos nuevos ----------
const _enemyFire = Enemy.prototype.fire;
Enemy.prototype.fire = function (kind) {
  const f = this.facing, sc = this.scale || 1;
  const P = (y, z, vx, vz, k, dmg, grav = 0) => { const p = new Projectile(this.x + f * 14 * sc, clamp(y, G.level.yMin, G.level.yMax), z, vx, vz, k, 'enemy', dmg, this); p.grav = grav; return G.add(p); };
  switch (kind) {
    case 'boleta': P(this.y, 38, f * 2.6, 0, 'boleta', 6); Sound.sfx('throw'); break;
    case 'tablet': P(this.y, 40, f * 3.2, 0, 'tablet', 8); Sound.sfx('throw'); break;
    case 'bala': P(this.y, 34, f * 4.6, 0, 'bala', 6); Sound.sfx('hit'); G.smoke(this.x + f * 26, this.y, 34); break;
    case 'rafaga': // ráfaga: tres balas en abanico
      for (const dy of [-10, 0, 10]) P(this.y + dy, 30, f * 4.2, 0, 'bala', 6);
      Sound.sfx('hit'); G.smoke(this.x + f * 26, this.y, 30); break;
    case 'valija': {
      const p = P(this.y, 50, f * 2.4, 2.2, 'valija', 10, 0.1);
      p.onGround = (pr) => { // la valija se abre y vuelan billetes
        pr.dead = true; Sound.sfx('break');
        for (const vx of [-2.4, 2.4]) { const b = new Projectile(pr.x, pr.y, 6, vx, 0, 'billete', 'enemy', 5, pr.owner); G.add(b); }
        for (let i = 0; i < 6; i++) G.parts.push({ k: 'shard', x: pr.x, y: pr.y, z: 6, vx: rand(-1.6, 1.6), vz: rand(1, 3), t: 0, life: 40, c: '#27ae60' });
      };
      Sound.sfx('throw'); break;
    }
    case 'pastillas': // abanico de cápsulas
      for (const dy of [-24, -12, 0, 12, 24]) P(this.y + dy, 46, f * 3.0, 0, 'pastilla', 7);
      Sound.sfx('throw'); break;
    case 'billetes':
      for (let i = 0; i < 6; i++) { const p = new Projectile(G.camX + rand(20, W - 20), rand(G.level.yMin, G.level.yMax), 140 + i * 16, 0, -2.5, 'billete', 'enemy', 6, this); p.grav = 0.05; p.onGround = (pr) => { pr.dead = true; }; G.add(p); }
      break;
    default: _enemyFire.call(this, kind);
  }
};

// ---------- escudos (bloquean de frente) y operadores (piden refuerzos) ----------
const _enemyTakeHit = Enemy.prototype.takeHit;
Enemy.prototype.takeHit = function (dmg, dir, knock, src) {
  const d = this.def;
  // el escudo frena los golpes comunes de frente: hay que romper la formación con golpes fuertes, especiales o por la espalda
  if (d.shield && !knock && dir === -this.facing && this.state !== 'attack') {
    this.hp = Math.max(1, this.hp - 1); this.flash = 4; Sound.sfx('thud');
    if (G.f % 3 === 0) G.popText(this.x, this.y, '¡BLOQUEO!', '#bdc3c7');
    G.toastOnce('escudo', 'Los escudos frenan los golpes de frente. Rompé la formación con el 3er golpe del combo, ADELANTE+ARMA, objetos, especiales o pegando por la espalda.', 'pista');
    return;
  }
  _enemyTakeHit.call(this, dmg, dir, knock, src);
  if (d.callsHelp && !this.called && this.hp > 0 && this.hp < this.maxHp * 0.6 && G.enemiesList().length < 6) {
    this.called = true; this.say('¡MANDÁ GENTE!', 90);
    G.spawnEnemy('guardaespaldas', Math.random() < 0.5 ? 'L' : 'R');
  }
};

// ---------- onda expansiva (se esquiva saltando) ----------
class Shockwave {
  constructor(x, y, maxR, dmg, owner, color = '#ffd32a') {
    this.x = x; this.y = y; this.r = 6; this.maxR = maxR; this.dmg = dmg; this.owner = owner; this.color = color;
    this.z = 0; this.dead = false; this.shadow = false; this.hits = new Set();
  }
  update() {
    this.r += 3.2;
    for (const p of G.activePlayers()) {
      if (this.hits.has(p) || !p.canBeHit() || p.z > 6) continue;
      const dx = p.x - this.x, dy = (p.y - this.y) * 3, d = Math.hypot(dx, dy);
      if (Math.abs(d - this.r) < 7) { this.hits.add(p); p.takeHit(this.dmg, sign(dx) || 1, true, this.owner); G.hitstop = 3; }
    }
    if (this.r > this.maxR) this.dead = true;
  }
  draw(camX) {
    const a = 1 - this.r / this.maxR;
    ctx.strokeStyle = this.color; ctx.globalAlpha = Math.max(0.15, a); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(this.x - camX, this.y, this.r, this.r / 3, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(this.x - camX, this.y, Math.max(1, this.r - 3), Math.max(1, (this.r - 3) / 3), 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// ---------- jefes genéricos (patrones por configuración) ----------
class Boss2 extends Enemy {
  constructor(type, x, y, cfg) {
    super(type, x, y);
    this.cfg = cfg; this.isBoss = true; this.scale = cfg.scale || 1.35; this.w = cfg.w || 16; this.hitH = 48;
    this.phase = 1; this.patT = cfg.patT || 150; this.armorHits = 0; this.noEnd = !!cfg.noEnd;
    this.melee = cfg.melee || BOSS_PUNCH; this.bossLabel = cfg.label;
  }
  ai() {
    const c = this.cfg;
    if (this.phase === 1 && c.onPhase2 && this.hp < this.maxHp * 0.5) { this.phase = 2; c.onPhase2(this); }
    this.hasToken = true;
    const tgt = G.nearestPlayer(this);
    if (tgt && --this.patT <= 0) {
      this.patT = this.phase === 2 ? (c.patT2 || c.patT || 150) : (c.patT || 150);
      const adx = Math.abs(tgt.x - this.x);
      this.facing = sign(tgt.x - this.x) || 1;
      if (Math.abs(tgt.y - this.y) > 6 && adx < 140) this.y += sign(tgt.y - this.y) * 3;
      const m = c.pick(this, tgt, adx);
      if (m) { this.startMove(m); if (m.say) this.say(m.say, 70); return; }
    }
    super.ai();
    const lines = (this.phase === 2 && this.def.lines2) || this.def.lines;
    if (this.speechT <= 0 && Math.random() < 0.006) this.say(choose(lines));
  }
  takeHit(dmg, dir, knock, src) {
    const c = this.cfg;
    if (c.evade && !knock && this.state !== 'attack' && Math.random() < c.evade) {
      this.x = clamp(this.x + dir * 26, G.camX + 20, G.camX + W - 20); G.dust(this.x, this.y);
      G.popText(this.x, this.y, '¡ESQUIVÓ!', '#bdc3c7'); Sound.sfx('swing'); return;
    }
    const armored = (this.state === 'attack' && !this.move.vulnerable) || (!knock && ++this.armorHits < (c.armor || 4));
    if (armored && this.hp - dmg > 0) { this.hp -= dmg; this.flash = 6; this.lastHitter = src; return; }
    this.armorHits = 0;
    if (knock && this.hp - dmg > 0 && Math.random() < (c.knockResist || 0.5)) knock = false;
    super.takeHit(dmg, dir, knock, src);
  }
  fire(kind) {
    if (kind === 'onda') { G.add(new Shockwave(this.x, this.y, this.cfg.ondaR || 150, this.cfg.ondaDmg || 12, this)); Sound.sfx('bighit'); G.hitstop = 4; return; }
    if (kind === 'refuerzos') { for (const t of this.cfg.refuerzos || []) if (G.enemiesList().length < 6) G.spawnEnemy(t, Math.random() < 0.5 ? 'L' : 'R'); return; }
    super.fire(kind);
  }
}

const mv = (o) => Object.assign({ a0: 99, a1: -1 }, o);
const BOSS_CLASSES = {};

// Nivel 3: El Funcionario de las Valijas
BOSS_CLASSES.funcionarioJefe = class extends Boss2 {
  constructor(x, y) {
    super('funcionarioJefe', x, y, {
      scale: 1.4, patT: 140, patT2: 100, refuerzos: ['operador', 'funcionario'],
      pick: (b, t, adx) => (adx > 90 || Math.random() < 0.4)
        ? mv({ pose: 'weapon', dur: 40, proj: 'valija', projFrame: 16, windup: 16, say: choose(['¡TOMÁ, TU PARTE!', '¡QUE NO SE NOTE!']) })
        : { pose: 'dash', dur: 54, a0: 16, a1: 40, dmg: 14, reach: 30, knock: true, dash: 4, windup: 16, sfx: 'swing' },
      onPhase2: (b) => { b.say('¡MUCHACHOS, A LAS VALIJAS!', 120); b.fire('refuerzos'); b.fire('billetes'); },
    });
  }
};
// Nivel 4: los tres guardaespaldas
BOSS_CLASSES.veloz = class extends Boss2 {
  constructor(x, y) {
    super('veloz', x, y, {
      scale: 1.2, w: 12, noEnd: true, patT: 110, evade: 0.35, armor: 2, knockResist: 0.2,
      melee: { pose: 'punch', dur: 14, a0: 5, a1: 8, dmg: 7, reach: 28 },
      pick: () => ({ pose: 'jumpkick', dur: 34, a0: 10, a1: 28, dmg: 10, reach: 26, knock: true, dash: 5.5, windup: 10, sfx: 'swing', say: '¡FIUM!' }),
    });
  }
};
BOSS_CLASSES.grandote = class extends Boss2 {
  constructor(x, y) {
    super('grandote', x, y, {
      scale: 1.55, w: 20, noEnd: true, patT: 170, armor: 7, knockResist: 0.8, ondaR: 170, ondaDmg: 14,
      melee: { pose: 'punch', dur: 34, a0: 20, a1: 23, dmg: 16, reach: 30, knock: true },
      pick: (b, t, adx) => Math.random() < 0.55
        ? mv({ pose: 'cheer', dur: 50, proj: 'onda', projFrame: 30, windup: 26, say: '¡PISOTÓN!' })
        : { pose: 'push', dur: 70, a0: 14, a1: 60, dmg: 14, reach: 30, knock: true, dash: 2.6, windup: 14, sfx: 'swing', say: '¡EMPUJE!' },
    });
  }
};
BOSS_CLASSES.estratega = class extends Boss2 {
  constructor(x, y) {
    super('estratega', x, y, {
      scale: 1.25, w: 13, patT: 190, armor: 3, refuerzos: ['policia', 'tirador'],
      pick: (b) => Math.random() < 0.5
        ? mv({ pose: 'weapon', dur: 40, proj: 'refuerzos', projFrame: 16, windup: 10, say: '¡SEPÁRENLOS!' })
        : mv({ pose: 'weapon', dur: 36, proj: 'rafaga', projFrame: 14, windup: 12, say: 'CALCULADO.' }),
    });
  }
};

// Casa de Gobierno: EL PELUCA (dos fases, dos barras)
BOSS_CLASSES.peluca = class extends Boss2 {
  constructor(x, y) {
    super('peluca', x, y, {
      scale: 1.4, patT: 120, patT2: 85, armor: 5, ondaR: 180, ondaDmg: 13,
      pick: (b, t, adx) => {
        if (b.phase === 1) {
          const r = Math.random();
          if (r < 0.4) return mv({ pose: 'weapon', dur: 36, proj: 'pastillas', projFrame: 14, windup: 12, say: choose(['¡TOMEN, PARA LOS NERVIOS!', '¡LA LIBERTAD AVANZA!']) });
          if (r < 0.7) return mv({ pose: 'cheer', dur: 46, proj: 'onda', projFrame: 24, windup: 20, say: '¡AFUERA!' });
          return mv({ pose: 'cheer', dur: 40, proj: 'billetes', projFrame: 14, windup: 10, say: '¡NO HAY PLATA... PARA USTEDES!' });
        }
        const r = Math.random();
        if (r < 0.4) return { pose: 'weapon', dur: 70, a0: 18, a1: 62, dmg: 18, reach: 46, knock: true, dash: 5.2, windup: 18, sfx: 'buzz', tool: true, say: '¡MOTOSIERRA!' };
        if (r < 0.7) return mv({ pose: 'cheer', dur: 60, proj: 'onda2', projFrame: 26, windup: 22, say: '¡AJUSTE!' });
        return { pose: 'weapon', dur: 40, a0: 14, a1: 30, dmg: 16, reach: 48, knock: true, both: true, windup: 12, sfx: 'buzz', tool: true, say: '¡RECORTE PARA TODOS!' };
      },
    });
    this.maxHp2 = 230; this.bossLabel = 'PELUCA: DISCURSO'; this.transT = 0;
  }
  update() {
    if (this.transT > 0) { // transformación: queda congelado y titilando
      this.transT--; this.flash = this.transT % 8 < 4 ? 2 : 0;
      if (this.transT % 20 === 0) { Sound.sfx('bighit'); G.hitstop = 2; }
      if (this.transT === 60) { this.look = LOOKS.pelucaMonstruo; this.scale = 1.7; this.w = 22; G.level.phase2 = true; G.banner('¡SE TRANSFORMÓ!', 'EL PELUCA: MONSTRUO DE LA MOTOSIERRA', 150, '#ff3b3b'); this.say('¡AHORA VAN A VER LO QUE ES UN AJUSTE!', 150); }
      if (this.transT === 0) { this.setState('idle'); Music.play('final2'); }
      return;
    }
    super.update();
  }
  takeHit(dmg, dir, knock, src) {
    if (this.transT > 0) return;
    if (this.phase === 1 && this.hp - dmg <= 0) {
      // fin de la primera barra: se transforma en vez de caer
      this.hp = this.maxHp = this.maxHp2; this.phase = 2; this.transT = 150; this.lastHitter = src;
      this.setState('idle'); this.vx = this.vy = 0; this.bossLabel = 'PELUCA: MOTOSIERRA';
      for (const e of G.enemiesList()) if (e !== this) e.takeHit(999, 1, true, null);
      Music.stop(); return;
    }
    super.takeHit(dmg, dir, knock, src);
  }
  fire(kind) {
    if (kind === 'onda2') { // doble onda: hay que saltar dos veces
      G.add(new Shockwave(this.x, this.y, 220, 16, this, '#ff5e3a'));
      const b = this; setTimeoutFrames(22, () => { if (!b.dead && G.add) G.add(new Shockwave(b.x, b.y, 220, 16, b, '#ff5e3a')); });
      Sound.sfx('bighit'); G.hitstop = 5; return;
    }
    super.fire(kind);
  }
  draw(camX) {
    this.def.tool = this.phase === 2 && this.transT < 60 ? 'motosierra' : 'microfono';
    super.draw(camX);
  }
};

// temporizador por cuadros (se pausa junto con el juego)
const _frameTimers = [];
function setTimeoutFrames(n, fn) { _frameTimers.push({ n, fn }); }
function runFrameTimers() {
  for (const t of _frameTimers) if (--t.n <= 0) t.fn();
  for (let i = _frameTimers.length - 1; i >= 0; i--) if (_frameTimers[i].n <= 0) _frameTimers.splice(i, 1);
}

// ---------- manifestantes: la marcha (nunca se los puede atacar) ----------
class Manifestante {
  constructor(look, x, y, o = {}) {
    this.look = LOOKS[look]; this.x = x; this.y = y; this.z = 0; this.x0 = x; this.dead = false; this.shadow = true;
    this.tool = o.tool || null; this.lines = o.lines || []; this.dir = o.dir || 1; this.range = o.range || 30; this.t = randi(0, 200);
    this.facing = o.facing || -1; this.speechT = 0; this.speech = null; this.ronda = o.ronda;
  }
  update() {
    this.t++;
    if (this.ronda) { // la ronda de las Madres: caminan en círculo
      const a = this.t * 0.006 + this.ronda.a;
      const nx = this.ronda.cx + Math.cos(a) * 60, ny = this.ronda.cy + Math.sin(a) * 12;
      this.facing = nx > this.x ? 1 : -1; this.x = nx; this.y = ny;
    } else {
      this.x += this.dir * 0.25; if (Math.abs(this.x - this.x0) > this.range) this.dir = -this.dir;
    }
    if (this.speechT > 0) this.speechT--;
    else if (this.lines.length && Math.random() < 0.0025 && this.x > G.camX && this.x < G.camX + W) { this.speech = choose(this.lines); this.speechT = 150; }
  }
  draw(camX) {
    const sx = this.x - camX; if (sx < -50 || sx > W + 50) return;
    const pose = this.ronda ? 'walk' : (this.t >> 6) % 3 === 0 ? 'cheer' : this.look.sprite ? 'protesta' : 'stand';
    drawPerson(sx, this.y, this.ronda ? this.facing : this.facing, this.look, this.tool && pose === 'cheer' ? 'stand' : pose, this.t, { tool: this.tool });
    if (this.speechT > 0) G.bubbles.push({ x: sx, y: this.y - PERSON_H - 6, text: this.speech, col: '#1e3799' });
  }
}
