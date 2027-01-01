# trabajo.md — Qué hay que hacer y cómo

**App publicada:** https://alaska-bar.github.io · **Código:** https://github.com/alaska-bar/alaska-bar.github.io

> Documento vivo. El agente lo lee al empezar cada sesión y lo actualiza al terminar cada tarea.

Última actualización: 2027-01-01

---

## 1. La idea en una frase

Una **libretita digital** para los mozos de Alaska: ver las mesas, anotar rápido lo que pide cada una y que la cuenta se vaya sumando sola.

## 2. Contexto

- Alaska es un resto bar chico y familiar: atienden el dueño, sus hermanos, su novia y amigos. Todo es informal.
- Hoy los pedidos se anotan en papel. Esto lo reemplaza, **nada más**.
- Por ahora los pedidos **no llegan a cocina**. El mozo anota y canta el pedido como siempre.
- Se usa desde el **teléfono**, muchas veces con una sola mano y con apuro.
- No lleva contraseña: el enlace se comparte solo con la gente del bar.
- **Es una página web, no una app.** Se abre desde Safari o Chrome con un enlace. No pasa por el App Store ni por Google Play, así que no cuesta nada. Si querés, se puede poner un acceso directo en la pantalla de inicio del iPhone (Safari → Compartir → "Agregar a inicio"), que también es gratis.
- **Las mesas se comparten:** todos los mozos ven las mismas mesas y cualquiera puede editar el pedido de cualquier mesa, porque a veces se cambian de mesa.

## 3. Regla de oro: tiene que ser más rápido que escribir

Si cargar un pedido tarda más que anotarlo en papel, nadie lo va a usar. Por eso:

- Agregar un producto = **un toque**. Si se pide otro igual, se toca otra vez (o `+`).
- Cero teclado para lo normal. Escribir es opcional y solo para notas ("sin hielo").
- Botones grandes, letra grande, buen contraste (el bar puede estar oscuro).
- Como mucho **2 toques** desde la lista de mesas hasta tener el primer producto cargado.
- Nada de pantallas de confirmación salvo para cerrar o vaciar una mesa.

## 4. Cómo se usa (paso a paso)

1. **Pantalla de mesas**: se ven todas las mesas como botones grandes: Mesa 1 a 6 y, abajo, "Afuera" 1 y 2.
   Cada una muestra si está libre u ocupada y el total que lleva.
2. **Toco una mesa** → se abre su pedido.
   - Arriba: el número de mesa y el **total** siempre visible.
   - Abajo: la carta como botones, agrupada por categoría (bebidas, comidas, etc.).
   - Toco un producto → se suma 1 al pedido y el total se actualiza al instante.
3. **El pedido de la mesa** se ve como una lista: cantidad × producto, el subtotal, y `+` / `−` para corregir.
4. **Volver** a la pantalla de mesas: un toque.
5. **Cerrar mesa** (cuando se cobra): pide confirmación, muestra el total final y deja la mesa libre otra vez.

## 5. Qué entra y qué no

### Primera versión (lo mínimo para usarla en el bar)
- [ ] Lista de mesas numeradas, con estado y total
- [ ] Pedido por mesa: agregar con un toque, `+` / `−`, total automático
- [ ] Carta agrupada por categoría con precios
- [ ] Cerrar mesa con confirmación
- [ ] **Mesas compartidas en vivo**: lo que carga un mozo lo ven los demás al instante y cualquiera puede editar cualquier mesa
- [ ] Que **no se pierda nada** si se cierra el navegador, se apaga la pantalla o se corta el wifi un momento

### Quizás después (no ahora)
- Buscador en la carta, si llega a ser larga
- Que el pedido llegue a cocina o barra
- Dividir la cuenta
- Historial o resumen de lo vendido en el día

### No entra
- Cobros o pagos dentro de la app
- Usuarios y contraseñas
- Web para clientes

## 6. Datos que necesito

| Dato | Estado | Cómo |
|---|---|---|
| Forma de las mesas | **Todas rectangulares** (no hay redondas) | Confirmado |
| Croquis del salón | Pendiente | Las mesas **no tienen número en el local**: el croquis sirve para asignarles un número o nombre y que los mozos sepan cuál es cuál. Opciones: (A) el plano es la pantalla de mesas, (B) grilla + botón "Ver plano", (C) mesas con nombre por ubicación (ej.: "Ventana 1", "Vereda 2"). |
| Número de mesas | **8: 6 adentro (Mesa 1 a 6) y 2 afuera (Afuera 1 y 2)** | Confirmado |
| Carta con precios | **Carta nueva cargada completa** (fotos del 2027-01-01), vinos incluidos | Si cambia, pasar la foto nueva |
| Categorías de la carta | Entradas, Hamburguesas (salen con fritas), Pizzas (estilo napolitano), Sandwiches, Helados. Bebidas: Sin alcohol, Cervezas, Vinos, Tragos | Salen de las fotos de la carta |

