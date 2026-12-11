'use strict';
// =============================================================
//  Arte de los niveles 2 a 4 y Casa de Gobierno:
//  herramientas nuevas, fachadas del centro, Plaza de Mayo, Casa Rosada,
//  el salón del jefe final, el patrullero y proyectiles nuevos.
//  (Se enganchan desde art.js con drawTool2 / drawFacade2 / drawProp2 / drawProjectile2.)
// =============================================================

function parts_diag(R, x, y) { R(x, y, 4, 4, '#2a2a33'); R(x + 1, y, 2, 1, '#55555f', true); }
function drawTool2(R, S, kind, hx, hy, atk, f) {
  switch (kind) {
    case 'garrote': // bastón policial (en diagonal cuando golpea)
      S(hx - 3, hy - 2, 5, 5, '#1c1c22');
      if (atk) for (let i = 0; i < 6; i++) parts_diag(R, hx + 1 + i * 3, hy - 4 - i * 3);
      else { S(hx + 1, hy - 1, 16, 3, '#2a2a33'); R(hx + 3, hy - 1, 12, 1, '#55555f', true); }
      break;
    case 'escopeta': // lanzador de balas de goma (culata naranja)
      S(hx - 8, hy - 2, 9, 5, '#e67e22'); S(hx, hy - 3, 18, 4, '#2d3436'); S(hx + 4, hy + 1, 10, 2, '#4b4b55');
      R(hx + 1, hy - 3, 16, 1, '#7f8c8d', true);
      if (atk && f % 6 < 3) { R(hx + 19, hy - 5, 4, 2, '#ffd32a', true); R(hx + 19, hy - 1, 3, 2, '#ff9f43', true); }
      break;
    case 'escudo': // escudo de las unidades de seguridad
      S(hx - 1, hy - 24, 9, 38, '#3d4f63'); R(hx + 1, hy - 21, 5, 14, 'rgba(170,205,235,0.65)', true);
      R(hx, hy - 4, 7, 2, '#f4f4f0', true); R(hx + 6, hy - 24, 1, 38, '#5f7891', true);
      break;
    case 'valija': // maletín del funcionario
      S(hx - 6, hy - 1, 16, 12, '#6d3f1f'); R(hx - 1, hy - 4, 6, 3, '#4a2a12'); R(hx - 6, hy + 4, 16, 1, '#3d220e', true);
      R(hx + 1, hy + 2, 3, 2, '#d4af37', true);
      break;
    case 'boleta': S(hx - 2, hy - 7, 10, 12, '#f4f4f0'); R(hx, hy - 5, 6, 2, '#2c5fa8', true); R(hx, hy - 1, 6, 1, '#7f8c8d', true); R(hx, hy + 1, 4, 1, '#7f8c8d', true); break;
    case 'tablet': S(hx - 3, hy - 8, 12, 15, '#1e272e'); R(hx - 1, hy - 6, 8, 10, '#74b9ff', true); R(hx, hy - 4, 5, 1, '#ffffff', true); R(hx, hy - 1, 3, 3, '#ff7675', true); break;
    case 'microfono': S(hx, hy - 7, 3, 9, '#2d3436'); S(hx - 1, hy - 11, 5, 5, '#95a5a6'); R(hx, hy - 10, 1, 1, '#ffffff', true); break;
    case 'motosierra': { // ¡motosierra!
      const shake = atk ? (f % 2) : 0;
      S(hx - 6, hy - 5 + shake, 13, 10, '#e67e22'); R(hx - 4, hy - 3 + shake, 6, 2, '#2d3436', true); R(hx - 6, hy - 7 + shake, 8, 2, '#2d3436');
      S(hx + 6, hy - 3 + shake, 28, 6, '#b2bec3');
      for (let i = 0; i < 27; i += 3) R(hx + 7 + ((i + (atk ? f : 0)) % 27), hy - 4 + shake, 2, 1, '#2d3436', true), R(hx + 7 + ((i + 1 + (atk ? f : 0)) % 27), hy + 3 + shake, 2, 1, '#2d3436', true);
      R(hx + 8, hy - 2 + shake, 22, 1, '#ffffff', true);
      if (atk && f % 4 < 2) { R(hx + 36, hy - 6, 2, 2, '#ffd32a', true); R(hx + 35, hy + 4, 2, 2, '#ff9f43', true); }
      break;
    }
    case 'carpeta': S(hx - 4, hy - 9, 14, 12, '#f0c419'); R(hx - 2, hy - 7, 10, 1, '#b7950b', true); R(hx - 2, hy - 4, 8, 6, '#ffffff', true); R(hx - 1, hy - 3, 6, 1, '#c0392b', true); break;
    case 'pancarta': // cartel de la marcha (palo + cartel)
      S(hx, hy - 30, 2, 34, '#8d6e46');
      S(hx - 14, hy - 44, 30, 15, '#f4f4f0'); R(hx - 12, hy - 41, 26, 2, '#2c5fa8', true); R(hx - 12, hy - 36, 20, 2, '#c0392b', true); R(hx - 12, hy - 33, 23, 1, '#2d3436', true);
      break;
    case 'bandera': // bandera argentina
      S(hx, hy - 34, 2, 38, '#bdc3c7');
      S(hx + 2, hy - 34, 18, 12, '#75aadb'); R(hx + 2, hy - 30, 18, 4, '#ffffff', true); R(hx + 10, hy - 29, 2, 2, '#f6c90e', true);
      break;
  }
}

