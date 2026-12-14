'use strict';
// =============================================================
//  Entidades del juego. "G" es la escena de juego activa (PlayScene).
//  Coordenadas: x (horizontal), y (profundidad en la calle), z (altura de salto).
// =============================================================
let G = null;

// ---------- movimientos ----------
// dur: duración en frames · a0..a1: frames en que el golpe pega · reach: alcance · knock: derriba
const MOVES = {
  punch1: { pose: 'punch', dur: 11, a0: 3, a1: 5, dmg: 4, reach: 26, sfx: 'swing' },
  punch2: { pose: 'punch2', dur: 11, a0: 3, a1: 5, dmg: 4, reach: 26, sfx: 'swing' },
  kick1: { pose: 'kick', dur: 15, a0: 4, a1: 8, dmg: 6, reach: 34, sfx: 'swing' },
  finP: { pose: 'uppercut', dur: 20, a0: 4, a1: 8, dmg: 9, reach: 28, knock: true, lunge: 1.5, sfx: 'swing' },
  finK: { pose: 'kick', dur: 22, a0: 6, a1: 11, dmg: 10, reach: 38, knock: true, lunge: 2, sfx: 'swing' },
  spin: { pose: 'spin', dur: 26, a0: 5, a1: 18, dmg: 9, reach: 30, knock: true, both: true, sfx: 'swing' },
  jumpkick: { pose: 'jumpkick', dmg: 9, reach: 30, knock: true, depth: 12 },
  throwObj: { pose: 'punch', dur: 16, a0: 99, a1: -1, proj: 'obj', projFrame: 4 },
  juancho: {
    weapon: { pose: 'weapon', dur: 12, a0: 3, a1: 6, dmg: 6, reach: 34, tool: true, sfx: 'snip' },
    strong: { pose: 'weapon', dur: 26, a0: 9, a1: 14, dmg: 13, reach: 37, knock: true, tool: true, sfx: 'snip', lunge: 3.2, windup: 8 },
    special: { pose: 'uppercut', dur: 30, a0: 99, a1: -1, proj: 'lluvia', projFrame: 10, windup: 9 },
  },
  mariano: {
    weapon: { pose: 'weapon', dur: 17, a0: 5, a1: 9, dmg: 9, reach: 34, tool: true, sfx: 'buzz' },
    strong: { pose: 'weapon', dur: 30, a0: 11, a1: 16, dmg: 15, reach: 37, knock: true, tool: true, sfx: 'buzz', lunge: 2.6, windup: 10 },
    special: { pose: 'kick', dur: 24, a0: 99, a1: -1, proj: 'pelota', projFrame: 9, windup: 8 },
  },
};

const ENEMY_TYPES = {
  vendedor: {
    name: 'VENDEDOR DE CURSOS', hp: 24, speed: 0.8, dmg: 6, reach: 28, tool: 'laptop', atkPose: 'weapon', score: 300,
    ranged: 'laptop', keepAway: true,
    look: { piel: '#f0c090', pelo: '#d4a017', hair: 'slick', suit: '#2d3561', tie: '#e74c3c', pantalon: '#2d3561', zapas: '#111111', glasses: true, logo: true },
    lines: ['¡QUERER SER MILLONARIO!', '¡SÉ TU PROPIO JEFE!', '¡INGRESOS PASIVOS!', '¡SALÍ DE LA MATRIX!', '¡CUPOS LIMITADOS!', '¡ÚLTIMA CLASE GRATIS!'],
  },
  estafador: {
    name: 'ESTAFADOR', hp: 20, speed: 1.1, dmg: 4, reach: 24, tool: 'phone', score: 250,
    look: { piel: '#e0ac69', pelo: '#2c2c2c', hair: 'cap', gorra: '#8e44ad', remera: '#f39c12', pantalon: '#34495e', zapas: '#ecf0f1', chain: true },
    lines: ['¡HOLA ABUELA, SOY YO!', '¡DUPLICÁ TUS AHORROS!', '¡GANASTE UN 0KM!', 'PASAME EL CÓDIGO...'],
  },
  patovica: {
    name: 'PATOVICA DE LA FINANCIERA', hp: 48, speed: 0.55, dmg: 9, reach: 28, heavy: true, knockHit: true, score: 500, atkDur: 30, a0: 16,
    look: { piel: '#c68642', pelo: '#111111', hair: 'bald', suit: '#1c1c1c', tie: '#1c1c1c', pantalon: '#1c1c1c', zapas: '#111111', glasses: true, wide: true, mangas: true },
    lines: ['LA CUOTA VENCE HOY.', 'EL JEFE QUIERE SU PLATA.', '¿VOS SOS EL PELUQUERO?'],
  },
  transito: {
    name: 'AGENTE DE TRÁNSITO', hp: 18, speed: 1.0, dmg: 4, reach: 26, score: 200, stun: 36, tool: 'talonario', cono: true,
    look: { piel: '#e8b796', pelo: '#5b3a29', hair: 'cap', gorra: '#ecf0f1', remera: '#d4ff3a', suit: null, pantalon: '#2c3e50', zapas: '#111111', vest: true, mangas: false },
    lines: ['¡ALTO AHÍ!', '¡DOCUMENTOS!', '¡MAL ESTACIONADO!', '¡MULTA!'],
  },
  guru: {
    name: 'EL GURÚ MILLONARIO', hp: 230, speed: 0.85, dmg: 11, reach: 26, heavy: true, tool: 'laptop', score: 5000,
    look: { piel: '#f2c299', pelo: '#e8c547', hair: 'slick', suit: '#c9a227', tie: '#111111', pantalon: '#c9a227', zapas: '#111111', glasses: true, chain: true, mangas: true, logo: true },
    lines: ['¡MI CURSO SALE 999 DÓLARES!', '¡SOS POBRE PORQUE QUERÉS!', '¡INVERTÍ EN VOS... O SEA, EN MÍ!', '¡QUERER ES PODER... PAGAR!'],
  },
};
ENEMY_TYPES.transito.look.remera = '#ecf0f1';
// hojas de sprites generadas con IA (js/sprites.js)
for (const n of ['vendedor', 'estafador', 'patovica', 'transito', 'guru']) ENEMY_TYPES[n].look.sprite = n;
ENEMY_TYPES.transito.look.vestColor = '#d4ff3a';
ENEMY_TYPES.transito.look.mangas = true;

function drawHintArrow(x, y) {
  if ((G.f >> 4) % 2) return;
  x = Math.round(x); y = Math.round(y);
  rect(x - 4, y, 9, 2, '#ffffff'); rect(x - 3, y + 2, 7, 1, '#ffffff'); rect(x - 2, y + 3, 5, 1, '#ffffff'); rect(x - 1, y + 4, 3, 1, '#ffffff');
}

