'use strict';
// =============================================================
//  Arte: todo el pixel art se dibuja por código.
//  Estilo arcade de los 90: personajes grandes, contorno negro grueso,
//  sombreado de 3 tonos y caras expresivas.
//  Cuando haya sprites dibujados a mano, se reemplazan estas funciones.
// =============================================================
const OUTLINE = '#140c14';
const GY = 126;        // línea donde terminan las fachadas y empieza la vereda
const PERSON_H = 74;   // alto aproximado de una persona con la cabeza grande (globos de diálogo, indicadores)

// Dibuja una lista de partes con contorno oscuro.
//   g  = grupo: partes consecutivas con el mismo g comparten un solo contorno (siluetas compuestas)
//   s  = sombreado arcade (sombra atrás/abajo, brillo arriba)
//   rc = esquinas redondeadas
//   no = sin contorno (detalles)
function flush(parts) {
  let i = 0;
  while (i < parts.length) {
    let j = i + 1;
    const g = parts[i].g;
    if (g) while (j < parts.length && parts[j].g === g) j++;
    for (let k = i; k < j; k++) if (!parts[k].no) outlinePart(parts[k]);
    for (let k = i; k < j; k++) fillPart(parts[k]);
    i = j;
  }
}
// redondeo de una pieza: 2 píxeles en las piezas grandes (más "dibujo animado"), 1 en las chicas
const roundOf = (p) => (p.rc && p.w > 2 && p.h > 2 ? (p.w >= 7 && p.h >= 7 ? 2 : 1) : 0);
// rectángulo con las esquinas recortadas en escalera (ins = recorte de cada fila desde la punta)
function cutRect(x, y, w, h, ins) {
  const n = Math.min(ins.length, Math.floor(h / 2));
  ctx.fillRect(x, y + n, w, h - 2 * n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(ins[i], Math.floor(w / 2));
    ctx.fillRect(x + k, y + i, w - 2 * k, 1); ctx.fillRect(x + k, y + h - 1 - i, w - 2 * k, 1);
  }
}
function outlinePart(p) {
  if (p.img) return;
  ctx.fillStyle = OUTLINE;
  if (p.r) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1, 0, Math.PI * 2); ctx.fill(); return; }
  const r = roundOf(p);
  cutRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2, r === 2 ? [2, 1] : r === 1 ? [1] : []);
}
// Contorno grueso de toda la silueta (estilo arcade de dibujo animado): se dibuja una vez,
// debajo de todo, 1 píxel más afuera que el contorno de cada pieza.
const _siluetas = new WeakMap();
function siluetaDe(img) {
  let c = _siluetas.get(img);
  if (c) return c;
  c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = OUTLINE; g.fillRect(0, 0, c.width, c.height);
  _siluetas.set(img, c); return c;
}
function flushSilueta(parts) {
  ctx.fillStyle = OUTLINE;
  for (const p of parts) {
    if (p.no || p.c === 'transparent') continue;
    if (p.img) { const s = siluetaDe(p.img); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(s, p.x + dx, p.y + dy); continue; }
    if (p.r) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2); ctx.fill(); continue; }
    const r = roundOf(p);
    cutRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4, r === 2 ? [3, 1] : r === 1 ? [2, 1] : [1]);
  }
  flush(parts);
}
function fillPart(p) {
  if (p.img) { ctx.drawImage(p.img, p.x, p.y); return; }
  ctx.fillStyle = p.c;
  if (p.r) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); return; }
  ctx.fillRect(p.x, p.y, p.w, p.h);
  if (p.s && p.w >= 3 && p.h >= 3) {
    if (p.w > p.h * 1.6) { // pieza horizontal: sombra abajo
      ctx.fillStyle = shade(p.c, 0.7); ctx.fillRect(p.x, p.y + p.h - (p.h > 5 ? 2 : 1), p.w, p.h > 5 ? 2 : 1);
      ctx.fillStyle = shade(p.c, 1.3); ctx.fillRect(p.x + 1, p.y, p.w - 2, 1);
    } else {               // pieza vertical: sombra atrás
      const sw = Math.max(1, Math.round(p.w * 0.3));
      ctx.fillStyle = shade(p.c, 0.7); ctx.fillRect(p.x, p.y, sw, p.h); ctx.fillRect(p.x, p.y + p.h - 1, p.w, 1);
      ctx.fillStyle = shade(p.c, 1.3); ctx.fillRect(p.x + sw, p.y, p.w - sw - 1, 1); ctx.fillRect(p.x + p.w - 1, p.y + 1, 1, Math.max(1, Math.round(p.h * 0.5)));
    }
  }
  const r = roundOf(p);
  if (r) {
    ctx.fillStyle = OUTLINE;
    const X = p.x, Y = p.y, X2 = p.x + p.w - 1, Y2 = p.y + p.h - 1;
    ctx.fillRect(X, Y, 1, 1); ctx.fillRect(X2, Y, 1, 1); ctx.fillRect(X, Y2, 1, 1); ctx.fillRect(X2, Y2, 1, 1);
    if (r === 2) { // esquina más redonda
      ctx.fillRect(X + 1, Y, 1, 1); ctx.fillRect(X, Y + 1, 1, 1); ctx.fillRect(X2 - 1, Y, 1, 1); ctx.fillRect(X2, Y + 1, 1, 1);
      ctx.fillRect(X + 1, Y2, 1, 1); ctx.fillRect(X, Y2 - 1, 1, 1); ctx.fillRect(X2 - 1, Y2, 1, 1); ctx.fillRect(X2, Y2 - 1, 1, 1);
    }
  }
}
function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

// ---------------------------------------------------------------
//  PIXMAPS: sprites dibujados píxel por píxel como texto (paleta + filas).
//  'a'..'z','A'..'Z' = índice en la paleta, '.' = transparente. Se cachean en un canvas.
// ---------------------------------------------------------------
const _pixCache = new Map();
const PIX_CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function pixmapCanvas(spr) {
  let c = _pixCache.get(spr);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = spr.rows[0].length; c.height = spr.rows.length;
  const g = c.getContext('2d');
  spr.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const k = PIX_CH.indexOf(row[x]);
      if (k < 0) continue;
      g.fillStyle = spr.pal[k]; g.fillRect(x, y, 1, 1);
    }
  });
  _pixCache.set(spr, c);
  return c;
}
// x, y = esquina superior izquierda (o centro-abajo si anchor = 'feet')
function drawPixmap(spr, x, y, o = {}) {
  const c = pixmapCanvas(spr);
  const sc = o.scale || 1, w = c.width * sc, h = c.height * sc;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.6)';
  let dx = Math.round(x), dy = Math.round(y);
  if (o.anchor === 'feet') { dx = Math.round(x - (o.ox != null ? o.ox : c.width / 2) * sc * (o.flip ? -1 : 1)); dy = Math.round(y - h); }
  if (o.flip) { ctx.translate(dx, dy); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, w, h); }
  else ctx.drawImage(c, dx, dy, w, h);
  ctx.restore();
}
// Marco de retrato estilo arcade
function drawPortrait(name, size, x, y, col = '#ffd32a') {
  const spr = RETRATOS[name][size];
  const w = spr.rows[0].length, h = spr.rows.length;
  rect(x - 2, y - 2, w + 4, h + 4, OUTLINE);
  rect(x - 1, y - 1, w + 2, h + 2, col);
  for (let i = 0; i < h; i++) rect(x, y + i, w, 1, mix('#1d2b53', '#3e6db5', i / h));
  drawPixmap(spr, x, y);
}

// Mezcla dos colores hex (t = 0 → a, t = 1 → b)
const _mixCache = new Map();
function mix(a, b, t) {
  const key = a + b + t;
  let r = _mixCache.get(key);
  if (r) return r;
  const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((na >> s) & 255) * (1 - t) + ((nb >> s) & 255) * t));
  r = '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  _mixCache.set(key, r);
  return r;
}

// Constructor de partes escaladas (vehículos y objetos grandes)
function partsK(parts, k) {
  return (x, y, w, h, c, no) => parts.push({ x: Math.round(x * k), y: Math.round(y * k), w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)), c, no });
}

// ---------------------------------------------------------------
//  PERSONAS (protagonistas, enemigos, vecinos, Diego)
//  sx, sy = posición de los pies en pantalla. facing = 1 derecha, -1 izquierda.
//
//  Rasgos del "look" (ver LOOKS en config.js):
//    piel, pelo, remera, remera2+stripes, pantalon, zapas, suela
//    hair: short | rapado | curly | curlyBig | slick | jopo | bald | cap | capBack | bun | long | revuelto
//    barba (color) + barbaTipo: completa | corta | candado | bigote
//    build: flaco | normal | fornido | gordo · alto (px extra de piernas)
//    suit+tie (traje), mangas (manga larga), vest+vestColor, delantal, logo, chain,
//    glasses (anteojos negros), lentes (anteojos de ver), tatuaje (color), cig, aro, ceño, ojos
// ---------------------------------------------------------------
const ANGRY_POSES = new Set(['punch', 'punch2', 'uppercut', 'kick', 'weapon', 'windup', 'jumpkick', 'push', 'pushWalk', 'spit']);

