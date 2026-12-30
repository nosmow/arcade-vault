# SPEC 01 — MVP visual: todas las pantallas de Arcade Vault

> **Status:** Implementado
> **Depends on:** —
> **Date:** 2026-12-29
> **Objective:** Portar a Next.js las cinco pantallas de `references/templates/` como interfaz navegable con datos de ejemplo y sin ningún juego real.

---

## Alcance

**Dentro:**

- Cinco pantallas con el mismo aspecto y textos que las plantillas:

| Pantalla          | Ruta               | Plantilla         |
| ----------------- | ------------------ | ----------------- |
| Biblioteca        | `/`                | `biblioteca.jsx`  |
| Detalle del juego | `/games/[id]`      | `detalle.jsx`     |
| Reproductor       | `/games/[id]/play` | `reproductor.jsx` |
| Acceso            | `/login`           | `auth.jsx`        |
| Salón de la Fama  | `/hall-of-fame`    | `salon.jsx`       |

- Navegación superior, panel móvil y pie de página comunes (`nav.jsx`, `app.jsx`).
- Datos de ejemplo de `data.jsx`: 8 juegos, categorías y clasificaciones generadas con semilla.
- Sesión falsa en memoria: iniciar sesión, entrar como invitado y cerrar sesión.
- Partida simulada en el reproductor: puntuación que sube sola, nivel, pausa, fin y modal.
- Accesibilidad básica: enlaces y botones reales, campos con `label` asociado y foco de teclado visible.

**Fuera de alcance (para futuras specs):**

- Cualquier juego jugable, control de teclado o táctil, colisiones o pérdida de vidas.
- Backend, base de datos, API y autenticación real, incluidos Google y GitHub.
- Persistencia de sesión o puntuaciones (`localStorage`, cookies u otra).
- Mostrar en las clasificaciones las puntuaciones guardadas desde el modal.
- Sistema de créditos: `CRÉDITOS · 03` es texto fijo.
- Página 404 propia, títulos de pestaña por ruta y `prefers-reduced-motion`.
- Rediseño visual y migración de las clases CSS a utilidades de Tailwind.

---

## Modelo de datos

`lib/games.ts` contiene los juegos y las categorías, copiados literalmente de `data.jsx`:

```ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string; // "bloque-buster"; es el segmento [id] de la URL
  title: string;
  short: string; // descripción de la tarjeta
  long: string; // descripción del detalle
  cat: Category;
  cover: string; // clase CSS de la portada, p. ej. "cover-bricks"
  color: "cyan" | "magenta" | "green" | "yellow";
  best: number;
  plays: string; // "12.4K"
};

export const GAMES: Game[]; // 8 juegos
export const CATS: ("TODOS" | Category)[];
```

`lib/scores.ts` contiene `PLAYERS` y `seededScores`, con el mismo algoritmo que `data.jsx`:

```ts
export type ScoreRow = { rank: number; name: string; score: number; date: string };

export function seededScores(seed: number, count?: number): ScoreRow[]; // count = 12
```

- Detalle: `seededScores(id.length * 17 + 3, 10)`.
- Salón de la Fama: `seededScores(id.length * 23 + 7, 12)`.
- La misma semilla devuelve siempre las mismas filas.

`components/session-provider.tsx` expone la sesión falsa mediante contexto de React:

```ts
type User = { name: string }; // mayúsculas, máximo 10 caracteres

type Session = {
  user: User | null; // null = invitado
  signIn: (name: string) => void; // vacío → "PLAYER1"
  signOut: () => void;
};
```

- La sesión vive solo en memoria y se pierde al recargar.
- El correo y la contraseña no salen del formulario ni se guardan.

Convenciones:

- Las puntuaciones se muestran con `toLocaleString("es-ES")`.
- El estado de la partida simulada es local a `components/game-player.tsx`.

---

## Plan de implementación

Cada paso deja la aplicación funcionando y se comprueba con `npm run dev`. Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`.

1. **Datos.** Crear `lib/games.ts` y `lib/scores.ts`. Prueba: `npx tsc --noEmit` pasa.
2. **Sesión.** Crear `components/session-provider.tsx` y envolver con él el contenido de `#root` en `app/layout.tsx`. Prueba: `/` se ve igual que antes.
3. **Navegación de escritorio y pie.**
   - Crear `components/nav.tsx` y `components/footer.tsx`, y montarlos en `app/layout.tsx`.
   - Mover `<main className="av-main">` de `app/page.tsx` al layout.
   - `Biblioteca` queda activa en `/` y en todo `/games/*`. `Salón de la Fama`, en `/hall-of-fame`.
   - Envolver en `<Suspense>` la parte que usa `usePathname`. El fallback es la misma navegación sin enlace activo.
   - Prueba: la navegación y el pie se ven en `/`.
