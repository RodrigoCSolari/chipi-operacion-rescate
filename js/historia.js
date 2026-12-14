'use strict';
// =============================================================
//  Niveles 3 y 4, Casa de Gobierno, cinemáticas, teclado 1986 y final.
//  Flujo: Nivel 1 → dígito 1 → Nivel 2 (moto) → dígito 9 → Nivel 3 → dígito 8
//         → Nivel 4 → dígito 6 → teclado 1986 → jefe final → final.
// =============================================================

// ---------- música nueva (melodías originales) ----------
Object.assign(TRACKS, {
  moto: track(160, [
    { w: 'square', v: 0.065, d: 1, n: mel('E5 . E5 . G5 . E5 . D5 . B4 . D5 . E5 . | E5 . E5 . G5 . A5 . B5 . A5 . G5 . E5 . | C5 . C5 . E5 . C5 . B4 . G4 . B4 . D5 . | E5 . . . D5 . . . B4 . . . . . . .') },
    { w: 'sawtooth', v: 0.06, d: 1, n: bassLine(['E2', 'E2', 'C2', 'D2'], 'R R O R R R O R R R O R F F O F') },
    { drum: true, n: drums('k h s h k k s h k h s h k k s s') },
  ]),
  centro: track(126, [
    { w: 'square', v: 0.065, d: 2, n: mel('D5 . . F5 . . A5 . G5 . F5 . E5 . D5 . | C5 . . E5 . . G5 . F5 . E5 . D5 . C5 . | Bb4 . . D5 . . F5 . E5 . D5 . C#5 . E5 . | D5 . . . A4 . . . D5 . . . . . . .') },
    { w: 'triangle', v: 0.26, d: 2, n: bassLine(['D2', 'C2', 'Bb1', 'A1'], 'R . . R . . F . R . O . F . R .') },
    { w: 'square', v: 0.03, d: 1, n: chordLine([['D4', 'F4', 'A4'], ['C4', 'E4', 'G4'], ['Bb3', 'D4', 'F4'], ['A3', 'C#4', 'E4']], '. . X . . . X . . . X . . X . .') },
    { drum: true, n: drums('k . h . s . h k . k h . s . h h') },
  ]),
  plaza: track(118, [
    { w: 'triangle', v: 0.2, d: 2, n: mel('G4 . . . B4 . D5 . . . B4 . C5 . . . | A4 . . . C5 . E5 . . . D5 . B4 . . . | G4 . . . B4 . D5 . . . G5 . F#5 . E5 . | D5 . . . . . . . C5 . B4 . A4 . . .') },
    { w: 'square', v: 0.035, d: 2, n: chordLine([['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['D3', 'F#3', 'A3']], 'X . . . X . . . X . . . X . . .') },
    { w: 'triangle', v: 0.25, d: 2, n: bassLine(['G2', 'A2', 'G2', 'D2'], 'R . . . F . . . R . . . O . . .') },
    { drum: true, n: drums('k . . . s . . . k . k . s . . .') },
  ]),
  final: track(140, [
    { w: 'square', v: 0.07, d: 2, n: mel('A4 . A4 . C5 . A4 . E5 . . . D5 . C5 . | B4 . B4 . D5 . B4 . F5 . . . E5 . D5 . | C5 . E5 . A5 . E5 . G5 . F5 . E5 . D5 . | E5 . . . G#4 . . . B4 . . . E5 . . .') },
    { w: 'sawtooth', v: 0.065, d: 1, n: bassLine(['A1', 'B1', 'C2', 'E2'], 'R . R O R . R O R . R O F . O .') },
    { drum: true, n: drums('k . h k s . h . k k h . s . h s') },
  ]),
  final2: track(168, [
    { w: 'square', v: 0.075, d: 1, n: mel('E5 . F5 . E5 . D#5 . E5 . . . B4 . . . | E5 . F5 . E5 . D#5 . E5 . . . C5 . . . | A5 . G5 . F5 . E5 . D5 . C5 . B4 . A4 . | B4 . . . E5 . . . G#5 . . . B5 . . .') },
    { w: 'sawtooth', v: 0.075, d: 1, n: bassLine(['E2', 'E2', 'A1', 'B1'], 'R R O R R R O R R R O R R O R O') },
    { drum: true, n: drums('k s k s k s k k k s k s k s s s') },
  ]),
  ending: track(100, [
    { w: 'triangle', v: 0.2, d: 2, n: mel('C5 . E5 . G5 . . . A5 . G5 . E5 . . . | F5 . E5 . D5 . . . E5 . C5 . . . . . | C5 . E5 . G5 . . . C6 . B5 . A5 . . . | G5 . . . F5 . E5 . D5 . . . C5 . . .') },
    { w: 'square', v: 0.03, d: 2, n: chordLine([['C4', 'E4', 'G4'], ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'], ['G3', 'B3', 'D4']], 'X . . . X . . . X . . . X . . .') },
    { w: 'triangle', v: 0.24, d: 3, n: bassLine(['C2', 'F2', 'C2', 'G2'], 'R . . . F . . . O . . . F . . .') },
    { drum: true, n: drums('k . . . s . . . k . . . s . . h') },
  ]),
});

// ---------- jaula de Chipi (salón final) ----------
const _drawProp2 = drawProp2;
drawProp2 = function (kind, sx, sy, f) {
  if (kind === 'jaula') {
    if (!LEVEL_FINAL.chipiLibre) drawDog(sx, sy - 2, -1, f, false, 1);
    if (OBJ('jaula', sx, sy + 2, { alpha: LEVEL_FINAL.chipiLibre ? 0.6 : 1 })) {
      if (!LEVEL_FINAL.chipiLibre && (f >> 5) % 4 === 0) drawBubble(sx, sy - 74, 'GUAU...');
      return;
    }
    // jaula de 66 x 68 (Chipi sentado mide 58 de alto)
    rect(sx - 33, sy - 68, 66, 3, '#7f8c8d'); rect(sx - 33, sy - 2, 66, 3, '#7f8c8d');
    for (let i = 0; i <= 64; i += 8) rect(sx - 33 + i, sy - 68, 2, 68, LEVEL_FINAL.chipiLibre && i > 30 ? 'rgba(0,0,0,0)' : '#95a5a6');
    if (!LEVEL_FINAL.chipiLibre && (f >> 5) % 4 === 0) drawBubble(sx, sy - 74, 'GUAU...');
    return;
  }
  _drawProp2(kind, sx, sy, f);
};

// ---------- NIVEL 3: CAMINO AL PODER ----------
const CENTRO_FACHADAS = [
  { type: 'edificio', w: 96, top: 6, wall: '#c8b49a' },
  { type: 'banco', w: 120, top: 14, wall: '#d5d0c4' },
  { type: 'cafe', w: 128, top: 20, wall: '#a3826c' },
  { type: 'cambio', w: 96, top: 24, wall: '#b7a58f' },
  { type: 'ministerio', w: 144, top: 30, wall: '#e3dccf', cartel: 'MINISTERIO' },
  { type: 'diario', w: 88, top: 40, wall: '#c9b8a6' },
  { type: 'galeria', w: 112, top: 10, wall: '#a9a195' },
  { type: 'teatro', w: 120, top: 16, wall: '#c9a27e' },
  { type: 'edificio', w: 96, top: 4, wall: '#b0a18f' },
  { type: 'academia', w: 120, top: 18, wall: '#8e9aaf' },
  { type: 'banco', w: 120, top: 12, wall: '#cfc8bb' },
  { type: 'cambio', w: 96, top: 24, wall: '#b7a58f' },
  { type: 'ministerio', w: 144, top: 28, wall: '#ece4d4', cartel: 'SECRETARÍA' },
  { type: 'financiera', w: 104, top: 14, wall: '#7f8c8d' },
  { type: 'diario', w: 88, top: 40, wall: '#c9b8a6' },
  { type: 'edificio', w: 96, top: 8, wall: '#d4c4b0' },
  { type: 'galeria', w: 112, top: 12, wall: '#a9a195' },
  { type: 'ministerio', w: 144, top: 26, wall: '#e3dccf', cartel: 'SUBSECRETARÍA' },
  { type: 'cafe', w: 128, top: 22, wall: '#a3826c' },
  { type: 'banco', w: 120, top: 10, wall: '#d5d0c4' },
  { type: 'edificio', w: 96, top: 6, wall: '#bca58c' },
  { type: 'teatro', w: 120, top: 20, wall: '#c9a27e' },
  { type: 'ministerio', w: 144, top: 30, wall: '#e3dccf', cartel: 'MINISTERIO' },
  { type: 'cambio', w: 96, top: 24, wall: '#b7a58f' },
];

const LEVEL3 = (() => {
  const length = 2880;
  const facades = buildFacades(CENTRO_FACHADAS, length);
  const props = [];
  let k = 0;
  for (let x = 220; x < length; x += 160, k++) props.push({ kind: k % 3 === 1 ? 'arbol' : 'farol', x, y: 180 });
  props.push({ kind: 'parada', x: 1105, y: 179 });
  const L = {
    num: 3, name: 'CAMINO AL PODER', length, yMin: 132, yMax: 216, music: 'tango', tango: true,
    facades, props,
    drawBg(camX, f) {
      drawSky(SKY_DAY); drawSkyline(camX);
      drawObelisco(Math.round(900 - camX * 0.3), GY, 112);
      for (const fc of facades) drawFacade(fc, camX, f);
      drawStreet(camX);
    },
    breakables: [{ kind: 'dispenser', x: 980, y: 134, drop: 'coca' }, { kind: 'dispenser', x: 2210, y: 134, drop: 'coca' }],
    throwables: [
      { kind: 'caja', x: 300, y: 142 }, { kind: 'tacho', x: 700, y: 140 }, { kind: 'caja', x: 1150, y: 150 }, { kind: 'botella', x: 1450, y: 160 },
      { kind: 'tacho', x: 1820, y: 142 }, { kind: 'caja', x: 2150, y: 150 }, { kind: 'tacho', x: 2500, y: 140 },
    ],
    items: [
      { kind: 'plato', x: 520, y: 200 }, { kind: 'coca', x: 1260, y: 206 },
      { kind: 'remedio', x: 1330, y: 170 }, { kind: 'remedio', x: 1470, y: 204 }, { kind: 'remedio', x: 1560, y: 150 },
      { kind: 'plato', x: 1720, y: 158 }, { kind: 'coca', x: 2420, y: 200 },
    ],
    npcs: [
      {
        kind: 'calle', x: 760, y: 142, facing: -1, needs: 'plato', name: 'TOMÁS',
        pedido: 'Perdí el laburo y la pieza... ¿tenés algo para comer?',
        gracias: '¡Gracias, loco! Hace dos días que no como.',
        pista: 'TOMÁS: "Duermo acá en la puerta del ministerio. Anoche entró un tipo con un perrito blanco y negro... y cuatro valijas."',
      },
      {
        kind: 'jubilada', look: 'jubilada', drawAs: 'vecina', x: 1400, y: 140, facing: -1, needs: 'naranjas', name: 'DOÑA ELSA',
        pedido: '¡Ay, querido! Se me cayeron los remedios de la jubilación. ¿Me juntás los 3?',
        gracias: '¡Gracias, tesoro! Con lo que salen...',
        pista: 'DOÑA ELSA: "En la fila del banco escuché que el perro lo tienen en la Casa de Gobierno. ¡Qué gente!"',
      },
      {
        kind: 'cartonero', x: 1960, y: 146, facing: -1, needs: 'plato', name: 'CARTONERO',
        pedido: 'Ningún comercio me dio nada hoy...',
        gracias: '¡Gracias, pibe! Te debo una.',
        pista: 'CARTONERO: "Los del auto negro tiraban papeles del ministerio. Andá a hablar con la empleada de la esquina."',
      },
      {
        kind: 'empleada', look: 'empleada', drawAs: 'vecina', tool: 'carpeta', x: 2380, y: 140, facing: -1, needs: 'nada', name: 'LA EMPLEADA',
        pedido: '¡Psst! ¡Peluqueros! Vengan, rápido...',
        gracias: 'Tomen. Yo no les di nada, ¿eh?',
        pistaId: 'documentos',
        pista: 'LA EMPLEADA: "Esta carpeta dice todo: ORDEN DE TRASLADO DEL PERRO CHIPI A CASA DE GOBIERNO. Firmada por EL JEFE. El que la tiene es el de las valijas."',
      },
    ],
    waves: [
      { at: 80, enemies: [['politico', 'R', 0], ['politico', 'L', 30], ['operador', 'R', 60]] },
      { at: 420, enemies: [['funcionario', 'R', 0], ['operador', 'L', 20], ['politico', 'R', 80]] },
      { at: 820, enemies: [['guardaespaldas', 'R', 0], ['politico', 'R', 40], ['vendedor', 'L', 60], ['operador', 'R', 120]] },
      { at: 1200, enemies: [['funcionario', 'R', 0], ['funcionario', 'L', 40], ['politico', 'R', 90], ['guardaespaldas', 'R', 150]] },
      { at: 1600, enemies: [['vendedor', 'R', 0], ['politico', 'L', 10], ['operador', 'R', 40], ['guardaespaldas', 'L', 100], ['politico', 'R', 150]] },
      { at: 2000, enemies: [['guardaespaldas', 'R', 0], ['guardaespaldas', 'L', 20], ['funcionario', 'R', 70], ['operador', 'L', 120], ['politico', 'R', 170]] },
      { at: 2560, boss: true, bossName: 'EL FUNCIONARIO DE LAS VALIJAS', enemies: [['funcionarioJefe', 'R', 30]] },
    ],
    events: [{ at: 900, type: 'colectivo', dir: -1 }, { at: 1800, type: 'colectivo', dir: 1 }],
    toasts: ['¡NIVEL 3! Desde acá MARIANO puede invocar a DIEGO cuando la barra solidaria está llena: abajo, arriba + ARMA.'],
    outro: outro3Script,
  };
  return L;
})();

// ---------- NIVEL 4: PLAZA DE MAYO ----------
const LEVEL4 = (() => {
  const length = 2800;
  const facades = [
    { type: 'cabildo', x: 0, w: 260, top: 40, wall: '#f2efe6' },
    { type: 'plaza', x: 260, w: 560 },
    { type: 'catedral', x: 820, w: 200, top: 40, wall: '#ece6d8' },
    { type: 'plaza', x: 1020, w: 1240 },
    { type: 'casarosada', x: 2260, w: 300, top: 30 },
    { type: 'casarosada', x: 2560, w: 260, top: 30, arco: true },
    { type: 'casarosada', x: 2820, w: 300, top: 30 },
  ];
  const props = [];
  for (const x of [330, 470, 640, 1080, 1420, 1560, 1760, 1960, 2140]) props.push({ kind: 'palmera', x, y: 132 });
  props.push({ kind: 'piramide', x: 1240, y: 134 });
  for (const x of [2300, 2420]) props.push({ kind: 'valla', x, y: 136 });
  props.push({ kind: 'conos', x: 560, y: 214 }, { kind: 'conos', x: 1880, y: 214 });
  const L = {
    num: 4, name: 'PLAZA DE MAYO', length, yMin: 140, yMax: 216, music: 'tango', tango: true,
    facades, props,
    drawBg(camX, f) { drawPlaza(L, camX, f); },
    breakables: [{ kind: 'dispenser', x: 700, y: 140, drop: 'coca' }, { kind: 'dispenser', x: 1700, y: 140, drop: 'coca' }],
    throwables: [
      { kind: 'caja', x: 360, y: 150 }, { kind: 'tacho', x: 780, y: 146 }, { kind: 'botella', x: 1180, y: 170 }, { kind: 'caja', x: 1500, y: 150 },
      { kind: 'tacho', x: 1900, y: 146 }, { kind: 'caja', x: 2200, y: 154 },
    ],
    items: [
      { kind: 'plato', x: 400, y: 200 }, { kind: 'coca', x: 1000, y: 206 },
      { kind: 'remedio', x: 1300, y: 210 }, { kind: 'remedio', x: 1380, y: 178 }, { kind: 'remedio', x: 1600, y: 206 },
      { kind: 'coca', x: 2050, y: 200 },
    ],
    npcs: [
      {
        kind: 'calle', look: 'jubilado', x: 860, y: 150, facing: -1, needs: 'plato', name: 'DON ALBERTO',
        pedido: 'Trabajé 40 años, pibe... y la jubilación no me alcanza ni para comer.',
        gracias: '¡Gracias, hijo! Ustedes sí que son buena gente.',
        pista: 'DON ALBERTO: "Vienen todos los miércoles a correrlos. Los tres guardaespaldas del JEFE cuidan la puerta de la Casa Rosada."',
      },
      {
        kind: 'jubilada', look: 'jubilada', drawAs: 'vecina', x: 1500, y: 146, facing: -1, needs: 'naranjas', name: 'DOÑA NORMA',
        pedido: 'Me tiraron al piso y se me cayeron los remedios... ¿me ayudás?',
        gracias: 'Gracias, nene. No hay que bajar los brazos.',
        pista: 'DOÑA NORMA: "Al perrito lo entraron por la puerta principal. Adentro, EL PELUCA da discursos todo el día."',
      },
    ],
    waves: [
      { at: 100, enemies: [['policia', 'R', 0], ['policia', 'L', 40], ['tirador', 'R', 80]] },
      { at: 480, enemies: [['escudo', 'R', 0], ['escudo', 'R', 12], ['escudo', 'R', 24], ['policia', 'L', 60]] },
      { at: 900, enemies: [['tirador', 'R', 0], ['policia', 'L', 10], ['policia', 'R', 50], ['tirador', 'L', 110]] },
      { at: 1320, enemies: [['escudo', 'R', 0], ['escudo', 'R', 15], ['tirador', 'R', 40], ['policia', 'L', 80], ['guardaespaldas', 'R', 150]] },
      { at: 1720, enemies: [['policia', 'R', 0], ['policia', 'L', 10], ['escudo', 'R', 50], ['tirador', 'L', 90], ['guardaespaldas', 'R', 140], ['policia', 'R', 190]] },
      { at: 2100, enemies: [['escudo', 'R', 0], ['escudo', 'R', 10], ['escudo', 'L', 20], ['tirador', 'R', 80], ['tirador', 'L', 120]] },
      { at: 2480, boss: true, titulo: 'GUARDAESPALDAS 1', bossName: 'EL VELOZ', enemies: [['veloz', 'R', 30]] },
      { at: 2480, boss: true, titulo: 'GUARDAESPALDAS 2', bossName: 'EL GRANDOTE', enemies: [['grandote', 'R', 30]], toast: 'EL GRANDOTE: cuando pisa fuerte larga una onda por el piso. ¡SALTÁ para esquivarla!' },
      { at: 2480, boss: true, titulo: 'GUARDAESPALDAS 3', bossName: 'EL ESTRATEGA', enemies: [['estratega', 'R', 30]] },
    ],
    events: [],
    toasts: ['La marcha de los jubilados es pacífica: a los jubilados y manifestantes NUNCA se los ataca. Los que reprimen son otros.'],
    extras(s) {
      // la marcha: jubilados con carteles y banderas, y la ronda de las Madres
      const lines = ['¡LOS JUBILADOS NO SE TOCAN!', '¡AUMENTO YA!', '¡LA PATRIA NO SE VENDE!', '¡40 AÑOS DE APORTES!', '¡NO A LA REPRESIÓN!'];
      const xs = [300, 380, 520, 600, 1060, 1120, 1680, 1820, 1990, 2120];
      xs.forEach((x, i) => s.add(new Manifestante(i % 3 === 0 ? 'jubilada' : i % 3 === 1 ? 'jubilado' : 'manifestante', x, 136 + (i % 2) * 3, { tool: i % 2 ? 'pancarta' : 'bandera', lines, facing: i % 2 ? -1 : 1 })));
      for (let i = 0; i < 5; i++) s.add(new Manifestante('madre', 1240, 150, { ronda: { cx: 1240, cy: 152, a: i / 5 * Math.PI * 2 }, lines: ['¡MEMORIA, VERDAD Y JUSTICIA!', '¡NUNCA MÁS!'] }));
    },
    outro: outro4Script,
  };
  return L;
})();

// ---------- CASA DE GOBIERNO: la pelea final ----------
const LEVEL_FINAL = {
  num: 5, name: 'EL SALÓN PRINCIPAL', bannerA: 'CASA DE GOBIERNO', length: W, yMin: 140, yMax: 216, music: 'final',
  facades: [], phase2: false, chipiLibre: false,
  props: [{ kind: 'arana', x: 80, y: 0 }, { kind: 'arana', x: 240, y: 0 }, { kind: 'jaula', x: 286, y: 138 }, { kind: 'atril', x: 200, y: 140 }],
  drawBg(camX, f) { drawSalon(LEVEL_FINAL, camX, f, LEVEL_FINAL.phase2); },
  breakables: [], throwables: [{ kind: 'caja', x: 40, y: 150 }, { kind: 'botella', x: 30, y: 206 }], items: [{ kind: 'coca', x: 20, y: 180 }], npcs: [],
  waves: [{ at: 0, boss: true, music: 'final', titulo: '¡JEFE FINAL!', bossName: 'EL PELUCA', enemies: [['peluca', 'R', 20]] }],
  events: [{ at: 0, type: 'cocas' }],
  toasts: ['¡El último! Dos barras de vida. Usen todo: combos, especiales... ¡y a DIEGO!'],
  extras() { LEVEL_FINAL.phase2 = false; LEVEL_FINAL.chipiLibre = false; },
  outro: endingScript,
  afterOutro: () => Game.set(new Cutscene(LEVEL1, 0, epilogoScript, () => Game.set(new EndScene()))),
};

// eventos especiales de nivel
function levelEvent(s, ev) {
  if (ev.type === 'cocas') {
    // en la pelea final aparece una lata de Cola cada tanto
    const tick = () => { if (G === s && !s.levelDone) { if (!s.entities.some((e) => e.isItem && e.kind === 'coca')) s.add(new Item('coca', s.camX + rand(30, W - 30), rand(150, 210), true)); setTimeoutFrames(900, tick); } };
    setTimeoutFrames(900, tick);
  }
}

// =============================================================
//  Cinemáticas
// =============================================================
function* outro2Script(s) {
  // llegada al centro en moto
  Music.play('intro');
  const moto = s.moto(-80, 196); moto.riders = ['juancho', 'mariano']; moto.facing = 1;
  moto.goTo(150, 196, 3);
  s.caption = 'EL CENTRO PORTEÑO.';
  yield () => !moto.moving;
  Sound.sfx('screech'); yield 30;
  moto.riders = null;
  const J = s.person('juancho', 160, 182, { tool: 'tijeras', pose: 'idle' }), M = s.person('mariano', 136, 186, { tool: 'maquina', pose: 'idle' });
  s.caption = null;
  s.say('MARIANO', 'Tengo el collar y el huesito. Chipi pasó por acá, seguro.');
  yield 1;
  s.say('JUANCHO', 'Ministerios, bancos, cuevas de dólares... esto está lleno de chantas.');
  yield 1;
  s.say('MARIANO', 'Ojo que acá los malos tienen traje.');
  yield 1;
  J.goTo(400, 170, 1.4); M.goTo(400, 190, 1.4);
  yield 50;
}

function* introLevel3(s) {
  s.card = { a: 'NIVEL 3', b: 'CAMINO AL PODER', c: 'EL CENTRO', t: 0 };
  yield 120;
}

function* outro3Script(s, pos, bx, by) {
  const has = (c) => pos.find((p) => p.char === c);
  const pj = has('juancho') || { x: s.camX + 120, y: 160 }, pm = has('mariano') || { x: s.camX + 100, y: 185 };
  const J = s.person('juancho', pj.x, pj.y, { tool: 'tijeras', pose: 'idle' });
  const M = s.person('mariano', pm.x, pm.y, { tool: 'maquina', pose: 'idle' });
  const B = s.person('juancho', bx, by, { look: ENEMY_TYPES.funcionarioJefe.look, pose: 'down', scale: 1.4 }); B.facing = -1;
  yield 40;
  s.say('EL FUNCIONARIO', '¡Basta, basta! ¡Yo sólo llevaba las valijas! ¡Y al perro, que era parte del paquete!');
  yield 1;
  s.say('JUANCHO', '¿Dónde está Chipi?');
  yield 1;
  s.say('EL FUNCIONARIO', 'En la Casa de Gobierno... lo tiene EL JEFE. Dice que es "propiedad privada".');
  yield 1;
  s.say('EL FUNCIONARIO', 'La puerta tiene un teclado de cuatro números. Yo no lo sé... dicen que es una fecha de fútbol.');
  yield 1;
  s.say('MARIANO', 'Uno... nueve... ocho... ¿Te suena, Juancho?');
  yield 1;
  s.say('JUANCHO', 'Me suena a la mejor fecha de la historia. Vamos a Plaza de Mayo.');
  yield 1;
  J.goTo(s.camX + W + 40, 170, 1.5); M.goTo(s.camX + W + 40, 190, 1.5);
  yield 70;
}

function* introLevel4(s) {
  Music.play('plaza');
  const J = s.person('juancho', 40, 176, { tool: 'tijeras' }), M = s.person('mariano', 20, 196, { tool: 'maquina' });
  J.goTo(140, 176, 1.2); M.goTo(120, 196, 1.2);
  s.caption = 'PLAZA DE MAYO. MIÉRCOLES.';
  yield () => !J.moving && !M.moving;
  s.caption = null;
  s.say('MARIANO', 'Es la marcha de los jubilados, como todos los miércoles.');
  yield 1;
  s.say('JUANCHO', 'Mi viejo viene a marchar acá. A ellos ni los toquen, ¿eh?');
  yield 1;
  s.say('MARIANO', 'Al revés: hay que cuidarlos. Ahí vienen los que reprimen.');
  yield 1;
  s.card = { a: 'NIVEL 4', b: 'PLAZA DE MAYO', c: 'LA CASA ROSADA ESTÁ AL FONDO', t: 0 };
  yield 120;
}

function* outro4Script(s, pos, bx, by) {
  const has = (c) => pos.find((p) => p.char === c);
  const pj = has('juancho') || { x: s.camX + 120, y: 170 }, pm = has('mariano') || { x: s.camX + 100, y: 190 };
  const J = s.person('juancho', pj.x, pj.y, { tool: 'tijeras', pose: 'idle' });
  const M = s.person('mariano', pm.x, pm.y, { tool: 'maquina', pose: 'idle' });
  const B = s.person('juancho', bx, by, { look: ENEMY_TYPES.estratega.look, pose: 'down', scale: 1.25 }); B.facing = -1;
  yield 40;
  s.say('EL ESTRATEGA', 'Imposible... Esto no estaba en el plan...');
  yield 1;
  s.say('MARIANO', 'Tu plan no contaba con dos peluqueros de barrio.');
  yield 1;
  const door = s.camX + (2690 - s.camX);
  J.goTo(door - 14, 150, 1.4); M.goTo(door - 36, 160, 1.4);
  yield () => !J.moving && !M.moving;
  J.facing = M.facing = 1;
  s.say('JUANCHO', 'Ahí está el teclado. Cuatro números.');
  yield 1;
  s.say('MARIANO', 'Y ya los tenemos a los cuatro.');
  yield 1;
}

function* introFinal(s) {
  Music.play('intro');
  const P = s.person('juancho', 200, 140, { look: LOOKS.peluca, pose: 'idle', tool: 'microfono', scale: 1.4 }); P.facing = -1;
  const J = s.person('juancho', -30, 176, { tool: 'tijeras' }), M = s.person('mariano', -50, 198, { tool: 'maquina' });
  s.caption = 'CASA DE GOBIERNO. EL SALÓN PRINCIPAL.';
  yield 60;
  s.caption = null;
  s.bubble(P, '¡...Y POR ESO EL PERRO ES PROPIEDAD PRIVADA!', 110);
  yield 110;
  Sound.sfx('bark');
  yield 20;
  J.goTo(80, 176, 1.6); M.goTo(60, 198, 1.6);
  yield () => !J.moving && !M.moving;
  s.say('MARIANO', '¡CHIPI! ¡Está en la jaula!');
  yield 1;
  s.say('EL PELUCA', '¿Y ustedes quiénes son? ¿Casta? ¿Zurdos? ¡¿Peluqueros?!');
  yield 1;
  s.say('JUANCHO', 'Somos los de El Salón del Sir. Y ese pelo necesita un corte urgente.');
  yield 1;
  s.say('MARIANO', 'Devolvé a Chipi. Por las buenas o por las malas.');
  yield 1;
  s.say('EL PELUCA', '¡NO HAY PLATA! ¡NO HAY PERRO! ¡AFUERA!', '#ff7675');
  yield 1;
}

function* endingScript(s, pos, bx, by) {
  Music.play('ending');
  const has = (c) => pos.find((p) => p.char === c);
  const pj = has('juancho') || { x: 120, y: 170 }, pm = has('mariano') || { x: 100, y: 192 };
  const J = s.person('juancho', pj.x, pj.y, { tool: 'tijeras', pose: 'idle' });
  const M = s.person('mariano', pm.x, pm.y, { tool: 'maquina', pose: 'idle' });
  const B = s.person('juancho', bx, by, { look: LOOKS.pelucaMonstruo, pose: 'down', scale: 1.7 }); B.facing = -1;
  yield 50;
  s.bubble(B, 'No... hay... plata...', 90);
  yield 90;
  J.goTo(262, 150, 1.5); M.goTo(250, 170, 1.5);
  yield () => !J.moving && !M.moving;
  Sound.sfx('snip'); yield 20; Sound.sfx('break');
  LEVEL_FINAL.chipiLibre = true;
  const C = s.dog(286, 140); C.facing = -1;
  Sound.sfx('bark'); s.bubble(C, '¡GUAU! ¡GUAU!');
  C.goTo(232, 162, 2.2);
  yield () => !C.moving;
  J.pose = M.pose = 'cheer'; J.tool = M.tool = null;
  Sound.sfx('solid');
  s.say('JUANCHO', '¡CHIPI! ¡Te extrañamos, gordo!');
  yield 1;
  s.say('MARIANO', 'Ya está, Chipi. Nos vamos a casa.');
  yield 1;
  s.card = { a: 'CHIPI', b: 'RESCATADO', c: 'OPERACIÓN RESCATE: CUMPLIDA', t: 0 };
  yield 150;
}

function* epilogoScript(s) {
  // de vuelta al barrio, caminando, hasta El Salón del Sir
  s.camX = 0;
  const J = s.person('juancho', 330, 160), M = s.person('mariano', 360, 178), C = s.dog(345, 170);
  J.facing = M.facing = C.facing = -1;
  s.caption = 'DE VUELTA EN EL BARRIO.';
  J.goTo(70, 152, 0.8); M.goTo(98, 160, 0.8); C.goTo(124, 166, 0.8);
  yield () => !J.moving && !M.moving && !C.moving;
  s.caption = null;
  J.facing = M.facing = 1; C.facing = 1;
  s.say('MARIANO', '¿Abrimos? Debe haber cola de clientes.');
  yield 1;
  s.say('JUANCHO', 'Primero un pucho. Después abrimos.');
  yield 1;
  Sound.sfx('bark'); s.bubble(C, '¡GUAU!');
  J.pose = M.pose = 'cheer';
  yield 90;
}

// ---------- teclado de seguridad: 1 9 8 6 ----------
class KeypadScene {
  constructor() { this.f = 0; this.typed = ''; Music.stop(); }
  update() {
    this.f++;
    const code = '1986';
    if (this.f > 40 && this.f % 34 === 0 && this.typed.length < 4) { this.typed += code[this.typed.length]; Sound.sfx('select'); }
    if (this.typed.length === 4 && this.f === 40 + 34 * 4 + 30) { Sound.sfx('logo'); }
    if (this.f > 40 + 34 * 4 + 150 || (this.f > 30 && Pads.some((p) => p.pressed('start')))) startFinal();
  }
  draw() {
    rect(0, 0, W, H, '#1a1014');
    rect(W / 2 - 70, 18, 140, 196, '#2d3436'); rect(W / 2 - 66, 22, 132, 188, '#3d4a4f');
    rect(W / 2 - 56, 30, 112, 26, '#0b2e13');
    const shown = this.typed.padEnd(4, '_').split('').join(' ');
    txt(shown, W / 2, 36, '#2ecc71', 'center', 16, null);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    keys.forEach((k, i) => {
      const x = W / 2 - 48 + (i % 3) * 34, y = 66 + Math.floor(i / 3) * 30;
      const lit = this.typed.length && this.typed[this.typed.length - 1] === k && this.f % 34 < 14;
      rect(x - 1, y - 1, 30, 24, '#111111'); rect(x, y, 28, 22, lit ? '#f6c90e' : '#b2bec3');
      txt(k, x + 14, y + 7, lit ? '#111111' : '#2d3436', 'center', 8, null);
    });
    if (this.typed.length === 4 && this.f > 40 + 34 * 4 + 24) {
      const ok = (this.f >> 3) % 2;
      rect(0, 96, W, 34, 'rgba(0,0,0,0.75)');
      txt('ACCESO CONCEDIDO', W / 2, 102, ok ? '#2ecc71' : '#ffffff', 'center', 16);
      txt('1986 · MÉXICO · ¡GRACIAS, DIEGO!', W / 2, 120, '#74b9e8', 'center', 8);
    }
    txt('CASA DE GOBIERNO · INGRESO RESTRINGIDO', W / 2, 4, '#e8a3a3', 'center', 8);
  }
}

// ---------- pantalla final ----------
class EndScene {
  constructor() { this.f = 0; Music.play('ending'); }
  update() { this.f++; if (this.f > 240 && anyConfirm()) Game.set(new TitleScene()); }
  draw() {
    drawBackground(LEVEL1, 0, this.f);
    drawPerson(70, 152, 1, LOOKS.juancho, 'cheer', this.f, {});
    drawPerson(98, 160, 1, LOOKS.mariano, 'cheer', this.f + 7, {});
    drawDog(124, 166, 1, this.f, false, 1, 'salta'); // pantalla de FIN: Chipi salta de contento
    const a = Math.min(1, this.f / 60);
    ctx.save(); ctx.globalAlpha = a;
    rect(0, 166, W, 58, 'rgba(0,0,0,0.7)');
    txt('FIN', W / 2, 172, '#f6c90e', 'center', 24, '#7a1f1f');
    const tot = (Campaign.score[0] || 0) + (Campaign.score[1] || 0);
    txt('PUNTAJE: ' + tot + '   SOLIDARIDAD: ' + Campaign.acciones + '   PISTAS: ' + Campaign.pistas.length, W / 2, 198, '#ffffff', 'center', 8);
    ctx.restore();
    if (this.f > 120) {
      rect(0, 0, W, 40, 'rgba(0,0,0,0.55)');
      txt('CHIPI: OPERACIÓN RESCATE', W / 2, 6, '#ffffff', 'center', 8);
      txt('HECHO EN EL SALÓN DEL SIR · 1986', W / 2, 20, '#74b9e8', 'center', 8);
    }
    if (this.f > 240 && (this.f >> 4) % 2) txt('APRETÁ ENTER', W / 2, 212, '#74b9e8', 'center', 8);
  }
}

// ---------- flujo entre niveles ----------
function startLevel2() { Game.set(new MotoScene()); }
function startLevel3() { Campaign.level = 3; Game.set(new Cutscene(LEVEL3, 0, introLevel3, () => Game.set(new PlayScene(LEVEL3)))); }
function startLevel4() { Campaign.level = 4; Game.set(new Cutscene(LEVEL4, 0, introLevel4, () => Game.set(new PlayScene(LEVEL4)))); }
function startFinal() { Campaign.level = 5; LEVEL_FINAL.phase2 = false; LEVEL_FINAL.chipiLibre = false; Game.set(new Cutscene(LEVEL_FINAL, 0, introFinal, () => Game.set(new PlayScene(LEVEL_FINAL)))); }
function nextAfterDigit(n) {
  if (n === 1) startLevel2();
  else if (n === 2) startLevel3();
  else if (n === 3) startLevel4();
  else Game.set(new KeypadScene());
}
