'use strict';
// =============================================================
//  Controles táctiles para celular / tablet (jugador 1).
//  Aparecen sólo en pantallas táctiles. Palanca a la izquierda (8 direcciones)
//  y botones a la derecha: PIÑA, PATADA, ARMA, SALTO. Arriba: START y pantalla completa.
// =============================================================
const TouchInput = { held: {}, active: false };

(function () {
  const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || matchMedia('(pointer: coarse)').matches || /touch/.test(location.hash);
  if (!isTouch) return;
  TouchInput.active = true;

  const css = `
    body.touch { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    @media (orientation: portrait) { body.touch { align-items: flex-start; padding-top: 8px; box-sizing: border-box; } }
    .tc { position: fixed; z-index: 10; touch-action: none; -webkit-tap-highlight-color: transparent; }
    .tc-stick { left: calc(18px + env(safe-area-inset-left, 0px)); bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      width: 150px; height: 150px; border-radius: 50%; background: rgba(255,255,255,0.10); border: 3px solid rgba(255,255,255,0.35); }
    .tc-knob { position: absolute; left: 50%; top: 50%; width: 62px; height: 62px; margin: -31px 0 0 -31px; border-radius: 50%;
      background: rgba(255,255,255,0.35); border: 3px solid rgba(255,255,255,0.6); pointer-events: none; }
    .tc-btns { right: calc(14px + env(safe-area-inset-right, 0px)); bottom: calc(14px + env(safe-area-inset-bottom, 0px)); width: 186px; height: 186px; }
    .tc-b { position: absolute; width: 74px; height: 74px; border-radius: 50%; border: 3px solid rgba(0,0,0,0.5);
      font: 9px "Press Start 2P", monospace; color: #fff; display: flex; align-items: center; justify-content: center; text-align: center;
      text-shadow: 1px 1px 0 #000; opacity: 0.78; }
    .tc-b.on { opacity: 1; transform: scale(0.92); filter: brightness(1.3); }
    .tc-punch  { left: 0;    top: 56px; background: #e74c3c; }
    .tc-kick   { left: 56px; top: 0;    background: #3498db; }
    .tc-weapon { right: 0;   top: 56px; background: #f39c12; }
    .tc-jump   { left: 56px; bottom: 0; background: #27ae60; }
    .tc-top { top: calc(8px + env(safe-area-inset-top, 0px)); padding: 10px 14px; border-radius: 10px; background: rgba(0,0,0,0.55);
      border: 2px solid rgba(255,255,255,0.45); font: 9px "Press Start 2P", monospace; color: #fff; }
    .tc-start { left: 50%; transform: translateX(-50%); }
    .tc-full { right: calc(10px + env(safe-area-inset-right, 0px)); }
    @media (orientation: portrait) { .tc-start, .tc-full { top: auto; bottom: calc(210px + env(safe-area-inset-bottom, 0px)); } }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.classList.add('touch');
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';

  const el = (cls, html, parent = document.body) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  const held = TouchInput.held;

  // ---------- palanca ----------
  const stick = el('tc tc-stick'); const knob = el('tc-knob', '', stick);
  let stickId = null;
  const setDir = (dx, dy) => {
    const r = Math.hypot(dx, dy), max = 50, dead = 16;
    const k = r > max ? max / r : 1;
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    held.left = held.right = held.up = held.down = false;
    if (r < dead) return;
    const a = Math.atan2(dy, dx); // 8 sectores
    const s = Math.round(a / (Math.PI / 4));
    if (s === 0) held.right = true;
    else if (s === 1) { held.right = true; held.down = true; }
    else if (s === 2) held.down = true;
    else if (s === 3) { held.left = true; held.down = true; }
    else if (s === 4 || s === -4) held.left = true;
    else if (s === -3) { held.left = true; held.up = true; }
    else if (s === -2) held.up = true;
    else if (s === -1) { held.right = true; held.up = true; }
  };
  const center = () => { const b = stick.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  stick.addEventListener('pointerdown', (e) => { e.preventDefault(); stickId = e.pointerId; stick.setPointerCapture(e.pointerId); const [cx, cy] = center(); setDir(e.clientX - cx, e.clientY - cy); Sound.unlock(); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId !== stickId) return; const [cx, cy] = center(); setDir(e.clientX - cx, e.clientY - cy); });
  const stickUp = (e) => { if (e.pointerId !== stickId) return; stickId = null; setDir(0, 0); };
  stick.addEventListener('pointerup', stickUp); stick.addEventListener('pointercancel', stickUp);

  // ---------- botones ----------
  const btn = (cls, label, name, parent) => {
    const b = el('tc-b ' + cls, label, parent);
    const ids = new Set();
    const upd = () => { held[name] = ids.size > 0; b.classList.toggle('on', ids.size > 0); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); ids.add(e.pointerId); b.setPointerCapture && b.setPointerCapture(e.pointerId); upd(); Sound.unlock(); });
    const off = (e) => { ids.delete(e.pointerId); upd(); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
    return b;
  };
  const pad = el('tc tc-btns');
  btn('tc-punch', 'PIÑA', 'punch', pad);
  btn('tc-kick', 'PATA<br>DA', 'kick', pad);
  btn('tc-weapon', 'ARMA', 'weapon', pad);
  btn('tc-jump', 'SAL<br>TO', 'jump', pad);
  // START (pausa / saltear / aceptar)
  const start = el('tc tc-top tc-start', 'START');
  const sIds = new Set();
  start.addEventListener('pointerdown', (e) => { e.preventDefault(); sIds.add(e.pointerId); held.start = true; Sound.unlock(); });
  const sOff = (e) => { sIds.delete(e.pointerId); held.start = sIds.size > 0; };
  start.addEventListener('pointerup', sOff); start.addEventListener('pointercancel', sOff);
  // pantalla completa (Android; en iPhone el navegador no lo permite)
  const fs = el('tc tc-top tc-full', '[ ]');
  fs.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const d = document.documentElement;
    if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen().then(() => { try { screen.orientation.lock('landscape'); } catch (err) { /* no soportado */ } }).catch(() => {});
    else if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  });

  // nada de menú contextual ni zoom con doble toque
  resize();
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; });
})();