// ---------------------------------------------------------------
//  Fachadas del centro porteño y de Plaza de Mayo
// ---------------------------------------------------------------
function columns(x, w, y0, y1, n, c) {
  for (let i = 0; i < n; i++) {
    const cx = Math.round(x + 6 + i * ((w - 18) / (n - 1)));
    rect(cx - 1, y0, 8, y1 - y0, shade(c, 0.6)); rect(cx, y0, 6, y1 - y0, c); rect(cx + 1, y0, 1, y1 - y0, shade(c, 1.12));
    rect(cx - 2, y0 - 2, 10, 3, shade(c, 0.85)); rect(cx - 2, y1 - 2, 10, 3, shade(c, 0.85));
  }
}
function drawFacade2(fc, x, w, top, wall, glass, door, f) {
  switch (fc.type) {
    case 'banco':
      signBoard(x + 8, 78, w - 16, 10, '#0b3d6b', '#ffffff', 'BANCO');
      glass(x + 10, 92, w - 20, 34, '#2c3e50');
      columns(x, w, 90, 126, 4, shade(wall, 1.1));
      rect(x + w / 2 - 9, 100, 18, 26, '#1b2631'); rect(x + w / 2 - 7, 102, 14, 22, '#5d6d7e');
      break;
    case 'ministerio': {
      // edificio público neoclásico con frontón y columnas
      ctx.fillStyle = shade(wall, 0.85);
      ctx.beginPath(); ctx.moveTo(x + 4, 78); ctx.lineTo(x + w / 2, 62); ctx.lineTo(x + w - 4, 78); ctx.fill();
      rect(x + 4, 78, w - 8, 4, shade(wall, 0.7));
      signBoard(x + 10, 84, w - 20, 10, '#f4ecd8', '#5b4636', fc.cartel || 'MINISTERIO');
      columns(x, w, 97, 126, 5, shade(wall, 1.15));
      rect(x + w / 2 - 8, 104, 16, 22, '#3e2723');
      break;
    }
    case 'cambio':
      signBoard(x + 6, 78, w - 12, 10, '#1e8449', '#f6c90e', 'CAMBIO');
      glass(x + 8, 92, w - 36, 32, '#17202a');
      rect(x + 12, 96, w - 44, 22, '#111111');
      txt('U$S', x + 14, 98, '#2ecc71', 'left', 8, null); txt('EUR', x + 14, 108, '#f6c90e', 'left', 8, null);
      if ((f >> 5) % 2) txt('+', x + 44, 98, '#e74c3c', 'left', 8, null);
      door(x + w - 26, '#17202a');
      break;
    case 'diario': // kiosco de diarios y revistas
      signBoard(x + 6, 78, w - 12, 10, '#c0392b', '#ffffff', 'DIARIOS');
      rect(x + 10, 92, w - 20, 34, '#145a32'); rect(x + 12, 94, w - 24, 30, '#196f3d');
      for (let i = 0; i < (w - 28) / 9; i++) for (let j = 0; j < 3; j++) { rect(x + 14 + i * 9, 96 + j * 9, 7, 8, ['#f4f4f0', '#f1c40f', '#e74c3c', '#74b9ff'][(i + j) % 4]); rect(x + 15 + i * 9, 97 + j * 9, 5, 1, '#2d3436'); }
      break;
    case 'galeria':
      signBoard(x + 6, 78, w - 12, 10, '#2c3e50', '#f6c90e', 'GALERÍA');
      rect(x + 14, 92, w - 28, 34, OUTLINE); rect(x + 15, 93, w - 30, 33, '#4a3b2e');
      for (let i = 0; i < 4; i++) rect(x + 18 + i * ((w - 40) / 3), 98, 4, 4, '#f9e79f');
      rect(x + 20, 104, w - 40, 22, '#6e5a46');
      break;
    case 'teatro': {
      rect(x + 6, 76, w - 12, 14, '#7b241c');
      txt('TEATRO', x + w / 2, 79, '#f6c90e', 'center', 8, null);
      for (let i = 0; i < (w - 12) / 6; i++) rect(x + 8 + i * 6, 91, 2, 2, ((i + (f >> 3)) % 2) ? '#ffeaa7' : '#7f6000');
      glass(x + 10, 96, w - 20, 30, '#4a235a');
      rect(x + w / 2 - 14, 98, 28, 20, '#f4ecd8'); txt('HOY', x + w / 2, 104, '#7b241c', 'center', 8, null);
      break;
    }
    case 'cabildo': { // Cabildo: blanco, arcos y torre
      rect(x, 40, w, 4, shade(wall, 0.8));
      rect(x + w / 2 - 14, 14, 28, 26, wall); rect(x + w / 2 - 16, 12, 32, 3, shade(wall, 0.75));
      rect(x + w / 2 - 6, 2, 12, 10, wall); rect(x + w / 2 - 7, 0, 14, 2, shade(wall, 0.7));
      ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(x + w / 2, 26, 6, 0, 7); ctx.fill();
      rect(x + w / 2, 21, 1, 5, '#f4f4f4');
      for (let i = 0; i < Math.floor(w / 24); i++) {
        const ax = x + 6 + i * 24;
        rect(ax, 52, 16, 18, '#4a4a3a'); ctx.fillStyle = '#4a4a3a'; ctx.beginPath(); ctx.arc(ax + 8, 52, 8, Math.PI, 0); ctx.fill();
        rect(ax, 96, 16, 30, '#3b3b2e'); ctx.fillStyle = '#3b3b2e'; ctx.beginPath(); ctx.arc(ax + 8, 96, 8, Math.PI, 0); ctx.fill();
      }
      rect(x, 76, w, 3, shade(wall, 0.8));
      break;
    }
    case 'catedral': {
      ctx.fillStyle = shade(wall, 0.85); ctx.beginPath(); ctx.moveTo(x + 2, 40); ctx.lineTo(x + w / 2, 22); ctx.lineTo(x + w - 2, 40); ctx.fill();
      columns(x, w, 44, 126, 6, shade(wall, 1.1));
      rect(x + w / 2 - 10, 92, 20, 34, '#3e2723');
      break;
    }
    case 'casarosada': { // Casa Rosada: rosa, arcos, balcones y el gran arco central
      const pink = '#e8a3a3';
      rect(x, top, w, GY - top, pink);
      rect(x, top, w, 4, '#c97f7f'); rect(x, 70, w, 3, '#c97f7f');
      for (let i = 0; i < Math.floor(w / 22); i++) {
        const ax = x + 5 + i * 22;
        rect(ax, top + 14, 12, 20, '#5d6d7e'); ctx.fillStyle = '#5d6d7e'; ctx.beginPath(); ctx.arc(ax + 6, top + 14, 6, Math.PI, 0); ctx.fill();
        rect(ax - 2, top + 34, 16, 2, '#f4f4f4');
        if (!(fc.arco && Math.abs(ax + 6 - (x + w / 2)) < 30)) { rect(ax, 84, 12, 26, '#5d6d7e'); ctx.fillStyle = '#5d6d7e'; ctx.beginPath(); ctx.arc(ax + 6, 84, 6, Math.PI, 0); ctx.fill(); }
      }
      if (fc.arco) {
        const cx = x + w / 2;
        rect(cx - 26, 64, 52, 62, '#d18c8c');
        rect(cx - 18, 82, 36, 44, '#2d3436'); ctx.fillStyle = '#2d3436'; ctx.beginPath(); ctx.arc(cx, 82, 18, Math.PI, 0); ctx.fill();
        rect(cx - 30, 58, 60, 6, '#f4f4f4'); // balcón
        for (let i = 0; i < 60; i += 4) rect(cx - 30 + i, 52, 1, 6, '#f4f4f4');
        rect(cx - 30, 51, 60, 1, '#f4f4f4');
        // reja y teclado de seguridad
        rect(cx + 22, 96, 8, 12, '#1e272e'); rect(cx + 23, 97, 6, 4, '#2ecc71'); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) rect(cx + 23 + i * 2, 102 + j * 3, 1, 2, '#bdc3c7');
        // bandera en el techo
        rect(cx - 1, top - 30, 2, 30, '#bdc3c7');
        const wv = (f >> 3) % 2;
        rect(cx + 1, top - 30 + wv, 16, 4, '#75aadb'); rect(cx + 1, top - 26 + wv, 16, 4, '#ffffff'); rect(cx + 1, top - 22 + wv, 16, 4, '#75aadb'); rect(cx + 8, top - 25 + wv, 2, 2, '#f6c90e');
      }
      break;
    }
    case 'plaza': break; // espacio abierto: se ve el cielo
  }
}

