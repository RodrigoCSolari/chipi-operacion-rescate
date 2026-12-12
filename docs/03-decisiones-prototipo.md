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
| Maradona | Desde el Nivel 3, se puede volver a invocar (después del boceto: también lo invoca Juancho, ver abajo). |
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

## Cambios después de revisar el boceto (diciembre 2026)

| Pedido | Cómo quedó |
|---|---|
| Maradona | Lo puede invocar **Juancho** (y también Mariano, como antes) con la barra solidaria llena: abajo, arriba + ARMA. Durante la secuencia Diego queda **solo en pantalla** (los muchachos no se ven), dice «Muchachos, tranquilo que yo la ayudo con estos botones» y patea muchas pelotas: una a cada enemigo en pantalla (mínimo 5) y 8 más de festejo. Nunca daña a vecinos, jubilados ni manifestantes. A los jefes les saca una parte de la vida. |
| Especiales futboleras | **Camiseta**: Mariano se pone la de **Boca** y Juancho la de **San Lorenzo**. Dura **5 segundos**: el doble de fuerza, cada golpe derriba, corren más rápido, reciben la mitad del daño y no los frenan los golpes. Se activa con **ARMA + SALTO juntos**. Sin límite de usos: se vuelve a cargar. |
| Umbral de la camiseta (a definir) | **3.500 puntos** (los puntos salen de pegar y de derrotar enemigos: más o menos 6 enemigos). Se ajusta en `CONFIG.CAMISETA_PUNTOS`. |
| Maradona y camiseta | Quedan como **poderes separados**: la camiseta se carga con puntos y Diego con la barra solidaria. La "lluvia de puchos" y el "pelotazo" siguen como estaban. |
| Moto: recorrido | Un tercio más largo. Más participación: autos que ponen el guiño y se cambian a tu carril, embotellamientos con un solo carril libre, **barreras de conos** en todos los carriles (hay que saltar), mucho más tránsito en la 9 de Julio. |
| Escupitajos | En la moto, **ARMA escupe** (PIÑA/PATADA siguen pegando). Escupen los dos (con 2 jugadores, cada uno el suyo; con 1, se alternan; para atrás escupe Mariano, que se da vuelta). Deja fuera de juego a los agentes de tránsito a pie y en moto y a los conos que tiran; al patrullero le hace daño uno de cada dos. Se ve la animación y el globo con «¡Tomá, no me vas a agarrar más, voy a ir a buscar a mi perro!» (la frase aparece cada 10 segundos para no tapar la pantalla). |
| Centro porteño | El recorrido en moto pasa por **Av. Corrientes** (Gran Rex, pizzería Güerrín, librerías, teatros), la **9 de Julio** con el **Obelisco** y el bulevar con árboles, y **Av. Rivadavia** con el **cine Gaumont**, bancos y casas de cambio. Cada tramo se anuncia con un cartel. |
| Música | Tango original llevado al beat (Re menor, síncopa 3-3-2 y marcato de bandoneón) como base en los niveles 1, 3 y 4 y en la moto. Cuando entra una oleada de enemigos (o te persiguen los agentes en moto) cambia a **rock** en Mi menor, más rápido; cuando se termina el peligro vuelve el tango donde había quedado. Los jefes mantienen su música. |
| Café | **El cafetero** (termo rojo y vasitos) aparece cada 40 a 60 segundos en los niveles 1, 3 y 4, se queda un rato y le convida un café a cada jugador que se le acerca: **+35 de vida, igual que la lata de Cola**. No aparece durante los jefes y nunca se lo puede atacar. En la moto hay cafés en la calle. Se ajusta en `CONFIG.CAFE_CURA` y `CONFIG.CAFE_CADA`. |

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
- **Camiseta (cargada):** Arma + Salto juntos.
- **Maradona (Juancho o Mariano, barra de solidaridad llena):** abajo, arriba + Arma.
- **Moto:** Piña/Patada pegan, Arma escupe.
- **Levantar objeto:** Piña cerca de una caja, botella, tacho o del carro del cartonero.
- **M:** sonido on/off.
- **Truco (pantalla de título):** izquierda, derecha, abajo, arriba + PATADA → vida infinita: los golpes se reciben pero la vida no baja (también en la moto). Repetirlo lo desactiva.
