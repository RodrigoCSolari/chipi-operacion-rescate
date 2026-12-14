'use strict';
// =============================================================
//  Agregados después de revisar el boceto jugable:
//  - Música: tango llevado al beat (base) y rock cuando hay peligro.
//  - Camisetas: Mariano se pone la de Boca y Juancho la de San Lorenzo (5 segundos).
//  - El cafetero: pasa cada tanto y convida un café que recupera vida.
//  (Diego, la moto y los lugares del centro están en entities.js, moto.js y art2.js.)
// =============================================================

// ---------- música (composiciones originales) ----------
// El tango y el rock usan instrumentos propios (no las ondas chiptune del resto):
// bandoneón (dos lengüetas apenas desafinadas, con fuelle), contrabajo, guitarra distorsionada
// con power chords y palm mute, guitarra solista con vibrato, bajo eléctrico y batería.
const Inst = {
  ctx: null, fx: {},
  ok() { const c = Sound.ctx; if (!c) return null; if (this.ctx !== c) { this.ctx = c; this.fx = {}; } return c; },
  // cadena de distorsión (una por guitarra, compartida por todas sus notas)
  dist(name, drive, cut, vol) {
    if (this.fx[name]) return this.fx[name];
    const c = this.ctx, ws = c.createWaveShaper(), N = 1024, cv = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1; cv[i] = ((1 + drive) * x) / (1 + drive * Math.abs(x)); }
    ws.curve = cv; ws.oversample = '2x';
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 0.7;
    const g = c.createGain(); g.gain.value = vol;
    ws.connect(lp); lp.connect(g); g.connect(Sound.music);
    return (this.fx[name] = ws);
  },
  osc(type, f, det, t, end, dest) {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det;
    o.connect(dest); o.start(t); o.stop(end); return o;
  },
  // envolvente: ataque, baja a "sus" y se apaga al terminar la nota
  env(g, t, a, peak, sus, dur, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(sus, t + a, 0.08);
    g.gain.setTargetAtTime(0.0001, t + Math.max(a, dur), rel);
  },
  chain(cut, q, dest) {
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = q; lp.connect(g); g.connect(dest);
    return { g, lp };
  },
  bandoneon(ms, t, dur, vol, corto) {
    if (!this.ok()) return;
    const { g, lp } = this.chain(corto ? 2600 : 2200, 2.5, Sound.music);
    if (corto) this.env(g, t, 0.006, vol, vol * 0.35, dur, 0.025);
    else this.env(g, t, 0.035, vol, vol * 0.72, dur, 0.05);
    const end = t + dur + 0.4;
    for (const m of ms) { const f = mtof(m); this.osc('sawtooth', f, -6, t, end, lp); this.osc('square', f, 7, t, end, lp); }
  },
  contrabajo(m, t, vol) {
    if (!this.ok()) return;
    const { g, lp } = this.chain(900, 1, Sound.music), f = mtof(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    this.osc('triangle', f, 0, t, t + 0.45, lp); this.osc('sawtooth', f, 0, t, t + 0.45, lp);
  },
  // power chord (tónica, quinta y octava) por la distorsión; las notas cortas van con palm mute
  guitarra(m, t, dur, vol) {
    if (!this.ok()) return;
    const palm = dur < 0.2, { g, lp } = this.chain(palm ? 650 : 2400, 1, this.dist('ritmo', 28, 3400, 0.085));
    if (palm) { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.13); }
    else this.env(g, t, 0.004, vol, vol * 0.8, dur, 0.04);
    const end = t + (palm ? 0.16 : dur + 0.3);
    for (const iv of [0, 7, 12]) { const f = mtof(m + iv); this.osc('sawtooth', f, -9, t, end, lp); this.osc('sawtooth', f, 9, t, end, lp); }
  },
  solo(m, t, dur, vol) {
    if (!this.ok()) return;
    const c = this.ctx, { g, lp } = this.chain(3000, 1.5, this.dist('solo', 22, 4200, 0.06)), end = t + dur + 0.3;
    this.env(g, t, 0.01, vol, vol * 0.85, dur, 0.06);
    const o = this.osc('sawtooth', mtof(m), 0, t, end, lp);
    // vibrato que entra de a poco en las notas largas
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.3 ? 22 : 0, t + Math.min(dur, 0.45));
    lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(end);
  },
  bajo(m, t, dur, vol) {
    if (!this.ok()) return;
    const { g, lp } = this.chain(520, 2, Sound.music);
    this.env(g, t, 0.005, vol, vol * 0.7, dur, 0.03);
    this.osc('sawtooth', mtof(m), 0, t, t + dur + 0.2, lp);
  },
  bateria(s, t, k) {
    const M = Sound.music;
    for (const ch of s) switch (ch) {
      case 'k': Sound.tone(140, 0.17, 'sine', 0.85 * k, 42, t, M); Sound.noise(0.012, 0.22 * k, 3000, t, M); break;
      case 's': Sound.noise(0.15, 0.42 * k, 1600, t, M, 'bandpass'); Sound.noise(0.09, 0.16 * k, 6000, t, M, 'highpass'); Sound.tone(210, 0.08, 'triangle', 0.35 * k, 150, t, M); break;
      case 'c': for (const d of [0, 0.011, 0.022]) Sound.noise(0.025, 0.32 * k, 1300, t + d, M, 'bandpass'); Sound.noise(0.13, 0.2 * k, 1300, t + 0.033, M, 'bandpass'); break;
      case 'h': Sound.noise(0.035, 0.11 * k, 8000, t, M, 'highpass'); break;
      case 'x': Sound.noise(1.1, 0.24 * k, 4500, t, M, 'highpass'); break;
      case 't': Sound.tone(190, 0.22, 'sine', 0.6 * k, 110, t, M); break;
      case 'u': Sound.tone(130, 0.26, 'sine', 0.65 * k, 75, t, M); break;
    }
  },
};
// los canales con "play" usan estos instrumentos; el resto sigue con el sonido chiptune de siempre
{
  const base = Music.voice;
  Music.voice = function (ch, v, t, spb) {
    if (!ch.play) return base.call(this, ch, v, t, spb);
    if (Sound.ctx) ch.play(v, t, spb, this.step % ch.n.length);
  };
}
// melodía escrita en semicorcheas: nota, '.' (sigue sonando) o 'r' (silencio)
function frase(str) {
  const tk = str.trim().split(/\s+/).filter((x) => x !== '|'), n = [], dur = [];
  tk.forEach((x, i) => {
    if (x === '.' || x === 'r') { n.push(null); dur.push(0); return; }
    let d = 1; while (i + d < tk.length && tk[i + d] === '.') d++;
    n.push(noteToMidi(x)); dur.push(d);
  });
  return { n, dur };
}
function canal(str, play) { const fr = frase(str); return { n: fr.n, play: (v, t, spb, i) => play(v, t, fr.dur[i] * spb) }; }
const bat = (bars, k) => ({ n: bars.flatMap((b) => b.trim().split(/\s+/).map((x) => (x === '.' ? null : x))), play: (v, t) => Inst.bateria(v, t, k) });

