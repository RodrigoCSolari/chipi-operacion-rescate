# CHIPI: OPERACIÓN RESCATE

Beat 'em up 16 bits, cooperativo para 2 jugadores, ambientado en Buenos Aires.
Juancho y Mariano, peluqueros de **El Salón del Sir**, salen a rescatar a su perro Chipi.

## Cómo jugar

Abrí `index.html` con doble clic (Chrome, Edge o Firefox). No hace falta instalar nada ni tener internet.

| Acción | Jugador 1 | Jugador 2 | Joystick |
|---|---|---|---|
| Mover | W A S D | Flechas | Cruz / palanca |
| Piña | J | Num 1 o `,` | X |
| Patada | K | Num 2 o `.` | Y |
| Arma (tijeras / máquina) | L | Num 3 o `-` | B |
| Salto | Espacio | Num 0 o Shift der. | A |
| Pausa | Enter | Num Enter | Start |

- **Combos:** 3 golpes mezclando piña y patada (P-P-K, K-K-P, P-K-P…). El tercero derriba.
- **Piña + patada juntas:** giro que pega a los dos lados.
- **Ataque fuerte:** adelante + Arma. **Ataque aéreo:** salto + cualquier golpe.
- **Especial** (se carga cada 3 enemigos): abajo, adelante + Arma. Juancho: lluvia de cigarrillos. Mariano: pelotazo.
- **Diego** (sólo Mariano, barra de solidaridad llena): abajo, arriba + Arma.
- **Levantar objetos:** Piña al lado de una caja, botella, tacho o del carro del cartonero (después de ayudarlo). Cualquier ataque los arroja.
- El jugador 2 se suma en cualquier momento apretando un botón.
- **M:** sonido on/off.

## Qué tiene el prototipo

- Pantalla de título, menú (1 jugador Juancho / Mariano, 2 jugadores) y controles.
- **Cinemática del secuestro:** el paseo, el auto negro, "¡SE LLEVARON A CHIPI!", las tijeras y la máquina.
- **Nivel 1 — El Barrio** completo: fachadas porteñas (El Salón del Sir, kiosco, almacén, café, verdulería, financiera, "Trading VIP"…), árboles, faroles, colectivos que cruzan la calle.
- **Enemigos:** vendedores de cursos «QUERER SER MILLONARIO» (con su cartel, tiran laptops y retroceden), estafadores, patovicas de la financiera y agentes de tránsito (sus golpes "detienen": aturden más).
- **Jefe:** El Gurú Millonario (tira cursos, embiste, llama refuerzos a mitad de vida).
- **Solidaridad:** plato de pollo para el cartonero, naranjas para Doña Rosa, comida para Don Julio. Cada uno agradece y da una pista.
- **Maradona:** Mariano abre el librito, se oscurece el cielo, Diego baja y patea cinco pelotas a cinco enemigos.
- Coca-Cola en heladeras y dispensers, foto de Chipi como pista, vidas, continues, puntaje.
- Final del nivel: el Gurú confiesa, suben a la moto de Juancho y se revela el **primer dígito: 1**.
- Música y sonidos chiptune originales, generados por código.

## Estructura del código (para el programador)

```
index.html          página que carga todo
js/config.js        valores ajustables (vidas, solidaridad, colores de personajes…)
js/engine.js        pantalla, teclado/joystick, sonido y música
js/retratos.js      retratos pixel art de Juancho y Mariano, generados a partir de fotos reales
js/cabezas.js       cabezas de Juancho y Mariano dibujadas píxel por píxel (con expresiones)
js/art.js           el resto del pixel art (dibujado por código)
js/entities.js      jugadores, enemigos, jefe, proyectiles, objetos, vecinos, Diego
js/levels.js        datos de los niveles (fachadas, oleadas, ítems, vecinos)
js/scenes.js        título, cinemáticas, juego, pantalla del dígito, game over
js/main.js          bucle principal a 60 cuadros por segundo
docs/               documentos de diseño + decisiones del prototipo
```

JavaScript puro, sin dependencias ni compilación. Resolución nativa 320×224 (como la Sega Genesis), escalada en pantalla.

**Atajos de desarrollo:** `index.html#demo=intro`, `#demo=pelea`, `#demo=jefe`, `#demo=diego`, `#demo=logo`, `#demo=final`, `#demo=controles`, `#demo=personajes` (hoja con todos los personajes; flechas ← → cambian de pose).

**Personalizar el aspecto:** los colores de Juancho, Mariano y Chipi están en `js/config.js` (`LOOKS` y `CHIPI_COLORES`), para que se parezcan a los de verdad.

## Próximos pasos

1. Nivel 2 — La persecución (moto, collar y huesito).
2. Nivel 3 — Camino al poder.
3. Nivel 4 — Plaza de Mayo (marcha de jubilados como zona protegida, policías, grupos de choque, tres guardaespaldas).
4. Casa de Gobierno: teclado 1986, jefe final en dos fases, final en El Salón del Sir.
5. Reemplazar el arte por código por sprites dibujados a mano, cuando los haya.

La fuente "Press Start 2P" (de CodeMan38) se usa bajo licencia SIL Open Font License (`assets/fonts/OFL.txt`).