function drawPerson(sx, sy, facing, L, pose, f, o = {}) {
  // protagonistas con hoja de sprites (js/sprites.js)
  if (L.sprite && !o.noSprite && typeof drawSprite === 'function' && drawSprite(sx, sy, facing, L, pose, f, o)) return;
  const sc = o.scale || 1;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing * sc, sc);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.6)';
  const parts = [];
  const R = (x, y, w, h, c, no) => parts.push({ x, y, w, h, c, no });          // detalle / pieza simple
  const S = (x, y, w, h, c, g) => parts.push({ x, y, w, h, c, g, s: true, rc: true }); // pieza sombreada
  const skin = L.piel, pants = L.pantalon, shoes = L.zapas || '#222222';
  const shirt = L.suit || L.remera;
  const build = L.build || (L.wide ? 'fornido' : 'normal');
  const wd = { flaco: -1, normal: 0, fornido: 2, gordo: 2 }[build] || 0;
  const aw = build === 'fornido' ? 6 : 5;
  const lw = (build === 'fornido' || build === 'gordo') ? 7 : 6;
  const longSleeve = !!(L.suit || L.mangas);
  const sole = L.suela || (parseInt(shoes.slice(1, 3), 16) > 180 ? '#9aa3a8' : '#e8e8e8');
  const brow = L.hair === 'bald' ? shade(skin, 0.55) : (L.cejas || shade(L.pelo, 0.8));

  if (pose === 'down') {
    // tirado en el piso, boca arriba (cabeza atrás, pies adelante)
    S(2, -8, 21, lw, pants);
    if (L.shorts) { R(9, -8, 14, lw, skin); R(18, -8, 5, lw, L.medias || '#ffffff'); }
    S(22, -12, 6, 12, shoes, 'pie'); parts.push({ x: 27, y: -12, w: 2, h: 12, c: sole, g: 'pie' });
    S(-19 - wd, -12, 23 + wd, 12, shirt);
    if (L.stripes) for (let i = -17 - wd; i < 3; i += 4) R(i, -12, 2, 12, L.remera2, true);
    if (L.franja) R(-12 - wd, -12, 5, 12, L.franja, true);
    if (L.vest) R(-16 - wd, -12, 16, 12, L.vestColor || '#d4ff3a', true);
    if (L.delantal) R(-12, -12, 15, 12, L.delantal, true);
    S(-34 - wd, -14, 15, 14, skin, 'cab');
    if (L.hair !== 'bald') S(-37 - wd, -14, 6, 14, (L.hair === 'cap' || L.hair === 'capBack') ? L.gorra : L.pelo);
    if (L.barba && (L.barbaTipo || 'completa') !== 'bigote') R(-26 - wd, -14, 6, 5, L.barba, true);
    R(-28 - wd, -8, 3, 1, '#111111', true); R(-28 - wd, -5, 3, 1, '#111111', true); // ojos cerrados
    S(-12, -5, 16, aw, longSleeve ? shirt : skin); S(4, -6, 6, 6, skin);
    flushSilueta(parts); ctx.restore(); return;
  }

  let bob = 0, lean = 0, aB = 'bent', aF = 'bent', legs = 'stand', hl = 0, walkA = 0;
  // caminata de 8 cuadros: las piernas van y vienen y el cuerpo sube cuando pasan juntas
  const walkPh = Math.floor(f / 4) % 8;
  const doWalk = () => { legs = 'walk'; walkA = [0, 2, 4, 2, 0, -2, -4, -2][walkPh]; bob = Math.abs(walkA) <= 2 ? -1 : 0; };
  switch (pose) {
    case 'stand': aB = aF = 'down'; bob = Math.floor(f / 30) % 2; break;
    case 'idle': bob = Math.floor(f / 24) % 2; legs = o.guard ? 'stance' : 'stand'; break;
    case 'walk': doWalk(); if (!o.guard) aB = aF = 'down'; break;
    case 'punch': aF = 'fwd'; lean = 2; legs = 'stance'; break;
    case 'punch2': aF = 'fwd'; aB = 'fwd2'; lean = 3; bob = 1; legs = 'stance'; break;
    case 'uppercut': aF = 'upper'; lean = 3; bob = -2; legs = 'stance'; break;
    case 'kick': legs = 'kick'; lean = -3; aB = 'down'; aF = 'bent'; break;
    case 'weapon': aF = 'fwd'; lean = 3; legs = 'stance'; break;
    case 'windup': aF = 'back'; lean = -2; legs = 'stance'; break;
    case 'jump': legs = 'tuck'; aF = 'up'; aB = 'up'; break;
    case 'jumpkick': legs = 'jumpkick'; aB = 'up'; aF = 'bent'; lean = -2; break;
    case 'hurt': lean = -4; hl = -2; aF = aB = 'flail'; legs = 'stance'; break;
    case 'summon': aF = 'up'; aB = 'up'; legs = 'stance'; break;
    case 'carry': aF = aB = 'up'; break;
    case 'carryWalk': aF = aB = 'up'; doWalk(); break;
    case 'cheer': aF = aB = 'up'; bob = Math.floor(f / 8) % 2 ? -2 : 0; break;
    case 'wave': aB = 'down'; aF = Math.floor(f / 10) % 2 ? 'up' : 'bent'; break;
    case 'sit': legs = 'sit'; bob = 12; aB = 'down'; aF = o.tool ? 'bent' : 'down'; break;
    case 'ride': legs = 'tuck'; aF = 'fwd'; aB = 'fwd'; lean = 2; break;
    case 'spit': legs = 'tuck'; aF = 'bent'; aB = 'fwd'; lean = 5; hl = 3; break; // escupitajo desde la moto
    case 'push': aF = 'fwd'; aB = 'fwd'; lean = 2; break;
    case 'pushWalk': aF = 'fwd'; aB = 'fwd'; lean = 2; doWalk(); break;
  }
  const face = o.face || (pose === 'hurt' ? 'hurt' : pose === 'cheer' ? 'happy' : ANGRY_POSES.has(pose) || L.ceño ? 'angry' : 'normal');

  const alto = L.alto || 0;
  const hipY = -25 - alto + bob;
  const tY = hipY - 19;
  const tx = -8 - wd + lean, tw = 16 + wd * 2;
  const legCol = pants, legColB = shade(pants, 0.78);

  // ---------- tatuajes ----------
  // L.tatuajes: 'color' (a color) | 'tinta' (negro) — se reparten como manchitas sobre la piel
  const tatPal = L.tatuajes === 'color' ? ['#2e8b57', '#c0392b', '#2c5fa8', '#1f2630', '#e67e22', '#2e8b57']
    : L.tatuajes ? ['#2a313b', '#3a4552', '#2a313b'] : null;
  const ink = (x, y, w, h, k = 1) => {
    if (!tatPal) return;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      if ((((i * 92821) ^ (j * 68917) ^ (i * j * 31)) & 15) >= 6) continue;
      const c = tatPal[((i >> 1) + (j >> 1)) % tatPal.length];
      R(x + i, y + j, 1, 1, k < 1 ? shade(c, 0.75) : c, true);
    }
  };

  // ---------- brazos ----------
  const arm =(type, ax, ay, front, swing) => {
    const sk = front ? skin : shade(skin, 0.8);
    const sl = front ? shirt : shade(shirt, 0.76);
    const up = longSleeve ? sl : sk;
    // segmento de brazo; si es piel y el personaje tiene tatuajes, se "tinta"
    const U = (x, y, w, h) => { S(x, y, w, h, up); if (!longSleeve) ink(x, y, w, h, front ? 1 : 0.7); };
    const cap = () => { if (!longSleeve) S(ax - 1, ay - 1, aw + 2, 5, sl); };
    const cuff = (x, y, w, h) => { if (L.suit) R(x, y, w, h, '#f4f4f4', true); };
    ax += swing || 0;
    switch (type) {
      case 'down':
        U(ax, ay, aw, 10); cap(); U(ax, ay + 9, aw, 8); cuff(ax, ay + 15, aw, 1);
        S(ax - 1, ay + 16, aw + 1, 5, sk); return [ax + 2, ay + 19];
      case 'bent':
        U(ax, ay, aw, 9); cap(); U(ax + 2, ay + 7, 9, aw); cuff(ax + 9, ay + 7, 1, aw);
        S(ax + 10, ay + 4, 6, 6, sk); return [ax + 13, ay + 7];
      case 'fwd':
        U(ax, ay + 1, 9, aw); cap(); U(ax + 8, ay + 1, 9, aw); cuff(ax + 15, ay + 1, 1, aw);
        S(ax + 16, ay, 7, 7, sk); R(ax + 21, ay + 1, 1, 5, shade(skin, 0.72), true); return [ax + 19, ay + 3];
      case 'fwd2': // brazo de atrás también estirado (segunda piña)
        U(ax, ay + 2, 8, aw); cap(); U(ax + 7, ay + 2, 7, aw); S(ax + 13, ay + 1, 6, 6, sk); return [ax + 16, ay + 4];
      case 'upper':
        U(ax, ay - 2, aw, 8); cap(); U(ax + 3, ay - 12, aw, 11);
        S(ax + 2, ay - 18, 7, 7, sk); return [ax + 5, ay - 16];
      case 'up':
        U(ax, ay - 7, aw, 9); cap(); U(ax, ay - 15, aw, 9); cuff(ax, ay - 15, aw, 1);
        S(ax - 1, ay - 21, aw + 2, 6, sk); return [ax + 2, ay - 19];
      case 'back':
        U(ax - 6, ay + 1, 8, aw); cap(); U(ax - 13, ay, 8, aw);
        S(ax - 19, ay - 1, 6, 7, sk); return [ax - 16, ay + 2];
      case 'flail':
        U(ax - 3, ay - 5, aw, 8); cap(); U(ax - 7, ay - 11, aw, 8);
        S(ax - 9, ay - 17, 6, 6, sk); return [ax - 6, ay - 14];
    }
    return [ax, ay];
  };

  // ---------- piernas ----------
  const shoe = (x, y, back) => {
    const c = back ? shade(shoes, 0.8) : shoes;
    S(x, y, lw + 4, 4, c, 'z'); parts.push({ x: x - 1, y: y + 4, w: lw + 6, h: 2, c: back ? shade(sole, 0.85) : sole, g: 'z', rc: true });
    if (L.zapasRaya) R(x + 2, y + 1, lw, 1, L.zapasRaya, true);
    if (L.zapasPunta) R(x + lw, y, 4, 4, back ? shade(L.zapasPunta, 0.8) : L.zapasPunta, true);
  };
  const shoeV = (x, y, back) => { // suela mirando adelante (patada)
    S(x, y, 4, lw + 5, back ? shade(shoes, 0.8) : shoes, 'z'); parts.push({ x: x + 4, y: y - 1, w: 2, h: lw + 7, c: sole, g: 'z', rc: true });
  };
  const leg = (x, dx, raise, back) => {
    const c = back ? legColB : legCol;
    const sk = back ? shade(skin, 0.8) : skin;
    const kneeY = hipY + 11, footY = -6 - raise;
    const tdx = Math.round(dx * 0.4);
    if (L.shorts) {
      S(x + tdx, hipY, lw, 12, sk); S(x + tdx - 1, hipY, lw + 1, 6, c);
      S(x + dx, kneeY, lw, footY - kneeY + 1, sk); S(x + dx, footY - 5, lw, 6, back ? shade(L.medias || '#ffffff', 0.8) : (L.medias || '#ffffff'));
    } else {
      S(x + tdx, hipY, lw, 12, c);
      S(x + dx, kneeY, lw, footY - kneeY + 1, c);
    }
    shoe(x + dx - 1, footY, back);
  };
  const tuck = (x, back) => {
    const c = back ? legColB : legCol;
    S(x, hipY, 11, lw, c); S(x + 7, hipY + 4, lw, 10, L.shorts ? (back ? shade(skin, 0.8) : skin) : c);
    shoe(x + 6, hipY + 13, back);
  };
  const legLow = L.shorts ? skin : legCol;

  // brazo de atrás
  const swing = Math.round(walkA * 0.8);
  arm(aB, tx + 2, tY + 2, false, (aB === 'down') ? swing : 0);

  switch (legs) {
    case 'stand': leg(-7, 0, 0, true); leg(0, 0, 0, false); break;
    case 'walk': leg(-5, -walkA, walkA < 0 ? 2 : 0, true); leg(-1, walkA, walkA > 0 ? 2 : 0, false); break;
    case 'stance': leg(-10, -1, 0, true); leg(2, 1, 0, false); break;
    case 'kick':
      leg(-8, 0, 0, true);
      S(lean + 1, hipY - 1, 12, lw, legCol); S(lean + 12, hipY - 2, 11, lw, legLow);
      if (L.shorts) S(lean + 18, hipY - 2, 5, lw, L.medias || '#ffffff');
      shoeV(lean + 22, hipY - 6, false);
      break;
    case 'tuck': tuck(-8, true); tuck(-2, false); break;
    case 'jumpkick':
      tuck(-9, true);
      S(lean, hipY, 11, lw, legCol); S(lean + 10, hipY + 2, 11, lw, legLow);
      shoeV(lean + 20, hipY - 1, false);
      break;
    case 'sit':
      S(-6, hipY, 19, lw, legColB); S(-3, hipY + 1, 19, lw, legCol);
      shoeV(15, hipY - 4, false);
      break;
  }

  // torso
  const hx = -7 + lean + hl + (wd > 0 ? 1 : 0), hy = tY - 17;
  S(hx + 4, tY - 4, 6, 5, shade(skin, 0.8)); // cuello
  if (L.tatCuello) ink(hx + 4, tY - 4, 6, 5);
  parts.push({ x: tx, y: tY, w: tw, h: 20, c: shirt, g: 'torso', rc: true });
  if (build === 'gordo') parts.push({ x: tx + tw - 2, y: tY + 7, w: 4, h: 12, c: shirt, g: 'torso', rc: true });
  if (L.stripes) for (let i = 2; i < tw - 1; i += 4) R(tx + i, tY, 2, 20, L.remera2, true);
  if (L.franja) { R(tx, tY + 7, tw, 5, L.franja, true); R(tx, tY + 11, tw, 1, shade(L.franja, 0.8), true); } // franja horizontal (Boca)
  if (L.vest) { R(tx + 1, tY + 2, tw - 2, 16, L.vestColor || '#d4ff3a', true); R(tx + 1, tY + 10, tw - 2, 2, '#e0e0e0', true); }
  if (L.suit) {
    R(tx + tw - 7, tY, 5, 9, '#f4f4f4', true); R(tx + tw - 5, tY + 1, 2, 11, L.tie || '#c0392b', true);
    R(tx + tw - 8, tY, 1, 10, shade(shirt, 0.6), true); R(tx + tw - 2, tY, 1, 10, shade(shirt, 0.6), true);
    R(tx + tw - 4, tY + 14, 1, 1, shade(shirt, 1.6), true);
  } else if (!L.vest) {
    R(tx + tw - 8, tY, 5, 2, shade(skin, 0.85), true); // cuello de la remera
    if (build === 'fornido') R(tx + 4, tY + 8, tw - 6, 1, shade(shirt, 0.72), true);
  }
  if (L.campera) { // campera de cuero: cierre, solapas y brillo
    R(tx + tw - 6, tY, 1, 19, '#9aa4ab', true); R(tx + tw - 8, tY, 3, 4, shade(shirt, 1.7), true);
    R(tx + tw - 4, tY, 3, 4, shade(shirt, 1.7), true); R(tx + 4, tY + 3, 2, 12, shade(shirt, 1.9), true);
  }
  if (L.banda) { R(tx + 1, tY + 2, 3, 3, L.banda, true); R(tx + 3, tY + 5, 4, 3, L.banda, true); R(tx + 6, tY + 8, 4, 3, L.banda, true); R(tx + 9, tY + 11, 4, 3, L.banda, true); R(tx + 12, tY + 14, 3, 3, L.banda, true); }
  if (L.delantal) {
    R(tx + 3, tY + 4, tw - 3, 16, L.delantal, true);
    R(tx + 3, tY + 4, 1, 16, shade(L.delantal, 0.7), true);
    R(tx + tw - 3, tY, 1, 4, L.delantal, true);
  }
  if (L.logo) { R(tx + 3, tY + 5, 6, 6, '#f6c90e', true); R(tx + 5, tY + 6, 2, 4, '#2d3561', true); R(tx + 4, tY + 7, 4, 1, '#2d3561', true); }
  if (L.chain) {
    const cx0 = tx + tw - 10;
    R(cx0, tY + 1, 1, 3, '#f1c40f', true); R(cx0 + 1, tY + 4, 5, 1, '#f1c40f', true); R(cx0 + 6, tY + 1, 1, 3, '#f1c40f', true); R(cx0 + 2, tY + 5, 3, 3, '#f1c40f', true);
  }
  if (L.numero != null) drawDigitParts(R, String(L.numero), tx + 4, tY + 9, L.numeroColor || L.remera2 || '#ffffff');
  if (L.cadenita) { R(tx + tw - 9, tY, 1, 2, '#e5c158', true); R(tx + tw - 8, tY + 2, 4, 1, '#e5c158', true); R(tx + tw - 4, tY, 1, 2, '#e5c158', true); }
  if (!L.shorts) { R(tx, hipY - 2, tw, 2, shade(pants, 0.5), true); R(tx + tw - 6, hipY - 2, 3, 2, '#c9a227', true); }
  // sombreado del torso (atrás oscuro, arriba brillo)
  R(tx, tY, 3, 20, 'rgba(0,0,0,0.25)', true);
  R(tx, tY + 18, tw, 2, 'rgba(0,0,0,0.2)', true);
  R(tx + 3, tY, tw - 4, 1, 'rgba(255,255,255,0.22)', true);

  // ---------- cabeza ----------
  const headStart = parts.length;
  if (L.cabeza && typeof CABEZAS !== 'undefined' && CABEZAS[L.cabeza]) {
    // cabeza dibujada a mano (pixmap), con la expresión que corresponde
    const set = CABEZAS[L.cabeza];
    parts.push({ img: pixmapCanvas(set[face] || set.normal), x: hx - 2, y: hy - 3 });
    if (L.cig) {
      const mx = hx + 11, my = hy + 10;
      R(mx, my, 5, 1, '#ffffff', true); R(mx + 5, my, 1, 1, (f >> 3) % 2 ? '#ff6a00' : '#ffd32a', true);
      if ((f >> 4) % 3 === 0) R(mx + 5, my - 3 - ((f >> 2) % 3), 1, 1, '#cfd8dc', true);
    }
  } else {
  const pelo = L.pelo;
  switch (L.hair) { // pelo de atrás
    case 'curlyBig': S(hx - 5, hy - 2, 10, 17, pelo); break;
    case 'bun': S(hx - 5, hy - 4, 7, 7, pelo); break;
    case 'curly': S(hx - 3, hy, 7, 12, pelo); break;
    case 'long': S(hx - 4, hy, 8, 19, pelo); break;
    case 'revuelto': S(hx - 6, hy - 2, 10, 19, pelo); S(hx - 8, hy + 6, 5, 9, pelo); break;
  }
  parts.push({ x: hx, y: hy, w: 13, h: 13, c: skin, g: 'cab', s: true, rc: true });
  parts.push({ x: hx + 3, y: hy + 11, w: 10, h: 4, c: skin, g: 'cab', rc: true });
  parts.push({ x: hx + 12, y: hy + 6, w: 2, h: 3, c: skin, g: 'cab' });
  R(hx + 3, hy + 11, 5, 4, shade(skin, 0.82), true);            // sombra de la mandíbula
  R(hx + 3, hy + 6, 3, 4, shade(skin, 0.72), true); R(hx + 4, hy + 7, 1, 2, shade(skin, 0.55), true); // oreja
  if (L.aro) { R(hx + 4, hy + 10, 2, 1, L.aro, true); R(hx + 4, hy + 11, 1, 1, L.aro, true); R(hx + 5, hy + 11, 1, 1, shade(L.aro, 0.7), true); }
  if (L.tatCara) R(hx + 6, hy + 9, 1, 2, '#2a313b', true);
  if (L.tatSien) R(hx + 4, hy + 3, 4, 1, '#3a4552', true);
  R(hx + 13, hy + 8, 1, 1, shade(skin, 0.65), true);              // nariz
  // barba
  if (L.barba) {
    const bt = L.barbaTipo || 'completa';
    if (bt === 'completa') { R(hx + 5, hy + 9, 8, 6, L.barba, true); R(hx + 3, hy + 9, 2, 3, L.barba, true); R(hx + 6, hy + 14, 6, 1, shade(L.barba, 0.7), true); }
    else if (bt === 'corta') { R(hx + 4, hy + 9, 9, 6, mix(skin, L.barba, 0.55), true); R(hx + 9, hy + 10, 4, 1, L.barba, true); }
    else if (bt === 'candado') { R(hx + 8, hy + 10, 5, 1, L.barba, true); R(hx + 8, hy + 10, 1, 4, L.barba, true); R(hx + 9, hy + 13, 4, 2, L.barba, true); }
    else if (bt === 'bigote') R(hx + 8, hy + 10, 6, 2, L.barba, true);
    else if (bt === 'recortada') {
      R(hx + 4, hy + 9, 9, 6, mix(skin, L.barba, 0.45), true);   // mejillas sombreadas
      R(hx + 6, hy + 13, 7, 2, mix(skin, L.barba, 0.8), true);   // mentón más tupido
      R(hx + 9, hy + 10, 5, 1, mix(skin, L.barba, 0.75), true);  // bigote finito
    }
  }
  // ojos y cejas
  const eyeC = L.ojos || '#2b1d14';
  if (face === 'hurt') {
    R(hx + 8, hy + 7, 4, 1, '#111111', true); R(hx + 8, hy + 4, 3, 1, brow, true); R(hx + 11, hy + 5, 1, 1, brow, true);
  } else if (face === 'happy') {
    R(hx + 8, hy + 7, 4, 1, '#111111', true); R(hx + 8, hy + 6, 1, 1, '#111111', true); R(hx + 11, hy + 6, 1, 1, '#111111', true);
    R(hx + 7, hy + 4, 5, 1, brow, true);
  } else {
    R(hx + 8, hy + 6, 4, 3, '#ffffff', true); R(hx + 10, hy + 6, 2, 3, eyeC, true); R(hx + 11, hy + 7, 1, 1, '#000000', true);
    if (face === 'angry') { R(hx + 7, hy + 4, 3, 1, brow, true); R(hx + 9, hy + 5, 4, 1, brow, true); }
    else R(hx + 7, hy + 4, 5, 1, brow, true);
  }
  if (L.cejasGruesas && face !== 'hurt') R(hx + 8, hy + (face === 'angry' ? 4 : 3), 4, 1, brow, true);
  // boca
  if (face === 'hurt' || face === 'happy') { R(hx + 9, hy + 11, 4, 3, '#5a1a1a', true); R(hx + 10, hy + 11, 3, 1, '#ffffff', true); }
  else if (face === 'angry') { R(hx + 9, hy + 11, 4, 2, '#3a1414', true); R(hx + 10, hy + 11, 3, 1, '#ffffff', true); }
  else R(hx + 9, hy + 12, 4, 1, '#6b2e22', true);
  if (L.glasses) { R(hx + 7, hy + 6, 7, 3, '#111111', true); R(hx + 3, hy + 6, 4, 1, '#111111', true); R(hx + 9, hy + 6, 2, 1, '#7f8fa6', true); }
  if (L.redondos) { // anteojos de sol redondos, marco fino
    const m = L.redondos.marco || '#d4af37', l = L.redondos.lente || '#7a3e1d';
    R(hx + 8, hy + 5, 5, 4, l, true); R(hx + 9, hy + 5, 1, 1, shade(l, 1.9), true);
    R(hx + 9, hy + 4, 3, 1, m, true); R(hx + 9, hy + 9, 3, 1, m, true); R(hx + 7, hy + 5, 1, 4, m, true); R(hx + 13, hy + 5, 1, 3, m, true);
    R(hx + 3, hy + 6, 4, 1, m, true);
  }
  if (L.lentes) { R(hx + 7, hy + 5, 6, 1, L.lentes, true); R(hx + 7, hy + 8, 6, 1, L.lentes, true); R(hx + 7, hy + 5, 1, 4, L.lentes, true); R(hx + 12, hy + 5, 1, 4, L.lentes, true); R(hx + 3, hy + 6, 4, 1, L.lentes, true); }
  if (L.cig) { R(hx + 13, hy + 12, 5, 1, '#ffffff', true); R(hx + 18, hy + 12, 1, 1, (f >> 3) % 2 ? '#ff6a00' : '#ffd32a', true); if ((f >> 4) % 3 === 0) R(hx + 18, hy + 9 - ((f >> 2) % 3), 1, 1, '#cfd8dc', true); }

  // pelo de adelante
  const hi = shade(pelo || '#333333', 1.9);
  switch (L.hair) {
    case 'short':
      S(hx - 1, hy - 2, 14, 5, pelo, 'h'); S(hx - 1, hy, 4, 8, pelo, 'h'); S(hx + 9, hy - 1, 4, 3, pelo, 'h');
      R(hx + 4, hy - 1, 4, 1, hi, true); break;
    case 'crop': { // corte crop: arriba corto con textura, flequillo recto y costados rebajados (fade)
      const top = L.cropAlto || 4, fade = mix(skin, pelo, 0.4);
      R(hx, hy + 1, 4, 6, fade, true); R(hx + 1, hy + 7, 2, 4, mix(skin, pelo, 0.22), true);
      S(hx - 1, hy + 1 - top, 13, top + 1, pelo, 'h'); S(hx + 2, hy - top, 9, 1, pelo, 'h'); S(hx + 5, hy, 8, L.cropFlequillo ? 4 : 3, pelo, 'h');
      for (let i = 0; i < 12; i += 2) R(hx + i, hy + 1 - top + ((i >> 1) % 2), 1, 1, hi, true);
      if (L.cropFlequillo) for (let i = 6; i < 13; i += 2) R(hx + i, hy + 4, 1, 1, pelo, true);
      break;
    }
    case 'rapado':
      S(hx, hy - 1, 13, 3, pelo, 'h'); S(hx, hy, 3, 7, pelo, 'h');
      R(hx + 3, hy, 1, 1, hi, true); R(hx + 7, hy, 1, 1, hi, true); break;
    case 'curly':
      S(hx - 2, hy - 4, 16, 6, pelo, 'h'); S(hx - 2, hy, 5, 6, pelo, 'h'); S(hx + 11, hy, 3, 3, pelo, 'h');
      for (const [x, y] of [[0, -3], [4, -2], [8, -3], [11, -2], [2, -1], [6, 0], [0, 2]]) R(hx + x, hy + y, 1, 1, hi, true);
      break;
    case 'curlyBig':
      S(hx - 4, hy - 6, 19, 8, pelo, 'h'); S(hx - 4, hy, 6, 8, pelo, 'h'); S(hx + 12, hy, 3, 4, pelo, 'h');
      for (const [x, y] of [[-2, -5], [2, -4], [6, -5], [10, -4], [13, -3], [0, -1], [5, -2], [-2, 3]]) R(hx + x, hy + y, 1, 1, hi, true);
      break;
    case 'slick':
      S(hx - 1, hy - 2, 14, 4, pelo, 'h'); S(hx - 1, hy, 3, 8, pelo, 'h');
      R(hx + 2, hy - 1, 7, 1, hi, true); break;
    case 'jopo':
      S(hx - 1, hy - 5, 13, 7, pelo, 'h'); S(hx + 8, hy - 6, 7, 5, pelo, 'h'); S(hx - 1, hy, 3, 8, pelo, 'h');
      R(hx + 3, hy - 4, 8, 1, hi, true); break;
    case 'bald':
      R(hx + 5, hy + 1, 3, 1, shade(skin, 1.35), true); break;
    case 'cap':
      S(hx - 1, hy - 3, 14, 6, L.gorra, 'h'); S(hx + 12, hy + 1, 6, 2, shade(L.gorra, 0.85));
      R(hx - 1, hy + 3, 3, 5, pelo, true); R(hx + 5, hy - 1, 2, 2, '#ffffff', true); break;
    case 'capBack':
      S(hx - 1, hy - 3, 14, 6, L.gorra, 'h'); S(hx - 6, hy + 1, 6, 2, shade(L.gorra, 0.85));
      R(hx + 11, hy + 2, 2, 2, pelo, true); break;
    case 'bun':
      S(hx - 1, hy - 2, 14, 4, pelo, 'h'); S(hx - 1, hy, 4, 9, pelo, 'h'); R(hx + 3, hy - 1, 6, 1, hi, true); break;
    case 'long':
      S(hx - 1, hy - 2, 15, 5, pelo, 'h'); S(hx - 1, hy, 3, 9, pelo, 'h'); R(hx + 4, hy - 1, 6, 1, hi, true); break;
    case 'revuelto':
      S(hx - 3, hy - 6, 17, 8, pelo, 'h'); S(hx + 11, hy - 3, 5, 5, pelo, 'h'); S(hx - 3, hy, 5, 9, pelo, 'h');
      R(hx + 14, hy - 8, 2, 3, pelo); R(hx + 4, hy - 9, 3, 3, pelo); R(hx - 5, hy - 7, 3, 3, pelo);
      for (const [x, y] of [[0, -5], [5, -4], [9, -5], [13, -2]]) R(hx + x, hy + y, 2, 1, hi, true);
      if (L.patillas) R(hx + 3, hy + 3, 3, 9, pelo, true);
      break;
    case 'panuelo': // pañuelo blanco atado en la cabeza
      S(hx - 2, hy - 3, 16, 7, '#f7f7f2', 'h'); S(hx - 3, hy, 5, 9, '#f7f7f2', 'h'); S(hx - 6, hy + 7, 5, 4, '#f7f7f2');
      R(hx + 1, hy, 10, 1, '#d9d9d0', true); R(hx - 1, hy + 9, 3, 1, '#d9d9d0', true); break;
  }
  if (L.casco) { // casco de las unidades de seguridad, con visera
    S(hx - 3, hy - 5, 18, 11, L.casco, 'h'); S(hx - 3, hy + 2, 5, 9, L.casco, 'h');
    R(hx + 7, hy + 4, 8, 7, 'rgba(160,200,230,0.55)', true); R(hx + 7, hy + 4, 8, 1, '#dfe6e9', true);
    R(hx + 1, hy - 3, 8, 1, shade(L.casco, 1.6), true);
  }

  } // fin cabeza procedural
  // cabeza grande, de caricatura: se agranda 1,5 veces con un escalado especial para pixel art
  if (CABEZA_GRANDE > 1 && !o.noBigHead) {
    const hp = parts.splice(headStart);
    const big = cabezaGrande(hp, hx + 7, hy + 16);
    if (big) parts.push(big); else parts.push(...hp);
  }

  // brazo de adelante + herramienta
  const hand = arm(aF, tx + tw - 7, tY + 2, true, (aF === 'down') ? -swing : 0);
  if (o.tool) drawTool(R, S, o.tool, hand[0], hand[1], o.toolAttack, f);

  flushSilueta(parts);
  ctx.restore();
}

