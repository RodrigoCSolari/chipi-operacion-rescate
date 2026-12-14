'use strict';
// =============================================================
//  Sprites de los protagonistas (hojas generadas con IA y procesadas con tools/sprites/procesar.js).
//  drawPerson() los usa cuando el "look" tiene `sprite`; si una pose no tiene cuadro
//  (ir en la moto, escupir, sentarse) se sigue dibujando por código. Para cargar objetos
//  se usan las filas 8 y 9 (un brazo arriba) con el objeto dibujado sobre la palma.
// =============================================================
const SPRITES = {};
if (typeof SPRITES_DATA !== 'undefined' && typeof Image !== 'undefined') {
  for (const [n, d] of Object.entries(SPRITES_DATA)) {
    const s = (SPRITES[n] = { filas: d.filas, img: new Image(), club: null });
    s.img.src = 'assets/sprites/' + n + '.png';
    if (d.club) { s.club = new Image(); s.club.src = 'assets/sprites/' + n + '-club.png'; }
  }
}

// Objetos, vehículos y escenografía (hoja fuente/objetos.png → assets/sprites/objetos.png)
const OBJ_IMG = typeof Image !== 'undefined' && typeof OBJETOS_DATA !== 'undefined' && Object.keys(OBJETOS_DATA).length ? new Image() : null;
if (OBJ_IMG) OBJ_IMG.src = 'assets/sprites/objetos.png';
// Dibuja el objeto n con la base (centro de abajo) en sx, sy. Devuelve false si no hay hoja (y se dibuja por código).
//   o.facing: 1 como en la hoja, -1 espejado · o.centro: sx, sy es el centro · o.arriba: sy es el borde de arriba
//   o.rot: giro en radianes · o.escala · o.alto: alto final en píxeles · o.alpha · o.flash
function drawObjeto(n, sx, sy, o = {}) {
  const r = OBJ_IMG && OBJETOS_DATA[n];
  if (!r || !OBJ_IMG.complete || !OBJ_IMG.naturalWidth) return false;
  const k = o.alto ? o.alto / r.h : o.escala || 1;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.facing || 1) * k, k);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.4)';
  const y = o.centro ? -r.h / 2 : o.arriba ? 0 : -r.h;
  ctx.drawImage(OBJ_IMG, r.x, r.y, r.w, r.h, -Math.round(r.w / 2), Math.round(y), r.w, r.h);
  ctx.restore();
  return true;
}

