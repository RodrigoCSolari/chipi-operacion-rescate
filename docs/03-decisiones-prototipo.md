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
| Maradona | **Confirmado:** se habilita desde el Nivel 3. Al invocarlo la barra vuelve a cero y se puede volver a llenar. Para probarlo antes: `index.html#maradona`. |
| Objetos | Cajas, botellas y tachos se levantan con PIÑA y se arrojan con cualquier ataque. Se rompen al impactar. El carro del cartonero da 3 objetos **después** de ayudarlo (la solidaridad tiene consecuencias). |
| Jefe del Nivel 1 | **El Gurú Millonario**: el jefe de los vendedores de cursos «QUERER SER MILLONARIO». Arroja cursos, embiste con la laptop y llama refuerzos a mitad de vida. |
| Agentes de tránsito en Nivel 1 | Aparecen en las últimas oleadas del barrio (el documento los ubica en el recorrido urbano). Sus golpes "detienen": aturden más tiempo. **Confirmado:** tiran conos. |

## Respuestas del equipo (diciembre 2026)

| Pregunta | Respuesta |
|---|---|
| Maradona | Desde el Nivel 3, se puede volver a invocar. |
| Marca de la gaseosa | Genérica: "Cola" (lata roja). |
| "La Mano de Dios" | Queda ese nombre. |
| Tránsito tira conos | Sí. |
| Tachos y cajas arrojables | Sí, quedan. |
| Moto con 1 jugador | El jugador maneja y pega. |
| Jefe del Nivel 2 | Un patrullero de policía. |
| Jefe del Nivel 3 | Un funcionario con valijas. |
| Políticos del Nivel 3 | Todos inventados. |
| Documentación del secuestro | Te la entrega un personaje (la empleada del ministerio). |
| Marcha de Plaza de Mayo | Referencias explícitas: pañuelos blancos, ronda de las Madres, carteles de jubilados. |
| Represión | Se muestra (balas de goma, escudos, garrotes). |
| Los tres guardaespaldas | A criterio del programador (ver abajo). |
| Código 1986 | Se ingresa automáticamente en una escena. |
| Adentro de Casa de Gobierno | Directo al jefe final. |
| Jefe final | Caricatura súper reconocible. |
| Maradona contra el jefe | Le saca una parte de la vida (no lo mata). |
| Créditos con fotos | No. |
| Sesión de fotos para los cuerpos | Por ahora no. |

## Lo que quedó a criterio del programador

| Tema | Decisión |
|---|---|
| Duración | Unos 2 a 5 minutos por nivel; la partida completa dura entre 15 y 20 minutos. |
| Dificultad | Cada nivel los enemigos tienen +15% de vida (`DIFICULTAD_POR_NIVEL`) y aparecen enemigos nuevos que se combinan con los anteriores. |
| Pistas | Foto (N1), collar y huesito (N2, en la calle), carpeta del secuestro (N3). Suman puntos y cuentan en el final; no son obligatorias. |
| Nivel 2 | Persecución con scroll automático. Arriba/abajo: carril; izq/der: frenar y acelerar; SALTO: saltar pozos y conos. Obstáculos: autos, colectivos, pozos, conos, agentes de tránsito a pie (tiran conos) y en moto (pegan con el garrote). Jefe: el patrullero (embiste, frena de golpe en tu carril y tira conos). |
| Nivel 3 | Centro porteño (ministerios, bancos, casas de cambio, diarios, teatro, el Obelisco de fondo). Enemigos: políticos de cartón (tiran boletas), funcionarios corruptos (valijazos), operadores (piden refuerzos), guardaespaldas y vendedores de cursos. Jefe: **El de las Valijas** (tira valijas que largan billetes, embiste y llama refuerzos). |
| Nivel 4 | Plaza de Mayo: Cabildo, Catedral, Pirámide de Mayo, palmeras y la Casa Rosada al fondo. La marcha de jubilados y la ronda de las Madres nunca se pueden atacar. Enemigos: policías con garrote, policías con balas de goma, unidades de seguridad con escudo (bloquean de frente; se rompen con el 3er golpe del combo, ataque fuerte, objetos, especiales o por la espalda) y guardaespaldas. |
| Los tres guardaespaldas | Uno por vez frente a la Casa Rosada: **El Veloz** (esquiva y hace patadas voladoras), **El Grandote** (lento, enorme, pisotón con onda expansiva que se esquiva saltando) y **El Estratega** (dispara de lejos y ordena "¡SEPÁRENLOS!" llamando policías). |
| Jefe final | **El Peluca**. Fase 1 "El discurso" (micrófono, cápsulas, "¡AFUERA!" con onda, lluvia de billetes). Al vaciar la primera barra se transforma: fase 2 "Motosierra" (embestidas, ataque giratorio, doble onda "¡AJUSTE!"). Dos barras de vida. |
| Final | Liberan a Chipi de la jaula, vuelven caminando al barrio y la última imagen es El Salón del Sir con los tres. FIN. |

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
