# SPEC 02 — Home: página de inicio de Arcade Vault

> **Status:** Aprobado
> **Depends on:** SPEC 01
> **Date:** 2026-12-30
> **Objective:** Portar a `/` la página de inicio de `references/templates/home-about/home.jsx` y mover la Biblioteca a `/games`.

---

## Alcance

**Dentro:**

- Home en `/`, con el mismo aspecto y textos que `home.jsx`. Sus secciones, en orden:

| Sección       | Título                    | Contenido                                                        |
| ------------- | ------------------------- | ---------------------------------------------------------------- |
| Hero          | EL ARCADE CLÁSICO ESTÁ DE VUELTA | 8 siluetas flotantes, 2 botones e indicador `DESLIZA`     |
| `// 01`       | ¿POR QUÉ ARCADE VAULT?    | 4 tarjetas con icono                                             |
| `// 02`       | JUEGOS DISPONIBLES AHORA  | 6 primeros juegos de `GAMES` y botón a la Biblioteca             |
| Cifras        | —                         | `12+`, `MILES` y `GLOBAL`                                        |
| `// 03`       | ACTIVIDAD EN VIVO         | 7 últimas puntuaciones y 5 mejores jugadores                     |
| `// 04`       | PRECIOS                   | Plan único y 3 preguntas frecuentes                              |
| Cierre        | ¿LISTO PARA JUGAR?        | Botón `INSERTAR MONEDA →`                                        |

- Biblioteca en `/games`, sin cambios de aspecto ni comportamiento.
- Enlace `Inicio` en la navegación de escritorio y en el panel móvil.
- Enlaces existentes a la Biblioteca actualizados a `/games`.
- `/login?tab=signup`, que abre el acceso en la pestaña `CREAR CUENTA`.
- Aparición de las secciones al hacer scroll, con respaldo sin JavaScript y sin movimiento.

**Fuera de alcance (para futuras specs):**

- Pantalla `Acerca de` y formulario de contacto (`about.jsx`). Su enlace tampoco se añade a la navegación.
- Datos reales en cifras, actividad y mejores jugadores.
- Adaptar Home a la sesión iniciada.
- `prefers-reduced-motion` en el resto de pantallas.
- Mando en pantalla y temas (`.gp-*`) incluidos en el `styles.css` de la plantilla.
- Redirecciones desde rutas antiguas, títulos de pestaña por ruta y metadatos sociales.

---

## Modelo de datos

`lib/home.ts` contiene los datos de ejemplo de `// 03`, copiados literalmente de `home.jsx`:

```ts
export type RecentScore = {
  player: string; // "NEONFOX"
  game: string; // "Caída"
  score: number;
  time: string; // "hace 2 min"
  color: "cyan" | "magenta" | "green" | "yellow";
};

export type TopPlayer = { rank: number; player: string; score: number };

export const RECENT_SCORES: RecentScore[]; // 7 filas
export const TOP_PLAYERS: TopPlayer[]; // 5 filas
```

Convenciones:

- `// 02` usa `GAMES.slice(0, 6)` de `lib/games.ts`.
- Las puntuaciones se muestran con `toLocaleString("es-ES")`.
- El resto de textos vive en el componente de su sección.
- No se guarda nada entre sesiones.

---

## Plan de implementación

