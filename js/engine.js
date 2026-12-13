'use strict';
// =============================================================
//  Motor: pantalla, utilidades, texto, entrada y sonido
// =============================================================
const W = 320, H = 224; // resolución nativa (similar a Sega Genesis)
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
let ctx = canvas.getContext('2d'); // "let": el arte a veces dibuja en un lienzo aparte (cabezas agrandadas)
ctx.imageSmoothingEnabled = false;

function resize() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  // escala entera en pantallas grandes (píxeles parejos); en celulares se aprovecha toda la pantalla
  const k = s >= 2 ? Math.floor(s) : s;
  canvas.style.width = Math.floor(W * k) + 'px';
  canvas.style.height = Math.floor(H * k) + 'px';
}
window.addEventListener('resize', resize);
resize();

// ---------- utilidades ----------
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const choose = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sign = (v) => (v < 0 ? -1 : v > 0 ? 1 : 0);
const _shadeCache = new Map();
function shade(hex, f) {
  const key = hex + '|' + f;
  let r = _shadeCache.get(key);
  if (r) return r;
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => clamp(Math.round(v * f), 0, 255));
  r = '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  _shadeCache.set(key, r);
  return r;
}
function mulberry(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- texto (fuente pixel "Press Start 2P") ----------
const FONT = '"Press Start 2P", "Courier New", monospace';
// La fuente pixel no tiene mayúsculas acentuadas: se escriben sin tilde (como en los juegos de la época)
const _CAPS = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U' };
function txt(s, x, y, col = '#ffffff', align = 'left', size = 8, sh = '#000000') {
  s = String(s).replace(/[ÁÉÍÓÚ]/g, (c) => _CAPS[c]);
  ctx.font = size + 'px ' + FONT;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  x = Math.round(x); y = Math.round(y);
  if (sh) {
    const o = Math.max(1, Math.floor(size / 8));
    ctx.fillStyle = sh; ctx.fillText(s, x + o, y + o);
  }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function wrapText(s, max) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const cand = line ? line + ' ' + w : w;
      if (cand.length > max && line) { out.push(line); line = w; } else line = cand;
    }
    out.push(line);
  }
  return out;
}

// ---------- entrada: teclado + joystick ----------
const BINDS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], punch: ['KeyJ'], kick: ['KeyK'], weapon: ['KeyL'], jump: ['Space'], start: ['Enter', 'Escape', 'KeyP'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], punch: ['Numpad1', 'Comma'], kick: ['Numpad2', 'Period'], weapon: ['Numpad3', 'Slash'], jump: ['Numpad0', 'ShiftRight'], start: ['NumpadEnter', 'Backspace'] },
];
const ALL_CODES = new Set(BINDS.flatMap((b) => Object.values(b).flat()));
const keysDown = new Set();
window.addEventListener('keydown', (e) => {
  if (ALL_CODES.has(e.code)) e.preventDefault();
  keysDown.add(e.code);
  if (e.code === 'KeyM' && !e.repeat) Sound.toggleMute();
  Sound.unlock();
});
window.addEventListener('keyup', (e) => keysDown.delete(e.code));
window.addEventListener('blur', () => keysDown.clear());
// en pantallas táctiles el navegador sólo deja arrancar el sonido al SOLTAR el dedo (o con un clic),
// no al apoyarlo: se intenta en todos esos momentos
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'mousedown']) window.addEventListener(ev, () => Sound.unlock(), true);
// al salir de la pestaña (o bloquear el celular) se calla; al volver, el próximo toque lo reanuda
document.addEventListener && document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  try { if (Sound.tag) Sound.tag.pause(); if (Sound.ctx) Sound.ctx.suspend(); } catch (e) { /* nada */ }
});

const BUTTONS = ['left', 'right', 'up', 'down', 'punch', 'kick', 'weapon', 'jump', 'start'];
let tick = 0;