const RANGED = { pose: 'weapon', dur: 26, a0: 99, a1: -1, proj: 'laptop', projFrame: 12, windup: 12 };
const CONO_THROW = { pose: 'punch', dur: 24, a0: 99, a1: -1, proj: 'cono', projFrame: 12, windup: 10 };
const BOSS_PUNCH = { pose: 'punch', dur: 26, a0: 12, a1: 15, dmg: 11, reach: 28 };
const BOSS_THROW = { pose: 'weapon', dur: 44, a0: 99, a1: -1, proj: 'cursos', projFrame: 18, windup: 18 };
const BOSS_DASH = { pose: 'dash', dur: 56, a0: 16, a1: 42, dmg: 13, reach: 26, knock: true, dash: 4, windup: 16, sfx: 'swing' };

// =============================================================
class Fighter {
  constructor(x, y) {
    this.x = x; this.y = y; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
    this.facing = 1; this.state = 'idle'; this.t = 0;
    this.hp = this.maxHp = 30; this.flash = 0; this.inv = 0;
    this.hitIds = new Set(); this.move = null; this.dead = false;
    this.shadow = true; this.w = 10; this.hitH = 48; this.scale = 1;
  }
  setState(s) { this.state = s; this.t = 0; }
  startMove(m) { this.setState('attack'); this.move = m; this.hitIds.clear(); this.vx = 0; this.vy = 0; }
  runMove() {
    const m = this.move;
    this.vy = 0;
    if (m.lunge && this.t >= (m.windup || 0) && this.t < m.a1) this.vx = this.facing * m.lunge;
    else if (m.dash && this.t >= m.a0 && this.t <= m.a1) this.vx = this.facing * m.dash;
    else this.vx *= 0.6;
    if (this.t === m.a0 && m.sfx) Sound.sfx(m.sfx);
    if (this.t >= m.a0 && this.t <= m.a1) this.doHits(m);
    if (m.proj && this.t === m.projFrame) this.fire(m.proj);
    if (this.t >= m.dur) this.endMove();
  }
  endMove() { this.setState('idle'); }
  fire() {}
  attackPose() {
    const m = this.move;
    if (m.windup && this.t < m.windup) return 'windup';
    if (!m.windup && this.isEnemy && this.t < m.a0 - 2) return 'windup';
    return m.pose;
  }
  doHits(m) {
    const targets = this.team === 'player' ? G.playerTargets() : G.enemyTargets();
    const sc = this.scale || 1;
    for (const t of targets) {
      if (t === this || this.hitIds.has(t) || !t.canBeHit()) continue;
      const dxr = t.x - this.x;
      const dx = m.both ? Math.abs(dxr) : dxr * this.facing;
      if (dx < -6 || dx > m.reach * sc + (t.w || 8)) continue;
      if (Math.abs(t.y - this.y) > (m.depth || 9) * sc) continue;
      if (Math.abs((t.z || 0) - this.z) > 26) continue;
      this.hitIds.add(t);
      const dir = m.both ? (sign(dxr) || this.facing) : this.facing;
      // con la camiseta puesta: el doble de fuerza y cada golpe derriba
      const pw = this.camisetaT > 0, dmg = pw ? m.dmg * CONFIG.CAMISETA_DANIO : m.dmg, knock = pw || !!m.knock;
      t.takeHit(dmg, dir, knock, this);
      G.spark(t.x - dir * 4, t.y, (t.z || 0) + (t.hitH || 28) * 0.8 * (t.scale || 1), knock);
      G.hitstop = knock ? 5 : 3;
      Sound.sfx(knock ? 'bighit' : 'hit');
      if (this.isPlayer) this.score += Math.round(m.dmg * 10);
    }
  }
  takeHit(dmg, dir, knock, src) {
    if (!(this.isPlayer && Trucos.inmortal)) this.hp = Math.max(0, this.hp - dmg);
    this.flash = 8;
    this.facing = -dir;
    this.lastHitter = src;
    if (this.hp <= 0 || knock || this.z > 0) {
      this.setState('fall');
      this.vx = dir * (this.heavy ? 1.4 : 2.3); this.vz = this.heavy ? 2.6 : 3.4; this.z = Math.max(this.z, 0.5); this.vy = 0;
    } else {
      this.setState('hurt');
      this.vx = dir * 0.9; this.vy = 0;
      this.hurtLen = (src && src.def && src.def.stun) || 16;
      if (src && src.def && src.def.stun && this.isPlayer) G.popText(this.x, this.y, '¡MULTA!', '#d4ff3a');
    }
    if (this.isPlayer) Sound.sfx('hurt');
  }
  physics() {
    this.x += this.vx; this.y += this.vy;
    if (this.z > 0 || this.vz > 0) {
      this.z += this.vz; this.vz -= 0.32;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.onLand(); }
    }
    this.y = clamp(this.y, G.level.yMin, G.level.yMax);
  }
  onLand() {
    if (this.state === 'jump') { this.setState('land'); this.airMove = null; }
    else if (this.state === 'fall') { this.setState('down'); this.vx *= 0.3; Sound.sfx('thud'); G.dust(this.x, this.y); }
  }
}

// =============================================================
class Player extends Fighter {
  constructor(idx, char, x, y) {
    super(x, y);
    this.idx = idx; this.pad = Pads[idx]; this.char = char;
    this.isPlayer = true; this.team = 'player';
    this.look = LOOKS[char]; this.name = char === 'juancho' ? 'JUANCHO' : 'MARIANO';
    this.maxHp = this.hp = CONFIG.VIDA_JUGADOR;
    this.lives = CONFIG.VIDAS; this.score = Campaign.score[idx] || 0;
    this.chain = []; this.chainT = 0; this.buffer = null;
    this.charges = CONFIG.CARGAS_INICIALES; this.kills = 0;
    this.carry = null; this.out = false; this.w = 10;
    this.tool = char === 'juancho' ? 'tijeras' : 'maquina';
    this.moves = MOVES[char];
    // camiseta: medidor (puntos) y tiempo que le queda puesta
    this.camiseta = (Campaign.camiseta && Campaign.camiseta[idx]) || 0; this.camisetaT = 0; this.lastScore = this.score;
  }
  canBeHit() { return !this.out && this.inv <= 0 && !['down', 'getup', 'fall', 'dead', 'summon'].includes(this.state); }
  camisetaLista() { return this.camisetaT <= 0 && this.camiseta >= CONFIG.CAMISETA_PUNTOS; }
  tryCamiseta() {
    if (!this.camisetaLista()) return false;
    this.camiseta = 0; this.camisetaT = CONFIG.CAMISETA_DURACION; this.inv = Math.max(this.inv, 20);
    this.look = CAMISETAS[this.char].look;
    Sound.sfx('hinchada');
    G.banner(CAMISETAS[this.char].grito, null, 90, CAMISETAS[this.char].col);
    G.popText(this.x, this.y, CAMISETAS[this.char].nombre, '#ffffff');
    for (let i = 0; i < 14; i++) G.parts.push({ k: 'star', x: this.x + rand(-14, 14), y: this.y, z: rand(0, 60), vx: rand(-0.6, 0.6), vz: rand(0.3, 1.2), t: 0, life: 40 });
    return true;
  }
  takeHit(dmg, dir, knock, src) {
    // con la camiseta puesta aguanta los golpes: la mitad del daño y no lo frenan
    if (this.camisetaT > 0) {
      dmg = Math.ceil(dmg / 2);
      if (this.hp - dmg > 0) { if (!Trucos.inmortal) this.hp -= dmg; this.flash = 6; Sound.sfx('hurt'); return; }
    }
    super.takeHit(dmg, dir, knock, src);
  }
  updateCamiseta() {
    const gained = this.score - this.lastScore; this.lastScore = this.score;
    if (this.camisetaT > 0) {
      if (--this.camisetaT === 0) { this.look = LOOKS[this.char]; G.popText(this.x, this.y, 'FIN DE LA CAMISETA', '#bbbbbb'); }
      else if (G.f % 5 === 0) G.parts.push({ k: 'star', x: this.x + rand(-10, 10), y: this.y, z: rand(10, 50), vx: 0, vz: 0.6, t: 0, life: 20 });
      return;
    }
    if (gained > 0 && this.camiseta < CONFIG.CAMISETA_PUNTOS) {
      this.camiseta = Math.min(CONFIG.CAMISETA_PUNTOS, this.camiseta + gained);
      if (this.camiseta >= CONFIG.CAMISETA_PUNTOS) {
        Sound.sfx('charge'); G.popText(this.x, this.y, '¡CAMISETA LISTA!', CAMISETAS[this.char].col);
        G.toastOnce('camiseta-' + this.char, '¡CAMISETA LISTA! ' + this.name + ': apretá ARMA + SALTO juntos y durante 5 segundos juega con la camiseta de ' + CAMISETAS[this.char].club + ': pega el doble y aguanta más.', 'pista');
      }
    }
  }
  mx() { const h = this.pad.held; return (h.right ? 1 : 0) - (h.left ? 1 : 0); }
  my() { const h = this.pad.held; return (h.down ? 1 : 0) - (h.up ? 1 : 0); }
  isObj() { return this.carry && this.carry !== 'plato'; }