// Filas de la hoja: 0 parado · 1 caminar · 2 piña · 3 patada · 4 arma · 5 salto · 6 golpe y caída · 7 festejo
//                   8 cargar parado · 9 cargar caminando
// El salto cambia según cómo salió cada hoja: [fila, cuadro]
const SPRITE_SALTO = {
  juancho: { jump: [5, 1], jumpkick: [5, 3] },
  mariano: { jump: [5, 1], jumpkick: [5, 3] },
};
// Dónde va el objeto que cargan, respecto de la cabeza: [adelante, abajo] en píxeles (sobre la palma)
const SPRITE_MANO_CARGA = { juancho: [13, 4], mariano: [18, 6] };
// Enemigos y demás personajes: qué cuadro usa cada pose.
//   [fila, cuadro]  · [fila, 'ciclo', cuadros por imagen] · [fila, 'ult'] (último de la fila)
// Las poses que no están en el mapa usan 'idle', así nunca vuelve el dibujo viejo.
const SPRITE_MAPAS = {
  // filas: parado · caminar · laptop y gestos · pulgares · tirar la laptop · golpe y caída · festejo
  vendedor: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 1], punch2: [2, 1], push: [2, 1],
    windup: [4, 0], weapon: [4, 2], kick: [3, 0], hurt: [5, 'ciclo', 8, 2], down: [5, 'ult'],
    cheer: [6, 'ciclo', 12], wave: [2, 3],
  },
  // filas: parado · caminar · piña · patada · especial · salto · golpe y caída · burla
  estafador: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 2], windup: [4, 0], weapon: [4, 2], jump: [5, 1], jumpkick: [5, 3],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
  patovica: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 1], punch2: [2, 2], push: [2, 2],
    kick: [3, 2], windup: [4, 0], weapon: [4, 2], jump: [5, 1], jumpkick: [5, 1],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
  // el cono que tira lo dibuja el juego: el cuadro del tiro es el del medio (sin cono)
  transito: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 2], windup: [4, 0], weapon: [4, 1], jump: [5, 1], jumpkick: [5, 1],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 2],
  },
  // Gurú: fila 4 embestida (pose 'dash'), fila 5 tirar cursos y patada voladora.
  // Los cursos que vuelan los dibuja el juego: al soltar usa la piña (mano vacía).
  guru: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 1], windup: [5, 0], weapon: [2, 2], dash: [4, 'ciclo', 5], jump: [5, 3], jumpkick: [5, 4],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
  // filas: parado · caminar · piña · patada · especial · salto · golpe y caída · burla
  politico: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 1], windup: [4, 0], weapon: [4, 1], jump: [5, 1], jumpkick: [5, 2],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 0],
  },
  funcionario: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 1], windup: [4, 0], weapon: [4, 1], jump: [5, 1], jumpkick: [5, 2],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 0],
  },
  // operador: la burla es hablar por teléfono (pide refuerzos); el especial es una barrida
  operador: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
    kick: [3, 1], windup: [2, 0], weapon: [4, 1], jump: [5, 1], jumpkick: [4, 1],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
  // guardaespaldas: la patada es el empujón con las palmas; antes de pegar levanta los brazos
  guardaespaldas: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [3, 2],
    kick: [3, 2], windup: [4, 0], weapon: [4, 2], jump: [5, 1], jumpkick: [5, 2],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
  // El de las Valijas: fila 2 revolea la valija (embestida), fila 4 tira valijas
  valijas: {
    idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 1], punch2: [2, 2], push: [2, 1],
    kick: [3, 1], windup: [4, 0], weapon: [4, 2], dash: [2, 'ciclo', 8], jump: [5, 1], jumpkick: [5, 1],
    hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
  },
};
// Nivel 4 y Casa de Gobierno (mismas 8 filas). E(...) = mapa base con cambios.
const E = (o) => Object.assign({
  idle: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], punch: [2, 2], punch2: [2, 1], push: [2, 2],
  kick: [3, 1], windup: [4, 0], weapon: [4, 2], jump: [5, 1], jumpkick: [5, 2],
  hurt: [6, 'ciclo', 8, 2], down: [6, 'ult'], cheer: [7, 'ciclo', 12], wave: [7, 1],
}, o);
Object.assign(SPRITE_MAPAS, {
  policia: E({ weapon: [4, 1] }),                                  // garrotazo
  tirador: E({ punch: [2, 1] }),                                  // el disparo (fila 4) trae el fogonazo
  escudo: E({}),
  veloz: E({ jumpkick: [4, 'ciclo', 6, 3] }),                      // su embestida: la fila 4 (estocada)
  grandote: E({ punch: [2, 1], push: [2, 1], cheer: [4, 'ciclo', 10] }), // 'cheer' = el pisotón
  estratega: E({ weapon: [4, 1] }),                                // tira la tablet
  peluca: E({ weapon: [4, 'ciclo', 6], cheer: [7, 'ciclo', 10] }), // grita al micrófono
  peluca2: E({ weapon: [4, 'ciclo', 6], cheer: [7, 'ciclo', 10] }), // motosierra
});
// Aliados (nunca se los ataca). Filas: 0 parado · 1 caminar · 2 especial · 3 hablar · 4 agradecer
//   'pide' = cuando piden ayuda (hablan), 'protesta' = en la marcha con el cartel
const ALIADO = { idle: [0, 'ciclo', 10], stand: [0, 'ciclo', 10], walk: [1, 'ciclo', 4], pide: [3, 'ciclo', 20],
  wave: [4, 'ciclo', 12], cheer: [4, 'ciclo', 12], protesta: [2, 'ciclo', 14] };