// ---------------------------------------------------------------
//  Props nuevos
// ---------------------------------------------------------------
function drawProp2(kind, sx, sy, f) {
  switch (kind) {
    case 'palmera': {
      rect(sx - 3, sy - 80, 6, 80, '#7d5a3c'); for (let y = 6; y < 80; y += 6) rect(sx - 3, sy - y, 6, 1, '#5d4037');
      const lv = [[-22, -86, -2], [22, -86, -2], [-16, -94, -6], [16, -94, -6], [0, -98, -8]];
      for (const [dx, dy] of lv) { ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.ellipse(sx + dx / 2, sy + dy + 2, 14, 5, Math.atan2(dy + 90, dx) * 0.3, 0, 7); ctx.fill(); }
      for (const [dx, dy] of lv) { ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.ellipse(sx + dx / 2, sy + dy + 2, 13, 4, Math.atan2(dy + 90, dx) * 0.3, 0, 7); ctx.fill(); }
      break;
    }
    case 'piramide': { // Pirámide de Mayo
      rect(sx - 22, sy - 14, 44, 14, '#d9d4c7'); rect(sx - 22, sy - 14, 44, 2, '#f0ece2');
      ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.moveTo(sx - 9, sy - 14); ctx.lineTo(sx - 5, sy - 96); ctx.lineTo(sx + 5, sy - 96); ctx.lineTo(sx + 9, sy - 14); ctx.fill();
      ctx.fillStyle = '#cfc9bb'; ctx.beginPath(); ctx.moveTo(sx, sy - 14); ctx.lineTo(sx, sy - 96); ctx.lineTo(sx + 5, sy - 96); ctx.lineTo(sx + 9, sy - 14); ctx.fill();
      rect(sx - 4, sy - 112, 8, 16, '#e8e4da'); rect(sx - 2, sy - 118, 4, 6, '#e8e4da'); // la estatua de la Libertad, en miniatura
      for (const [dx, dy] of [[-16, -10], [12, -10]]) { rect(sx + dx, sy + dy - 4, 4, 4, '#bdc3c7'); }
      break;
    }
    case 'valla': // vallas metálicas
      for (let i = 0; i < 3; i++) {
        const vx = sx - 30 + i * 20;
        rect(vx, sy - 26, 20, 2, '#95a5a6'); rect(vx, sy - 6, 20, 2, '#95a5a6');
        for (let j = 0; j < 20; j += 4) rect(vx + j, sy - 26, 1, 22, '#7f8c8d');
        rect(vx, sy - 26, 2, 26, '#636e72');
      }
      break;
    case 'conos': for (let i = 0; i < 3; i++) { const cx = sx - 16 + i * 16; rect(cx - 5, sy - 2, 11, 2, '#e8590c'); rect(cx - 3, sy - 14, 7, 12, '#ff7f27'); rect(cx - 3, sy - 9, 7, 2, '#ffffff'); } break;
    case 'arana': { // araña del salón (cuelga del techo)
      rect(sx, 0, 1, 18, '#b7950b');
      rect(sx - 14, 18, 29, 3, '#d4af37'); for (let i = -12; i <= 12; i += 6) { rect(sx + i, 21, 2, 6, '#f9e79f'); rect(sx + i, 27, 2, 2, (f >> 3) % 2 ? '#ffffff' : '#fff6a0'); }
      break;
    }
    case 'atril': rect(sx - 8, sy - 28, 16, 4, '#5d4037'); rect(sx - 3, sy - 24, 6, 24, '#6d4c41'); rect(sx - 8, sy - 2, 16, 2, '#3e2723'); rect(sx - 1, sy - 36, 2, 8, '#2d3436'); break;
  }
}