// ---------------------------------------------------------------
//  CABEZAS GRANDES (proporciones de caricatura, como los arcades de dibujos animados)
//  La cabeza se dibuja aparte, se agranda con Scale3x (escalado para pixel art que
//  redondea las diagonales en vez de pixelarlas) y se reduce a 1,5x. Se guarda en caché.
// ---------------------------------------------------------------
const CABEZA_GRANDE = 1.5;
const _cabezasGrandes = new Map(), _imgIds = new WeakMap();
let _imgN = 0;
const imgId = (im) => { let k = _imgIds.get(im); if (!k) _imgIds.set(im, (k = ++_imgN)); return k; };
function cabezaGrande(hp, ax, ay) {
  if (!hp.length) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of hp) {
    const px = p.img ? p.x : p.r ? p.x - p.r : p.x, py = p.img ? p.y : p.r ? p.y - p.r : p.y;
    const pw = p.img ? p.img.width : p.r ? p.r * 2 : p.w, ph = p.img ? p.img.height : p.r ? p.r * 2 : p.h;
    x0 = Math.min(x0, px - 2); y0 = Math.min(y0, py - 2); x1 = Math.max(x1, px + pw + 2); y1 = Math.max(y1, py + ph + 2);
  }
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const key = hp.map((p) => (p.img ? 'i' + imgId(p.img) + ',' + (p.x - x0) + ',' + (p.y - y0)
    : (p.x - x0) + ',' + (p.y - y0) + ',' + p.w + ',' + p.h + ',' + (p.r || '') + ',' + p.c + ',' + (p.g || '') + (p.s ? 's' : '') + (p.rc ? 'r' : '') + (p.no ? 'n' : ''))).join(';');
  let img = _cabezasGrandes.get(key);
  if (!img) {
    const off = document.createElement('canvas'); off.width = x1 - x0; off.height = y1 - y0;
    const og = off.getContext('2d'); if (!og || !og.getImageData) return null;
    const prev = ctx;
    try { ctx = og; ctx.translate(-x0, -y0); flush(hp); } finally { ctx = prev; }
    img = escala15(off);
    if (!img) return null;
    if (_cabezasGrandes.size > 800) _cabezasGrandes.clear();
    _cabezasGrandes.set(key, img);
  }
  const k = CABEZA_GRANDE;
  return { img, x: Math.round(ax - (ax - x0) * k), y: Math.round(ay - (ay - y0) * k) };
}
// Scale3x (AdvMAME3x) y después se toma 1 de cada 2 píxeles → 1,5x con bordes suaves
function escala15(src) {
  const w = src.width, h = src.height;
  let d; try { d = src.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { return null; }
  const P = (x, y) => {
    x = x < 0 ? 0 : x >= w ? w - 1 : x; y = y < 0 ? 0 : y >= h ? h - 1 : y;
    const i = (y * w + x) * 4;
    return d[i + 3] < 128 ? 0 : (0x1000000 | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
  };
  const W3 = w * 3, s = new Int32Array(W3 * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const A = P(x - 1, y - 1), B = P(x, y - 1), C = P(x + 1, y - 1), D = P(x - 1, y), E = P(x, y), F = P(x + 1, y), G = P(x - 1, y + 1), Hh = P(x, y + 1), I = P(x + 1, y + 1);
    let e = [E, E, E, E, E, E, E, E, E];
    if (B !== Hh && D !== F) {
      e = [
        D === B ? D : E,
        (D === B && E !== C) || (B === F && E !== A) ? B : E,
        B === F ? F : E,
        (D === B && E !== G) || (D === Hh && E !== A) ? D : E,
        E,
        (B === F && E !== I) || (Hh === F && E !== C) ? F : E,
        D === Hh ? D : E,
        (D === Hh && E !== I) || (Hh === F && E !== G) ? Hh : E,
        Hh === F ? F : E,
      ];
    }
    const o = (y * 3) * W3 + x * 3;
    s[o] = e[0]; s[o + 1] = e[1]; s[o + 2] = e[2];
    s[o + W3] = e[3]; s[o + W3 + 1] = e[4]; s[o + W3 + 2] = e[5];
    s[o + 2 * W3] = e[6]; s[o + 2 * W3 + 1] = e[7]; s[o + 2 * W3 + 2] = e[8];
  }
  const ow = Math.floor(w * 1.5), oh = Math.floor(h * 1.5);
  const out = document.createElement('canvas'); out.width = ow; out.height = oh;
  const og = out.getContext('2d'), im = og.createImageData(ow, oh), od = im.data;
  for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
    const v = s[(j * 2) * W3 + i * 2];
    if (!v) continue;
    const q = (j * ow + i) * 4;
    od[q] = (v >> 16) & 255; od[q + 1] = (v >> 8) & 255; od[q + 2] = v & 255; od[q + 3] = 255;
  }
  og.putImageData(im, 0, 0);
  return out;
}

// Dígitos de 3x5 para el número de la camiseta
const DIGITOS_3x5 = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
};
function drawDigitParts(R, s, x, y, c) {
  [...s].forEach((d, k) => {
    const g = DIGITOS_3x5[d]; if (!g) return;
    g.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') R(x + k * 4 + i, y + j, 1, 1, c, true); });
  });
}

