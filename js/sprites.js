'use strict';
// =============================================================
//  Sprites de los protagonistas (hojas generadas con IA y procesadas con tools/sprites/procesar.js).
//  drawPerson() los usa cuando el "look" tiene `sprite`; si una pose no tiene cuadro
//  (cargar un objeto, ir en la moto, escupir, sentarse) se sigue dibujando por código.
// =============================================================
const SPRITES = {};
if (typeof SPRITES_DATA !== 'undefined' && typeof Image !== 'undefined') {
  for (const [n, d] of Object.entries(SPRITES_DATA)) {
    const s = (SPRITES[n] = { filas: d.filas, img: new Image(), club: null });
    s.img.src = 'assets/sprites/' + n + '.png';
    if (d.club) { s.club = new Image(); s.club.src = 'assets/sprites/' + n + '-club.png'; }
  }
}

// Filas de la hoja: 0 parado · 1 caminar · 2 piña · 3 patada · 4 arma · 5 salto · 6 golpe y caída · 7 festejo
// El salto cambia según cómo salió cada hoja: [fila, cuadro]
const SPRITE_SALTO = {
  juancho: { jump: [5, 2], jumpkick: [5, 3] },
  mariano: { jump: [5, 4], jumpkick: [5, 5] },
};
function spriteCuadro(nombre, F, pose, f) {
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
  }
  return null;
}
function drawSprite(sx, sy, facing, L, pose, f, o) {
  const s = SPRITES[L.sprite];
  if (!s) return false;
  const img = L.spriteClub && s.club ? s.club : s.img;
  if (!img.complete || !img.naturalWidth) return false;
  const fr = spriteCuadro(L.sprite, s.filas, pose, f);
  if (!fr) return false;
  const sc = o.scale || 1, aire = pose === 'jump' || pose === 'jumpkick';
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(facing * sc, sc);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.6)';
  ctx.drawImage(img, fr.x, fr.y, fr.w, fr.h, -fr.ax, -(aire ? fr.h : fr.ay), fr.w, fr.h);
  ctx.restore();
  return true;
}
