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
- **Camiseta** (se carga sumando puntos; rayita de colores debajo de la vida): **Arma + Salto juntos**. Durante 5 segundos Mariano juega con la de Boca y Juancho con la de San Lorenzo: pegan el doble, cada golpe derriba, corren más y aguantan más. Se vuelve a cargar y se usa las veces que quieras.
- **Diego** (Juancho o Mariano, barra de solidaridad llena, desde el Nivel 1): abajo, arriba + Arma. Diego queda solo en pantalla, dice su frase y llena la pantalla de pelotas.
- **El cafetero** pasa cada tanto por los niveles: acercate y te convida un café que recupera vida, igual que la lata de Cola.
- **Levantar objetos:** Piña al lado de una caja, botella, tacho o del carro del cartonero (después de ayudarlo). Cualquier ataque los arroja.
- El jugador 2 se suma en cualquier momento apretando un botón.
- **M:** sonido on/off.
- **Truco de vida infinita:** en la pantalla de título apretá izquierda, derecha, abajo, arriba y PATADA (K / X en el joystick). Te siguen pegando, pero la vida no baja. Repetirlo lo desactiva.

**En la moto (Nivel 2):** arriba/abajo cambia de carril, izquierda/derecha frena y acelera, SALTO salta pozos y barreras de conos, PIÑA / PATADA pegan desde la moto y **ARMA escupe** (adelante o atrás) a los que se acercan. Con 2 jugadores, el jugador 1 maneja y los dos pegan y escupen. El recorrido pasa por Corrientes (Gran Rex, Güerrín, librerías), la 9 de Julio con el Obelisco y Rivadavia (cine Gaumont).

**Música:** tango llevado al beat de base; cuando aparecen enemigos cambia a rock, y cuando se termina el peligro vuelve el tango.

## El juego completo

1. **Intro:** el secuestro de Chipi.
2. **Nivel 1 — El Barrio** → jefe: El Gurú Millonario → dígito **1**.
3. **Nivel 2 — La Persecución** (moto) → jefe: el patrullero → dígito **9**.
4. **Nivel 3 — Camino al Poder** (centro) → jefe: El de las Valijas → dígito **8**.
5. **Nivel 4 — Plaza de Mayo** (marcha de jubilados, Madres) → los tres guardaespaldas → dígito **6**.
6. **Casa de Gobierno:** teclado **1986** y jefe final, El Peluca (dos fases, dos barras).
7. **Final:** Chipi libre y de vuelta en El Salón del Sir.

## Qué tiene el juego

- Pantalla de título, menú (1 jugador Juancho / Mariano, 2 jugadores) y controles.
- **Cinemática del secuestro:** el paseo, el auto negro, "¡SE LLEVARON A CHIPI!", las tijeras y la máquina.
- **Nivel 1 — El Barrio** completo: fachadas porteñas (El Salón del Sir, kiosco, almacén, café, verdulería, financiera, "Trading VIP"…), árboles, faroles, colectivos que cruzan la calle.
- **Enemigos:** vendedores de cursos «QUERER SER MILLONARIO» (con su cartel, tiran laptops y retroceden), estafadores, patovicas de la financiera y agentes de tránsito (tiran conos y sus golpes "detienen": aturden más).
- **Jefe:** El Gurú Millonario (tira cursos, embiste, llama refuerzos a mitad de vida).
- **Solidaridad:** plato de pollo para el cartonero, naranjas para Doña Rosa, comida para Don Julio. Cada uno agradece y da una pista.
- **Maradona:** se oscurece el cielo, Diego baja solo, dice «Muchachos, tranquilo que yo la ayudo con estos botones» y llena la pantalla de pelotas.
- Latas de Cola en heladeras y dispensers, foto de Chipi como pista, vidas, continues, puntaje.
- Final del nivel: el Gurú confiesa, suben a la moto de Juancho y se revela el **primer dígito: 1**.
- **Nivel 2:** persecución en moto por la avenida (autos, colectivos, pozos, conos, agentes de tránsito a pie y en moto), collar y huesito de Chipi, jefe: el patrullero.
- **Nivel 3:** políticos de cartón, funcionarios corruptos, operadores, guardaespaldas; vecinos para ayudar y la empleada que entrega la carpeta del secuestro.
- **Nivel 4:** la marcha de jubilados y la ronda de las Madres (nunca se los ataca); policías, balas de goma, escudos; El Veloz, El Grandote y El Estratega.
- **Casa de Gobierno:** el código 1986 y El Peluca, que se transforma y saca la motosierra.
- Música y sonidos chiptune originales, generados por código (una canción por nivel).