function drawTool(R, S, kind, hx, hy, atk, f) {
  switch (kind) {
    case 'tijeras': {
      // tijera de peluquero: dos anillos para los dedos, eje y dos hojas finas que se abren y cierran
      const open = atk ? ((f >> 2) % 2 ? 4 : 1) : 0;
      const m = '#e3e8ec', ms = '#9aa4ab';
      // anillos (con agujero) y mangos que van al eje
      R(hx - 6, hy - 6, 5, 5, ms); R(hx - 5, hy - 5, 3, 3, OUTLINE, true);
      R(hx - 6, hy + 2, 5, 5, ms); R(hx - 5, hy + 3, 3, 3, OUTLINE, true);
      R(hx - 2, hy - 3, 4, 1, ms); R(hx - 2, hy + 3, 4, 1, ms);
      R(hx + 1, hy - 2, 2, 1, ms); R(hx + 1, hy + 2, 2, 1, ms);
      // hojas: finas y en punta, abiertas en V cuando corta
      // cada hoja es una sola silueta (grupo) que se afina hacia la punta
      const blade = (dy, c, s, g) => {
        const y1 = hy + dy + s * Math.ceil(open / 2), y2 = hy + dy + s * open;
        S(hx + 3, hy + dy - (s < 0 ? 1 : 0), 6, 2, c, g);
        S(hx + 9, y1 - (s < 0 ? 1 : 0), 5, 2, c, g);
        S(hx + 14, y2, 4, 1, c, g);
      };
      if (open) { blade(-1, m, -1, 'hoja1'); blade(1, ms, 1, 'hoja2'); }
      else blade(0, m, -1, 'hoja1');                       // cerrada: una sola hoja en punta
      R(hx + 4, hy - (open ? 2 : 1), 5, 1, '#ffffff', true); // brillo del filo
      R(hx + 2, hy - 1, 2, 2, '#5d6d7e', true);             // tornillo del eje
      break;
    }
    case 'maquina':
      S(hx - 2, hy - 4, 12, 8, '#2d3436'); S(hx + 10, hy - 5, 4, 10, '#b2bec3'); R(hx + 14, hy - 5, 1, 10, '#ecf0f1');
      R(hx + 1, hy - 2, 3, 1, '#e17055', true); R(hx + 5, hy - 2, 1, 1, '#55efc4', true);
      if (atk && f % 4 < 2) { R(hx + 17, hy - 6, 1, 3, '#ffffff', true); R(hx + 17, hy + 3, 1, 3, '#ffffff', true); R(hx + 19, hy - 1, 2, 1, '#ffffff', true); }
      break;
    case 'laptop': S(hx - 4, hy - 8, 15, 11, '#95a5a6'); R(hx - 3, hy - 7, 13, 7, '#2980b9', true); R(hx - 1, hy - 3, 2, 2, '#f6c90e', true); R(hx + 2, hy - 4, 2, 3, '#f6c90e', true); R(hx + 5, hy - 6, 2, 5, '#f6c90e', true); break;
    case 'phone': S(hx, hy - 5, 5, 8, '#111111'); R(hx + 1, hy - 4, 3, 5, '#74b9ff', true); break;
    case 'talonario': S(hx - 2, hy - 5, 9, 9, '#ecf0f1'); R(hx - 1, hy - 3, 7, 1, '#e74c3c', true); R(hx - 1, hy, 6, 1, '#7f8c8d', true); break;
    case 'book': S(hx - 7, hy - 10, 16, 10, '#c0392b'); R(hx - 6, hy - 9, 6, 7, '#fdf6e3', true); R(hx + 1, hy - 9, 7, 7, '#fdf6e3', true); R(hx - 5, hy - 7, 4, 1, '#95a5a6', true); R(hx + 2, hy - 7, 5, 1, '#95a5a6', true); break;
    case 'plato': S(hx - 9, hy - 3, 19, 3, '#f4f4f4'); S(hx - 5, hy - 10, 10, 7, '#c8742c'); R(hx + 4, hy - 9, 4, 2, '#f4f4f4'); R(hx - 3, hy - 9, 3, 1, '#e9a05a', true); break;
    case 'bolsa': S(hx - 4, hy, 10, 12, '#ecf0f1'); R(hx - 2, hy - 3, 6, 3, '#ecf0f1'); R(hx - 3, hy + 3, 8, 1, '#27ae60', true); R(hx - 1, hy - 1, 4, 2, '#f39c12', true); break;
    case 'caja': S(hx - 11, hy - 15, 22, 15, '#c49a6c'); R(hx - 11, hy - 9, 22, 1, '#8d6e46', true); R(hx - 1, hy - 15, 3, 6, '#e8d5b0', true); break;
    case 'botella': S(hx - 3, hy - 16, 6, 13, '#55a868'); S(hx - 1, hy - 20, 3, 4, '#55a868'); R(hx, hy - 14, 1, 8, '#a8e6b4', true); break;
    case 'tacho': S(hx - 10, hy - 22, 20, 22, '#2e7d32'); S(hx - 11, hy - 25, 22, 4, '#1b5e20'); R(hx - 5, hy - 19, 1, 16, '#43a047', true); R(hx + 3, hy - 19, 1, 16, '#43a047', true); break;
    default: if (typeof drawTool2 === 'function') drawTool2(R, S, kind, hx, hy, atk, f);
  }
}