4. **Panel móvil.**
   - Añadir a `components/nav.tsx` la hamburguesa, el panel y el fondo oscuro.
   - El panel se cierra al navegar, al pulsar el fondo y con `Escape`.
   - Cerrado, lleva `inert`.
   - Prueba: abrir y cerrar a 375 px de ancho.
5. **Tarjeta de juego.**
   - Crear `components/game-card.tsx` con portada, textos, mejor puntuación e inclinación 3D al mover el ratón.
   - Toda la tarjeta y el botón `JUGAR` llevan a `/games/[id]` mediante enlaces reales.
   - El botón es magenta o amarillo según `color`; con `cyan` y `green` usa el estilo base.
   - Mostrar las 8 tarjetas en `app/page.tsx`.
6. **Filtros de la biblioteca.**
   - Crear `components/library.tsx` con buscador, categorías, rejilla y estado `NO HAY RESULTADOS`.
   - La búsqueda ignora mayúsculas, compara con el título y se combina con la categoría.
   - Usarlo en `app/page.tsx` bajo la cabecera existente.
7. **Detalle.**
   - Crear `app/games/[id]/page.tsx` con portada, etiquetas, descripción, estadísticas, acciones y 10 mejores puntuaciones.
   - Usar `generateStaticParams` con los 8 juegos y `notFound()` si el `id` no existe.
   - Prueba: pulsar una tarjeta abre su detalle.
8. **Reproductor: marco.**
   - Crear `app/games/[id]/play/page.tsx`, con `generateStaticParams` y `notFound()` como en el paso 7.
   - Crear `components/game-player.tsx` con HUD, pantalla CRT y escena decorativa.
   - `SALIR` lleva al detalle.
9. **Reproductor: simulación y pausa.**
   - Cada 220 ms, la puntuación sube un entero aleatorio de 10 a 99.
   - El nivel es `1 + Math.floor(score / 2500)`. Las vidas se quedan en 3.
   - `PAUSA` detiene el temporizador, muestra `EN PAUSA` y pasa a `REANUDAR`.
   - El temporizador se limpia en el cleanup del efecto.
10. **Reproductor: fin de partida.**
    - `FIN` detiene la simulación y abre el modal con la puntuación final.
    - El nombre empieza con el del usuario o `INVITADO`, en mayúsculas y con máximo 10 caracteres.
    - `GUARDAR PUNTUACIÓN` solo cambia el formulario por `▸ PUNTUACIÓN GUARDADA_`.
    - `JUGAR DE NUEVO` reinicia la partida. `VOLVER AL VAULT` lleva a `/`.
    - El modal lleva `role="dialog"`, `aria-modal` y nombre accesible, y recibe el foco al abrirse.
    - Al salir de la ruta, la partida se reinicia.
11. **Acceso.**
    - Crear `app/login/page.tsx` y `components/auth-form.tsx` con las pestañas `INICIAR SESIÓN` y `CREAR CUENTA`. La segunda añade el correo.
    - Enviar llama a `signIn` y lleva a `/`. `JUGAR COMO INVITADO` llama a `signOut` y lleva a `/`.
    - `GOOGLE` y `GITHUB` se muestran, pero no hacen nada.
    - Al salir de la ruta, los campos se vacían.
12. **Sesión en la navegación.** Sin usuario, el botón es `Iniciar Sesión` y lleva a `/login`. Con usuario, muestra su nombre y cierra la sesión al pulsarlo. En el panel móvil, el enlace pasa a `Cuenta`.
13. **Salón de la Fama.**
    - Crear `app/hall-of-fame/page.tsx` y `components/hall-of-fame.tsx` con pestañas por juego, podio y tabla de 12 filas.
    - Con usuario, añadir la fila `▸ TU MEJOR MARCA EN …` con los valores calculados en `salon.jsx`.
14. **Foco visible.** Añadir a `app/globals.css` un estilo `:focus-visible` para enlaces, botones y tarjetas. En `.btn` va hacia dentro, porque su `clip-path` recorta el contorno exterior.

---

## Criterios de aceptación

**General**

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] Las cinco rutas cargan directamente por URL, sin errores en la consola del navegador.
- [ ] A 1280 px y a 375 px, cada pantalla coincide con su plantilla en estructura, colores, tipografías y textos.
- [ ] A 375 px, ninguna pantalla tiene desplazamiento horizontal.
- [ ] La navegación y el pie aparecen en las cinco pantallas.
- [ ] `/games/no-existe` y `/games/no-existe/play` muestran la página 404 de Next.js.

**Biblioteca**

- [ ] Se muestran 8 juegos con la búsqueda vacía y la categoría `TODOS`.
- [ ] Buscar `ro` muestra solo `ROCAS`.
- [ ] La categoría `SHOOTER` muestra solo `INVASORES` y `ROCAS`.
- [ ] Buscar `zzz` muestra `NO HAY RESULTADOS`.
- [ ] Pulsar una tarjeta o su botón `JUGAR` abre `/games/[id]`.

