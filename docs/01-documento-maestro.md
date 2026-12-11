# CHIPI: OPERACIÓN RESCATE — Documento maestro de desarrollo

Beat 'em up · 16 bits · 2 jugadores · Buenos Aires

## 1. Concepto general
Juego de acción con desplazamiento lateral inspirado en los clásicos de Sega Genesis (beat 'em up + combinaciones de juegos de pelea).
Buenos Aires contemporánea. Protagonistas: **Mariano y Juancho**, peluqueros de barrio, dueños de **El Salón del Sir**. Su perro **Chipi** es secuestrado por un poderoso villano.

Combina: acción, humor argentino, crítica social y política, cultura popular, identidad barrial, solidaridad y homenaje a Diego Armando Maradona.

**Objetivo principal:** recuperar a Chipi.

## 2. Historia
- Juancho y Mariano trabajan en El Salón del Sir con Chipi.
- Salen a dar una vuelta con el perro. Un auto negro frena, bajan unos sujetos y secuestran a Chipi.
- Quedan paralizados. Vuelven a la peluquería: **Juancho toma sus tijeras**, **Mariano su máquina de cortar pelo**.
- Recorren Buenos Aires hasta descubrir que Chipi está retenido en **Casa de Gobierno**.
- El responsable es un monstruo ficticio con apariencia inspirada en Javier Milei.
- Final: enfrentamiento y rescate de Chipi.

## 3. Personajes principales
**Chipi** — el perro. Durante los niveles aparecen fotografías, su collar y un huesito como pistas.

**Juancho** (jugable) — arma: tijeras. Tijeretazos, puños y patadas. Especial: lanzamiento de cigarrillos. Fuma mucho. Maneja la moto en el nivel 2.

**Mariano** (jugable) — arma: máquina de cortar pelo. Golpes con máquina, puños y patadas. Especial: pelota de fútbol. Legendario: invocación de Diego Maradona.

## 4. Estilo visual
16 bits estilo Sega Genesis, pixel art, animaciones fluidas, escenarios laterales, colores fuertes, estética urbana porteña, humor visual.
Elementos: colectivos, autos, motos, cafés, kioscos, almacenes, veredas y calles, edificios históricos, carteles, barrios populares, Plaza de Mayo, Casa de Gobierno.

## 5. Niveles
### Nivel 1 — El Barrio
Calles cercanas a El Salón del Sir. Enemigos: vendedores de cursos, estafadores, negocios turbios.
Objetivos: aprender a pelear, avanzar, encontrar la primera foto de Chipi, acciones solidarias, jefe del nivel.
Final: consiguen la moto de Juancho. **Dígito 1.**

### Nivel 2 — La Persecución
Calles y avenidas. Conducción de moto (Juancho maneja, Mariano atrás).
Obstáculos: agentes de tránsito, autos, colectivos, pozos.
Objetivos: esquivar, encontrar el collar y el huesito, llegar al centro. **Dígito 9.**

### Nivel 3 — Camino al Poder
Centro porteño. Enemigos: vendedores de cursos, políticos ficticios, funcionarios corruptos, operadores, guardaespaldas.
Objetivos: documentación del secuestro, descubrir dónde está Chipi. Aparece la posibilidad de usar a Maradona. **Dígito 8.**

### Nivel 4 — Plaza de Mayo
Marcha de jubilados. **Los jubilados y manifestantes NO son enemigos, nunca se los ataca.**
Enemigos: policías de la Ciudad, unidades de seguridad, guardaespaldas.
Objetivos: atravesar la marcha, derrotar a los tres guardaespaldas especiales. **Dígito 6.** Llegan a Casa de Gobierno.

## 6. Código
**1986** (México 1986). Nivel 1 → 1, Nivel 2 → 9, Nivel 3 → 8, Nivel 4 → 6. Se ingresa en el teclado de seguridad de Casa de Gobierno.

## 7. Barra de solidaridad
Acciones: entregar un plato de pollo a un cartonero, compartir alimentos con personas en situación de calle, ayudar a vecinos, colaborar.
Quienes reciben ayuda agradecen y pueden dar pistas. Barra acumulativa; llena = desbloquea el poder legendario de Mariano.

## 8. Maradona — La Mano de Dios
1. Mariano completa la barra. 2. Se habilita el comando. 3. Mariano saca y abre un pequeño libro. 4. Animación especial.
5. Maradona desciende del cielo. 6. Ataque con cinco pelotas. 7. Cinco enemigos eliminados.
Animación, música y sonido propios. Es un acontecimiento, no un ataque común.

## 9. Combate
Referencias: TMNT Hyperstone Heist, Streets of Rage 2, Mortal Kombat (sólo como referencia de jugabilidad).
Puño, patada, arma, combo, ataque fuerte, ataque aéreo, poder especial, poder legendario. Cooperativo para 2.

## 10. Vida
**Coca-Cola**: recupera parte de la vida (dispensers, heladeras de comercios, puntos especiales).
**Comida**: función solidaria.

## 11. Enemigos
Comunes: vendedores de cursos, estafadores, políticos ficticios. Urbanos: agentes de tránsito.
Tramo final: policías, unidades de seguridad, guardaespaldas.
Tres guardaespaldas (minibosses): el veloz, el resistente, el estratega.

## 12. Jefe final
Monstruo inspirado en Javier Milei, dentro de Casa de Gobierno, con varias etapas.

## 13. Final
Chipi corre hacia ellos. Vuelven caminando al barrio. Última imagen: la peluquería y los tres juntos. FIN.

## 14. Para el programador
2 jugadores simultáneos, 4 niveles, subnivel de moto, scroll lateral, combos, especiales, solidaridad, Maradona, Coca-Cola, coleccionables de Chipi, dígitos por nivel, código 1986, 3 minibosses, jefe final, cinemáticas, pixel art 16 bits.

## Tres cosas a preservar
1. La identidad de barrio. 2. La conciencia social. 3. La identidad maradoniana.