// --- TANGO en Re menor: bandoneón, marcato en 4, arrastre del bajo, síncopa 3-3-2 y el "chan-chan" final ---
const TANGO = (() => {
  const ARM = ['Dm', 'Dm', 'A7', 'A7', 'A7', 'A7', 'Dm', 'Dm', 'Gm', 'Gm', 'Dm', 'Dm', 'E7', 'A7', 'Dm', 'FIN'];
  const VOZ = { Dm: ['D4', 'F4', 'A4'], A7: ['C#4', 'E4', 'G4'], Gm: ['D4', 'G4', 'Bb4'], E7: ['D4', 'G#4', 'B4'] };
  const RAIZ = { Dm: 'D2', A7: 'A1', Gm: 'G1', E7: 'E2' };
  const marc = [], bajo = [];
  ARM.forEach((a, b) => {
    const bar = Array(16).fill(null), bb = Array(16).fill(null);
    const hit = (s, ac, ch) => { bar[s] = { ms: VOZ[ch || a].map(noteToMidi), vol: ac ? 0.05 : 0.03 }; };
    if (a === 'FIN') { hit(0, true, 'A7'); hit(8, true, 'Dm'); bb[0] = noteToMidi('A1'); bb[8] = noteToMidi('D2'); }
    else {
      const r = noteToMidi(RAIZ[a]);
      if (b < 8) { hit(0, true); hit(4, false); hit(8, true); hit(12, false); bb[0] = r; bb[8] = r - 5; }      // marcato en 4
      else { hit(0, true); hit(6, false); hit(12, true); bb[0] = r; bb[6] = r + 7; bb[12] = r + 12; }    // síncopa 3-3-2
      // arrastre: el bajo sube cromático hacia el acorde que viene
      const sig = ARM[b + 1];
      if (b % 2 === 1 && sig && sig !== 'FIN') { const d = noteToMidi(RAIZ[sig]); bb[13] = d - 3; bb[14] = d - 2; bb[15] = d - 1; if (b < 8) bar[12] = null; }
    }
    marc.push(...bar); bajo.push(...bb);
  });
  const A = 'kh . h . c . h . k . h . c . h .', B = 'k . h . c . k . h . h . kc . h h';
  return track(124, [
    canal(
      'A5 . . F5 . . D5 . E5 . F5 . G5 . A5 . | Bb5 . . A5 . . G5 . F5 . . . E5 . D5 . | C#5 . . E5 . . G5 . Bb5 . . . A5 . G5 . | A5 . . . . . . . r . . . E5 F5 G5 G#5 |' +
      'A5 . . E5 . . C#5 . E5 . G5 . Bb5 . A5 . | G5 . . F5 . . E5 . D5 . C#5 . Bb4 . A4 . | D5 . . F5 . . A5 . D6 . . . C#6 . D6 . | A5 . . . . . r . F5 . E5 . D5 . C#5 . |' +
      'D5 . . . . . . . Bb5 . . . A5 . G5 . | G5 . . . F#5 . G5 . A5 . Bb5 . D6 . . . | C6 . . . Bb5 . A5 . . . F5 . . . A5 . | D5 . . . . . . . r . A4 . D5 . F5 . |' +
      'G#5 . . . . . B5 . D6 . . . B5 . G#5 . | A5 . . . G5 . F5 . E5 . . . C#5 . E5 . | D5 . . . F5 . . . A5 . . . D6 . . . | A4 r . . . . . . D5 r . . . . . .',
      (m, t, d) => Inst.bandoneon([m], t, d * 0.9, 0.075, d < 0.13)),
    { n: marc, play: (v, t) => Inst.bandoneon(v.ms, t, 0.1, v.vol, true) },
    { n: bajo, play: (m, t) => Inst.contrabajo(m, t, 0.34) },
    bat([A, A, A, A, A, A, A, 'kh . h . c . h . k . h . c . c c', B, B, B, B, B, B, B, 'k . . . . . . . k . . . . . . .'], 0.75),
  ]);
})();