// ---------------------------------------------------------------
//  CHIPI
// ---------------------------------------------------------------
function drawDog(sx, sy, facing, f, moving, sc = 1, accion = null) {
  // Chipi con la hoja de sprites (js/sprites.js); si no cargó, se dibuja por código
  if (typeof drawSpriteDog === 'function' && drawSpriteDog(sx, sy, facing, f, moving, sc, accion)) return;
  const c = CHIPI_COLORES;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing * sc, sc);
  const parts = [];
  const R = (x, y, w, h, col, no) => parts.push({ x, y, w, h, c: col, no });
  const S = (x, y, w, h, col, g) => parts.push({ x, y, w, h, c: col, g, s: true, rc: true });
  const ph = moving ? Math.floor(f / 5) % 2 : 0;
  const wag = Math.floor(f / 6) % 2;
  const bc = !!c.border; // border collie: manto negro, hocico/pecho/patas/punta de la cola blancos
  const dark = bc ? '#0e0d12' : shade(c.cuerpo, 0.75);
  const pata = bc ? c.pecho : c.cuerpo;
  // cola larga y peluda, con punta blanca
  S(-17, -18 - wag * 2, 6, 5, c.cuerpo); S(-20, -15 - wag * 3, 4, 6, c.cuerpo);
  if (bc) R(-20, -11 - wag * 3, 4, 2, c.pecho, true);
  S(-10, -8, 4, ph ? 6 : 8, dark); S(6, -8, 4, ph ? 8 : 6, dark);   // patas de atrás
  if (bc) { R(-10, ph ? -4 : -3, 4, 3, shade(c.pecho, 0.8), true); R(6, ph ? -3 : -4, 4, 3, shade(c.pecho, 0.8), true); }
  S(-12, -17, 22, 10, c.cuerpo);                                    // cuerpo
  R(-11, -16, 18, 1, bc ? '#3a3844' : shade(c.cuerpo, 1.3), true);  // brillo del pelo
  if (bc) { R(-11, -9, 12, 2, '#f4f1ea', true); R(3, -16, 7, 9, c.pecho, true); R(2, -14, 1, 5, c.pecho, true); } // panza y pechera blanca
  else R(-4, -9, 12, 2, c.pecho, true);
  if (c.manchas) { R(-8, -15, 5, 4, c.manchas, true); R(1, -16, 4, 3, c.manchas, true); }
  S(-7, -8, 4, ph ? 8 : 6, bc ? c.pecho : c.cuerpo); S(9, -8, 4, ph ? 6 : 8, pata); // patas de adelante
  if (!bc) { R(-7, -2, 4, 2, c.pecho, true); R(9, -2, 4, 2, c.pecho, true); }
  parts.push({ x: 5, y: -25, w: 12, h: 11, c: c.cuerpo, g: 'cab', s: true, rc: true });
  parts.push({ x: 14, y: -20, w: 7, h: 6, c: c.pecho, g: 'cab', rc: true });
  if (bc) { R(13, -26, 3, 7, c.pecho, true); R(15, -21, 2, 2, c.pecho, true); R(9, -15, 6, 2, c.pecho, true); } // franja blanca en la cara
  R(19, -21, 3, 3, '#111111', true);                                // nariz
  R(10, -22, 3, 3, bc ? '#c98a3a' : '#ffffff', true); R(11, -22, 2, 3, '#111111', true); R(11, -22, 1, 1, '#ffffff', true); // ojo
  if (moving || (f >> 5) % 2) R(16, -15, 3, 3, '#ff7aa2', true);    // lengua
  // orejas semi-paradas (la punta cae hacia adelante)
  S(5, -29, 5, 8, c.oreja); R(9, -29, 2, 2, c.oreja); R(6, -27, 2, 4, '#3d3a46', true);
  R(6, -15, 7, 2, c.collar, true); R(9, -13, 2, 2, '#f1c40f', true); // collar y chapita
  flush(parts);
  ctx.restore();
}

// ---------------------------------------------------------------
//  VEHÍCULOS (escalados para que acompañen a los personajes grandes)
// ---------------------------------------------------------------
// hoja de objetos (js/sprites.js); si no está, todo se dibuja por código como antes
const OBJ = (n, sx, sy, o) => typeof drawObjeto === 'function' && drawObjeto(n, sx, sy, o);
// auto de la hoja según el color pedido
const AUTO_HOJA = { '#c0392b': 'autoRojo', '#2980b9': 'autoAzul', '#16a085': 'autoAzul', '#ecf0f1': 'autoBlanco', '#7f8c8d': 'autoBlanco', '#f1c40f': 'autoRojo' };
function drawCar(sx, sy, facing, color = '#15151c') {
  if (OBJ(AUTO_HOJA[color] || 'autoNegro', sx, sy + 1, { facing })) return;
  const k = 1.5;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  const parts = [], R = partsK(parts, k);
  R(-32, -17, 64, 11, color);
  R(-17, -26, 30, 10, color);
  R(-15, -24, 12, 7, '#4a6580', true); R(-1, -24, 12, 7, '#4a6580', true);
  R(-14, -24, 4, 2, '#8fb3d1', true); R(0, -24, 4, 2, '#8fb3d1', true);
  R(-1, -17, 1, 10, shade(color, 2.2), true);
  R(-32, -11, 64, 2, shade(color, 0.6), true);
  R(30, -14, 3, 4, '#999999'); R(31, -16, 2, 2, '#ffffee', true); R(-33, -16, 2, 3, '#e74c3c', true);
  parts.push({ x: -30, y: -8, r: 9, c: '#111111' }, { x: 30, y: -8, r: 9, c: '#111111' });
  parts.push({ x: -30, y: -8, r: 4, c: '#888888', no: true }, { x: 30, y: -8, r: 4, c: '#888888', no: true });
  flush(parts); ctx.restore();
}

function drawBus(sx, sy, facing, f) {
  if (OBJ('colectivo', sx, sy + 1, { facing })) { txt('60', Math.round(sx) + facing * 70, Math.round(sy) - 67, '#ffd32a', 'center', 8, null); return; }
  const k = 1.35;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  const parts = [], R = partsK(parts, k);
  R(-62, -50, 124, 42, '#f1c40f');
  R(-62, -24, 124, 14, '#16a085', true);
  R(-62, -27, 124, 3, '#c0392b', true);
  for (let i = 0; i < 6; i++) { R(-56 + i * 16, -44, 13, 13, '#2c3e50', true); R(-56 + i * 16, -44, 13, 2, '#5d7f99', true); }
  R(50, -46, 10, 22, '#5b7b9a', true);
  R(36, -40, 10, 30, '#34495e', true);
  R(44, -50, 16, 6, '#111111', true);
  R(-62, -12, 124, 2, '#0e6655', true);
  parts.push({ x: -54, y: -9, r: 10, c: '#111111' }, { x: 49, y: -9, r: 10, c: '#111111' });
  parts.push({ x: -54, y: -9, r: 4, c: '#7f8c8d', no: true }, { x: 49, y: -9, r: 4, c: '#7f8c8d', no: true });
  R(60, -14, 3, 4, '#ffffcc', true);
  flush(parts);
  ctx.restore();
  txt('60', Math.round(sx) + facing * 70, Math.round(sy) - 67, '#ffd32a', 'center', 8, null);
}