class Pad {
  constructor(i) { this.i = i; this.held = {}; this.prev = {}; this.hist = []; }
  pressed(b) { return !!this.held[b] && !this.prev[b]; }
  confirm() { return this.pressed('start') || this.pressed('punch') || this.pressed('jump'); }
  anyAction() { return ['punch', 'kick', 'weapon', 'jump', 'start'].some((b) => this.pressed(b)); }
  // Secuencia direccional estilo juego de pelea ('fwd'/'back' dependen de hacia dónde mira el personaje)
  matchSeq(seq, facing, maxFrames = 26) {
    const map = (s) => (s === 'fwd' ? (facing > 0 ? 'right' : 'left') : s === 'back' ? (facing > 0 ? 'left' : 'right') : s);
    const want = seq.map(map);
    const h = this.hist;
    if (h.length < want.length) return false;
    const tail = h.slice(-want.length);
    for (let i = 0; i < want.length; i++) if (tail[i].d !== want[i]) return false;
    return tick - tail[0].t <= maxFrames;
  }
}
const Pads = [new Pad(0), new Pad(1)];

function pollInput() {
  let gps = [];
  try { gps = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; } catch (e) { gps = []; }
  for (const p of Pads) {
    p.prev = p.held;
    const h = {};
    for (const b of BUTTONS) h[b] = BINDS[p.i][b].some((c) => keysDown.has(c));
    // controles táctiles (celular): manejan al jugador 1
    if (p.i === 0 && typeof TouchInput !== 'undefined' && TouchInput.active) for (const b of BUTTONS) h[b] = h[b] || !!TouchInput.held[b];
    const gp = gps[p.i];
    if (gp) {
      const B = (k) => !!(gp.buttons[k] && gp.buttons[k].pressed);
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      h.left = h.left || ax < -0.45 || B(14);
      h.right = h.right || ax > 0.45 || B(15);
      h.up = h.up || ay < -0.45 || B(12);
      h.down = h.down || ay > 0.45 || B(13);
      h.jump = h.jump || B(0);
      h.weapon = h.weapon || B(1);
      h.punch = h.punch || B(2);
      h.kick = h.kick || B(3);
      h.start = h.start || B(9);
    }
    p.held = h;
    for (const d of ['left', 'right', 'up', 'down']) if (h[d] && !p.prev[d]) p.hist.push({ d, t: tick });
    if (p.hist.length > 8) p.hist.splice(0, p.hist.length - 8);
  }
}
const anyConfirm = () => Pads.some((p) => p.confirm());