  update() {
    if (this.out) return;
    this.t++;
    if (this.inv > 0) this.inv--;
    if (this.flash > 0) this.flash--;
    if (this.chainT > 0) this.chainT--; else this.chain = [];
    const p = this.pad, mx = this.mx(), my = this.my();
    this.updateCamiseta();
    // ARMA + SALTO juntos: ponerse la camiseta (si está cargada)
    const combo = (p.pressed('weapon') && p.held.jump) || (p.pressed('jump') && p.held.weapon);
    switch (this.state) {
      case 'idle': case 'walk': {
        if (combo && this.tryCamiseta()) break;
        const sp = (this.isObj() ? 1.2 : 1.6) * (this.camisetaT > 0 ? 1.35 : 1);
        this.vx = mx * sp; this.vy = my * 1.1;
        if (mx) this.facing = mx;
        this.state = (mx || my) ? 'walk' : 'idle';
        if (p.pressed('jump')) { this.setState('jump'); this.z = 0.1; this.vz = 5.2; this.vx = mx * 1.9; this.vy = my * 0.7; this.airMove = null; Sound.sfx('jump'); break; }
        if (this.isObj() && (p.pressed('punch') || p.pressed('kick') || p.pressed('weapon'))) { this.startMove(MOVES.throwObj); break; }
        if (p.pressed('punch') && p.held.kick || p.pressed('kick') && p.held.punch) { this.chain = []; this.startMove(MOVES.spin); break; }
        if (p.pressed('weapon')) { this.onWeapon(mx); break; }
        if (p.pressed('punch')) { if (!this.tryLift()) this.pressAttack('P'); break; }
        if (p.pressed('kick')) { this.pressAttack('K'); break; }
        break;
      }
      case 'jump':
        if (combo && this.t < 10 && !this.airMove && this.tryCamiseta()) break;
        if (!this.airMove &&(p.pressed('punch') || p.pressed('kick') || p.pressed('weapon'))) { this.airMove = MOVES.jumpkick; this.hitIds.clear(); Sound.sfx('swing'); }
        if (this.airMove) this.doHits(this.airMove);
        break;
      case 'land': this.vx = 0; this.vy = 0; if (this.t > 4) this.setState('idle'); break;
      case 'attack': {
        const m = this.move;
        // piña + patada casi al mismo tiempo → combo especial giratorio
        if (this.t <= 4 && this.chain.length === 1 && ((m === MOVES.punch1 && p.pressed('kick')) || (m === MOVES.kick1 && p.pressed('punch')))) {
          this.chain = []; this.startMove(MOVES.spin); break;
        }
        if (this.t > 2) {
          if (p.pressed('punch')) this.buffer = 'P';
          else if (p.pressed('kick')) this.buffer = 'K';
          else if (p.pressed('weapon')) this.buffer = 'W';
        }
        this.runMove();
        break;
      }
      case 'hurt': this.vx *= 0.8; this.vy = 0; if (this.t > (this.hurtLen || 14)) this.setState('idle'); break;
      case 'down': this.vx *= 0.8; this.vy = 0; if (this.t > 34) { if (this.hp <= 0) this.loseLife(); else this.setState('getup'); } break;
      case 'getup': if (this.t > 12) { this.setState('idle'); this.inv = 45; } break;
      case 'summon': this.vx = 0; this.vy = 0; break;
    }
    this.physics();
    this.x = clamp(this.x, G.camX + 10, G.camX + W - 10);
    if (this.char === 'juancho' && this.state !== 'down' && G.f % 50 === this.idx * 7) G.smoke(this.x + this.facing * 10, this.y, this.z + 35);
  }
  pressAttack(type) {
    if (this.chainT <= 0) this.chain = [];
    this.chain.push(type);
    let m;
    if (this.chain.length >= 3) { m = type === 'P' ? MOVES.finP : MOVES.finK; this.chain = []; }
    else if (type === 'P') m = this.chain.filter((c) => c === 'P').length % 2 ? MOVES.punch1 : MOVES.punch2;
    else m = MOVES.kick1;
    this.startMove(m);
    this.chainT = 30;
  }
  endMove() {
    const b = this.buffer;
    this.buffer = null;
    this.setState('idle');
    if (this.chain.length) this.chainT = 18;
    if (b === 'P' || b === 'K') this.pressAttack(b);
    else if (b === 'W') this.onWeapon(this.mx());
  }
  onWeapon(mx) {
    const p = this.pad;
    if (G.canMaradona() && p.matchSeq(['down', 'up'], this.facing, 30)) { p.hist.length = 0; G.startMaradona(this); return; }
    if (p.matchSeq(['down', 'fwd'], this.facing, 26)) {
      p.hist.length = 0;
      if (this.charges > 0) { this.charges--; this.startMove(this.moves.special); return; }
      Sound.sfx('empty'); G.popText(this.x, this.y, 'SIN CARGA', '#aaaaaa');
    }
    if (mx !== 0 && mx === this.facing) this.startMove(this.moves.strong);
    else this.startMove(this.moves.weapon);
  }
  tryLift() {
    if (this.carry) return false;
    for (const e of G.entities) {
      if (e.isThrowable && !e.dead && Math.abs(e.x - this.x) < 16 && Math.abs(e.y - this.y) < 10) {
        e.dead = true; this.carry = e.kind; this.liftFx(); return true;
      }
      if (e.isNPC && e.cart && e.helped && e.stock > 0) {
        const cx = e.x + e.facing * 22;
        if (Math.abs(cx - this.x) < 18 && Math.abs(e.y - this.y) < 12) {
          e.stock--; this.carry = choose(['botella', 'caja']); this.liftFx(); return true;
        }
      }
    }
    return false;
  }
  liftFx() { Sound.sfx('lift'); this.setState('land'); }
  fire(kind) {
    if (kind === 'obj') {
      const o = this.carry; this.carry = null;
      const pr = new Projectile(this.x + this.facing * 10, this.y, 30, this.facing * 5, 1, 'obj', 'player', o === 'tacho' ? 14 : o === 'caja' ? 11 : 8, this);
      pr.obj = o; pr.grav = 0.12; pr.pierce = o === 'tacho' ? 2 : 1; pr.knock = true;
      G.add(pr); Sound.sfx('throw');
    } else if (kind === 'lluvia') {
      // Lluvia de cigarrillos: cae sobre los enemigos que están en pantalla
      const targets = G.enemiesList().filter((e) => e.x > G.camX - 10 && e.x < G.camX + W + 10);
      const spots = [];
      for (const e of targets) spots.push([e.x, e.y], [e.x + rand(-10, 10), e.y + rand(-4, 4)]);
      for (let i = 0; i < 6; i++) spots.push([G.camX + rand(20, W - 20), rand(G.level.yMin, G.level.yMax)]);
      spots.forEach(([x, y], i) => {
        const pr = new Projectile(x + rand(-4, 4), y, 150 + i * 14, 0, -3, 'cigRain', 'player', 12, this);
        pr.grav = 0.12; pr.knock = true; G.add(pr);
      });
      Sound.sfx('throw'); G.banner('¡LLUVIA DE PUCHOS!', null, 70, '#ff9f43');
    } else if (kind === 'pelota') {
      const pr = new Projectile(this.x + this.facing * 14, this.y, 8, this.facing * 6.5, 1.5, 'pelota', 'player', 12, this);
      pr.grav = 0.2; pr.pierce = 99; pr.knock = true;
      G.add(pr); Sound.sfx('ball'); G.banner('¡PELOTAZO!', null, 70, '#74b9e8');
    }
  }
  onKill() {
    this.kills++;
    if (this.kills % CONFIG.ENEMIGOS_POR_CARGA === 0 && this.charges < CONFIG.CARGAS_MAX) {
      this.charges++; Sound.sfx('charge'); G.popText(this.x, this.y, '¡ESPECIAL!', '#ffd32a');
    }
  }
  loseLife() {
    this.lives--;
    Sound.sfx('die');
    if (this.carry && this.carry !== 'plato') this.carry = null;
    if (this.lives > 0) this.respawn();
    else { this.out = true; this.state = 'dead'; }
  }
  respawn() {
    this.hp = this.maxHp; this.setState('jump'); this.z = 110; this.vz = 0; this.vx = this.vy = 0; this.inv = 150; this.airMove = null;
    this.x = clamp(this.x, G.camX + 30, G.camX + W - 30);
  }
  pose() {
    switch (this.state) {
      case 'idle': case 'land': case 'getup': return this.carry ? 'carry' : 'idle';
      case 'walk': return this.carry ? 'carryWalk' : 'walk';
      case 'jump': return this.airMove ? 'jumpkick' : 'jump';
      case 'attack': return this.attackPose();
      case 'hurt': case 'fall': return 'hurt';
      case 'down': case 'dead': return 'down';
      case 'summon': return 'summon';
    }
    return 'idle';
  }
  draw(camX) {
    if (this.out || this.state === 'summon') return; // mientras está Diego, la pantalla es toda de él
    if (this.inv > 0 && (G.f >> 1) % 2 === 0) return;
    const sx = this.x - camX, sy = this.y - this.z;
    if (this.camisetaT > 0 && (this.camisetaT > 60 || (G.f >> 2) % 2)) {
      // aura con los colores del club
      const c = CAMISETAS[this.char];
      ctx.fillStyle = (G.f >> 2) % 2 ? c.aura1 : c.aura2;
      ctx.beginPath(); ctx.ellipse(sx, sy - 30, 16, 36, 0, 0, 7); ctx.fill();
    }
    let pose = this.pose(), facing = this.facing;
    if (pose === 'spin') { pose = 'kick'; if ((this.t >> 2) % 2) facing = -facing; }
    let tool = this.tool;
    if (this.state === 'summon') tool = 'book';
    else if (this.carry && (pose === 'carry' || pose === 'carryWalk')) tool = this.carry;
    drawPerson(sx, sy, facing, this.look, pose, G.f + this.idx * 5, {
      tool, toolAttack: this.state === 'attack' && this.move.tool && this.t >= this.move.a0, guard: true, flash: this.flash > 0 && G.f % 2 === 0,
    });
    const c = this.idx === 0 ? '#ffd32a' : '#38d9ff', ix = Math.round(sx), iy = Math.round(sy - PERSON_H - 8);
    rect(ix - 3, iy, 7, 2, c); rect(ix - 2, iy + 2, 5, 1, c); rect(ix - 1, iy + 3, 3, 1, c);
  }
}