function drawMoto(sx, sy, facing, f, riders, o = {}) {
  // hoja de la moto con Juancho y Mariano ya arriba (js/sprites.js)
  if (typeof hayVehiculo === 'function' && hayVehiculo('moto-heroes')) {
    const atras = o.mDir && o.mDir !== facing, a = (f >> 3) % 3;
    let fila = 0, i = (f >> 3) % 4;
    if (!riders || !riders.length) { fila = 7; i = 0; }
    else if (o.herido) { fila = 6; i = a; }
    else if (o.mAtk) { fila = atras ? 3 : 2; i = a; }
    else if (o.mSpit) { fila = atras ? 4 : 5; i = a; }
    else if (o.jSpit) { fila = 5; i = a; }
    else if (o.jAtk) { fila = 1; i = a; }
    drawVehiculo('moto-heroes', fila, i, sx, sy + 1, facing, { flash: o.flash });
    return;
  }
  const k = 1.5;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  const spin = Math.floor(f / 3) % 2;
  const wheels = [{ x: -21, y: -10, r: 10, c: '#111111' }, { x: 24, y: -10, r: 10, c: '#111111' },
    { x: -21, y: -10, r: 4, c: spin ? '#bdc3c7' : '#7f8c8d', no: true }, { x: 24, y: -10, r: 4, c: spin ? '#bdc3c7' : '#7f8c8d', no: true }];
  flush(wheels);
  ctx.restore();
  if (riders) {
    // Mariano atrás, Juancho maneja
    // o.mAtk: Mariano pega con la máquina (o.mDir: hacia dónde), o.jAtk: Juancho tira un tijeretazo
    // o.mSpit / o.jSpit: escupen (se inclinan hacia adelante)
    if (riders.includes('mariano')) drawPerson(sx - facing * 14, sy - 6, (o.mAtk || o.mSpit) ? (o.mDir || facing) : facing, LOOKS.mariano, o.mSpit ? 'spit' : 'ride', f, { tool: o.mAtk ? 'maquina' : null, toolAttack: !!o.mAtk, flash: o.flash, herido: o.herido, montado: true });
    if (riders.includes('juancho')) drawPerson(sx + facing * 2, sy - 6, facing, LOOKS.juancho, o.jSpit ? 'spit' : 'ride', f, { tool: o.jAtk ? 'tijeras' : null, toolAttack: !!o.jAtk, flash: o.flash, herido: o.herido, montado: true });
  }
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  const parts = [], R = partsK(parts, k);
  R(-18, -12, 12, 3, '#aaaaaa');
  R(-10, -17, 22, 8, '#c0392b');
  R(-4, -21, 12, 5, '#e74c3c');
  R(-3, -21, 8, 1, '#ff8a80', true);
  R(-13, -20, 12, 3, '#111111');
  R(12, -26, 2, 12, '#999999'); R(9, -27, 7, 2, '#999999');
  R(15, -20, 4, 4, '#ffffcc');
  flush(parts);
  ctx.restore();
}

// ---------------------------------------------------------------
//  OBJETOS, ITEMS Y EFECTOS
// ---------------------------------------------------------------
const ITEM_HOJA = { coca: 'lata', plato: 'plato', foto: 'foto', naranja: 'naranja', remedio: 'botiquin', collar: 'collar', cafe: 'cafe', hueso: 'hueso' };
function drawItem(kind, sx, sy, f) {
  if (ITEM_HOJA[kind] && OBJ(ITEM_HOJA[kind], sx, sy - 2 - Math.round(Math.sin(f * 0.1) * 1.5))) {
    if (kind === 'foto' && (f >> 3) % 3 === 0) { rect(sx + 7, sy - 18, 1, 3, '#ffffff'); rect(sx + 6, sy - 17, 3, 1, '#ffffff'); }
    return;
  }
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy - 3 - Math.round(Math.sin(f * 0.1) * 1.5)));
  const parts = [], R = (x, y, w, h, c, no) => parts.push({ x, y, w, h, c, no });
  switch (kind) {
    case 'coca': R(-3, -10, 7, 10, '#d0021b'); R(-3, -7, 7, 2, '#ffffff', true); R(-2, -11, 5, 1, '#cccccc'); R(-2, -3, 1, 2, '#ff6b6b', true); break;
    case 'plato': R(-7, -3, 14, 3, '#f4f4f4'); R(-5, -4, 10, 1, '#dfe6e9', true); R(-4, -9, 8, 5, '#c8742c'); R(3, -8, 3, 2, '#f4f4f4'); R(-3, -8, 2, 1, '#e9a05a', true); break;
    case 'foto': R(-6, -13, 12, 13, '#fdfdfd'); R(-5, -12, 10, 8, '#7ec8e3', true); R(-4, -7, 6, 2, CHIPI_COLORES.cuerpo, true); R(1, -9, 3, 3, CHIPI_COLORES.cuerpo, true); break;
    case 'naranja': parts.push({ x: 0, y: -3, r: 3, c: '#f39c12' }); R(0, -7, 1, 2, '#27ae60', true); break;
    case 'remedio': R(-5, -7, 10, 7, '#f4f4f4'); R(-5, -7, 10, 2, '#2c5fa8', true); R(-1, -4, 2, 3, '#e74c3c', true); break;
    case 'collar': parts.push({ x: 0, y: -5, r: 5, c: CHIPI_COLORES.collar }); parts.push({ x: 0, y: -5, r: 3, c: '#000000', no: true }); R(-1, -1, 3, 3, '#f6c90e'); break;
    case 'cafe': // cafecito en taza blanca, con plato
      R(-6, -1, 12, 2, '#f4f4f4'); R(-4, -8, 8, 7, '#f4f4f4'); R(-3, -8, 6, 2, '#5d3a1a', true); R(4, -6, 2, 3, '#f4f4f4');
      R(-4, -3, 8, 1, '#d9d9d0', true);
      break;
    case 'hueso': R(-6, -5, 12, 3, '#f5ecd7'); R(-8, -7, 3, 3, '#f5ecd7'); R(-8, -3, 3, 3, '#f5ecd7'); R(5, -7, 3, 3, '#f5ecd7'); R(5, -3, 3, 3, '#f5ecd7'); break;
  }
  flush(parts);
  if (kind === 'cafe') { const k = (f >> 3) % 3; rect(-2 + k, -12, 1, 3, 'rgba(255,255,255,0.7)'); rect(1 - k, -14, 1, 3, 'rgba(255,255,255,0.5)'); }
  if (kind === 'foto' && (f >> 3) % 3 === 0) { rect(7, -15, 1, 3, '#ffffff'); rect(6, -14, 3, 1, '#ffffff'); }
  ctx.restore();
}

function drawThrowable(kind, sx, sy) {
  if (OBJ(kind, sx, sy)) return; // caja, tacho, botella
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
  const parts = [], R = partsK(parts, 1.4);
  switch (kind) {
    case 'caja': R(-9, -13, 18, 13, '#c49a6c'); R(-9, -8, 18, 1, '#8d6e46', true); R(-1, -13, 2, 5, '#e8d5b0', true); break;
    case 'tacho': R(-7, -17, 14, 17, '#2e7d32'); R(-8, -19, 16, 3, '#1b5e20'); R(-4, -14, 1, 11, '#43a047', true); R(2, -14, 1, 11, '#43a047', true); break;
    case 'botella': R(-2, -11, 5, 11, '#55a868'); R(-1, -14, 3, 3, '#55a868'); R(0, -9, 1, 6, '#a8e6b4', true); break;
  }
  flush(parts); ctx.restore();
}

function drawBreakable(kind, broken, sx, sy, f) {
  const n = (kind === 'dispenser' ? 'expendedora' : kind) + (broken ? 'Rota' : '');
  if (OBJ(n, sx, sy)) return;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
  const parts = [], R = partsK(parts, 1.5);
  if (kind === 'heladera') {
    R(-10, -36, 20, 36, '#ecf0f1');
    R(-10, -36, 20, 6, '#d0021b');
    R(-6, -34, 12, 2, '#ffffff', true);
    if (!broken) {
      R(-8, -29, 16, 25, '#a6d8ef', true);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) R(-7 + i * 4, -27 + r * 8, 2, 6, r === 1 ? '#27ae60' : '#d0021b', true);
      R(-6, -28, 1, 22, '#ffffff', true);
    } else {
      R(-8, -29, 16, 25, '#1e272e', true);
      R(-7, -27, 4, 2, '#a6d8ef', true); R(3, -15, 3, 2, '#a6d8ef', true);
    }
  } else if (kind === 'dispenser') {
    R(-9, -34, 18, 34, '#d0021b'); R(-7, -30, 14, 8, '#ffffff', true); R(-5, -28, 10, 1, '#d0021b', true); R(-5, -26, 10, 1, '#d0021b', true);
    R(-4, -18, 8, 8, broken ? '#2d3436' : '#111111', true); R(-6, -6, 12, 2, '#7f8c8d', true);
  }
  flush(parts); ctx.restore();
}

function drawCart(sx, sy, facing, stock) {
  if (OBJ(stock > 0 ? 'carroLleno' : 'carro', sx, sy, { facing })) return;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  const k = 1.4, parts = [], R = partsK(parts, k);
  R(-12, -8, 2, 10, '#555555');
  R(-12, -30, 26, 22, '#7f8c8d');
  R(-11, -38, 10, 9, '#c49a6c'); R(1, -36, 12, 7, '#d6b38a'); R(-6, -44, 9, 7, '#b5884f');
  if (stock > 0) { R(8, -44, 3, 8, '#55a868'); R(4, -42, 3, 6, '#3498db'); }
  for (let i = 0; i < 4; i++) R(-11, -26 + i * 5, 24, 1, '#636e72', true);
  R(14, -26, 6, 2, '#555555');
  parts.push({ x: -8, y: -5, r: 6, c: '#111111' }, { x: 11, y: -5, r: 6, c: '#111111' });
  flush(parts); ctx.restore();
}

