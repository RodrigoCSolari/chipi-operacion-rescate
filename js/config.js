'use strict';
// =============================================================
//  CHIPI: OPERACIÓN RESCATE — Configuración
//  Todo lo que se puede ajustar sin tocar la lógica del juego.
// =============================================================

const CONFIG = {
  VIDAS: 3,                    // vidas por jugador
  CONTINUES: 3,                // continues por partida
  VIDA_JUGADOR: 100,
  COCA_CURA: 35,               // vida que recupera una lata de Cola

  SOLIDARIDAD_MAX: 100,
  SOLIDARIDAD_POR_ACCION: 34,  // 3 acciones llenan la barra (se vacía al invocar a Diego y se vuelve a llenar)

  // Maradona se habilita a partir del Nivel 3 (confirmado). Para probarlo antes: index.html#maradona
  MARADONA_NIVEL_MINIMO: /maradona/.test(location.hash) ? 1 : 3,
  DIEGO_DANIO_JEFE: 15,        // daño de cada pelota de Diego contra un jefe

  // Especiales: cada N enemigos derrotados el jugador gana una carga (contador individual).
  ENEMIGOS_POR_CARGA: 3,
  CARGAS_MAX: 3,
  CARGAS_INICIALES: 1,

  // Camiseta (Mariano: Boca · Juancho: San Lorenzo): se carga sumando puntos y derrotando enemigos.
  // Se activa con ARMA + SALTO juntos y dura 5 segundos (300 cuadros). Sin límite de usos.
  CAMISETA_PUNTOS: 3500,       // puntos para cargarla (≈ 6 enemigos)
  CAMISETA_DURACION: 300,
  CAMISETA_DANIO: 2,           // multiplica el daño de los golpes mientras dura

  // Café: el cafetero pasa cada tanto por los niveles 1, 3 y 4 y convida un café
  CAFE_CURA: 35,               // igual que la lata de Cola
  CAFE_CADA: 2400,             // cuadros entre visitas (40 s) + hasta 20 s al azar

  MULT_VIDA_2J: 1.35,         // con 2 jugadores los enemigos aguantan más
  ENEMIGOS_1J: 0.65,           // con 1 jugador cada oleada trae ~65% de los enemigos (mínimo 2)
  DIFICULTAD_POR_NIVEL: 0.15,  // +15% de vida de los enemigos en cada nivel
  OBJETOS_DEL_CARRO: 3,        // objetos que da el carro del cartonero después de ayudarlo
};

// Colores de los personajes. Ajustar para que se parezcan a los verdaderos Juancho, Mariano y Chipi.
const LOOKS = {
  // Juancho (según fotos): crop corto con fade, anteojos de sol redondos negros, barba recortada,
  // tatuajes a color en los brazos y flor en el cuello, arito, cadenita.
  // Uniforme del salón (igual para los dos): remera blanca de manga corta y pantalón de vestir beige.
  juancho: {
    cabeza: 'juancho', sprite: 'juancho',
    piel: '#ecbf9c', pelo: '#2a211c', hair: 'crop', cropAlto: 2, barba: '#4a3a30', barbaTipo: 'recortada',
    redondos: { marco: '#2c2c33', lente: '#0d0d10' }, aro: '#d4af37', cadenita: true,
    tatuajes: 'color', tatCuello: true, tatCara: true,
    remera: '#f4f4f0', pantalon: '#cdb48c', zapas: '#f0f0f0', cig: true,
  },
  // Mariano (según fotos): crop con flequillo y costados rebajados, cejas gruesas, barba recortada,
  // aritos, tatuajes en brazos, cuello y sien; zapatillas de futsal blancas con punta azul y suela de goma.
  // Uniforme del salón: remera blanca de manga corta y pantalón de vestir beige.
  mariano: {
    cabeza: 'mariano', sprite: 'mariano',
    piel: '#d9a47c', pelo: '#16110e', hair: 'crop', cropAlto: 3, cropFlequillo: true, cejasGruesas: true,
    barba: '#1e1612', barbaTipo: 'recortada', aro: '#e0e0e0', tatuajes: 'tinta', tatCuello: true, tatSien: true,
    build: 'fornido', remera: '#f4f4f0', pantalon: '#cdb48c', zapas: '#f4f4f4', zapasPunta: '#2f6fd6', suela: '#c8742c',
  },
  diego:   { piel: '#c68a5a', pelo: '#141010', hair: 'curlyBig', remera: '#75aadb', remera2: '#ffffff', stripes: true, pantalon: '#141414', shorts: true, medias: '#1f3a93', zapas: '#111111' },
  secuestrador: { piel: '#d8a47f', pelo: '#111111', hair: 'bald', suit: '#16161c', tie: '#16161c', pantalon: '#16161c', zapas: '#111111', glasses: true, mangas: true },
  cartonero: { piel: '#a87452', pelo: '#3b2b20', hair: 'cap', gorra: '#34495e', remera: '#7f8c8d', pantalon: '#5d4e37', zapas: '#333333', mangas: true, barba: '#3b2b20' },
  vecina:    { piel: '#f0c8a0', pelo: '#bdc3c7', hair: 'bun', remera: '#e84393', pantalon: '#6c5ce7', zapas: '#2d3436', mangas: true },
  calle:     { piel: '#b98a64', pelo: '#7f8c8d', hair: 'short', barba: '#95a5a6', remera: '#6d4c41', pantalon: '#455a64', zapas: '#3e2723', mangas: true },
};

// Chipi: border collie blanco y negro
const CHIPI_COLORES = { cuerpo: '#1f1d24', pecho: '#f4f1ea', oreja: '#141218', collar: '#e74c3c', border: true };

// Trucos (se activan en la pantalla de título)
// inmortal: izquierda, derecha, abajo, arriba + PATADA → te pegan pero la vida no baja
const Trucos = { inmortal: false };

// Estado de la partida (se conserva entre niveles)
let Campaign = null;
function newCampaign(mode, p1Char) {
  return {
    mode,                   // '1p' | '2p'
    p1Char,                 // personaje del jugador 1
    solidaridad: 0,
    acciones: 0,
    codigo: [null, null, null, null],
    pistas: [],
    score: [0, 0],
    camiseta: [0, 0],       // carga de la camiseta de cada jugador
    continues: CONFIG.CONTINUES,
    level: 1,
  };
}