// =============================================================
class Enemy extends Fighter {
  constructor(type, x, y) {
    super(x, y);
    const d = ENEMY_TYPES[type];
    this.def = d; this.type = type; this.isEnemy = true; this.team = 'enemy';
    this.hp = this.maxHp = d.hp; this.look = d.look; this.heavy = !!d.heavy;
    this.cool = randi(40, 90); this.offY = rand(-20, 20); this.hang = rand(50, 80);
    this.w = d.heavy ? 13 : 10; this.speechT = 0; this.seed = randi(0, 50);
    this.melee = { pose: d.atkPose || 'punch', dur: d.atkDur || 22, a0: d.a0 || 10, a1: (d.a0 || 10) + 3, dmg: d.dmg, reach: d.reach, knock: !!d.knockHit, sfx: 'swing' };
    this.rangedMove = d.ranged && d.ranged !== 'laptop' ? Object.assign({}, RANGED, { proj: d.ranged }, d.rangedMove || {}) : RANGED;
    if (d.scale) this.scale = d.scale;
  }
  canBeHit() { return !this.dead && !['down', 'fall', 'dead', 'getup'].includes(this.state); }
  say(text, frames = 120) { this.speech = text; this.speechT = frames; }
  update() {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.cool > 0) this.cool--;
    if (this.speechT > 0) this.speechT--;
    switch (this.state) {
      case 'idle': case 'walk': this.ai(); break;
      case 'attack': this.runMove(); break;
      case 'hurt': this.vx *= 0.85; if (this.t > 18) { this.setState('idle'); this.cool = Math.max(this.cool, 20); } break;
      case 'down': this.vx *= 0.8; if (this.t > 40) this.setState(this.hp <= 0 ? 'dead' : 'getup'); break;
      case 'getup': if (this.t > 16) { this.setState('idle'); this.cool = 30; } break;
      case 'dead': if (this.t > 36) { this.dead = true; G.onEnemyKilled(this); } break;
    }
    this.physics();
  }
  ai() {
    const d = this.def;
    const tgt = G.nearestPlayer(this);
    if (!tgt) { this.vx = this.vy = 0; this.state = 'idle'; return; }
    const dx = tgt.x - this.x, dy = tgt.y - this.y, adx = Math.abs(dx);
    const side = dx > 0 ? -1 : 1;
    const sc = this.scale || 1;
    let gx, gy, sp = d.speed;
    if (d.keepAway) {
      // vendedor de cursos: mantiene distancia, tira laptops, retrocede si te acercás
      gx = tgt.x + side * (d.keepDist || 72); gy = tgt.y + this.offY * 0.3;
      if (adx < 40) sp = d.speed * 1.2;
      if (this.cool <= 0 && Math.abs(dy) < 7 && adx > 44 && adx < 200 && this.onScreen()) { this.facing = sign(dx) || 1; this.startMove(this.rangedMove); this.cool = randi(d.coolMin || 90, d.coolMax || 150); return; }
      if (this.cool <= 0 && adx < 36 && Math.abs(dy) < 8 && tgt.canBeHit()) { this.facing = sign(dx) || 1; this.startMove(this.melee); this.cool = randi(50, 80); return; }
    } else if (this.hasToken) { gx = tgt.x + side * (d.reach - 2) * sc; gy = tgt.y; }
    else {
      gx = tgt.x + side * this.hang; gy = clamp(tgt.y + this.offY, G.level.yMin, G.level.yMax);
      // agente de tránsito sin turno para pegar: tira conos desde lejos
      if (d.cono && this.cool <= 0 && Math.abs(dy) < 7 && adx > 50 && adx < 150 && this.onScreen() && Math.random() < 0.02) {
        this.facing = sign(dx) || 1; this.startMove(CONO_THROW); this.cool = randi(120, 200); this.say('¡CONO!', 50); return;
      }
    }
    // nunca se esconden fuera de la pantalla: el jugador siempre tiene que poder alcanzarlos
    gx = clamp(gx, G.camX + 18, G.camX + W - 18);
    const ex = gx - this.x, ey = gy - this.y;
    this.vx = Math.abs(ex) > 2 ? sign(ex) * sp : 0;
    this.vy = Math.abs(ey) > 2 ? sign(ey) * sp * 0.7 : 0;
    this.facing = dx >= 0 ? 1 : -1;
    this.state = (this.vx || this.vy) ? 'walk' : 'idle';
    if (!d.keepAway && this.hasToken && adx <= d.reach * sc + 6 && Math.abs(dy) < 7 && this.cool <= 0 && tgt.canBeHit()) {
      this.vx = this.vy = 0; this.startMove(this.melee); this.cool = randi(50, 90);
    }
    if (this.speechT <= 0 && Math.random() < 0.004 && this.onScreen()) this.say(choose(d.lines));
  }
  onScreen() { return this.x > G.camX + 8 && this.x < G.camX + W - 8; }
  fire(kind) {
    if (kind === 'cono') {
      const pr = new Projectile(this.x + this.facing * 10, this.y, 34, this.facing * 2.4, 1.6, 'cono', 'enemy', 5, this);
      pr.grav = 0.09; G.add(pr); Sound.sfx('throw');
    }
    if (kind === 'laptop') { G.add(new Projectile(this.x + this.facing * 12, this.y, 36, this.facing * 2.8, 0.6, 'laptop', 'enemy', 7, this)); Sound.sfx('throw'); }
    if (kind === 'cursos') {
      for (const dy of [-12, 0, 12]) G.add(new Projectile(this.x + this.facing * 16, clamp(this.y + dy, G.level.yMin, G.level.yMax), 46, this.facing * 3.2, 0, 'curso', 'enemy', 9, this));
      Sound.sfx('throw'); this.say(choose(['¡COMPRÁ MI CURSO!', '¡TOMÁ, MATERIAL DE ESTUDIO!', '¡CAPACITATE!']), 80);
    }
  }
  draw(camX) {
    if (this.state === 'dead' && (this.t >> 1) % 2 === 0) return;
    const sx = this.x - camX, sy = this.y - this.z;
    let pose;
    switch (this.state) {
      case 'walk': pose = 'walk'; break;
      case 'attack': pose = this.attackPose(); break;
      case 'hurt': case 'fall': pose = 'hurt'; break;
      case 'down': case 'dead': pose = 'down'; break;
      default: pose = 'idle';
    }
    drawPerson(sx, sy, this.facing, this.look, pose, G.f + this.seed, { tool: this.def.tool, toolAttack: pose === 'weapon', scale: this.scale, guard: true, flash: this.flash > 0 && G.f % 2 === 0 });
    if (this.speechT > 0 && this.state !== 'down' && this.state !== 'dead') G.bubbles.push({ x: sx, y: sy - (PERSON_H + 4) * this.scale, text: this.speech });
  }
}