**Detalle**

- [ ] `/games/caida` muestra `CAÍDA`, `184.220` como mejor global y 10 puntuaciones.
- [ ] `JUGAR AHORA` abre `/games/caida/play` y `VOLVER AL VAULT` abre `/`.

**Reproductor**

- [ ] La puntuación sube sola y el nivel pasa a `02` al llegar a 2500 puntos.
- [ ] `PAUSA` congela la puntuación y muestra `EN PAUSA`. `REANUDAR` la reactiva.
- [ ] `FIN` abre el modal con la misma puntuación que el HUD.
- [ ] `GUARDAR PUNTUACIÓN` muestra `▸ PUNTUACIÓN GUARDADA_`.
- [ ] `JUGAR DE NUEVO` cierra el modal y reinicia puntuación y nivel.
- [ ] Salir y volver a entrar al reproductor empieza una partida desde 0.

**Acceso y sesión**

- [ ] Entrar con `px_kai` lleva a `/` y la navegación muestra `PX_KAI`.
- [ ] Enviar el formulario vacío entra como `PLAYER1`.
- [ ] La pestaña `CREAR CUENTA` muestra el campo de correo. `INICIAR SESIÓN` lo oculta.
- [ ] Pulsar el nombre de usuario cierra la sesión y vuelve a mostrar `Iniciar Sesión`.
- [ ] Recargar la página cierra la sesión.
- [ ] Ninguna acción escribe en `localStorage`, `sessionStorage` ni cookies.

**Salón de la Fama**

- [ ] Cambiar de pestaña actualiza el podio y la tabla de 12 filas.
- [ ] La fila `TU MEJOR MARCA` aparece solo con sesión iniciada.

**Accesibilidad**

- [ ] Todos los enlaces, botones y campos se alcanzan con `Tab` y muestran un foco visible.
- [ ] Con el panel móvil cerrado, `Tab` no entra en sus enlaces. `Escape` lo cierra si está abierto.
- [ ] Todos los campos tienen nombre accesible, incluidos el buscador y el nombre del modal.

---

## Decisiones

Confirmadas por el usuario:

- **Sí:** partida simulada como en la plantilla. Permite ver todos los estados del reproductor.
- **No:** HUD estático. Dejaría sin mostrar la puntuación en movimiento.
- **Sí:** sesión solo en memoria. Basta para ver los estados con y sin usuario.
- **No:** `localStorage`. La persistencia se definirá junto con el backend.
- **Sí:** rutas en inglés con interfaz en español.
- **No:** navegación por hash como en la plantilla. Impide usar las rutas de Next.js.
- **Sí:** réplica visual con accesibilidad básica.
- **No:** rediseño. Las plantillas son la referencia.

Tomadas al redactar, a validar en la revisión:

- **Sí:** reutilizar las clases de `app/globals.css`. Ya contiene todas las clases de `styles.css`.
- **Sí:** `components/` y `lib/` en la raíz. `app/` queda solo para rutas y el alias `@/*` ya los cubre.
- **Sí:** nivel derivado de la puntuación. La plantilla usa `score % 2500 < 100`, que puede saltarse niveles o contarlos dos veces.
- **Sí:** reiniciar la partida y vaciar el acceso al salir. Next.js conserva el estado de las rutas ocultas, y la contraseña no debe quedarse escrita.
- **Sí:** conservar filtros y pestaña del Salón al volver. Es el comportamiento por defecto de Next.js y resulta útil.
- **Sí:** mantener las incoherencias de los datos de ejemplo, como un mejor global distinto del primer puesto. Desaparecerán con datos reales.
- **No:** página 404 propia. No existe en las plantillas.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Next.js oculta las rutas recientes con `<Activity>` en vez de desmontarlas, y la simulación podría seguir activa o reaparecer terminada. | Limpiar el temporizador en el cleanup del efecto y reiniciar el estado al ocultarse la ruta. |
| Cache Components falla en el build si se leen `params` o `usePathname` sin `<Suspense>` en rutas dinámicas. | `generateStaticParams` en ambas rutas `[id]`, `<Suspense>` en la navegación y `npm run build` tras los pasos 3, 7 y 8. |
| `Math.random()` durante el render rompe el prerenderizado o la hidratación. | Usarlo solo dentro del callback del temporizador. |
| Las rutas ocultas siguen en el DOM y pueden duplicar los `id` de los campos. | Generar los `id` con `useId`. |

---

## Lo que **no** está en esta spec

- Juegos reales.
- Backend, autenticación real y persistencia.
- Puntuaciones reales en las clasificaciones.
- Sistema de créditos.
- Página 404 propia.
- Rediseño visual.

Cada uno de estos puntos, si llega, irá en su propia spec.