La carta se guarda en un archivo aparte (`js/carta.js`), así cambiar un precio es pedirle a Claude "cambiá el precio de X a Y".

## 7. Decisiones técnicas

| Tema | Decisión | Motivo |
|---|---|---|
| Tecnología | HTML + CSS + JavaScript, sin framework | Simple, rápido y fácil de mantener con Claude |
| Dónde se guardan los pedidos | En internet, en **Firebase** (servicio de Google, plan gratuito) | Todos los teléfonos ven las mismas mesas en vivo. El plan gratis alcanza de sobra para un bar chico y no pide tarjeta. Si se corta el wifi, sigue andando y sincroniza cuando vuelve. |
| Dos mozos editando la misma mesa a la vez | Cada toque suma o resta de a 1 en el servidor, sin pisar lo del otro | Que no se pierdan productos cuando dos cargan al mismo tiempo |
| App o web | **Solo web** (con acceso directo opcional en el inicio del teléfono) | Sin App Store, sin costo, anda en iPhone y Android |
| Publicación | Netlify o GitHub Pages (gratis) | Sin costo ni mantenimiento |
| Tamaño | Una sola página | Es una herramienta, no un sitio |
| Moneda | Pesos, sin decimales: $ 1.500 | [Confirmar] |

## 8. Plan de tareas

Se marca con `[x]` al terminar.

### Fase 1 — Prototipo con datos de ejemplo (en un solo teléfono)
- [x] Pantalla de mesas (1 a 5)
- [x] Pantalla de pedido con una carta de prueba
- [x] Total automático y `+` / `−`
- [x] Cerrar mesa
- [ ] Probarlo en el teléfono: ¿es más rápido que el papel?

_Estado 2026-12-29: prototipo armado (`index.html`, `css/styles.css`, `js/app.js`, `js/store.js`, `js/carta.js`). Probado en el navegador en tamaño celular: agregar, quitar, cuenta, cerrar mesa y recargar sin perder datos. Por ahora guarda en el teléfono; falta probarlo en un iPhone real._

_Primero se arma y se prueba en un solo teléfono, sin internet, para ajustar la velocidad. Después se conecta._

### Fase 1.5 — Mesas compartidas
- [x] Crear el proyecto en Firebase (`alaska-mesas`, plan Spark gratis) con base Firestore y reglas publicadas
- [x] Código listo para Firebase (`js/store.js`), con aviso en pantalla de modo prueba / sin conexión. Probado con un Firebase simulado.
- [x] Pegar los datos de conexión en `js/firebase-config.js`
- [x] Probado con dos pestañas: lo que carga una aparece en la otra, dos sumando a la vez no se pisan, restar y cerrar mesa se sincronizan. Las reglas rechazan datos que no sean mesas.
- [ ] Probar con dos teléfonos reales (necesita la app publicada, Fase 3)
- [ ] Probar cortando el wifi

### Fase 2 — Datos reales
- [x] Cargar la carta de comidas (16 platos, 2026-12-29)
- [x] Cargar la carta de bebidas (17 bebidas, 2026-12-29)
- [x] Carta nueva (2027-01-01): salen nachos y Andes; entran Papas Alaska, Tabla de fritos, pizzas Longaniza y Fungi, Sandwiches (con Milanesa), Helados, Artesanal y Vinos. Medallón extra a $ 2.000
- [x] Cheese: elegir aderezo sí o sí; helados: elegir gusto(s) (2027-01-01)
- [x] Ajustar mesas reales: 6 adentro y 2 afuera (2026-12-30)

### Fase 2.5 — Caja y comanda
- [x] Cobrar eligiendo forma de pago (efectivo / transferencia / tarjeta)
- [x] Caja de hoy: total, por forma de pago, lo que falta cobrar y lista de cobros. Se reinicia sola a las 7:00
- [x] Comanda para cocina: solo la comida (`cocina: true` en carta.js), muestra lo nuevo y lo que hay que cancelar; botón "Pasada a cocina"
- [x] Modo práctica con `?prueba` en el link (no toca la caja real)
- [x] Reabrir una mesa cobrada por error: en la Caja se toca el cobro, se ve el detalle y "Reabrir mesa" anula el cobro y devuelve el pedido (2027-01-01)
- [ ] Pantalla para que cocina vea las comandas (si a los chicos de cocina les sirve)
- [x] Cambios opcionales en un producto ("sin bacon", "sin hielo"): aviso "✎ Cambios" al agregar y botón en cada línea de la cuenta (2026-12-30).
- [x] Medallón extra por hamburguesa (+$ 1.500 c/u: doble / triple), dentro de "✎ Cambios", con su precio en esa línea (2026-12-30)
- [ ] Descuento o precio especial en la cuenta (ej.: lomito sin varias cosas cobrado más barato). Hoy no se puede: la caja queda con lo de más

