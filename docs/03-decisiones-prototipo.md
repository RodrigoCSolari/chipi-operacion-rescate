# Decisiones tomadas para el prototipo

El documento dejaba algunos puntos abiertos. Para poder construir el prototipo tomé estas decisiones;
todas se cambian fácilmente en `js/config.js` o en la definición del nivel.

| Pendiente | Decisión en el prototipo |
|---|---|
| Plataforma | Navegador (HTML5 + JavaScript). Corre en PC, sin instalar nada. Soporta teclado y joystick USB/Bluetooth. Más adelante se puede empaquetar como app de escritorio. |
| Vidas | 3 por jugador. |
| Continuar | 3 continues por partida. Al perder todo: cuenta regresiva de 10 s, se revive en el mismo lugar. |
| Especiales | Contadores individuales: cada 3 enemigos derrotados el jugador gana 1 carga (máximo 3). Se empieza con 1 carga para aprender a usarlo. |
| Solidaridad | Cada acción suma 34 → 3 acciones llenan la barra. El Nivel 1 tiene 3 acciones (cartonero, Doña Rosa, Don Julio). |
| Maradona | El documento dice que aparece en el Nivel 3. En el prototipo se habilita desde el Nivel 1 para poder probarlo (`MARADONA_NIVEL_MINIMO` en config). |
| Objetos | Cajas, botellas y tachos se levantan con PIÑA y se arrojan con cualquier ataque. Se rompen al impactar. El carro del cartonero da 3 objetos **después** de ayudarlo (la solidaridad tiene consecuencias). |
| Jefe del Nivel 1 | **El Gurú Millonario**: el jefe de los vendedores de cursos «QUERER SER MILLONARIO». Arroja cursos, embiste con la laptop y llama refuerzos a mitad de vida. |
| Agentes de tránsito en Nivel 1 | Aparecen en las últimas oleadas del barrio (el documento los ubica en el recorrido urbano). Sus golpes "detienen": aturden más tiempo. |

## Controles

| Acción | Jugador 1 | Jugador 2 | Joystick |
|---|---|---|---|
| Mover | W A S D | Flechas | Cruz / palanca |
| Piña | J | Num 1 o `,` | X |
| Patada | K | Num 2 o `.` | Y |
| Arma | L | Num 3 o `-` | B |
| Salto | Espacio | Num 0 o Shift der. | A |
| Pausa | Enter | Num Enter | Start |

- **Combos:** cualquier secuencia de 3 entre piña y patada (P-P-K, K-K-P, P-K-P…). El tercer golpe derriba.
- **Piña + Patada juntas:** combo especial giratorio (pega a ambos lados).
- **Ataque fuerte:** adelante + Arma.
- **Ataque aéreo:** salto + cualquier ataque.
- **Especial:** abajo, adelante + Arma (gasta 1 carga).
- **Maradona (sólo Mariano, barra de solidaridad llena):** abajo, arriba + Arma.
- **Levantar objeto:** Piña cerca de una caja, botella, tacho o del carro del cartonero.
- **M:** sonido on/off.
