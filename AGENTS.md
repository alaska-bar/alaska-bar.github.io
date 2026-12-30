# AGENTS.md — Página Alaska

Instrucciones para cualquier agente de IA (Claude Code, Codex, Cursor, etc.) que trabaje en este proyecto.
Este archivo es la fuente principal de reglas; `CLAUDE.md` lo importa.

## Qué es este proyecto

Herramienta web interna del resto bar **Alaska** para que los mozos tomen los pedidos de las mesas desde el teléfono. No es una web para clientes. Prioridades: rapidez de uso con una mano, botones grandes, cero errores en los pedidos.

El detalle de objetivos, alcance y tareas está en [trabajo.md](trabajo.md). **Léelo antes de empezar cualquier tarea.**

## Idioma

- Responder y documentar en **español rioplatense** (vos, "mozo", "mesa", "cuenta").
- Textos de la app: en español.
- Nombres de variables, funciones y archivos de código: en inglés; archivos en minúsculas y con guiones.

## Stack y estructura

- HTML + CSS + JavaScript sin framework ni paso de build.
- Es una **web**, nunca una app nativa ni nada que pase por el App Store. Se usa desde Safari (iPhone) y Chrome (Android).
- Pedidos compartidos entre todos los teléfonos en tiempo real con **Firebase Firestore** (plan gratuito), cargado por CDN, sin build. Con caché offline activada.
- Para sumar o restar productos usar operaciones atómicas (`increment`), nunca leer-modificar-escribir el pedido entero, para que dos mozos editando la misma mesa no se pisen.
- La configuración de Firebase va en `js/firebase-config.js`. El proyecto de Firebase lo crea el usuario con su cuenta; el agente solo lo guía.
- La carta y las mesas van en un archivo de datos aparte, fácil de editar sin tocar la lógica.

```
/
├── index.html
├── css/styles.css
├── js/app.js       lógica (mesas, pedidos, totales, guardado)
├── js/carta.js     carta (categorías, productos, precios) y lista de mesas
├── js/firebase-config.js  datos de conexión a Firebase
├── AGENTS.md       reglas para agentes (este archivo)
├── CLAUDE.md       entrada para Claude Code
└── trabajo.md      qué hay que hacer y cómo
```

## Cómo ver el sitio en local

```powershell
python -m http.server 8000
```

y abrir http://localhost:8000 (para probar en el teléfono, usar la vista móvil del navegador).

## Reglas de trabajo

1. **Antes de hacer cambios grandes, proponer un plan** y esperar confirmación. Cambios pequeños (un texto, un color, un arreglo) se pueden hacer directamente.
2. **Una tarea a la vez**, siguiendo el orden de [trabajo.md](trabajo.md). Al terminar una tarea, marcarla como hecha allí (`- [x]`) y anotar cualquier decisión tomada en la sección "Decisiones".
3. **No inventar contenido real**: datos, precios, fechas, nombres o fotos que no estén en el proyecto se marcan como `[PENDIENTE]` en lugar de rellenarlos con algo plausible.
4. **No borrar ni sobrescribir** archivos sin mirar antes qué contienen; si hay dudas, preguntar.
5. **Comprobar en el navegador** cada cambio visual (escritorio y móvil) antes de darlo por terminado.
6. Si algo no está claro en `trabajo.md`, **preguntar** en vez de suponer, y añadir la pregunta a la sección "Preguntas abiertas".

## Estándares de calidad

- **Pensado para móvil primero**: debe funcionar perfecto desde 360 px de ancho; escritorio es secundario.
- **Velocidad de uso**: un toque por producto, botones de al menos 48 px, total siempre visible. Ver la "Regla de oro" en trabajo.md.
- **No perder datos**: todo cambio se guarda al instante; recargar la página o perder el wifi un rato no debe borrar pedidos.
- **Probar con dos teléfonos** (o dos pestañas) cualquier cambio que toque cómo se guardan los pedidos.
- **Dinero**: los precios se guardan como números enteros; nunca calcular con decimales flotantes.
- **Accesibilidad**: HTML semántico (`header`, `nav`, `main`, `footer`), `alt` en todas las imágenes, contraste suficiente, navegable con teclado.
- **Rendimiento**: carga instantánea, sin librerías externas salvo motivo claro.
- `lang="es"` en `<html>` y `<meta name="viewport">` correcto. No hace falta SEO: es una herramienta interna.
- **Código limpio**: sin código comentado muerto, sin estilos en línea salvo excepción justificada.

## Git y publicación

- El proyecto se publica con **GitHub Pages** en https://alaska-bar.github.io, desde el repo `alaska-bar/alaska-bar.github.io`, rama `main` (carpeta raíz). Hacer push a `main` = publicar para todos los mozos en 1-2 minutos.
- El repositorio es público: no subir nada privado. Los datos de `js/firebase-config.js` no son secretos (los protegen las reglas de `firestore.rules`).
- Mensajes de commit cortos, en español, en imperativo: `Actualiza precios de bebidas`.
- **Antes de cada publicación, subir el número `?v=N`** de los `css/` y `js/` en `index.html` (los de todos los archivos a la vez). Si no, los teléfonos siguen usando la versión vieja guardada (ej.: precios viejos).
- No hacer commit ni push salvo que se pida. Antes de publicar, probar el cambio en local en vista celular.