// --- ROCK en Mi menor: riff con palm mute, estribillo con acordes largos y solo de guitarra ---
const ROCK = (() => {
  const a = 'E2 . E2 . E2 . G2 . . . E2 . A2 . . .', b = 'E2 . E2 . E2 . D2 . . . C2 . . . B1 .', d = 'E2 . E2 . E2 . G2 . . . A2 . B2 . . .';
  const C = 'C2 . . . . . . . C2 . C2 . D2 . . .', E = 'E2 . . . . . . . E2 . E2 . D2 . . .', Bx = 'B1 . . . . . . . B1 . B1 . D2 . F#2 .';
  const riff = [a, b, a, d, a, b, a, d, C, E, C, Bx, C, E, C, 'B1 . . . . . . . r . . . r . . .'].join(' | ');
  // bajo: sigue el riff una octava abajo; en el estribillo empuja en corcheas
  const ocho = (n) => Array(8).fill(n + '1 .').join(' ');
  const bajo = [a, b, a, d, a, b, a, d].map((x) => x.replace(/B1/g, 'B0').replace(/([A-G]#?)2/g, '$11'))
    .concat([ocho('C'), ocho('E'), ocho('C'), ocho('B').replace(/B1/g, 'B0'), ocho('C'), ocho('E'), ocho('C'), 'B0 . . . . . . . r . . . r . . .']).join(' | ');
  const R = 'r . . . . . . . . . . . . . . .';
  const n = 'kh . h . sh . h . kh . kh . sh . h .', x = 'kx . h . sh . h . kh . kh . sh . h .';
  return track(152, [
    canal(riff, (m, t, dd) => Inst.guitarra(m, t, dd * 0.95, 0.5)),
    canal(bajo, (m, t, dd) => Inst.bajo(m, t, dd * 0.9, 0.2)),
    canal([R, R, R, R,
      'B4 . . . D5 . E5 . . . . . G5 . E5 .', 'D5 . . . B4 . . . A4 . B4 . . . . .', 'B4 . . . D5 . E5 . . . G5 . A5 . B5 .', 'A5 . G5 . E5 . . . D5 . E5 . . . . .',
      'G5 . . . . . . . E5 . G5 . A5 . . .', 'B5 . . . . . . . A5 . G5 . E5 . . .', 'G5 . . . . . A5 . B5 . . . D6 . . .', 'D#6 . . . . . . . B5 . . . F#5 . . .',
      'E6 . . . . . D6 . B5 . . . A5 . G5 .', 'A5 . . . G5 . E5 . . . . . D5 . E5 .', 'G5 . . . A5 . . . B5 . . . D6 . . .', 'B5 . . . . . . . r . . . . . . .'].join(' | '),
      (m, t, dd) => Inst.solo(m, t, dd * 0.95, 0.5)),
    bat([x, n, n, n, x, n, n, n, x, n, n, n, x, n, n, 'kh . h . sh . h . s . s s t . u u'], 1),
  ]);
})();

Object.assign(TRACKS, { tango: TANGO, rock: ROCK });

// ---------- camisetas ----------
const CAMISETAS = {
  mariano: {
    club: 'BOCA', nombre: 'MARIANO, CON LA DE BOCA', grito: '¡DALE BOCA!', col: '#f6c90e', c1: '#f6c90e', c2: '#1d3f9a',
    aura1: 'rgba(246,201,14,0.30)', aura2: 'rgba(29,63,154,0.30)',
    look: Object.assign({}, LOOKS.mariano, { remera: '#1d3f9a', franja: '#f6c90e', shorts: true, pantalon: '#1d3f9a', medias: '#1d3f9a', mangas: false, spriteClub: true }),
  },
  juancho: {
    club: 'SAN LORENZO', nombre: 'JUANCHO, CON LA DE SAN LORENZO', grito: '¡VAMOS CICLÓN!', col: '#ff6b6b', c1: '#e74c3c', c2: '#2e4fb3',
    aura1: 'rgba(231,76,60,0.30)', aura2: 'rgba(46,79,179,0.30)',
    look: Object.assign({}, LOOKS.juancho, { remera: '#1f3a93', remera2: '#c0392b', stripes: true, shorts: true, pantalon: '#1f3a93', medias: '#1f3a93', mangas: false, spriteClub: true }),
  },
};

// ---------- el cafetero ----------
LOOKS.cafetero = {
  piel: '#d9a066', pelo: '#3b2b20', hair: 'cap', gorra: '#f4f4f0', remera: '#f4f4f0', mangas: true,
  pantalon: '#2d3436', zapas: '#111111', delantal: '#a0522d', barba: '#3b2b20', barbaTipo: 'bigote',
};
LOOKS.cafetero.sprite = 'cafetero';
const CAFE_PREGONES =['¡CAFECITO! ¡CAFÉ, CAFÉ!', '¡CAFÉ CALENTITO!', '¡HAY CAFÉ, MUCHACHOS!'];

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
    if (this.sirveT > 0) this.sirveT--;
    if (this.st === 'llega') {
      this.x += this.facing * 0.9;
      if ((this.facing < 0 && this.x <= this.goal) || (this.facing > 0 && this.x >= this.goal)) { this.st = 'espera'; this.t = 0; }
    } else if (this.st === 'espera') {
      if (this.t % 200 === 100) this.say(choose(CAFE_PREGONES));
      for (const p of G.activePlayers()) {
        if (this.served.has(p) || p.state === 'summon') continue;
        if (Math.abs(p.x - this.x) < 22 && Math.abs(p.y - this.y) < 12 && p.z < 10) {
          this.served.add(p); this.sirveT = 50;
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
    // con hoja de sprites: sirve el café y pregona con las manos en la boca
    const sp = LOOKS.cafetero.sprite;
    const pose = this.st !== 'espera' ? 'walk' : !sp ? 'stand' : this.sirveT > 0 ? 'sirve' : this.speechT > 0 ? 'wave' : 'stand';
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
