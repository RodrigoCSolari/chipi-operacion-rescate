'use strict';
// =============================================================
//  Niveles. Cada nivel es sólo datos: fachadas, objetos, vecinos y oleadas.
//  "at" de una oleada = posición de la cámara donde se traba la pantalla.
// =============================================================

function buildFacades(seq, length) {
  const out = [];
  let x = 0, i = 0;
  while (x < length + 60) {
    const s = i < seq.length ? seq[i] : seq[1 + ((i - 1) % (seq.length - 1))];
    out.push(Object.assign({}, s, { x }));
    x += s.w; i++;
  }
  return out;
}

const BARRIO_FACHADAS = [
  { type: 'salon', w: 150, top: 30, wall: '#d9c9a3' },
  { type: 'edificio', w: 96, top: 12, wall: '#c2a68a' },
  { type: 'kiosco', w: 88, top: 40, wall: '#e6d3b3' },
  { type: 'academia', w: 120, top: 20, wall: '#8e9aaf' },
  { type: 'persiana', w: 96, top: 34, wall: '#c9a27e' },
  { type: 'cafe', w: 128, top: 18, wall: '#a3826c' },
  { type: 'edificio', w: 96, top: 8, wall: '#d4c4b0' },
  { type: 'almacen', w: 112, top: 36, wall: '#e0cda9' },
  { type: 'financiera', w: 104, top: 16, wall: '#7f8c8d' },
  { type: 'verduleria', w: 112, top: 40, wall: '#d8c3a5' },
  { type: 'edificio', w: 96, top: 20, wall: '#b0a18f' },
  { type: 'farmacia', w: 96, top: 30, wall: '#e3dccf' },
  { type: 'pizzeria', w: 112, top: 26, wall: '#cfa77c' },
  { type: 'persiana', w: 96, top: 38, wall: '#bfa58a' },
  { type: 'academia', w: 120, top: 18, wall: '#9b8fb0' },
  { type: 'kiosco', w: 88, top: 40, wall: '#e6d3b3' },
  { type: 'edificio', w: 96, top: 10, wall: '#c8b49a' },
  { type: 'cafe', w: 128, top: 24, wall: '#a3826c' },
  { type: 'almacen', w: 112, top: 30, wall: '#e0cda9' },
  { type: 'edificio', w: 96, top: 14, wall: '#bca58c' },
  { type: 'financiera', w: 104, top: 12, wall: '#7f8c8d' },
  { type: 'persiana', w: 96, top: 36, wall: '#c9a27e' },
  { type: 'edificio', w: 96, top: 16, wall: '#d4c4b0' },
  { type: 'verduleria', w: 112, top: 40, wall: '#d8c3a5' },
];

const LEVEL1 = (() => {
  const length = 2560;
  const facades = buildFacades(BARRIO_FACHADAS, length);

  // heladeras de comercios (se rompen y dan una lata de Cola)
  const breakables = [];
  for (const f of facades) if ((f.type === 'kiosco' || f.type === 'almacen') && f.x < 2300) breakables.push({ kind: 'heladera', x: f.x + f.w - 16, y: 135, drop: 'coca' });
  breakables.push({ kind: 'dispenser', x: 1015, y: 134, drop: 'coca' });

  // árboles y faroles sobre el cordón
  const props = [];
  let k = 0;
  for (let x = 260; x < length; x += 150, k++) props.push({ kind: k % 2 ? 'farol' : 'arbol', x, y: 180 });
  props.push({ kind: 'parada', x: 905, y: 179 });
  props.push({ kind: 'moto', x: 2500, y: 200 });

  return {
    num: 1,
    name: 'EL BARRIO',
    length,
    yMin: 132,
    yMax: 216,
    music: 'tango', tango: true, // tango de base; rock cuando aparecen enemigos
    facades,
    props,
    breakables,
    throwables: [
      { kind: 'caja', x: 360, y: 140 }, { kind: 'tacho', x: 640, y: 142 }, { kind: 'caja', x: 1240, y: 146 },
      { kind: 'tacho', x: 1460, y: 140 }, { kind: 'caja', x: 1980, y: 150 }, { kind: 'tacho', x: 2150, y: 142 }, { kind: 'botella', x: 2300, y: 160 },
    ],
    items: [
      { kind: 'plato', x: 470, y: 200 },
      { kind: 'coca', x: 1100, y: 206 },
      { kind: 'foto', x: 1130, y: 168 },
      { kind: 'naranja', x: 1290, y: 200 }, { kind: 'naranja', x: 1420, y: 172 }, { kind: 'naranja', x: 1490, y: 206 },
      { kind: 'plato', x: 1650, y: 152 },
    ],
    npcs: [
      {
        kind: 'cartonero', x: 720, y: 146, facing: -1, needs: 'plato', name: 'CARTONERO',
        pedido: 'Hace dos días que no como nada, pibe...',
        gracias: '¡Gracias, pibe! Dios te lo pague.',
        pista: 'CARTONERO: "Vi pasar un auto negro a toda velocidad con un perrito ladrando. Iba para el centro."',
      },
      {
        kind: 'vecina', x: 1360, y: 140, facing: -1, needs: 'naranjas', name: 'DOÑA ROSA',
        pedido: '¡Ay, nene! Se me cayeron las naranjas. ¿Me juntás 3?',
        gracias: '¡Gracias, querido! Sos un sol.',
        pista: 'DOÑA ROSA: "Esos del auto negro estuvieron toda la mañana. Hablaban de un tal JEFE, uno de pelo revuelto."',
      },
      {
        kind: 'calle', sprite: 'julio', x: 1900, y: 142, facing: -1, needs: 'plato', name: 'DON JULIO',
        pedido: '¿Una ayudita, maestro?',
        gracias: '¡Gracias, hermano! Hoy como caliente.',
        pista: 'DON JULIO: "El Gurú Millonario trabaja para los del auto negro. Está acá a la vuelta, vendiendo cursos."',
      },
    ],
    waves: [
      { at: 80, enemies: [['vendedor', 'R', 0], ['vendedor', 'R', 60]] },
      { at: 400, enemies: [['estafador', 'R', 0], ['estafador', 'L', 30], ['vendedor', 'R', 90]] },
      { at: 800, enemies: [['vendedor', 'R', 0], ['estafador', 'R', 40], ['patovica', 'R', 100], ['estafador', 'L', 160]] },
      { at: 1180, enemies: [['transito', 'R', 0], ['vendedor', 'L', 20], ['transito', 'R', 80], ['patovica', 'R', 160]] },
      { at: 1580, enemies: [['patovica', 'R', 0], ['estafador', 'L', 30], ['transito', 'L', 110], ['vendedor', 'R', 160]] },
      { at: 1900, enemies: [['vendedor', 'R', 0], ['estafador', 'R', 20], ['transito', 'L', 60], ['patovica', 'R', 140], ['vendedor', 'L', 200]] },
      { at: 2240, boss: true, enemies: [['guru', 'R', 30]] },
    ],
    events: [
      { at: 540, type: 'colectivo', dir: -1 },
      { at: 1480, type: 'colectivo', dir: 1 },
    ],
  };
})();