// ---------------------------------------------------------------
//  Proyectiles nuevos
// ---------------------------------------------------------------
function drawProjectile2(p, sx, sy, f, d) {
  switch (p.kind) {
    case 'boleta': {
      const w = (f >> 2) % 2 ? 10 : 4;
      rect(sx - w / 2 - 1, sy - 9, w + 2, 11, OUTLINE); rect(sx - w / 2, sy - 8, w, 9, '#f4f4f0'); if (w > 6) rect(sx - 3, sy - 6, 6, 2, '#2c5fa8');
      break;
    }
    case 'bala': rect(sx - 3, sy - 3, 6, 4, OUTLINE); rect(sx - 2, sy - 2, 4, 2, '#2d3436'); rect(sx - 2 - d * 4, sy - 2, 3, 1, 'rgba(255,255,255,0.5)'); break;
    case 'valija': {
      const k = (f >> 2) % 4;
      ctx.save(); ctx.translate(Math.round(sx), Math.round(sy - 6)); ctx.rotate(k * Math.PI / 2);
      rect(-8, -6, 16, 12, OUTLINE); rect(-7, -5, 14, 10, '#6d3f1f'); rect(-2, -8, 4, 3, '#4a2a12'); rect(-1, -1, 3, 2, '#d4af37');
      ctx.restore(); break;
    }
    case 'billete': { const w = (f >> 2) % 2 ? 9 : 5; rect(sx - w / 2 - 1, sy - 5, w + 2, 6, OUTLINE); rect(sx - w / 2, sy - 4, w, 4, '#27ae60'); if (w > 6) rect(sx - 1, sy - 3, 2, 2, '#a9dfbf'); break; }
    case 'tablet': rect(sx - 6, sy - 8, 12, 10, OUTLINE); rect(sx - 5, sy - 7, 10, 8, '#74b9ff'); rect(sx - 3, sy - 5, 6, 1, '#ffffff'); break;
    case 'pastilla': { // "pastillas" del discurso: cápsulas de colores
      const c = ['#e74c3c', '#f1c40f', '#3498db'][Math.floor(p.x) % 3];
      rect(sx - 4, sy - 4, 8, 5, OUTLINE); rect(sx - 3, sy - 3, 3, 3, c); rect(sx, sy - 3, 3, 3, '#f4f4f4');
      break;
    }
  }
}