Object.assign(SPRITE_MAPAS, {
  rosa: ALIADO, empleada: ALIADO, jubilada: ALIADO, jubilado: ALIADO, madre: ALIADO, manifestante: ALIADO,
  cartonero: ALIADO,
  julio: Object.assign({}, ALIADO, { sit: [2, 'ciclo', 12] }), // fila 2: sentado comiendo el plato
  cafetero: Object.assign({}, ALIADO, { sirve: [2, 'ciclo', 17] }),
  // secuestrador: agarra a Chipi agachado (fila 2) y se lo lleva caminando con los brazos adelante
  secuestrador: Object.assign({}, ALIADO, { carry: [2, 'ciclo', 8], carryWalk: [1, 'ciclo', 4] }),
  diego: Object.assign({}, ALIADO,{ kick: [2, 1], cheer: [4, 'ciclo', 10] }),
});
// poses que ninguna hoja tiene (ir en moto, sentarse, escupir): se dibujan por código
const POSES_SIN_HOJA = ['ride', 'sit', 'spit'];
function cuadroDeMapa(M, F, pose, f) {
  if (!M[pose] && POSES_SIN_HOJA.includes(pose)) return null;
  const e = M[pose] || M.idle, fila = F[e[0]];
  if (!fila) return null;
  if (e[1] === 'ult') return fila[fila.length - 1];
  if (e[1] === 'ciclo') return fila[Math.floor(f / e[2]) % (e[3] || fila.length)];
  return fila[Math.min(e[1], fila.length - 1)];
}
function spriteCuadro(nombre, F, pose, f) {
  if (SPRITE_MAPAS[nombre]) return cuadroDeMapa(SPRITE_MAPAS[nombre], F, pose, f);
  const ciclo = (r, v) => F[r][Math.floor(f / v) % F[r].length];
  const ult = (r) => F[r][F[r].length - 1];
  const salto = SPRITE_SALTO[nombre] || {};
  switch (pose) {
    case 'idle': case 'stand': return ciclo(0, 10);
    case 'walk': return ciclo(1, 4);
    case 'punch': case 'punch2': case 'uppercut': case 'push': case 'pushWalk': return F[2][1];
    case 'kick': return ult(3);
    case 'weapon': return ult(4);
    case 'windup': return F[4][0];
    case 'jump': return salto.jump ? F[salto.jump[0]][salto.jump[1]] : F[5][0];
    case 'jumpkick': return salto.jumpkick ? F[salto.jumpkick[0]][salto.jumpkick[1]] : ult(5);
    case 'hurt': return F[6][Math.floor(f / 8) % 2];
    case 'down': return ult(6);
    case 'cheer': return F[7][Math.floor(f / 12) % 2];
    case 'summon': return F[7][1];
    case 'wave': return F[7][2];
    // cargar un objeto (comida, caja, botella, tacho): filas 8 (parado) y 9 (caminando), un brazo arriba;
    // si la hoja no las tiene, los brazos arriba del festejo
    case 'carry': return F[8] ? ciclo(8, 10) : F[7][0];
    case 'carryWalk': return F[9] ? ciclo(9, 4) : F[7][Math.floor(f / 8) % 2];
  }
  return null;
}
// Chipi: filas 0 sentado (mueve la cola) · 1 corriendo · 2 ladrando · 3 saltando
// accion: null (sentado o corriendo según `moving`), 'ladra' o 'salta'
function drawSpriteDog(sx, sy, facing, f, moving, sc, accion) {
  const s = SPRITES.chipi;
  if (!s || !s.img.complete || !s.img.naturalWidth) return false;
  const F = s.filas, ciclo = (r, v) => F[r][Math.floor(f / v) % F[r].length];
  const fr = accion === 'salta' ? ciclo(3, 6) : accion === 'ladra' ? ciclo(2, 5) : moving ? ciclo(1, 4) : ciclo(0, 8);
  if (!fr) return false;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing * sc, sc);
  ctx.drawImage(s.img, fr.x, fr.y, fr.w, fr.h, -fr.ax, -fr.ay, fr.w, fr.h);
  ctx.restore();
  return true;
}
// Motos con los personajes ya dibujados arriba (una sola imagen por cuadro, no se arma nada).
//   moto-heroes:   0 andando · 1 Juancho tijeras · 2 Mariano máquina adelante · 3 Mariano máquina atrás
//                  4 escupitajo atrás · 5 escupitajo adelante · 6 golpeados · 7 moto sola estacionada
//   moto-transito: 0 andando · 1 grita "¡PARE!" · 2 bastonazo · 3 golpeado · 4 se cae
function drawVehiculo(nombre, fila, i, sx, sy, facing, o = {}) {
  const s = SPRITES[nombre];
  if (!s || !s.img.complete || !s.img.naturalWidth) return false;
  const F = s.filas[fila]; if (!F) return false;
  const fr = F[Math.min(i, F.length - 1)];
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing, 1);
  if (o.flash) ctx.filter = 'brightness(2.4)';
  ctx.drawImage(s.img, fr.x, fr.y, fr.w, fr.h, -fr.ax, -fr.ay, fr.w, fr.h);
  ctx.restore();
  return true;
}
const hayVehiculo = (n) => !!(SPRITES[n] && SPRITES[n].img.complete && SPRITES[n].img.naturalWidth);
function drawSprite(sx, sy, facing, L, pose, f, o) {
  const s = SPRITES[L.sprite];
  if (!s) return false;
  const img = L.spriteClub && s.club ? s.club : s.img;
  if (!img.complete || !img.naturalWidth) return false;
  // en la moto se usa la hoja de la moto completa (drawVehiculo); esto es sólo si falta esa hoja
  if (o.montado) return false;
  const carga = pose === 'carry' || pose === 'carryWalk';
  const fr = spriteCuadro(L.sprite, s.filas, pose, f);
  if (!fr) return false;
  const M = SPRITE_MAPAS[L.sprite];
  const unBrazo = carga && (M ? !!M.unBrazo : !!s.filas[9]); // hoja con las filas de cargar con un brazo
  const sc = o.scale || 1, aire = pose === 'jump' || pose === 'jumpkick';
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing * sc, sc);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.6)';
  const bob = !unBrazo && pose === 'carryWalk' ? (Math.floor(f / 4) % 2 ? -1 : 0) : 0;
  ctx.drawImage(img, fr.x, fr.y, fr.w, fr.h, -fr.ax, -(aire ? fr.h : fr.ay) + bob, fr.w, fr.h);
  // el objeto que carga va arriba de las manos, dibujado igual que en el resto del juego
  if (carga && o.tool && typeof drawTool === 'function') {
    const parts = [];
    const R = (x, y, w, h, c, no) => parts.push({ x, y, w, h, c, no });
    const S = (x, y, w, h, c, g) => parts.push({ x, y, w, h, c, g, s: true, rc: true });
    // con un brazo arriba el objeto va sobre la palma (adelante de la cabeza)
    const mano = (unBrazo && SPRITE_MANO_CARGA[L.sprite]) || [0, 4];
    drawTool(R, S, o.tool, mano[0], -fr.ay + mano[1] + bob, false, f);
    flushSilueta(parts);
  }
  ctx.restore();
  return true;
}
