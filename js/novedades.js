'use strict';
// =============================================================
//  Agregados después de revisar el boceto jugable:
//  - Música: tango llevado al beat (base) y rock cuando hay peligro.
//  - Camisetas: Mariano se pone la de Boca y Juancho la de San Lorenzo (5 segundos).
//  - El cafetero: pasa cada tanto y convida un café que recupera vida.
//  (Diego, la moto y los lugares del centro están en entities.js, moto.js y art2.js.)
// =============================================================

// ---------- música (composiciones originales) ----------
Object.assign(TRACKS, {
  // Tango en Re menor, con el "marcato" del bandoneón y la síncopa 3-3-2 en el bajo, llevado a un beat.
  tango: track(120, [
    { w: 'sawtooth', v: 0.045, d: 2, n: mel(
      'D5 . . . . . A4 . D5 . E5 . F5 . . . | E5 . . . . . C#5 . E5 . G5 . A5 . . . | G5 . F5 . E5 . D5 . C#5 . . . A4 . . . | D5 . . . . . . . . . F5 E5 D5 . C#5 . |' +
      'D5 . . . . . Bb4 . G4 . A4 . Bb4 . D5 . | F5 . . . . . E5 . D5 . . . A4 . . . | B4 . D5 . G#4 . B4 . C#5 . E5 . G5 . E5 . | D5 . . . . . . . D4 . . . . . . . |' +
      'A5 . . . G5 . F5 . . . C5 . F5 . A5 . | G5 . . . . . E5 . C5 . . . E5 . G5 . | Bb5 . A5 . G5 . F5 . E5 . . . C5 . . . | F5 . . . . . . . A4 . C5 . F5 . . . |' +
      'G5 . . . . . D5 . Bb4 . D5 . G5 . . . | F5 . . . . . D5 . A4 . . . D5 . F5 . | E5 . . . G5 . . . C#5 . E5 . A5 . G5 . | F5 . E5 . D5 . . . . . . . . . . .') },
    { w: 'square', v: 0.028, d: 1, n: chordLine([
      ['D4', 'F4', 'A4'], ['C#4', 'E4', 'G4'], ['C#4', 'E4', 'G4'], ['D4', 'F4', 'A4'], ['D4', 'G4', 'Bb4'], ['D4', 'F4', 'A4'], ['D4', 'E4', 'G#4'], ['D4', 'F4', 'A4'],
      ['C4', 'F4', 'A4'], ['C4', 'E4', 'Bb4'], ['C4', 'E4', 'Bb4'], ['C4', 'F4', 'A4'], ['D4', 'G4', 'Bb4'], ['D4', 'F4', 'A4'], ['C#4', 'E4', 'G4'], ['D4', 'F4', 'A4'],
    ], 'X . . . X . . . X . . . X . X .') },
    { w: 'triangle', v: 0.27, d: 2, n: bassLine(['D2', 'A2', 'A2', 'D2', 'G2', 'D2', 'E2', 'D2', 'F2', 'C2', 'C2', 'F2', 'G2', 'D2', 'A2', 'D2'], 'R . . . . . R . . . . . F . O .') },
    { drum: true, n: drums('k . h . . . k . s . h . k . h h') },
  ]),
  // Rock: más rápido, en Mi menor (cambio de tonalidad y de energía cuando aparece el peligro).
  rock: track(160, [
    { w: 'square', v: 0.07, d: 2, n: mel(
      'E5 . E5 . G5 . E5 . A5 . G5 . E5 . D5 . | E5 . E5 . G5 . E5 . B5 . A5 . G5 . A5 . | C6 . B5 . A5 . G5 . A5 . G5 . E5 . D5 . | E5 . . . B4 . D5 . E5 . . . . . . . |' +
      'G5 . G5 . A5 . G5 . B5 . A5 . G5 . E5 . | D5 . D5 . E5 . D5 . A5 . G5 . E5 . D5 . | C5 . E5 . G5 . C6 . B5 . G5 . A5 . B5 . | E6 . . . B5 . . . E5 . . . . . . .') },
    { w: 'sawtooth', v: 0.06, d: 1, n: bassLine(['E2', 'E2', 'C2', 'E2', 'G2', 'D2', 'C2', 'B1'], 'R . R . R . R . R . R . O . R .') },
    { w: 'square', v: 0.03, d: 1, n: chordLine([['E3', 'B3'], ['E3', 'B3'], ['C3', 'G3'], ['E3', 'B3'], ['G3', 'D4'], ['D3', 'A3'], ['C3', 'G3'], ['B2', 'F#3']], 'X . . X . . X . X . . X . . X .') },
    { drum: true, n: drums('k . h . s . h . k k h . s . h s') },
  ]),
});

// ---------- camisetas ----------
const CAMISETAS = {
  mariano: {
    club: 'BOCA', nombre: 'MARIANO, CON LA DE BOCA', grito: '¡DALE BOCA!', col: '#f6c90e', c1: '#f6c90e', c2: '#1d3f9a',
    aura1: 'rgba(246,201,14,0.30)', aura2: 'rgba(29,63,154,0.30)',
    look: Object.assign({}, LOOKS.mariano, { remera: '#1d3f9a', franja: '#f6c90e', shorts: true, pantalon: '#1d3f9a', medias: '#1d3f9a', mangas: false }),
  },
  juancho: {
    club: 'SAN LORENZO', nombre: 'JUANCHO, CON LA DE SAN LORENZO', grito: '¡VAMOS CICLÓN!', col: '#ff6b6b', c1: '#e74c3c', c2: '#2e4fb3',
    aura1: 'rgba(231,76,60,0.30)', aura2: 'rgba(46,79,179,0.30)',
    look: Object.assign({}, LOOKS.juancho, { remera: '#1f3a93', remera2: '#c0392b', stripes: true, shorts: true, pantalon: '#1f3a93', medias: '#1f3a93', mangas: false }),
  },
};