function drawProp(kind, sx, sy, f) {
  if (sx < -80 || sx > W + 80) return;
  if (kind === 'arbol' || kind === 'farol' || kind === 'parada' || kind === 'palmera' || kind === 'valla' || kind === 'atril') { if (OBJ(kind, sx, sy)) return; }
  if (kind === 'conos' && OBJ('barreraConos', sx, sy)) return;
  if (kind === 'arana' && OBJ('arana', sx, 0, { arriba: true })) return;
  if (kind === 'arbol') {
    rect(sx - 3, sy - 62, 6, 62, '#5d4037'); rect(sx - 1, sy - 62, 1, 62, '#795548');
    rect(sx - 6, sy - 3, 12, 3, '#3e2723');
    const blobs = [[0, -78, 15], [-12, -70, 11], [12, -70, 11], [-6, -88, 10], [8, -86, 10]];
    for (const [x, y, r] of blobs) { ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(sx + x, sy + y, r + 1, 0, 7); ctx.fill(); }
    for (const [x, y, r] of blobs) { ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.arc(sx + x, sy + y, r, 0, 7); ctx.fill(); }
    for (const [x, y, r] of blobs) { ctx.fillStyle = '#43a047'; ctx.beginPath(); ctx.arc(sx + x - 2, sy + y - 2, r * 0.6, 0, 7); ctx.fill(); }
  } else if (kind === 'farol') {
    rect(sx - 2, sy - 86, 4, 86, OUTLINE); rect(sx - 1, sy - 86, 2, 86, '#34495e');
    rect(sx - 1, sy - 88, 14, 3, '#34495e'); rect(sx + 8, sy - 86, 8, 4, '#2c3e50'); rect(sx + 9, sy - 82, 6, 2, '#f9e79f');
    rect(sx - 4, sy - 4, 8, 4, '#2c3e50');
  } else if (kind === 'moto') {
    drawMoto(sx, sy, -1, 0, null);
  } else if (kind === 'parada') {
    rect(sx - 1, sy - 60, 3, 60, '#7f8c8d'); rect(sx - 8, sy - 72, 18, 14, OUTLINE); rect(sx - 7, sy - 71, 16, 12, '#2980b9');
    txt('60', sx + 1, sy - 69, '#ffffff', 'center', 8, null);
  } else if (typeof drawProp2 === 'function') drawProp2(kind, sx, sy, f);
}

// proyectiles con la hoja: [objeto, cómo se mueve] (gira = da vueltas, voltea = se da vuelta de a ratos)
const PROY_HOJA = { cig: ['cigarrillo'], cigRain: ['cigarrillo', 'vertical'], pelota: ['pelota', 'gira'], diego: ['pelota', 'gira'],
  laptop: ['laptop', 'voltea'], cono: ['cono', 'gira'], curso: ['libro', 'voltea'], boleta: ['papel', 'voltea'], bala: ['bala'],
  valija: ['valija', 'gira'], billete: ['billete', 'voltea'], tablet: ['tablet', 'gira'], pastilla: ['pastilla', 'gira'] };
function drawProjectile(p, sx, sy, f) {
  const d = sign(p.vx) || 1;
  const ph = PROY_HOJA[p.kind];
  if (ph) {
    if (p.kind === 'diego') { ctx.fillStyle = 'rgba(255,220,80,0.35)'; ctx.beginPath(); ctx.arc(sx, sy - 4, 8, 0, 7); ctx.fill(); }
    const m = ph[1];
    const rot = m === 'vertical' ? Math.PI / 2 : m === 'gira' ? d * ((f >> 2) % 4) * Math.PI / 2 : 0;
    const facing = m === 'voltea' && (f >> 2) % 2 ? -d : d;
    if (OBJ(ph[0], sx, sy - 4, { centro: true, rot, facing })) return;
  }
  switch (p.kind) {
    case 'cig': case 'cigRain': {
      const vert = p.kind === 'cigRain';
      if (vert) { rect(sx - 1, sy - 6, 3, 8, OUTLINE); rect(sx, sy - 5, 1, 5, '#ffffff'); rect(sx, sy, 1, 1, '#ff6a00'); }
      else { rect(sx - 4, sy - 2, 9, 3, OUTLINE); rect(sx - 3, sy - 1, 6, 1, '#ffffff'); rect(sx + 2 * d, sy - 1, 2, 1, (f >> 1) % 2 ? '#ff6a00' : '#ffd32a'); }
      break;
    }
    case 'pelota': case 'diego': {
      if (p.kind === 'diego') { ctx.fillStyle = 'rgba(255,220,80,0.35)'; ctx.beginPath(); ctx.arc(sx, sy - 4, 8, 0, 7); ctx.fill(); }
      ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(sx, sy - 4, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy - 4, 4, 0, 7); ctx.fill();
      const k = (f >> 2) % 2;
      rect(sx - 1 + k, sy - 5, 2, 2, '#111111'); rect(sx - 3, sy - 3 - k, 1, 1, '#111111'); rect(sx + 2, sy - 2 + k, 1, 1, '#111111');
      break;
    }
    case 'laptop': {
      const open = (f >> 2) % 2;
      rect(sx - 6, sy - 5, 12, open ? 8 : 4, OUTLINE); rect(sx - 5, sy - 4, 10, open ? 6 : 2, '#95a5a6');
      if (open) rect(sx - 4, sy - 3, 8, 3, '#2980b9');
      break;
    }
    case 'cono': { // cono de tránsito girando
      const up = ((f >> 3) % 2) === 0;
      ctx.save(); ctx.translate(Math.round(sx), Math.round(sy - 4)); if (!up) ctx.rotate(d * Math.PI / 2);
      const parts = [];
      parts.push({ x: -5, y: 4, w: 11, h: 2, c: '#e8590c' });
      parts.push({ x: -4, y: 0, w: 9, h: 4, c: '#ff7f27' }); parts.push({ x: -3, y: -4, w: 7, h: 4, c: '#ff7f27' }); parts.push({ x: -2, y: -8, w: 5, h: 4, c: '#ff7f27' });
      parts.push({ x: -3, y: -3, w: 7, h: 2, c: '#ffffff', no: true }); parts.push({ x: -2, y: -7, w: 5, h: 1, c: '#ffffff', no: true });
      flush(parts); ctx.restore();
      break;
    }
    case 'curso': {
      const w = (f >> 2) % 2 ? 10 : 6;
      rect(sx - w / 2 - 1, sy - 8, w + 2, 9, OUTLINE); rect(sx - w / 2, sy - 7, w, 7, '#8e44ad');
      rect(sx - 1, sy - 6, 2, 5, '#f6c90e');
      break;
    }
    case 'obj': drawThrowable(p.obj, sx, sy + 6); break;
    default: if (typeof drawProjectile2 === 'function') drawProjectile2(p, sx, sy, f, d);
  }
}

function drawHeart(x, y, c = '#ff4d6d', s = 1) {
  const rows = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
  ctx.fillStyle = c;
  rows.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === 'X') ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); });
}
function drawPaw(x, y, c = '#f5e6cc') {
  ctx.fillStyle = c;
  ctx.fillRect(x + 1, y + 3, 4, 3); ctx.fillRect(x, y + 1, 1, 2); ctx.fillRect(x + 2, y, 1, 2); ctx.fillRect(x + 4, y, 1, 2); ctx.fillRect(x + 6, y + 1, 1, 2);
}
function drawShadow(sx, y, w) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(Math.round(sx), Math.round(y), w, 3, 0, 0, Math.PI * 2); ctx.fill(); }

function drawBubble(x, y, text, col = '#111111', bg = '#ffffff') {
  const lines = wrapText(text, 16);
  const w = Math.max(...lines.map((l) => l.length)) * 8 + 8, h = lines.length * 10 + 5;
  const bx = Math.round(clamp(x - w / 2, 2, W - w - 2));
  let by = Math.round(y - h - 6);
  if (by < 36) by = 36;
  rect(bx - 1, by - 1, w + 2, h + 2, OUTLINE);
  rect(bx, by, w, h, bg);
  const tx = clamp(Math.round(x), bx + 3, bx + w - 7);
  rect(tx, by + h, 4, 2, bg); rect(tx + 1, by + h + 2, 2, 2, bg);
  lines.forEach((l, i) => txt(l, bx + 4, by + 4 + i * 10, col, 'left', 8, null));
}

// Cartel «QUERER SER MILLONARIO»
function drawMillonarioLogo(cx, cy, scale = 1, t = 0) {
  const w = 240 * scale, h = 70 * scale;
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
  rect(x - 2, y - 2, w + 4, h + 4, OUTLINE);
  rect(x, y, w, h, '#1a1a2e');
  rect(x + 3, y + 3, w - 6, h - 6, (t >> 3) % 2 ? '#f6c90e' : '#e1a800');
  rect(x + 5, y + 5, w - 10, h - 10, '#1a1a2e');
  for (let i = 0; i < 6; i++) { const k = ((t >> 2) + i) % 6; rect(x + 8 + i * ((w - 20) / 5), y + 7, 4, 4, k < 3 ? '#f6c90e' : '#5f4b00'); rect(x + 8 + i * ((w - 20) / 5), y + h - 11, 4, 4, k >= 3 ? '#f6c90e' : '#5f4b00'); }
  const big = scale >= 1 ? 16 : 8;
  txt('QUERER SER', cx, y + 14 * scale, '#ffffff', 'center', big, '#c0392b');
  txt('MILLONARIO', cx, y + 32 * scale, '#f6c90e', 'center', big, '#7a5200');
  if (scale >= 1) txt('APRENDE A SER TU PROPIO JEFE', cx, y + 52, '#9fe6a0', 'center', 8, null);
}