// ---------- sonido sintetizado (sin archivos) ----------
const Sound = {
  ctx: null, out: null, music: null, fx: null, noiseBuf: null, muted: false,
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        // iPhone: que suene aunque el celular esté en modo silencio (Safari 16.4+)
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* nada */ }
        this.ctx = new AC();
        this.out = this.ctx.createGain(); this.out.gain.value = 0.6; this.out.connect(this.ctx.destination);
        this.music = this.ctx.createGain(); this.music.gain.value = 0.3; this.music.connect(this.out);
        this.fx = this.ctx.createGain(); this.fx.gain.value = 0.55; this.fx.connect(this.out);
        const len = this.ctx.sampleRate;
        const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = b;
      }
      if (this.ctx.state !== 'running') {
        // iPhone: hay que reproducir algo dentro del toque para que Safari habilite el audio
        try { const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0); } catch (e) { /* nada */ }
        this.ctx.resume();
      }
      this.iosSilencio();
    } catch (e) { /* sin audio */ }
  },
  // iPhone con el botón de silencio puesto: un <audio> silencioso en loop hace que Safari
  // trate la página como reproductor de música y deje sonar el juego
  iosSilencio() {
    if (this.tag && !this.tag.paused) return;
    try {
      if (!this.tag) {
        const n = 4000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
        const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
        w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true);
        v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true);
        v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
        this.tag = document.createElement('audio');
        this.tag.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
        this.tag.loop = true; this.tag.setAttribute('playsinline', ''); this.tag.setAttribute('x-webkit-airplay', 'deny');
      }
      const pr = this.tag.play(); if (pr && pr.catch) pr.catch(() => {});
    } catch (e) { /* nada */ }
  },
  toggleMute() {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 0.6;
  },
  tone(freq, dur, type = 'square', vol = 0.2, slideTo = null, t = null, dest = null) {
    const c = this.ctx; if (!c) return;
    t = t == null ? c.currentTime : t;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || this.fx);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.3, freq = 1000, t = null, dest = null, type = 'lowpass') {
    const c = this.ctx; if (!c) return;
    t = t == null ? c.currentTime : t;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.fx);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  sfx(n) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const arp = (notes, step, type = 'square', vol = 0.15, dur = 0.1) => notes.forEach((f, i) => this.tone(f, dur, type, vol, null, t + i * step));
    switch (n) {
      case 'swing': this.noise(0.07, 0.12, 2500, t, null, 'highpass'); break;
      case 'hit': this.noise(0.1, 0.45, 1400); this.tone(170, 0.09, 'square', 0.22, 60); break;
      case 'bighit': this.noise(0.22, 0.6, 900); this.tone(130, 0.22, 'sawtooth', 0.28, 40); break;
      case 'hurt': this.tone(320, 0.15, 'square', 0.18, 110); break;
      case 'thud': this.noise(0.14, 0.4, 280); break;
      case 'jump': this.tone(240, 0.12, 'square', 0.1, 480); break;
      case 'pickup': arp([660, 880, 1320], 0.06); break;
      case 'lift': this.tone(200, 0.1, 'triangle', 0.2, 300); break;
      case 'coca': this.noise(0.35, 0.18, 5000, t, null, 'highpass'); arp([523, 784, 1047], 0.07, 'triangle', 0.2); break;
      case 'solid': arp([523, 659, 784, 1047, 1319], 0.08, 'triangle', 0.25, 0.18); break;
      case 'snip': this.tone(2600, 0.03, 'square', 0.08); this.tone(1900, 0.04, 'square', 0.08, null, t + 0.05); break;
      case 'buzz': this.tone(110, 0.22, 'sawtooth', 0.12); this.tone(117, 0.22, 'sawtooth', 0.1); break;
      case 'throw': this.tone(420, 0.12, 'triangle', 0.15, 900); break;
      case 'ball': this.tone(220, 0.08, 'square', 0.22, 90); this.noise(0.05, 0.3, 1200); break;
      case 'glass': this.noise(0.25, 0.35, 4000, t, null, 'highpass'); arp([2000, 2600, 1800], 0.03, 'square', 0.06, 0.05); break;
      case 'break': this.noise(0.2, 0.4, 700); break;
      case 'horn': [0, 0.42].forEach((d) => { this.tone(392, 0.35, 'sawtooth', 0.14, null, t + d); this.tone(494, 0.35, 'sawtooth', 0.14, null, t + d); }); break;
      case 'select': this.tone(880, 0.05, 'square', 0.12); break;
      case 'confirm': this.tone(660, 0.07, 'square', 0.18); this.tone(990, 0.12, 'square', 0.18, null, t + 0.08); break;
      case 'bark': this.tone(620, 0.06, 'sawtooth', 0.2, 350); this.tone(660, 0.07, 'sawtooth', 0.2, 380, t + 0.13); break;
      case 'car': this.noise(0.7, 0.3, 220); this.tone(70, 0.7, 'sawtooth', 0.14, 150); break;
      case 'screech': this.tone(1500, 0.4, 'sawtooth', 0.07, 1100); break;
      case 'heavenly': arp([523, 659, 784, 1047, 1319, 1568], 0.12, 'triangle', 0.22, 0.6); break;
      case 'die': arp([440, 370, 311, 262, 196], 0.1, 'square', 0.18, 0.15); break;
      case 'charge': arp([784, 988, 1175], 0.05, 'square', 0.12); break;
      case 'empty': this.tone(150, 0.12, 'square', 0.12); break;
      case 'whistle': this.tone(2800, 0.25, 'square', 0.07, 2600); break;
      case 'logo': arp([392, 523, 659, 784, 1047], 0.05, 'square', 0.12, 0.12); break;
      case 'hinchada': // la tribuna: ruido de gente + "¡dale, dale!"
        for (let i = 0; i < 4; i++) this.noise(0.25, 0.22, 900 + i * 300, t + i * 0.18);
        arp([392, 392, 523, 523, 659], 0.12, 'square', 0.12, 0.1); break;
      case 'escupir': this.noise(0.08, 0.35, 3000, t, null, 'highpass'); this.tone(900, 0.06, 'square', 0.08, 300, t + 0.03); break;
      case 'cafe': this.noise(0.3, 0.12, 1200); arp([392, 494, 587], 0.08, 'triangle', 0.18, 0.14); break;
    }
  },
};