class Boss extends Enemy {
  constructor(x, y) {
    super('guru', x, y);
    this.isBoss = true; this.scale = 1.35; this.w = 16; this.hitH = 48; this.phase = 1; this.patT = 150; this.armorHits = 0;
    this.melee = BOSS_PUNCH;
  }
  ai() {
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) {
      this.phase = 2; this.say('¡EQUIPO DE VENTAS, A MÍ!', 120);
      G.spawnEnemy('vendedor', 'L'); G.spawnEnemy('estafador', 'R'); G.showLogo();
    }
    this.hasToken = true;
    const tgt = G.nearestPlayer(this);
    if (tgt && --this.patT <= 0) {
      this.patT = this.phase === 2 ? 100 : 150;
      const adx = Math.abs(tgt.x - this.x);
      this.facing = sign(tgt.x - this.x) || 1;
      if (Math.abs(tgt.y - this.y) > 6 && adx < 120) { this.y += sign(tgt.y - this.y) * 2; }
      if (adx > 80 || Math.random() < 0.45) this.startMove(BOSS_THROW);
      else this.startMove(BOSS_DASH);
      return;
    }
    super.ai();
    if (this.speechT <= 0 && Math.random() < 0.006) this.say(choose(this.def.lines));
  }
  takeHit(dmg, dir, knock, src) {
    // "súper armadura": aguanta golpes sueltos sin frenarse
    const armored = (this.state === 'attack' && this.move !== BOSS_PUNCH) || (!knock && ++this.armorHits < 4);
    if (armored && this.hp - dmg > 0) { this.hp -= dmg; this.flash = 6; this.lastHitter = src; return; }
    this.armorHits = 0;
    if (knock && this.hp - dmg > 0 && Math.random() < 0.5) knock = false;
    super.takeHit(dmg, dir, knock, src);
  }
}