// ---------------------------------------------------------------
//  FONDOS: cielo, skyline, fachadas porteñas, vereda y calle
// ---------------------------------------------------------------
const SKY_DAY = ['#4a78c2', '#5f8bd0', '#79a0dc', '#97b7e6', '#b8cdee', '#f2dcb4'];
function drawSky(colors = SKY_DAY) {
  const bh = Math.ceil(110 / colors.length);
  colors.forEach((c, i) => rect(0, i * bh, W, bh + 1, c));
}
const _skyline = (() => {
  const r = mulberry(7), arr = [];
  let x = -40;
  while (x < 2400) { const w = 22 + Math.floor(r() * 40), h = 30 + Math.floor(r() * 64); arr.push({ x, w, h, c: r() < 0.5 ? '#6b7fa8' : '#5d6f96' }); x += w + Math.floor(r() * 6); }
  return arr;
})();
function drawSkyline(camX) {
  const span = 2440, off = (camX * 0.25) % span; // se repite para recorridos largos
  for (const b0 of _skyline) for (const rep of [0, span]) {
    const b = b0, sx = Math.round(b.x - off + rep);
    if (sx > W || sx + b.w < 0) continue;
    const top = 104 - b.h;
    rect(sx, top, b.w, GY - top, b.c);
    ctx.fillStyle = '#8ea2c8';
    for (let wy = top + 4; wy < GY - 10; wy += 6) for (let wx = sx + 3; wx < sx + b.w - 3; wx += 5) if (((wx * 7 + wy * 13) & 7) < 3) ctx.fillRect(wx, wy, 2, 3);
  }
}
function balcon(x, y, wall) {
  rect(x - 2, y - 2, 16, 22, shade(wall, 0.55));
  rect(x, y, 12, 18, '#2c3e50');
  rect(x, y, 12, 7, '#7a5a3a');
  ctx.fillStyle = '#5e4229'; for (let i = 1; i < 7; i += 2) ctx.fillRect(x, y + i, 12, 1);
  rect(x + 1, y + 8, 4, 9, '#4a6a8a');
  rect(x - 4, y + 11, 20, 1, '#1e272e'); rect(x - 4, y + 16, 20, 2, '#1e272e');
  ctx.fillStyle = '#1e272e'; for (let i = 0; i < 20; i += 3) ctx.fillRect(x - 4 + i, y + 12, 1, 4);
}
function awning(x, y, w, c1, c2) {
  for (let i = 0; i < w; i += 6) rect(x + i, y, Math.min(6, w - i), 7, (i / 6) % 2 ? c2 : c1);
  ctx.fillStyle = c1; for (let i = 0; i < w; i += 6) ctx.fillRect(x + i, y + 7, 3, 2);
}
function signBoard(x, y, w, h, bg, fg, text, sh = null) {
  rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, bg);
  txt(text, x + w / 2, y + Math.floor((h - 8) / 2), fg, 'center', 8, sh);
}
function drawFacade(fc, camX, f) {
  const x = Math.round(fc.x - camX), w = fc.w, top = fc.top, wall = fc.wall || '#e8a3a3';
  if (x > W || x + w < 0 || fc.type === 'plaza' || fc.open) return;
  rect(x, top, w, GY - top, wall);
  rect(x, top, w, 4, shade(wall, 0.7)); rect(x, top + 4, w, 1, shade(wall, 1.15));
  rect(x, top, 2, GY - top, shade(wall, 0.8)); rect(x + w - 2, top, 2, GY - top, shade(wall, 0.8));
  const sinBalcon = fc.type === 'cabildo' || fc.type === 'catedral' || fc.type === 'casarosada' || fc.type === 'ministerio' || fc.sinBalcon;
  if (!sinBalcon) for (let wy = top + 10; wy + 20 <= 72; wy += 26) for (let wx = x + 12; wx + 14 <= x + w - 8; wx += 28) balcon(wx, wy, wall);
  rect(x, 74, w, 2, shade(wall, 0.75));
  const glass = (gx, gy, gw, gh, c = '#9fd3e6') => { rect(gx - 1, gy - 1, gw + 2, gh + 2, '#2d3436'); rect(gx, gy, gw, gh, c); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 6; i < gw - 2; i += 22) ctx.fillRect(gx + i, gy + 1, 2, gh - 2); };
  const door = (dx, c = '#5d3a1a') => { rect(dx - 1, 89, 20, 37, OUTLINE); rect(dx, 90, 18, 36, c); rect(dx + 3, 93, 12, 16, '#9fd3e6'); rect(dx + 14, 110, 2, 3, '#f6c90e'); };
  switch (fc.type) {
    case 'salon': {
      rect(x + 4, 77, w - 8, 12, '#111111');
      rect(x + 5, 78, w - 10, 1, '#d4a017'); rect(x + 5, 87, w - 10, 1, '#d4a017');
      txt('EL SALÓN DEL SIR', x + w / 2, 79, '#f6c90e', 'center', 8, '#7a1f1f');
      glass(x + 8, 92, w - 48, 32);
      rect(x + 20, 108, 14, 6, '#c0392b'); rect(x + 22, 100, 4, 10, '#c0392b'); rect(x + 26, 114, 2, 8, '#7f8c8d'); rect(x + 20, 121, 14, 2, '#7f8c8d');
      rect(x + 48, 108, 14, 6, '#c0392b'); rect(x + 50, 100, 4, 10, '#c0392b'); rect(x + 54, 114, 2, 8, '#7f8c8d'); rect(x + 48, 121, 14, 2, '#7f8c8d');
      rect(x + 70, 96, 22, 14, '#dfe6e9'); rect(x + 71, 97, 20, 12, '#b2dfee');
      door(x + w - 38);
      const px = x + w - 13;
      rect(px - 1, 88, 7, 3, '#bdc3c7'); rect(px, 91, 5, 22, '#ffffff');
      for (let r = 0; r < 22; r++) { const k = (r + Math.floor(f / 4)) % 6; if (k < 2) rect(px, 91 + r, 5, 1, '#e74c3c'); else if (k >= 4) rect(px, 91 + r, 5, 1, '#2e86de'); }
      rect(px - 1, 113, 7, 3, '#bdc3c7');
      break;
    }
    case 'kiosco': {
      signBoard(x + 6, 78, w - 12, 10, '#f1c40f', '#c0392b', 'KIOSCO');
      glass(x + 8, 92, w - 36, 20, '#ffeaa7');
      const cols = ['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22'];
      for (let i = 0; i < (w - 40) / 6; i++) for (let j = 0; j < 3; j++) rect(x + 11 + i * 6, 95 + j * 5, 4, 3, cols[(i + j) % 5]);
      rect(x + 8, 113, w - 36, 13, '#636e72');
      door(x + w - 25, '#4b3621');
      break;
    }
    case 'almacen': {
      signBoard(x + 8, 77, w - 16, 10, '#27ae60', '#ffffff', 'ALMACÉN');
      awning(x + 4, 89, w - 8, '#27ae60', '#ecf0f1');
      glass(x + 8, 99, w - 40, 25, '#f5deb3');
      for (let i = 0; i < (w - 44) / 7; i++) { rect(x + 11 + i * 7, 104, 5, 7, ['#e74c3c', '#f1c40f', '#3498db'][i % 3]); rect(x + 11 + i * 7, 114, 5, 7, ['#8e44ad', '#ecf0f1', '#e67e22'][i % 3]); }
      door(x + w - 28);
      break;
    }
    case 'cafe': {
      signBoard(x + 10, 77, w - 20, 10, '#4e342e', '#ffe0b2', 'CAFÉ BAR');
      awning(x + 4, 89, w - 8, '#c0392b', '#ecf0f1');
      glass(x + 8, 99, w - 40, 25, '#6d4c41');
      for (let i = 0; i < 3; i++) { rect(x + 16 + i * 26, 112, 12, 2, '#d7ccc8'); rect(x + 21 + i * 26, 114, 2, 8, '#d7ccc8'); }
      door(x + w - 28, '#3e2723');
      break;
    }
    case 'academia': {
      signBoard(x + 4, 77, w - 8, 10, '#4a235a', '#f6c90e', 'TRADING VIP');
      glass(x + 8, 91, w - 38, 33, '#34495e');
      txt('$', x + 22, 98, '#2ecc71', 'center', 16, null); txt('$', x + 52, 104, '#2ecc71', 'center', 16, null);
      rect(x + 62, 96, 16, 20, '#ecf0f1'); rect(x + 64, 99, 12, 2, '#c0392b'); rect(x + 64, 103, 12, 1, '#2d3436'); rect(x + 64, 106, 9, 1, '#2d3436'); rect(x + 64, 110, 12, 3, '#f6c90e');
      door(x + w - 26, '#2c3e50');
      break;
    }
    case 'financiera': {
      signBoard(x + 4, 77, w - 8, 10, '#1b2631', '#ffffff', 'FINANCIERA');
      glass(x + 8, 91, w - 38, 33, '#566573');
      txt('$', x + 30, 100, '#f6c90e', 'center', 16, null);
      door(x + w - 26, '#17202a');
      break;
    }
    case 'persiana': {
      rect(x + 6, 80, w - 12, 46, '#95a5a6');
      ctx.fillStyle = '#7f8c8d'; for (let yy = 82; yy < 126; yy += 3) ctx.fillRect(x + 6, yy, w - 12, 1);
      rect(x + 14, 112, 18, 8, '#e84393'); rect(x + 30, 108, 14, 6, '#00cec9'); rect(x + 60, 114, 16, 6, '#fdcb6e');
      signBoard(x + w / 2 - 42, 92, 84, 11, '#ecf0f1', '#c0392b', 'SE ALQUILA');
      break;
    }
    case 'edificio': {
      rect(x + w / 2 - 13, 83, 26, 43, shade(wall, 0.6));
      rect(x + w / 2 - 11, 86, 22, 40, '#3e2723'); rect(x + w / 2 - 8, 89, 16, 22, '#9fd3e6');
      rect(x + w / 2 + 14, 100, 4, 7, '#95a5a6');
      glass(x + 8, 92, 22, 22, '#2c3e50'); glass(x + w - 30, 92, 22, 22, '#2c3e50');
      ctx.fillStyle = '#1e272e'; for (let i = 0; i < 22; i += 4) { ctx.fillRect(x + 8 + i, 92, 1, 22); ctx.fillRect(x + w - 30 + i, 92, 1, 22); }
      break;
    }
    case 'verduleria': {
      signBoard(x + 6, 77, w - 12, 10, '#1e8449', '#ffffff', 'VERDULERÍA');
      awning(x + 4, 89, w - 8, '#1e8449', '#f9e79f');
      glass(x + 8, 99, w - 40, 14, '#a3d977');
      for (let i = 0; i < 4; i++) {
        const cx = x + 8 + i * 18; rect(cx, 114, 16, 12, '#8d6e46');
        for (let j = 0; j < 3; j++) rect(cx + 2 + j * 5, 111, 4, 4, ['#f39c12', '#e74c3c', '#f1c40f', '#27ae60'][i]);
      }
      door(x + w - 28);
      break;
    }
    case 'farmacia': {
      signBoard(x + 6, 77, w - 12, 10, '#ffffff', '#16a085', 'FARMACIA');
      rect(x + w - 16, 92, 10, 10, '#16a085'); rect(x + w - 13, 93, 4, 8, '#ffffff'); rect(x + w - 15, 95, 8, 4, '#ffffff');
      glass(x + 8, 92, w - 44, 32);
      door(x + w - 28, '#2c3e50');
      break;
    }
    case 'pizzeria': {
      signBoard(x + 8, 77, w - 16, 10, '#b03a2e', '#ffffff', 'PIZZERÍA');
      glass(x + 8, 92, w - 40, 32, '#5d4037');
      ctx.fillStyle = '#f39c12'; ctx.beginPath(); ctx.arc(x + 30, 108, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0392b'; for (const [a, b] of [[-4, -3], [3, 2], [-2, 5], [5, -4]]) ctx.fillRect(x + 30 + a, 108 + b, 3, 3);
      door(x + w - 28);
      break;
    }
    default: if (typeof drawFacade2 === 'function') drawFacade2(fc, x, w, top, wall, glass, door, f);
  }
}
function drawStreet(camX) {
  rect(0, GY, W, 52, '#c9b8a6');
  ctx.fillStyle = '#b3a291';
  for (const yy of [GY, 136, 148, 162]) ctx.fillRect(0, yy, W, 1);
  const off = Math.floor(camX) % 20;
  for (let x = -off; x < W; x += 20) { ctx.fillRect(x, GY, 1, 10); ctx.fillRect(x + 10, 136, 1, 12); ctx.fillRect(x, 148, 1, 14); ctx.fillRect(x + 10, 162, 1, 16); }
  rect(0, 178, W, 3, '#e5e5e5'); rect(0, 181, W, 2, '#7f8c8d');
  rect(0, 183, W, 41, '#3d3d46');
  ctx.fillStyle = '#34343c'; for (let x = -(Math.floor(camX * 1) % 37); x < W; x += 37) ctx.fillRect(x, 192, 6, 1);
  ctx.fillStyle = '#d8d8d8';
  const o2 = Math.floor(camX) % 40;
  for (let x = -o2; x < W; x += 40) ctx.fillRect(x, 205, 20, 2);
}
function drawBackground(level, camX, f) {
  if (level.drawBg) { level.drawBg(camX, f); return; }
  drawSky(level.sky || SKY_DAY);
  drawSkyline(camX);
  for (const fc of level.facades) drawFacade(fc, camX, f);
  drawStreet(camX);
}

// Obelisco (pantalla de título)
function drawObelisco(cx, base, h) {
  if (OBJ('obelisco', cx, base, { alto: h + 10 })) return;
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.moveTo(cx - 9, base); ctx.lineTo(cx - 5, base - h); ctx.lineTo(cx, base - h - 10); ctx.lineTo(cx + 5, base - h); ctx.lineTo(cx + 9, base); ctx.fill();
  ctx.fillStyle = '#c9c3b5'; ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h - 10); ctx.lineTo(cx + 5, base - h); ctx.lineTo(cx + 9, base); ctx.fill();
  rect(cx - 1, base - h + 6, 2, 3, '#2c3e50');
}