Cada paso deja la aplicación funcionando y se comprueba con `npm run dev`. Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`.

1. **Biblioteca en `/games`.**
   - Crear `app/games/page.tsx` con el contenido actual de `app/page.tsx`.
   - Dejar `app/page.tsx` como una Home mínima: título y enlace a `/games`.
   - Prueba: `/games` muestra la Biblioteca y `/` la Home mínima.
2. **Enlaces a la Biblioteca.** Cambiar `/` por `/games` en:
   - `app/games/[id]/page.tsx`: `VOLVER AL VAULT`.
   - `components/game-player.tsx`: `VOLVER AL VAULT`.
   - `components/hall-of-fame.tsx`: `VOLVER A LA BIBLIOTECA`.
   - `components/auth-form.tsx`: envío del formulario y `JUGAR COMO INVITADO`.
3. **Navegación.**
   - En `components/nav.tsx`, añadir `Inicio` como primer enlace. Lleva a `/` y solo está activo en `/`.
   - `Biblioteca` lleva a `/games` y está activa en `/games` y `/games/*`.
   - El logo sigue llevando a `/`.
4. **Pestaña de registro.**
   - `/login?tab=signup` abre `CREAR CUENTA`. Cualquier otro valor, o ninguno, abre `INICIAR SESIÓN`.
   - Las pestañas siguen cambiándose a mano, sin modificar la URL.
   - Al salir de la ruta, los campos se vacían y la pestaña vuelve a la que indique la URL.
   - La lectura del parámetro va dentro de `<Suspense>`. El fallback conserva la tarjeta de acceso, para no dejar un hueco.
   - Prueba: `npm run build` pasa.
5. **Estilos.**
   - Copiar a `app/globals.css`, dentro de `@layer components`, los bloques `HOME PAGE`, `ACTIVITY` y `PRICING` del `styles.css` de la plantilla.
   - Omitir las reglas que Home no usa: `.live-led`, `pulse-led` y `.tp-bar`.
   - Renombrar los `@keyframes` `float` y `bounce` a `silo-float` y `hero-bounce`.
6. **Hero.**
   - Crear `components/home/hero.tsx` y `components/home/silhouettes.tsx`, y montar el hero en `app/page.tsx`.
   - `▶ EXPLORAR JUEGOS` lleva a `/games`. `✦ CREAR CUENTA` lleva a `/login?tab=signup`.
   - Las siluetas y `DESLIZA` llevan `aria-hidden`.
7. **Por qué Arcade Vault.** Crear `components/home/section-head.tsx`, `components/home/feature-icon.tsx` y `components/home/features.tsx`.
8. **Juegos disponibles.**
   - Crear `components/home/games-preview.tsx`.
   - Cada tarjeta es un único enlace a `/games/[id]`.
   - `VER TODOS LOS JUEGOS →` lleva a `/games`.
9. **Cifras.** Crear `components/home/stats.tsx`.
10. **Actividad en vivo.**
    - Crear `lib/home.ts` y `components/home/activity.tsx`.
    - `VER SALÓN →` lleva a `/hall-of-fame`.
11. **Precios.** Crear `components/home/pricing.tsx`. `EMPEZAR GRATIS →` lleva a `/login?tab=signup`.
12. **Cierre.** Crear `components/home/final-cta.tsx`. `INSERTAR MONEDA →` lleva a `/games`.
13. **Aparición al hacer scroll.**
    - Crear `components/home/reveal.tsx`, componente de cliente que envuelve cada sección salvo el hero.
    - Un `IntersectionObserver` con umbral `0.12` añade la clase `in` una sola vez por sección.
    - El observador se desconecta en el cleanup del efecto y se recrea al volver a la ruta.
    - `.reveal` solo oculta el contenido dentro de `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`.
14. **Movimiento reducido.** Con `prefers-reduced-motion: reduce`, desactivar en `.home` las animaciones y transiciones. Las filas de `.ticker` deben quedar visibles, porque parten de `opacity: 0`.

---

## Criterios de aceptación

**General**

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] `/`, `/games`, `/login` y `/login?tab=signup` cargan directamente por URL, sin errores en la consola del navegador.
- [ ] A 1280 px y a 375 px, el contenido de Home coincide con `arcade-vault-standalone.html` en estructura, colores, tipografías y textos.
- [ ] A 375 px, Home no tiene desplazamiento horizontal.

**Home**

- [ ] Se muestran las 7 secciones de la tabla de Alcance, en ese orden.
- [ ] `// 02` muestra los 6 primeros juegos de `GAMES`, y pulsar uno abre su `/games/[id]`.
- [ ] `// 03` muestra 7 puntuaciones y 5 jugadores. La primera puntuación es `NEONFOX`, `Caída`, `+184.220`.
- [ ] `EXPLORAR JUEGOS`, `VER TODOS LOS JUEGOS` e `INSERTAR MONEDA` abren `/games`.
- [ ] `CREAR CUENTA` y `EMPEZAR GRATIS` abren el acceso en la pestaña `CREAR CUENTA`.
- [ ] `VER SALÓN` abre `/hall-of-fame`.
- [ ] Home muestra el mismo contenido con y sin sesión iniciada.

**Navegación y Biblioteca**

- [ ] La navegación muestra `Inicio`, `Biblioteca` y `Salón de la Fama`, en ese orden, en escritorio y en el panel móvil.
- [ ] En `/` solo está activo `Inicio`. En `/games`, `/games/caida` y `/games/caida/play`, solo `Biblioteca`.
- [ ] El logo abre `/`.
- [ ] `/games` muestra 8 juegos, y el buscador y las categorías funcionan como en la SPEC 01.
- [ ] Iniciar sesión, crear cuenta y `JUGAR COMO INVITADO` llevan a `/games`.
- [ ] Los botones de volver del detalle, del fin de partida y del Salón abren `/games`.

**Acceso**

- [ ] `Iniciar Sesión`, en la navegación, abre la pestaña `INICIAR SESIÓN`, también después de haber visitado `/login?tab=signup`.
- [ ] Al salir del acceso y volver, los campos están vacíos.

**Animaciones y accesibilidad**

- [ ] Cada sección bajo el hero aparece al entrar en pantalla y no vuelve a ocultarse.
- [ ] Al salir de Home y volver, ninguna sección visible en pantalla queda oculta.
- [ ] Con JavaScript desactivado, se ven todas las secciones.
- [ ] Con `prefers-reduced-motion: reduce`, se ven todas las secciones y nada se mueve dentro de `.home`.
- [ ] Todos los enlaces de Home se alcanzan con `Tab` y muestran un foco visible.

---

## Decisiones

Confirmadas por el usuario:

- **Sí:** solo Home. `Acerca de` irá en su propia spec y su enlace se añadirá entonces.
- **Sí:** Biblioteca en `/games`. Es el padre natural de `/games/[id]`.
- **No:** `/library`. Quedaría separada de las rutas de los juegos.
- **Sí:** acceso y botones de volver llevan a la Biblioteca. Conserva el comportamiento actual.
- **Sí:** los botones de registro abren `CREAR CUENTA`. Es lo que promete su texto.
- **Sí:** textos y cifras literales, como datos de ejemplo. `12+` no coincide con los 8 juegos actuales; se corregirá con datos reales.
- **No:** adaptar Home a la sesión. Se mantiene igual que la plantilla.
- **Sí:** animar con respaldo. La plantilla oculta casi toda la página sin JavaScript.

Tomadas al redactar, a validar en la revisión:

- **Sí:** `components/home/` para las secciones. Son varias y solo las usa Home.
- **Sí:** componentes de servidor salvo `reveal.tsx`. Home no tiene más interacción que enlaces.
- **Sí:** respaldo mediante `@media (scripting)`. Evita que el contenido parpadee al cargar.
- **Sí:** renombrar `float` y `bounce`. `bounce` choca con el `@keyframes` de Tailwind del mismo nombre.
- **No:** copiar los `transitionDelay` en línea de tarjetas y cifras. No escalonan la aparición, y en las tarjetas solo retrasan el efecto al pasar el ratón.
- **No:** copiar las barras `.tp-bar` de los mejores jugadores. La plantilla no define su relleno, así que son invisibles.
- **No:** redirigir desde `/`. La ruta sigue existiendo, ahora como Home.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Leer `?tab` sin `<Suspense>` rompe el build con Cache Components. | Paso 4 con `<Suspense>` y `npm run build` como prueba. |
| Next.js oculta las rutas con `<Activity>` y el acceso podría conservar la pestaña anterior. | Derivar la pestaña inicial de la URL y descartar la elección manual al salir. |
| Un enlace a `/` olvidado llevaría a Home en vez de a la Biblioteca. | Tras el paso 3, buscar `"/"` en `app/` y `components/`: solo deben quedar el logo, `Inicio` y `LayoutProps<"/">`. |

---

## Lo que **no** está en esta spec

- Pantalla `Acerca de` y formulario de contacto.
- Datos reales en Home.
- Home adaptada a la sesión.
- Mando en pantalla y temas.
- `prefers-reduced-motion` fuera de Home.

Cada uno de estos puntos, si llega, irá en su propia spec.