// ---------- el cafetero ----------
LOOKS.cafetero = {
  piel: '#d9a066', pelo: '#3b2b20', hair: 'cap', gorra: '#f4f4f0', remera: '#f4f4f0', mangas: true,
  pantalon: '#2d3436', zapas: '#111111', delantal: '#a0522d', barba: '#3b2b20', barbaTipo: 'bigote',
};
const CAFE_PREGONES = ['¡CAFECITO! ¡CAFÉ, CAFÉ!', '¡CAFÉ CALENTITO!', '¡HAY CAFÉ, MUCHACHOS!'];

// Pasa caminando, se queda un rato en la vereda y le convida un café a cada jugador que se le acerca.
// Nunca se lo puede atacar (no es enemigo).
class Cafetero {
  constructor(scene) {
    const fromR = Math.random() < 0.7;
    this.facing = fromR ? -1 : 1;
    this.x = fromR ? scene.camX + W + 24 : scene.camX - 24;
    this.goal = scene.camX + (fromR ? W * 0.62 : W * 0.38);
    this.y = clamp(rand(scene.level.yMin + 6, scene.level.yMax - 10), scene.level.yMin, scene.level.yMax);
    this.z = 0; this.t = 0; this.dead = false; this.shadow = true; this.isCafetero = true;
    this.served = new Set(); this.st = 'llega'; this.speech = choose(CAFE_PREGONES); this.speechT = 160;
    Sound.sfx('whistle');
  }
  say(text, frames = 120) { this.speech = text; this.speechT = frames; }
  update() {
    this.t++;
    if (this.speechT > 0) this.speechT--;
    if (this.st === 'llega') {
      this.x += this.facing * 0.9;
      if ((this.facing < 0 && this.x <= this.goal) || (this.facing > 0 && this.x >= this.goal)) { this.st = 'espera'; this.t = 0; }
    } else if (this.st === 'espera') {
      if (this.t % 200 === 100) this.say(choose(CAFE_PREGONES));
      for (const p of G.activePlayers()) {
        if (this.served.has(p) || p.state === 'summon') continue;
        if (Math.abs(p.x - this.x) < 22 && Math.abs(p.y - this.y) < 12 && p.z < 10) {
          this.served.add(p);
          p.hp = Math.min(p.maxHp, p.hp + CONFIG.CAFE_CURA); p.score += 100;
          Sound.sfx('cafe'); G.popText(p.x, p.y, '+CAFÉ', '#e0b080');
          this.say(p.name === 'JUANCHO' ? '¡AHÍ VA, JUANCHO! ¡CORTADITO!' : '¡AHÍ VA, MARIANO! ¡BIEN CARGADO!', 120);
          for (let i = 0; i < 4; i++) G.parts.push({ k: 'smoke', x: p.x + rand(-4, 4), y: p.y, z: 40 + rand(0, 8), vx: 0, vz: 0.4, t: 0, life: 30 });
        }
      }
      const todos = G.activePlayers().every((p) => this.served.has(p));
      if ((todos && this.t > 60) || this.t > 720) { this.st = 'se va'; this.t = 0; if (!todos) this.say('¡ME VOY, EH! ¡CAFÉ, CAFÉ!', 90); }
    } else {
      this.x += this.facing * 1.1;
      if (this.x < G.camX - 40 || this.x > G.camX + W + 40) this.dead = true;
    }
  }
  draw(camX) {
    const sx = this.x - camX, sy = this.y;
    if (sx < -40 || sx > W + 40) return;
    const pose = this.st === 'espera' ? 'stand' : 'walk';
    drawPerson(sx, sy, this.facing, LOOKS.cafetero, pose, G.f + 11, { tool: 'termo' });
    if (this.st === 'espera') {
      // taza humeante sobre la cabeza: "¡acá hay café!"
      const top = sy - PERSON_H - 12 + Math.round(Math.sin(G.f * 0.15) * 2);
      drawItem('cafe', sx, top + 10, G.f);
    }
    if (this.speechT > 0) G.bubbles.push({ x: sx, y: sy - PERSON_H - 14, text: this.speech, col: '#5d3a1a' });
  }
}

// Llamado por PlayScene cada cuadro: decide cuándo aparece el cafetero (niveles 1, 3 y 4).
function updateCafetero(s) {
  if (!s.level.tango || s.levelDone || s.gameOver || s.event) return;
  if (s.cafeT == null) s.cafeT = 1500 + randi(0, 600);
  if (s.entities.some((e) => e.isCafetero)) return;
  if (s.boss || (s.waveOn && s.level.waves[s.waveIdx] && s.level.waves[s.waveIdx].boss)) return;
  if (--s.cafeT > 0) return;
  s.cafeT = CONFIG.CAFE_CADA + randi(0, 1200);
  s.add(new Cafetero(s));
  s.toastOnce('cafetero', 'Pasa el CAFETERO: acercate y te convida un café que recupera vida, como la lata de Cola.', 'pista');
}