// ---------------------------------------------------------------
//  Patrullero de la Policía de la Ciudad (jefe del nivel 2)
// ---------------------------------------------------------------
function drawPatrullero(sx, sy, facing, f, o = {}) {
  const k = 1.5;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  if (o.flash) ctx.filter = 'brightness(2.4)';
  if (o.tilt) ctx.rotate(o.tilt);
  const parts = [], R = partsK(parts, k);
  R(-32, -17, 64, 11, '#f4f4f0');
  R(-17, -26, 30, 10, '#f4f4f0');
  R(-15, -24, 12, 7, '#4a6580', true); R(-1, -24, 12, 7, '#4a6580', true);
  R(-32, -9, 64, 2, '#1f3a93', true); R(-32, -7, 64, 1, '#75aadb', true);
  R(30, -14, 3, 4, '#999999'); R(31, -16, 2, 2, '#ffffee', true); R(-33, -16, 2, 3, '#e74c3c', true);
  // balizas
  const on = (f >> 3) % 2;
  R(-8, -29, 7, 3, on ? '#ff3b3b' : '#7a1a1a'); R(-1, -29, 7, 3, on ? '#3b7bff' : '#1a2f7a');
  parts.push({ x: -45, y: -12, r: 13, c: '#111111' }, { x: 45, y: -12, r: 13, c: '#111111' });
  parts.push({ x: -45, y: -12, r: 6, c: '#888888', no: true }, { x: 45, y: -12, r: 6, c: '#888888', no: true });
  flush(parts);
  ctx.restore();
  if (!o.tilt) txt('POLICIA', Math.round(sx), Math.round(sy) - 22, '#1f3a93', 'center', 8, null);
  ctx.fillStyle = on ? 'rgba(255,60,60,0.22)' : 'rgba(60,120,255,0.22)';
  ctx.beginPath(); ctx.arc(sx + facing * (on ? -7 : 4), sy - 42, 9, 0, 7); ctx.fill();
}