// =============================================================
class Projectile {
  constructor(x, y, z, vx, vz, kind, team, dmg, owner) {
    Object.assign(this, { x, y, z, vx, vz, kind, team, dmg, owner });
    this.vy = 0; this.t = 0; this.hits = new Set(); this.pierce = 1; this.dead = false;
    this.knock = false; this.grav = 0; this.shadow = true; this.target = null;
  }
  update() {
    this.t++;
    if (this.kind === 'diego' && this.target) {
      const tg = this.target;
      if (tg.dead || tg.state === 'dead') this.target = null;
      else {
        const dx = tg.x - this.x, dy = tg.y - this.y, d = Math.hypot(dx, dy) || 1;
        this.vx = (dx / d) * 6; this.vy = (dy / d) * 6; this.z += (18 - this.z) * 0.15;
      }
      if (this.t % 2 === 0) G.parts.push({ k: 'star', x: this.x, y: this.y, z: this.z, vx: 0, vz: 0, t: 0, life: 14 });
    }
    this.x += this.vx; this.y += this.vy; this.z += this.vz; this.vz -= this.grav;
    if (this.z <= 0) {
      if (this.kind === 'pelota') { this.z = 0; this.vz = Math.abs(this.vz) * 0.6 + 1.2; }
      else if (this.kind === 'cigRain') { G.smoke(this.x, this.y, 2); this.dead = true; return; }
      else if (this.kind === 'cono') { G.smoke(this.x, this.y, 2); Sound.sfx('thud'); this.dead = true; return; }
      else if (this.onGround) { this.onGround(this); return; }
      else if (this.kind === 'obj') { this.shatter(); return; }
      else if (this.kind !== 'diego') this.z = 0;
    }
    if (this.kind === 'cig' && this.t % 4 === 0) G.smoke(this.x, this.y, this.z);
    const targets = this.team === 'player' ? G.playerTargets() : G.enemyTargets();
    for (const t of targets) {
      if (this.hits.has(t)) continue;
      const ok = this.kind === 'diego' ? (t.isEnemy && t.state !== 'dead' && !t.dead) : t.canBeHit();
      if (!ok) continue;
      if (this.kind === 'diego' && this.target && t !== this.target) continue;
      const sc = t.scale || 1;
      if (Math.abs(t.x - this.x) < (t.w || 8) + 5 && Math.abs(t.y - this.y) < 9 * sc && this.z < (t.hitH || 34) * sc + 6) {
        this.hits.add(t);
        let dmg = this.dmg;
        if (this.kind === 'diego') dmg = t.isBoss ? CONFIG.DIEGO_DANIO_JEFE : 999;
        t.takeHit(dmg, sign(this.vx) || 1, this.knock || this.kind === 'diego', this.owner);
        G.spark(t.x, t.y, this.z + 4, true); G.hitstop = 3;
        Sound.sfx(this.kind === 'pelota' || this.kind === 'diego' ? 'ball' : 'hit');
        if (this.owner && this.owner.isPlayer) this.owner.score += 50;
        if (--this.pierce <= 0) { if (this.kind === 'obj') this.shatter(); else this.dead = true; break; }
      }
    }
    if (this.x < G.camX - 60 || this.x > G.camX + W + 60 || this.t > 300) this.dead = true;
  }
  shatter() {
    this.dead = true;
    Sound.sfx(this.obj === 'botella' ? 'glass' : 'break');
    const col = this.obj === 'caja' ? '#c49a6c' : this.obj === 'tacho' ? '#2e7d32' : '#55a868';
    for (let i = 0; i < 7; i++) G.parts.push({ k: 'shard', x: this.x, y: this.y, z: Math.max(4, this.z), vx: rand(-1.6, 1.6), vz: rand(1, 3), t: 0, life: 30, c: col });
    if (this.obj === 'tacho' && Math.random() < 0.5) G.add(new Item('coca', this.x, this.y, true));
  }
  draw(camX) { drawProjectile(this, this.x - camX, this.y - this.z, G.f); }
}