### Fase 3 — Publicación
- [x] Publicar y conseguir el enlace → https://alaska-bar.github.io (GitHub Pages, rama `main`)
- [ ] Poner el acceso directo en la pantalla de inicio de los teléfonos (gratis, desde Safari o Chrome)
- [ ] Probarlo en un turno real y anotar qué molesta

## Cómo crear el proyecto en Firebase

Es gratis y no pide tarjeta. Hacelo desde la computadora.

1. Entrá a **console.firebase.google.com** con tu cuenta de Google.
2. **Crear un proyecto** → nombre: `alaska-mesas` (o el que quieras).
   - Google Analytics: **desactivalo** (no hace falta).
3. En el menú de la izquierda: **Compilación → Firestore Database → Crear base de datos**.
   - Ubicación: `southamerica-east1 (São Paulo)`, la más cercana. _(No se puede cambiar después.)_
   - Modo: elegí **modo de producción**.
4. Dentro de Firestore, pestaña **Reglas**: borrá todo, pegá el contenido de [firestore.rules](firestore.rules) y tocá **Publicar**.
5. Volvé a la portada del proyecto (ícono de casita) → botón **`</>`** (agregar app web).
   - Apodo: `alaska-web`. **No** marques Firebase Hosting.
   - Te muestra un bloque `const firebaseConfig = { apiKey: ..., ... }`.
6. Copiá ese bloque y pasáselo a Claude (o pegalo vos en `js/firebase-config.js` en lugar del `null`).
   Estos datos no son secretos, se pueden pegar en el chat sin problema.

Después de eso, Claude prueba con dos pestañas que lo que se carga en una aparezca en la otra.

## 9. Cómo pedirle cambios a Claude

```
Qué quiero: (en una frase)
Dónde: (pantalla de mesas / pedido / carta)
Cómo sé que está bien: (qué tengo que ver)
```

Ejemplo: "Quiero que las mesas ocupadas se vean en verde, en la pantalla de mesas. Está bien si de un vistazo distingo libres de ocupadas."

## 10. Decisiones tomadas