## Estructura del código (para el programador)

```
index.html          página que carga todo
js/config.js        valores ajustables (vidas, solidaridad, colores de personajes…)
js/engine.js        pantalla, teclado/joystick, sonido y música
js/retratos.js      retratos pixel art de Juancho y Mariano, generados a partir de fotos reales
js/cabezas.js       cabezas de Juancho y Mariano dibujadas píxel por píxel (con expresiones)
js/art.js           el resto del pixel art (dibujado por código)
js/art2.js          arte de los niveles 2 a 4: centro, Plaza de Mayo, Casa Rosada, salón, patrullero
js/sprites.js       usa las hojas de sprites (Juancho, Mariano, Chipi, vendedor de cursos); SPRITE_MAPAS dice qué fila usa cada pose
assets/sprites/     hojas procesadas; en fuente/ están las originales (generadas con IA, fondo magenta)
tools/sprites/      procesar.js: saca el fondo, encuentra los cuadros, los achica y arma la versión con camiseta
js/entities.js      jugadores, enemigos, jefe, proyectiles, objetos, vecinos, Diego
js/enemigos2.js     enemigos y jefes de los niveles 3, 4 y del final; la marcha
js/levels.js        datos del Nivel 1 (fachadas, oleadas, ítems, vecinos)
js/scenes.js        título, cinemáticas, juego, pantalla del dígito, game over
js/moto.js          Nivel 2: la persecución en moto
js/historia.js      niveles 3, 4 y final, cinemáticas, teclado 1986, pantalla de FIN y música nueva
js/novedades.js     agregados después del boceto: tango y rock, camisetas de Boca y San Lorenzo, el cafetero
js/main.js          bucle principal a 60 cuadros por segundo
docs/               documentos de diseño + decisiones del prototipo
```

JavaScript puro, sin dependencias ni compilación. Resolución nativa 320×224 (como la Sega Genesis), escalada en pantalla.

**Atajos de desarrollo:** `index.html#demo=intro`, `#demo=pelea`, `#demo=jefe`, `#demo=diego`, `#demo=logo`, `#demo=final`, `#demo=controles`, `#demo=personajes` (hoja con todos los personajes; flechas ← → cambian de pose), `#demo=nivel2`, `#demo=nivel3`, `#demo=nivel4`, `#demo=jefefinal` (con `&fase=2` arranca transformado), `#demo=teclado`, `#demo=fin`, `#demo=camiseta`, `#demo=cafe`, `#demo=escupir`. En los niveles se puede agregar `&x=` (posición) y `&ola=` (oleada).

**Personalizar el aspecto:** los colores de Juancho, Mariano y Chipi están en `js/config.js` (`LOOKS` y `CHIPI_COLORES`), para que se parezcan a los de verdad.

**Cambiar los sprites de un personaje:** reemplazar su PNG en `assets/sprites/fuente/` (hoja con fondo magenta, mirando a la derecha,
filas: parado, caminar, piña, patada, arma, salto, golpe y caída, festejo) y correr
`node --experimental-websocket tools/sprites/procesar.js` (necesita Node 20+ y Chrome). Si el salto quedó en otra posición, se ajusta en `SPRITE_SALTO` (`js/sprites.js`).
Las hojas de Juancho y Mariano llevan dos filas más al final para cargar objetos: parado y caminando con un brazo arriba.
Las motos del Nivel 2 son hojas con los personajes ya dibujados arriba: `fuente/moto-heroes.png` (Juancho y Mariano) y `fuente/moto-transito.png` (el agente); las filas están explicadas en `js/sprites.js`.
Objetos, vehículos y escenografía salen de `fuente/objetos.png`: cada uno se ubica por su posición en la hoja y su tamaño en el juego, definidos en `tools/sprites/objetos.html`.
La hoja de Chipi (`fuente/chipi.png`) lleva 4 filas: sentado, corriendo, ladrando y saltando. Ladra cuando dice «¡GUAU!» y salta en la pantalla de FIN.
Los prompts para generar las hojas de los demás personajes están en el documento «Chipi: prompts de sprites para los demás personajes».

## Próximos pasos

1. Probarlo entero con gente y ajustar dificultad y duración (todo en `js/config.js` y en los datos de cada nivel).
2. Reemplazar los cuerpos dibujados por código por sprites hechos a mano o digitalizados de fotos, cuando los haya.

La fuente "Press Start 2P" (de CodeMan38) se usa bajo licencia SIL Open Font License (`assets/fonts/OFL.txt`).