// =============================================================
class Item {
  constructor(kind, x, y, pop = false) {
    this.kind = kind; this.x = x; this.y = clamp(y, G.level.yMin, G.level.yMax); this.z = pop ? 2 : 0; this.vz = pop ? 3 : 0;
    this.isItem = true; this.shadow = true; this.dead = false; this.t = 0;
  }
  update() {
    this.t++;
    if (this.z > 0 || this.vz > 0) { this.z += this.vz; this.vz -= 0.3; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
    if (this.z > 4) return;
    for (const p of G.activePlayers()) {
      if (Math.abs(p.x - this.x) < 12 && Math.abs(p.y - this.y) < 10 && p.z < 10 && this.give(p)) { this.dead = true; break; }
    }
  }
  give(p) {
    switch (this.kind) {
      case 'coca':
        p.hp = Math.min(p.maxHp, p.hp + CONFIG.COCA_CURA); p.score += 100;
        Sound.sfx('coca'); G.popText(this.x, this.y, '+VIDA', '#ff6b6b'); return true;
      case 'cafe':
        p.hp = Math.min(p.maxHp, p.hp + CONFIG.CAFE_CURA); p.score += 100;
        Sound.sfx('cafe'); G.popText(this.x, this.y, '+CAFÉ', '#e0b080'); return true;
      case 'plato':
        if (p.carry) return false;
        p.carry = 'plato'; Sound.sfx('pickup');
        G.toastOnce('plato', 'Encontraste un plato de pollo. Llevalo a alguien que lo necesite.', 'plato');
        return true;
      case 'foto':
        Campaign.pistas.push('foto'); p.score += 1000; Sound.sfx('pickup');
        G.toast('¡PISTA! Una foto de Chipi. Se les cayó a los secuestradores. Atrás dice: "ENTREGAR AL JEFE".', 'foto');
        return true;
      case 'naranja':
        G.naranjas++; Sound.sfx('pickup'); G.popText(this.x, this.y, 'NARANJA ' + G.naranjas + '/3', '#f39c12'); return true;
      case 'remedio':
        G.naranjas++; Sound.sfx('pickup'); G.popText(this.x, this.y, 'REMEDIO ' + G.naranjas + '/3', '#74b9ff'); return true;
    }
    return false;
  }
  draw(camX) { drawItem(this.kind, this.x - camX, this.y - this.z, G.f + Math.floor(this.x)); }
}

class Throwable {
  constructor(kind, x, y) { this.kind = kind; this.x = x; this.y = y; this.z = 0; this.isThrowable = true; this.shadow = true; this.dead = false; }
  update() {}
  draw(camX) {
    drawThrowable(this.kind, this.x - camX, this.y);
    // ayuda visual: "PIÑA" cuando un jugador está cerca
    if (G.activePlayers().some((p) => !p.carry && Math.abs(p.x - this.x) < 16 && Math.abs(p.y - this.y) < 10)) drawHintArrow(this.x - camX, this.y - 40);
  }
}

class Breakable {
  constructor(kind, x, y, drop) {
    this.kind = kind; this.x = x; this.y = y; this.z = 0; this.drop = drop; this.broken = false;
    this.isBreakable = true; this.w = 10; this.hitH = 34; this.shadow = true; this.dead = false;
  }
  canBeHit() { return !this.broken; }
  takeHit(dmg, dir) {
    this.broken = true; Sound.sfx('glass');
    for (let i = 0; i < 6; i++) G.parts.push({ k: 'shard', x: this.x, y: this.y, z: 20, vx: rand(-1.5, 1.5), vz: rand(1, 3), t: 0, life: 30, c: '#a6d8ef' });
    if (this.drop) G.add(new Item(this.drop, this.x + dir * 12, this.y + 10, true));
  }
  update() {}
  draw(camX) { drawBreakable(this.kind, this.broken, this.x - camX, this.y, G.f); }
}

class Prop {
  constructor(kind, x, y) { this.kind = kind; this.x = x; this.y = y; this.z = 0; this.dead = false; this.shadow = false; }
  update() {}
  draw(camX) { drawProp(this.kind, Math.round(this.x - camX), this.y, G.f); }
}

// ---------- vecinos y aliados (nunca se los puede atacar) ----------
class NPC {
  constructor(d) {
    Object.assign(this, d);
    this.z = 0; this.t = 0; this.helped = false; this.asked = false; this.speechT = 0; this.dead = false;
    this.isNPC = true; this.shadow = true; this.facing = d.facing || -1;
    this.look = LOOKS[d.look || d.kind]; this.cart = d.kind === 'cartonero'; this.stock = 0; this.alpha = 1;
    this.drawAs = d.drawAs || d.kind;
    if (d.sprite) this.look = Object.assign({}, this.look, { sprite: d.sprite });
  }
  say(text, frames = 200) { this.speech = text; this.speechT = frames; }
  update() {
    this.t++;
    if (this.speechT > 0) this.speechT--;
    if (this.helped) {
      if (this.drawAs === 'vecina' && this.t > 180) { this.x += 0.5 * this.facing; this.alpha = Math.max(0, this.alpha - 0.01); if (this.alpha <= 0) this.dead = true; }
      return;
    }
    for (const p of G.activePlayers()) {
      const dx = Math.abs(p.x - this.x), dy = Math.abs(p.y - this.y);
      if (!this.asked && dx < 90) { this.asked = true; this.say(this.pedido); }
      if (dx < 26 && dy < 14) {
        if (this.needs === 'nada') { this.entrega(p); break; }
        if (this.needs === 'plato' && p.carry === 'plato') { p.carry = null; this.help(p); break; }
        if (this.needs === 'naranjas' && G.naranjas >= 3) { G.naranjas -= 3; this.help(p); break; }
      }
    }
  }
  help(p) {
    this.helped = true; this.t = 0;
    G.addSolidarity(CONFIG.SOLIDARIDAD_POR_ACCION);
    p.score += 500;
    this.say(this.gracias, 220);
    Sound.sfx('solid');
    for (let i = 0; i < 8; i++) G.parts.push({ k: 'heart', x: this.x + rand(-10, 10), y: this.y, z: rand(20, 40), vx: rand(-0.3, 0.3), vz: rand(0.4, 0.9), t: 0, life: 60 });
    if (this.cart) { this.stock = CONFIG.OBJETOS_DEL_CARRO; this.pista += ' Podés sacar objetos del carro para arrojar (PIÑA cerca del carro).'; }
    if (this.pista) G.toast(this.pista, 'pista');
  }
  // alguien que les entrega una pista (no suma solidaridad: los ayuda a ellos)
  entrega(p) {
    this.helped = true; this.t = 0;
    this.say(this.gracias, 240); Sound.sfx('pickup'); p.score += 1000;
    if (this.pistaId) Campaign.pistas.push(this.pistaId);
    if (this.pista) G.toast(this.pista, this.icon || 'pista');
  }
  draw(camX) {
    const sx = this.x - camX, sy = this.y;
    if (sx < -60 || sx > W + 60) return;
    // con hoja de sprites: piden ayuda hablando y agradecen; sin hoja, el dibujo por código de siempre
    const sp = !!(this.look && this.look.sprite);
    switch (this.drawAs) {
      case 'cartonero':
        drawCart(sx + this.facing * 30, sy, this.facing, this.stock);
        drawPerson(sx, sy, this.facing, this.look, this.helped ? (sp && this.t < 200 ? 'wave' : 'stand') : (sp ? 'pide' : 'push'), this.t, { tool: this.helped ? 'plato' : null });
        if (this.helped && this.stock > 0) drawHintArrow(sx + this.facing * 30, sy - 74);
        break;
      case 'calle':
        rect(sx - 14, sy - 2, 32, 3, '#8e44ad'); rect(sx - 14, sy - 2, 32, 1, '#a569bd');
        drawPerson(sx, sy, this.facing, this.look, sp && !this.helped ? 'pide' : 'sit', this.t, { tool: this.helped ? 'plato' : null });
        if (!this.helped) { rect(sx - 26, sy - 14, 16, 12, OUTLINE); rect(sx - 25, sy - 13, 14, 10, '#c49a6c'); rect(sx - 23, sy - 10, 10, 1, '#8d6e46'); }
        break;
      case 'vecina':
        drawPerson(sx, sy, this.facing, this.look, this.helped ? 'wave' : sp ? 'pide' : 'stand', this.t, { tool: this.helped ? null : (this.tool || 'bolsa'), alpha: this.alpha });
        break;
    }
    if (!this.helped) {
      const bob = Math.round(Math.sin(G.f * 0.15) * 2);
      const top = sy - (this.drawAs === 'calle' && !sp ? 58 : PERSON_H + 10) + bob;
      if (this.needs === 'nada') { if ((G.f >> 4) % 2) txt('!', sx, top, '#f6c90e', 'center', 16); }
      else drawHeart(sx - 5, top, '#ff4d6d', 2);
      if (this.needs === 'naranjas') txt(G.naranjas + '/3', sx + 8, top, '#f39c12', 'left', 8);
      if (this.needs === 'plato') { rect(sx + 7, top + 6, 10, 2, '#f4f4f4'); rect(sx + 9, top + 2, 6, 4, '#c8742c'); }
    }
    if (this.speechT > 0) G.bubbles.push({ x: sx, y: sy - (this.drawAs === 'calle' ? 62 : PERSON_H + 14), text: this.speech, col: '#1e3799' });
  }
}

// ---------- colectivo: peligro de la calle (lastima a todos) ----------
class Colectivo {
  constructor(dir) {
    this.dir = dir; this.x = dir > 0 ? G.camX - 150 : G.camX + W + 150; this.y = 220; this.z = 0;
    this.warn = 110; this.hitSet = new Set(); this.dead = false; this.shadow = false;
  }
  update() {
    if (this.warn > 0) { this.warn--; if (this.warn % 40 === 0) Sound.sfx('horn'); return; }
    this.x += this.dir * 7;
    for (const e of [...G.activePlayers(), ...G.enemiesList()]) {
      if (!this.hitSet.has(e) && e.y > 188 && Math.abs(e.x - this.x) < 64 && e.canBeHit()) {
        this.hitSet.add(e); e.takeHit(e.isPlayer ? 15 : 30, this.dir, true, null); Sound.sfx('bighit'); G.hitstop = 4;
      }
    }
    if ((this.dir > 0 && this.x > G.camX + W + 170) || (this.dir < 0 && this.x < G.camX - 170)) this.dead = true;
  }
  draw(camX) {
    if (this.warn > 0) {
      if ((this.warn >> 3) % 2) {
        ctx.fillStyle = 'rgba(255,60,60,0.22)'; ctx.fillRect(0, 186, W, 38);
        txt('¡CUIDADO! ¡COLECTIVO!', W / 2, 192, '#ffd32a', 'center', 8);
        const ax = this.dir > 0 ? 10 : W - 18;
        txt(this.dir > 0 ? '>>' : '<<', ax, 206, '#ffffff', 'left', 8);
      }
      return;
    }
    drawBus(this.x - camX, this.y, this.dir, G.f);
  }
}

// ---------- Diego: baja del cielo y llena la pantalla de pelotas ----------
// Patea una pelota a cada enemigo que está en pantalla (mínimo 5 pelotas, repartidas) y
// después una ráfaga de pelotas extra. Nunca le pega a vecinos, jubilados ni manifestantes:
// las pelotas de Diego sólo buscan enemigos.
const DIEGO_FRASE = 'MUCHACHOS, TRANQUILO QUE YO LA AYUDO CON ESTOS BOTONES';
class DiegoActor {
  constructor(x, y, facing, owner) {
    this.x = x; this.y = y; this.z = 0; this.facing = facing; this.owner = owner; this.t = 0; this.kicks = 0; this.kickPose = 0;
    this.dead = false; this.shadow = true;
    const all = G.enemiesList().filter((e) => e.state !== 'dead' && e.x > G.camX - 10 && e.x < G.camX + W + 10)
      .sort((a, b) => (Math.abs(a.x - x) + Math.abs(a.y - y)) - (Math.abs(b.x - x) + Math.abs(b.y - y)));
    this.targets = [];
    const n = Math.max(5, all.length);
    for (let i = 0; i < n; i++) this.targets.push(all.length ? all[i % all.length] : null);
    this.total = n + 8; // + pelotas extra para el show
  }
  update() {
    this.t++;
    if (this.kickPose > 0) this.kickPose--;
    if (this.t % 6 === 3 && this.kicks < this.total) {
      const tgt = this.targets[this.kicks] || null;
      if (tgt) this.facing = sign(tgt.x - this.x) || this.facing;
      else this.facing = this.kicks % 2 ? 1 : -1;
      const pr = new Projectile(this.x + this.facing * 10, tgt ? this.y : clamp(this.y + rand(-24, 24), G.level.yMin, G.level.yMax), tgt ? 6 : rand(8, 40), this.facing * 5.5, 0, 'diego', 'player', 999, this.owner);
      pr.target = tgt; pr.knock = true; pr.pierce = 1;
      G.add(pr); this.kicks++; this.kickPose = 4; Sound.sfx('ball');
    }
    const fin = this.total * 6 + 30;
    if (this.t > fin) this.z += 2.5;
    if (this.z > 220) {
      this.dead = true;
      // vuelven los muchachos
      for (const p of G.activePlayers()) if (p.state === 'summon') { p.setState('idle'); p.inv = 60; }
    }
  }
  draw(camX) {
    const sx = this.x - camX, sy = this.y - this.z;
    ctx.fillStyle = 'rgba(255,240,170,0.25)'; ctx.fillRect(Math.round(sx) - 14, 0, 28, sy);
    ctx.fillStyle = 'rgba(255,220,90,0.35)'; ctx.beginPath(); ctx.arc(sx, sy - 32, 36, 0, 7); ctx.fill();
    drawPerson(sx, sy, this.facing, LOOKS.diego, this.kickPose > 0 ? 'kick' : this.z > 0 ? 'cheer' : 'idle', G.f);
    if (this.z > 0 && this.z < 140) G.bubbles.push({ x: sx, y: sy - PERSON_H - 6, text: '¡VAMOS, MUCHACHOS!', col: '#1e3799' });
  }
}

// ---------- Evento: invocación de Maradona (congela la acción) ----------
// Lo invoca Juancho o Mariano (barra solidaria llena). Mientras dura, Diego queda solo en pantalla.
class MaradonaEvent {
  constructor(m) {
    this.m = m; this.t = 0; this.done = false; this.facing = m.facing;
    for (const p of G.activePlayers()) { p.setState('summon'); p.vx = p.vy = 0; p.z = 0; p.vz = 0; }
    Campaign.solidaridad = 0;
    this.dx = clamp(m.x + m.facing * 30, G.camX + 40, G.camX + W - 40);
    this.dy = clamp(m.y - 3, G.level.yMin, G.level.yMax);
    this.dz = 170;
    Music.play('maradona', G.level.music);
    Sound.sfx('heavenly');
  }
  update() {
    this.t++;
    if (this.t > 30 && this.t <= 90) this.dz = Math.max(0, 170 - (this.t - 30) * 2.9);
    if (this.t > 20 && this.t % 3 === 0) G.parts.push({ k: 'star', x: this.dx + rand(-16, 16), y: this.dy, z: rand(0, 160), vx: 0, vz: -0.5, t: 0, life: 30 });
    if (this.t >= 260) {
      this.done = true;
      G.add(new DiegoActor(this.dx, this.dy, this.facing, this.m));
    }
  }
  draw(camX) {
    const a = Math.min(0.6, (this.t / 30) * 0.6);
    ctx.fillStyle = `rgba(10,10,40,${a})`; ctx.fillRect(0, 0, W, H);
    const bx = this.dx - camX;
    if (this.t > 20) {
      ctx.fillStyle = 'rgba(255,250,200,0.35)'; ctx.fillRect(Math.round(bx) - 16, 0, 32, this.dy);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(Math.round(bx) - 6, 0, 12, this.dy);
    }
    if (this.t > 30) {
      const sy = this.dy - this.dz;
      ctx.fillStyle = 'rgba(255,220,90,0.4)'; ctx.beginPath(); ctx.arc(bx, sy - 32, 38, 0, 7); ctx.fill();
      drawPerson(bx, sy, this.facing, LOOKS.diego, this.dz > 0 ? 'cheer' : this.t > 200 ? 'kick' : 'idle', G.f);
      // la frase de entrada, apenas toca el piso
      if (this.dz === 0 && this.t < 200) G.bubbles.push({ x: bx, y: sy - PERSON_H - 6, text: DIEGO_FRASE, col: '#1e3799' });
    }
    if (this.t > 200) {
      for (let i = 0; i < 9; i++) rect(0, 64 + i * 4, W, 4, i % 2 ? '#ffffff' : '#75aadb');
      rect(0, 62, W, 2, '#f6c90e'); rect(0, 100, W, 2, '#f6c90e');
      txt('¡LA MANO DE DIOS!', W / 2, 74, '#f6c90e', 'center', 16, '#1e3799');
    }
  }
}