// moto enemiga (agente de tránsito motorizado)
function drawMotoAgente(sx, sy, facing, f, look, o = {}) {
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  if (o.flash) ctx.filter = 'brightness(2.4)';
  const spin = Math.floor(f / 3) % 2;
  flush([{ x: -18, y: -9, r: 9, c: '#111111' }, { x: 20, y: -9, r: 9, c: '#111111' },
    { x: -18, y: -9, r: 3, c: spin ? '#bdc3c7' : '#7f8c8d', no: true }, { x: 20, y: -9, r: 3, c: spin ? '#bdc3c7' : '#7f8c8d', no: true }]);
  ctx.restore();
  drawPerson(sx - facing * 2, sy - 6, facing, look, o.atk ? 'uppercut' : 'ride', f, { tool: o.atk ? 'garrote' : null, toolAttack: o.atk, flash: o.flash });
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(facing, 1);
  if (o.flash) ctx.filter = 'brightness(2.4)';
  const parts = [], R = partsK(parts, 1.4);
  R(-8, -15, 20, 7, '#f4f4f0'); R(-4, -19, 12, 5, '#d4ff3a'); R(-11, -18, 10, 3, '#111111');
  R(10, -23, 2, 11, '#999999'); R(13, -18, 3, 3, '#ffffcc');
  flush(parts); ctx.restore();
}

