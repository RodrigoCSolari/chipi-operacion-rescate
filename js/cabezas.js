'use strict';
// =============================================================
//  Cabezas de Juancho y Mariano dibujadas a mano, píxel por píxel (18x18, mirando a la derecha).
//  Basadas en las fotos reales. Cada letra es un color de 'pal' ('.' = transparente).
//  Variantes de expresión: normal, angry (pegando), hurt (recibe un golpe), happy (festeja).
// =============================================================

function headVariants(pal, base, changes) {
  const out = { normal: { pal, rows: base } };
  for (const [name, rowsChanged] of Object.entries(changes)) {
    const rows = base.slice();
    for (const [i, r] of Object.entries(rowsChanged)) rows[+i] = r;
    out[name] = { pal, rows };
  }
  for (const [n, v] of Object.entries(out)) v.rows.forEach((r, i) => { if (r.length !== 18) console.warn('cabeza', n, 'fila', i, 'mide', r.length); });
  return out;
}

const CABEZAS = {
  // Juancho: crop corto con fade, anteojos de sol REDONDOS, marco y vidrio negros, barba corta,
  // arito dorado, tatuaje junto al ojo y en el cuello
  juancho: headVariants(
    // a contorno, b piel, c piel media, d piel sombra, e pelo, f fade, g barba, h marco negro, i vidrio negro, j brillo del vidrio,
    // k labios, l blanco, m tatuaje, o oreja, p boca
    { a: '#140c14', b: '#f2c9a4', c: '#dca783', d: '#b37b5c', e: '#2a211c', f: '#7a6658', g: '#9a7660', h: '#2c2c33', i: '#0d0d10', j: '#6a6a78', k: '#b0675a', l: '#ffffff', m: '#2a313b', o: '#a8735a', p: '#3a1414' },
    [
      '....aaaaaaaa......',
      '..aaeeeeeeeeaa....',
      '.aeeeeeeeeeeeea...',
      'afeeeeeeeeeeeeea..',
      'affeeeeeeeeeeeeea.',
      'afffbbbbbbbbbbbba.',
      'affcbbbbhhhbbhhha.',
      'adfchhhhjiihhjiiha',
      'adcoobbhiiihhiiiha',
      'adcoobbbhhhbbhhhba',
      'adchbmbbbbbbbbbcba',
      'adcbbbbbbbbbbbbbba',
      '.adcgbbbbbbbbbddba',
      '.adgggbbbgkkkkgba.',
      '.admggggggggggga..',
      '..admgggggggggga..',
      '...adddggggggga...',
      '....aaaaaaaaaa....',
    ],
    {
      angry: { 5: 'afffbbbbeeebbeeea.', 13: '.adgggbbbgpllpgba.' },
      hurt: { 5: 'afffbbbbbeebbbeea.', 13: '.adgggbbbgppppgba.', 14: '.admgggggppgggga..' },
      happy: { 13: '.adgggbbbklllkgba.' },
    },
  ),
  // Mariano: crop con flequillo bajo y reflejos grises, cejas gruesas, barba corta tupida, aritos, tatuaje en el cuello
  mariano: headVariants(
    // a contorno, b piel, c piel media, d piel sombra, e pelo, f fade, g barba, q barba rala, i blanco ojo, j pupila,
    // k labios, l dientes, m tatuaje, o oreja, p boca, r arito, s reflejos grises del pelo
    { a: '#140c14', b: '#e3b088', c: '#c98f66', d: '#9c6648', e: '#1a1412', f: '#5a463c', g: '#2e231d', q: '#7d5c47', i: '#f4efe8', j: '#2b1d14', k: '#8e4a3c', l: '#f4efe8', m: '#2a313b', o: '#a8704f', p: '#3a1414', r: '#e6e6e6', s: '#5f5b59' },
    [
      '....aaaaaaaa......',
      '..aaeeeeeseeaa....',
      '.aeeeseeeeeeeea...',
      'afeeeeeeeeseeeea..',
      'affeeeeseeeeeeeea.',
      'afffeeeeeeeeeeeea.',
      'afffbebbebbebebba.',
      'affcbbbeeeebeeeea.',
      'adccobbiijbbbiijba',
      'adcoobbbbbbbbbbcba',
      'adcoobbbbbbbbbbbba',
      'adcrqbbbbbbbbbddba',
      '.adrqbbbbbbbbbbba.',
      '.adqqgbgkkkkggba..',
      '.admqgggggggggga..',
      '..admggggggggga...',
      '...adddgggggga....',
      '....aaaaaaaaa.....',
    ],
    {
      angry: { 7: 'affcbbbbeeebeeeea.', 8: 'adccobbeijbbbeijba', 13: '.adqqgbgpllpggba..' },
      hurt: { 7: 'affcbeeebbbeeebba.', 8: 'adccobbjjjbbbjjjba', 13: '.adqqgbgppppggba..', 14: '.admqgggppggggga..' },
      happy: { 8: 'adccobbjjjbbbjjjba', 13: '.adqqgbkllllkgba..' },
    },
  ),
};
// Convierte la paleta por letra al formato de pixmap
for (const c of Object.values(CABEZAS)) for (const v of Object.values(c)) {
  const keys = Object.keys(v.pal);
  const map = {}; keys.forEach((k, i) => (map[k] = 'abcdefghijklmnopqrstuvwxyz'[i]));
  v.rows = v.rows.map((r) => [...r].map((ch) => (ch === '.' ? '.' : map[ch])).join(''));
  v.pal = keys.map((k) => v.pal[k]);
}