// ---------- música (secuenciador chiptune, melodías originales) ----------
function noteToMidi(n) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) return null;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return base + (parseInt(m[3], 10) + 1) * 12;
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function mel(str) { return str.trim().split(/\s+/).filter((t) => t !== '|').map((t) => (t === '.' ? null : noteToMidi(t))); }
function bassLine(roots, pat) {
  const P = pat.trim().split(/\s+/), out = [];
  for (const r of roots) {
    const m = noteToMidi(r);
    for (const p of P) out.push(p === 'R' ? m : p === 'F' ? m + 7 : p === 'O' ? m + 12 : null);
  }
  return out;
}
function chordLine(chords, pat) {
  const P = pat.trim().split(/\s+/), out = [];
  for (const c of chords) {
    const ms = c.map(noteToMidi);
    for (const p of P) out.push(p === 'X' ? ms : null);
  }
  return out;
}
function drums(str) { return str.trim().split(/\s+/).filter((t) => t !== '|').map((t) => (t === '.' ? null : t)); }
function track(bpm, ch, loop = true) {
  return { bpm, ch, loop, len: Math.max(...ch.map((c) => c.n.length)) };
}

const TRACKS = {
  title: track(112, [
    { w: 'square', v: 0.07, d: 3, n: mel('E5 . . . G5 . . . C6 . . . B5 . G5 . | D5 . . . G5 . . . B5 . . . A5 . G5 . | C5 . . . E5 . . . A5 . . . G5 . E5 . | F5 . . . E5 . . . D5 . . . . . . .') },
    { w: 'triangle', v: 0.25, d: 2, n: bassLine(['C2', 'G2', 'A2', 'F2'], 'R . . . R . . . F . . . R . O .') },
    { w: 'triangle', v: 0.06, d: 2, n: chordLine([['E4', 'G4', 'C5'], ['D4', 'G4', 'B4'], ['C4', 'E4', 'A4'], ['C4', 'F4', 'A4']], '. . X . . . X . . . X . . . X .') },
    { drum: true, n: drums('k . . . s . . . k . k . s . . h') },
  ]),
  intro: track(92, [
    { w: 'triangle', v: 0.16, d: 3, n: mel('E5 . . . D5 . C5 . . . . . G4 . . . | A4 . . . C5 . F5 . . . E5 . D5 . . . | E5 . . . G5 . E5 . . . C5 . D5 . . . | D5 . . . . . . . B4 . . . . . . .') },
    { w: 'triangle', v: 0.22, d: 3, n: bassLine(['C2', 'F2', 'C2', 'G2'], 'R . . . F . . . O . . . F . . .') },
    { drum: true, n: drums('k . . . h . . . s . . . h . . .') },
  ]),
  barrio: track(132, [
    { w: 'square', v: 0.065, d: 2, n: mel(
      'A4 . C5 . E5 . . . A4 . C5 . B4 . A4 . | F4 . A4 . C5 . . . F5 . E5 . D5 . C5 . | D5 . . B4 . . G4 . D5 . E5 . F5 . D5 . | E5 . . . G#4 . B4 . E5 . D5 . C5 . B4 . |' +
      'C5 . B4 . A4 . E5 . . . A5 . G5 . E5 . | F5 . . . E5 . D5 . C5 . . . A4 . C5 . | B4 . D5 . G5 . . . F5 . E5 . D5 . B4 . | G#4 . B4 . E5 . . . . . . . E4 . . .') },
    { w: 'triangle', v: 0.26, d: 2, n: bassLine(['A2', 'F2', 'G2', 'E2', 'A2', 'F2', 'G2', 'E2'], 'R . . R F . R . R . . R F . O .') },
    { w: 'square', v: 0.03, d: 1, n: chordLine([['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['E3', 'G#3', 'B3']], '. . X . . . X . . . X . . . X .') },
    { drum: true, n: drums('k . h . s . h k k . h . s . h h') },
  ]),
  boss: track(152, [
    { w: 'square', v: 0.07, d: 2, n: mel('E5 . . . . . B4 . E5 . F#5 . G5 . F#5 . | E5 . . . . . B4 . D5 . . . C5 . B4 . | C5 . . . E5 . G5 . C6 . . . B5 . G5 . | D5 . . . F#5 . A5 . D6 . . . C6 . A5 .') },
    { w: 'sawtooth', v: 0.07, d: 1, n: bassLine(['E2', 'E2', 'C2', 'D2'], 'R R . R O . R . R R . R F . O .') },
    { drum: true, n: drums('k . h k s . h . k k h . s . h s') },
  ]),
  maradona: track(126, [
    { w: 'square', v: 0.09, d: 2, n: mel('G4 . C5 . E5 . G5 . . . E5 . G5 . C6 . | . . . . B5 . A5 . G5 . . . A5 . B5 . | C6 . . . . . . . . . . . . . . .') },
    { w: 'triangle', v: 0.18, d: 4, n: chordLine([['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['C4', 'E4', 'G4']], 'X . . . X . . . X . . . X . . .') },
    { w: 'triangle', v: 0.26, d: 3, n: bassLine(['C2', 'G2', 'C2'], 'R . . . R . . . R . . . R . . .') },
    { drum: true, n: drums('s s s s k . s . k . s . k k s . | k . s . k . s . k . s . k k s s | k . . . . . . . . . . . . . . .') },
  ], false),
  victory: track(150, [
    { w: 'square', v: 0.09, d: 2, n: mel('C5 . E5 . G5 . C6 . . . G5 . C6 . . . | E6 . . . . . . . . . . . . . . .') },
    { w: 'triangle', v: 0.25, d: 4, n: bassLine(['C2', 'C2'], 'R . . . F . . . R . . . . . . .') },
  ], false),
  gameover: track(88, [
    { w: 'triangle', v: 0.2, d: 4, n: mel('A4 . . . G4 . . . F4 . . . E4 . . . | . . . . . . . . . . . . . . . .') },
    { w: 'triangle', v: 0.22, d: 6, n: bassLine(['A2', 'E2'], 'R . . . . . . . R . . . . . . .') },
  ], false),
};

const Music = {
  cur: null, name: null, step: 0, next: 0, after: null, mem: {},
  // resume: retoma la canción donde había quedado (para ir y volver entre el tango y el rock)
  play(name, after = null, resume = false) {
    if (this.name === name && !after) return;
    if (this.name && this.cur && this.cur.loop !== false) this.mem[this.name] = this.step;
    this.name = name; this.cur = TRACKS[name]; this.next = 0; this.after = after;
    this.step = resume && this.mem[name] && this.cur ? this.mem[name] % this.cur.len : 0;
  },
  stop() { this.cur = null; this.name = null; },
  update() {
    const c = Sound.ctx;
    if (!c || !this.cur) return;
    const tr = this.cur, spb = 60 / tr.bpm / 4;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.06;
    while (this.next < c.currentTime + 0.15) {
      for (const ch of tr.ch) {
        const v = ch.n[this.step % ch.n.length];
        if (v != null) this.voice(ch, v, this.next, spb);
      }
      this.next += spb; this.step++;
      if (this.step >= tr.len) {
        if (tr.loop === false) {
          const a = this.after;
          this.cur = null; this.name = null;
          if (a) this.play(a);
          return;
        }
        this.step = 0;
      }
    }
  },
  voice(ch, v, t, spb) {
    if (ch.drum) {
      if (v === 'k') Sound.tone(150, 0.12, 'sine', 0.5, 40, t, Sound.music);
      else if (v === 's') Sound.noise(0.1, 0.3, 1800, t, Sound.music, 'highpass');
      else if (v === 'h') Sound.noise(0.03, 0.1, 7000, t, Sound.music, 'highpass');
      return;
    }
    const notes = Array.isArray(v) ? v : [v];
    for (const m of notes) Sound.tone(mtof(m), (ch.d || 1) * spb * 0.95, ch.w, ch.v, null, t, Sound.music);
  },
};