// ---------------------------------------------------------------
//  Fondos especiales
// ---------------------------------------------------------------
// avenida para la persecución en moto: vereda angosta y calle ancha de varios carriles
function drawAvenida(level, camX, f) {
  drawSky(level.sky || SKY_DAY);
  drawSkyline(camX);
  for (const fc of level.facades) {
    // las fachadas se repiten a lo largo de todo el recorrido
    const span = level.facadeSpan;
    const k = Math.floor((camX - fc.x) / span);
    for (const m of [k, k + 1]) drawFacade(Object.assign({}, fc, { x: fc.x + m * span }), camX, f);
  }
  rect(0, GY, W, 12, '#c9b8a6'); ctx.fillStyle = '#b3a291';
  const off = Math.floor(camX) % 20; for (let x = -off; x < W; x += 20) ctx.fillRect(x, GY, 1, 12);
  rect(0, GY + 12, W, 3, '#e5e5e5'); rect(0, GY + 15, W, 2, '#7f8c8d');
  rect(0, GY + 17, W, H - GY - 17, '#3d3d46');
  ctx.fillStyle = '#34343c'; for (let x = -(Math.floor(camX) % 37); x < W; x += 37) { ctx.fillRect(x, 156, 6, 1); ctx.fillRect(x + 17, 199, 5, 1); }
  ctx.fillStyle = '#d8d8d8';
  const o2 = Math.floor(camX) % 40;
  for (const ly of [166, 192]) for (let x = -o2; x < W; x += 40) ctx.fillRect(x, ly, 20, 2);
  rect(0, 218, W, 2, '#f1c40f');
}

// Plaza de Mayo: piso de baldosas, sin calle
function drawPlaza(level, camX, f) {
  drawSky(level.sky || SKY_DAY);
  drawSkyline(camX);
  for (const fc of level.facades) drawFacade(fc, camX, f);
  rect(0, GY, W, H - GY, '#d6cfbf');
  ctx.fillStyle = '#c4bcaa';
  for (const yy of [GY, 140, 158, 180, 206]) ctx.fillRect(0, yy, W, 1);
  const off = Math.floor(camX) % 24;
  for (let x = -off; x < W; x += 24) { ctx.fillRect(x, GY, 1, 14); ctx.fillRect(x + 12, 140, 1, 18); ctx.fillRect(x, 158, 1, 22); ctx.fillRect(x + 12, 180, 1, 26); ctx.fillRect(x, 206, 1, 18); }
  // la ronda de las Madres: pañuelos blancos pintados en el piso
  const px = Math.round(1240 - camX);
  if (px > -80 && px < W + 80) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, 154, 62, 12, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const hx = px + Math.cos(a) * 62, hy = 154 + Math.sin(a) * 12; rect(hx - 3, hy - 2, 6, 3, '#ffffff'); rect(hx - 2, hy + 1, 4, 1, '#ffffff'); }
  }
}

// salón principal dentro de Casa de Gobierno (pelea final)
function drawSalon(level, camX, f, phase2) {
  // pared con paneles, ventanales con cortinas y retratos
  rect(0, 0, W, GY + 6, phase2 ? '#5b2c2c' : '#efe3d3');
  for (let x = -(camX % 80); x < W; x += 80) {
    rect(x + 4, 10, 72, 4, phase2 ? '#4a2020' : '#d9c7ae');
    rect(x + 18, 24, 44, 86, '#2c3e50'); rect(x + 20, 26, 40, 82, phase2 ? '#3d1f1f' : '#87a9c9');
    rect(x + 39, 26, 2, 82, '#2c3e50'); rect(x + 20, 66, 40, 2, '#2c3e50');
    rect(x + 12, 20, 12, 92, '#8e1b1b'); rect(x + 56, 20, 12, 92, '#8e1b1b');
    rect(x + 13, 20, 3, 92, '#b03a2e'); rect(x + 57, 20, 3, 92, '#b03a2e');
    rect(x + 10, 18, 60, 4, '#d4af37');
  }
  rect(0, GY, W, 6, phase2 ? '#2d1414' : '#8d6e46');
  // piso de madera con alfombra roja
  rect(0, GY + 6, W, H - GY - 6, phase2 ? '#3b2418' : '#a67c52');
  ctx.fillStyle = phase2 ? '#2d1a10' : '#8d6e46';
  for (let y = GY + 12; y < H; y += 8) ctx.fillRect(0, y, W, 1);
  rect(0, 160, W, 44, phase2 ? '#5b0f0f' : '#a31d1d'); rect(0, 160, W, 2, '#d4af37'); rect(0, 202, W, 2, '#d4af37');
  if (phase2) { ctx.fillStyle = 'rgba(255,60,0,0.08)'; ctx.fillRect(0, 0, W, H); }
}