- 2026-12-29 — Se crean AGENTS.md, CLAUDE.md y trabajo.md como base del proyecto.
- 2026-12-29 — Alaska es un resto bar; la app es interna, para que los mozos anoten pedidos por mesa.
- 2026-12-29 — Reemplaza la libretita: no envía nada a cocina, solo anota y calcula la cuenta.
- 2026-12-29 — La velocidad de carga es lo más importante (un toque por producto).
- 2026-12-29 — Una sola página, sin contraseña, publicada gratis.
- 2026-12-29 — Las mesas se comparten entre todos los mozos y cualquiera edita cualquier mesa → datos en Firebase (plan gratis).
- 2026-12-29 — Es una web, no una app: nada de App Store ni costos de Apple.
- 2026-12-29 — Diseño de la pantalla de pedido: la carta ocupa la pantalla, cada producto se agrega con un toque y muestra su cantidad y un `−`. La cuenta completa se abre desde la barra de abajo. Fondo oscuro para el bar.
- 2026-12-29 — Firebase: una colección `mesas`, un documento por mesa con `items` (cantidades). Sumar = incremento atómico (anda sin conexión); restar = transacción para no quedar en negativo. Sin datos de Firebase, la app funciona en modo prueba local y lo avisa en pantalla.
- 2026-12-29 — Firebase conectado: proyecto `alaska-mesas`, Firestore Standard, plan Spark (gratis).
- 2026-12-29 — Estética tomada del logo: fondo negro, crema `#e5d8be`, letra vintage "Rye" solo en números de mesa y títulos; productos y precios en letra común para leer rápido. Mesa ocupada = tarjeta crema llena. Logo arriba en la pantalla de mesas e ícono para la pantalla de inicio del iPhone (`img/`).
- 2026-12-29 — Publicada en GitHub Pages (repo público `PiluCachus/Alaska-Bar`, README con todos los derechos reservados). Commits con el email privado de GitHub.
- 2026-12-29 — Link más lindo: se creó la organización de GitHub `alaska-bar` (gratis; `alaskabar` estaba ocupado) y el repo pasó a `alaska-bar/alaska-bar.github.io`. El link viejo `pilucachus.github.io/Alaska-Bar` ya no funciona.
- 2026-12-29 — La pantalla de mesas va a ser un **plano del salón** (opción A): se toca la mesa donde está. El local es ancho, así que el plano será esquemático (no a escala) y se gira o se divide en zonas para que entre en el celular sin zoom. Se define al tener el croquis.
- 2026-12-29 — Caja: cada cobro se guarda en la colección `ventas` con su jornada (de 7:00 a 7:00), forma de pago, total y detalle con precios del momento. Reinicio solo automático a las 7:00. La caja la ve cualquiera con el link. Los cobros no se pueden editar ni borrar (reglas); desde 2027-01-01 solo se pueden anular una vez.
- 2026-12-29 — Comanda: cada mesa guarda `cocina` (lo ya pasado). Solo categorías con `cocina: true`; las bebidas no van. Pensado para sumar después una pantalla para cocina.
- 2026-12-29 — En la cuenta, la comanda y la caja los platos llevan el nombre completo ("Pizza Alaska", "Hamb. Alaska Chicken", "Lomito Americano") para no confundir nombres parecidos. En los botones va el nombre corto, porque la categoría ya da el contexto.
- 2026-12-29 — Bebidas en 3 categorías (Sin alcohol, Cervezas, Tragos), antes de las comidas. "Andes Roja/IPA" va en dos botones con el mismo precio, para saber cuál servir. Los vinos no se cargan hasta tener precio, para no cobrar $ 0.
- 2026-12-29 — Los archivos `css/` y `js/` llevan `?v=N` en index.html y el número se sube en cada publicación, porque los celulares seguían usando la carta vieja guardada.
- 2026-12-30 — Mesas por zona en `ZONAS` (carta.js): adentro "Mesa 1…6" (ids `1`–`6`), afuera "Afuera 1/2" (ids `A1`, `A2`, para no chocar con las de adentro). Ese nombre completo se usa en la cuenta, la comanda y la caja.
- 2026-12-30 — Cambios en un producto: son opcionales (agregar sigue siendo un toque). Cada unidad con cambios es una línea aparte (`id~xxxx` en `items`, texto en `notas`), así "2 Cheese, una sin bacon" queda claro en la cuenta, la comanda y la caja. Opciones de un toque: "Sin …" por ingrediente (salen de `detalle`) o las de la categoría (`cambios`, ej. Tragos: sin hielo). Un cambio ya anotado no se edita: se saca la línea y se carga de nuevo, para que la comanda avise a cocina.
- 2026-12-30 — Extras que se cobran (medallón extra, $ 1.500 c/u) van en `extras` de la categoría en carta.js y se eligen en "✎ Cambios". Quedan pegados a esa hamburguesa (línea aparte con su precio), porque a veces cada uno paga lo suyo. La cantidad va en el id de la línea (`~medallon=2`), así no hubo que cambiar las reglas de Firebase, y el precio sale siempre de la carta.
- 2027-01-01 — `elegir` en un producto (carta.js) = elección obligatoria: la Cheese pide aderezo; los helados, 1 o 2 gustos (se pueden repetir). Al tocar el producto se abre la hoja; tocar la opción guarda y cierra (un toque más). Si se cierra sin elegir, la cuenta y la comanda muestran "⚠ Falta aderezo/gusto" con botón para elegirlo.
- 2027-01-01 — Los lomitos pasaron a "Sandwiches" (prefijo "Sándwich"); se mantuvieron los ids `lomito-americano` y `lomito-criollo`. Helados van a cocina (salen en la comanda).
- 2027-01-01 — Reabrir mesa: el cobro no se borra, queda marcado `anulada: true` (lo único que las reglas dejan cambiar, y una sola vez) y se ve tachado en la caja. El pedido vuelve tal cual, con cambios y extras, y lo de cocina queda como ya pasado para no cocinarlo dos veces. Si la mesa ya tiene otro pedido, se elige una mesa libre.
- 2026-12-29 — Si se cambia un precio en carta.js, cambia también en las mesas abiertas (se guardan solo cantidades).

## 11. Preguntas abiertas

1. ¿Los precios llevan decimales?
2. Como no hay contraseña, cualquiera con el enlace puede tocar las mesas. ¿Alcanza con no compartirlo, o más adelante conviene un código simple del bar?
