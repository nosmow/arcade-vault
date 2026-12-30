# SPEC 03 — Acerca de: página y formulario de contacto con Resend

> **Status:** Aprobado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-30
> **Objective:** Portar a `/about` la pantalla de `references/templates/home-about/about.jsx` con un formulario de contacto que envía correos reales mediante Resend.

---

## Alcance

**Dentro:**

- Pantalla en `/about`, con el mismo aspecto y textos que `about.jsx`:

| Bloque     | Título                  | Contenido                                                       |
| ---------- | ----------------------- | --------------------------------------------------------------- |
| Cabecera   | ACERCA DE ARCADE VAULT  | `▸ ACERCA DE`, misión y 3 destacados con icono                  |
| Separador  | —                       | Dos líneas y 24 píxeles parpadeantes                            |
| Contacto   | CONTÁCTANOS             | `▸ CONTACTO`, texto, 3 avisos con led y formulario              |

- Enlace `Acerca de` en la navegación de escritorio y en el panel móvil.
- Un correo al equipo por cada mensaje, en texto plano y con `replyTo` del visitante.
- Estados que la plantilla no tiene: enviando y error.
- Antispam básico: campo trampa y longitud máxima por campo.
- Aparición al hacer scroll y movimiento reducido, como en Home.

**Fuera de alcance (para futuras specs):**

- Dominio propio verificado en Resend.
- Correo de confirmación al visitante.
- Límite de envíos por IP y CAPTCHA.
- Guardar los mensajes en una base de datos.
- Correo con diseño HTML o React Email.
- Rellenar el formulario con la sesión iniciada.

---

## Modelo de datos

`app/about/actions.ts` contiene la Server Action. El formulario envía estos campos:

| Campo     | Uso                 | Máximo |
| --------- | ------------------- | ------ |
| `name`    | Nombre              | 80     |
| `email`   | Correo electrónico  | 254    |
| `msg`     | Mensaje             | 2000   |
| `website` | Campo trampa oculto | —      |

`lib/contact.ts` contiene los límites y el estado, compartidos entre el servidor y el formulario:

```ts
export const CONTACT_LIMITS = { name: 80, email: 254, msg: 2000 };

export type ContactState =
  | { status: "idle" }
  | { status: "sent"; name: string } // nombre para la terminal
  | { status: "error"; message: string };
```

Variables de entorno, solo de servidor y sin prefijo `NEXT_PUBLIC_`:

| Variable             | Contenido                                               |
| -------------------- | ------------------------------------------------------- |
| `RESEND_API_KEY`     | Clave de Resend                                         |
| `CONTACT_FROM_EMAIL` | `Arcade Vault <onboarding@resend.dev>`                  |
| `CONTACT_TO_EMAIL`   | Correo de la cuenta de Resend, que recibe los mensajes  |

Correo enviado:

- `from`: `CONTACT_FROM_EMAIL`.
- `to`: `CONTACT_TO_EMAIL`.
- `replyTo`: correo del visitante.
- `subject`: `[Arcade Vault] Mensaje de {nombre}`, con el nombre en una sola línea.
- `text`: nombre, correo y mensaje.

Avisos del formulario:

| Caso                        | Texto                                     |
| --------------------------- | ----------------------------------------- |
| Algún campo vacío           | `COMPLETA TODOS LOS CAMPOS.`              |
| Correo no válido            | `REVISA EL CORREO ELECTRÓNICO.`           |
| Texto demasiado largo       | `EL MENSAJE ES DEMASIADO LARGO.`          |
| Falla Resend o su configuración | `NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.` |

No se guarda nada entre sesiones.

---

## Plan de implementación

Cada paso deja la aplicación funcionando y se comprueba con `npm run dev`. Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`, en especial las de formularios, variables de entorno y `preserving-ui-state.md`.

1. **Estilos.**
   - Copiar a `app/globals.css`, dentro de `@layer components`, el bloque `ABOUT PAGE` del `styles.css` de la plantilla, hasta `.term-body .caret` incluido.
   - Prueba: las demás pantallas se ven igual.
2. **`Reveal` compartido.**
   - Mover `components/home/reveal.tsx` a `components/reveal.tsx` y actualizar sus importaciones.
   - Permitirle recibir `aria-hidden`, que necesita el separador.
   - Prueba: Home sigue animando sus secciones.
3. **Cabecera.**
   - Crear `app/about/page.tsx`, `components/about/about-hero.tsx` y `components/about/highlight-icon.tsx`.
   - Los iconos llevan `aria-hidden`.
   - Prueba: `/about` muestra la cabecera y los 3 destacados.
4. **Navegación.** En `components/nav.tsx`, añadir `Acerca de` a `LINKS`, después de `Salón de la Fama`. Lleva a `/about` y solo está activo ahí.
5. **Separador y contacto.**
   - Crear `components/about/divider.tsx`, `components/about/contact.tsx` y `components/about/contact-form.tsx`.
   - Separador y contacto van envueltos en `Reveal`.
   - Cada campo tiene su `label` asociado, `maxLength` y `autoComplete` cuando corresponda.
   - El formulario aún no envía. Con un campo vacío o con solo espacios, se sacude 400 ms y muestra el aviso sobre el botón.
   - El temporizador de la sacudida se limpia en el cleanup del efecto.
6. **Configuración de Resend.**
   - Instalar `resend`.
   - Crear `.env.example` con las 3 variables y sin valores secretos.
   - Añadir `!.env.example` a `.gitignore`, que hoy ignora `.env*`.
   - Documentar las variables en `README.md`.
   - El usuario crea `.env.local` con sus valores.
7. **Envío.**
   - Crear `lib/contact.ts` y `app/about/actions.ts`.
   - La acción recorta espacios y repite en el servidor todas las validaciones.
   - Si `website` llega relleno, devuelve éxito sin enviar nada.
   - Comprueba el `error` que devuelve el SDK, que no lanza excepción por errores de la API. Los fallos de red se capturan con `try/catch`.
   - Si falta una variable o falla el envío, registra la causa en la consola del servidor, sin datos del visitante, y devuelve el aviso genérico.
   - El cliente de Resend se crea dentro de la acción, para que el build no necesite la clave.
8. **Estados del formulario.**
   - Conectar el formulario con `useActionState`.
   - Mientras envía, el botón está desactivado y dice `ENVIANDO…`.
   - Con éxito, se muestra la terminal de la plantilla con el nombre en mayúsculas, y recibe el foco.
   - Con error, se conserva lo escrito y aparece el aviso en magenta sobre el botón, con `role="alert"`.
   - `ENVIAR OTRO MENSAJE` vuelve al formulario vacío.
   - Al salir de la ruta, el formulario vuelve a su estado inicial. La respuesta de un envío pendiente se descarta.
9. **Movimiento reducido.** Extender a `.about` las reglas de `prefers-reduced-motion: reduce` de `.home`, incluida la elevación de `.highlight` al pasar el ratón.

---

## Criterios de aceptación

**General**

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores, también sin `.env.local`.
- [ ] `/about` carga directamente por URL, sin errores en la consola del navegador.
- [ ] A 1280 px y a 375 px, `/about` coincide con `arcade-vault-standalone.html` en estructura, colores, tipografías y textos.
- [ ] A 375 px, `/about` no tiene desplazamiento horizontal.

**Navegación**

- [ ] La navegación muestra `Inicio`, `Biblioteca`, `Salón de la Fama` y `Acerca de`, en ese orden, en escritorio y en el panel móvil.
- [ ] En `/about` solo está activo `Acerca de`.

**Envío**

- [ ] Un envío válido entrega un único correo en `CONTACT_TO_EMAIL`, con el nombre, el correo y el mensaje escritos.
- [ ] Responder a ese correo se dirige al visitante.
- [ ] Durante el envío, el botón está desactivado y muestra `ENVIANDO…`.
- [ ] La terminal solo aparece cuando Resend acepta el envío, y termina con `GRACIAS, {NOMBRE}.`.
- [ ] `ENVIAR OTRO MENSAJE` muestra el formulario vacío.
- [ ] Con una `RESEND_API_KEY` no válida, o sin ella, aparece `NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.` y lo escrito se conserva.

**Validación y antispam**

- [ ] Con un campo vacío o con solo espacios, el formulario se sacude, muestra `COMPLETA TODOS LOS CAMPOS.` y no envía nada.
- [ ] Los campos no admiten más de 80, 254 y 2000 caracteres.
- [ ] Quitando `maxLength` desde el navegador, el servidor rechaza un mensaje de 2001 caracteres.
- [ ] Con `website` relleno, aparece la terminal y no llega ningún correo.
- [ ] `website` no se ve, no se alcanza con `Tab` y no lo anuncian los lectores de pantalla.

**Seguridad**

- [ ] `RESEND_API_KEY` y `CONTACT_TO_EMAIL` no aparecen en `.next/static`.
- [ ] `git status` muestra `.env.example` y no muestra `.env.local`.

**Animaciones y accesibilidad**

- [ ] El separador y el contacto aparecen al entrar en pantalla y no vuelven a ocultarse.
- [ ] Al salir de `/about` y volver, el formulario está vacío y sin avisos.
- [ ] Con JavaScript desactivado, se ve todo el contenido.
- [ ] Con `prefers-reduced-motion: reduce`, nada se mueve dentro de `.about`.
- [ ] Todos los campos y botones se alcanzan con `Tab` y muestran un foco visible.

---

## Decisiones

Confirmadas por el usuario:

- **Sí:** Resend para el envío.
- **Sí:** remitente `onboarding@resend.dev`. No exige dominio, pero solo entrega al correo de la propia cuenta de Resend.
- **Sí:** un único correo, al equipo.
- **No:** confirmación al visitante. Exige dominio y permitiría enviar correo a terceros desde el formulario.
- **Sí:** campo trampa y límites de 80, 254 y 2000 caracteres.
- **No:** límite por IP. En memoria no se comparte entre instancias.
- **Sí:** aviso sobre el botón si falla. Conserva lo escrito y altera poco la plantilla.
- **Sí:** aviso escrito además de la sacudida. Quien no vea la animación sabrá qué falta.
- **Sí:** éxito solo tras la confirmación de Resend. La plantilla lo muestra al instante porque no envía nada.
- **Sí:** ruta `/about`. Las demás rutas están en inglés.

Tomadas al redactar, a validar en la revisión:

- **Sí:** Server Action en lugar de una ruta de API. Solo la usa este formulario.
- **Sí:** correo en texto plano. Evita tener que escapar el HTML que escriba el visitante.
- **Sí:** remitente y destino en variables de entorno. Cambiar a un dominio propio no tocará el código.
- **Sí:** fingir éxito cuando se rellena el campo trampa. No da pistas al bot.
- **Sí:** mover `Reveal` a `components/`. Deja de ser exclusivo de Home.
- **Sí:** vaciar el formulario al salir de la ruta. Equivale a la plantilla, que desmonta la pantalla.
- **No:** copiar los `transitionDelay` en línea de los destacados. Solo retrasan el efecto al pasar el ratón, como se decidió en la SPEC 02.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `onboarding@resend.dev` es solo para pruebas y rechaza otros destinos con un 403. | `CONTACT_TO_EMAIL` debe ser el correo de la cuenta. Antes de producción, verificar un dominio y cambiar `CONTACT_FROM_EMAIL`. |
| Un ataque dirigido puede agotar la cuota de Resend. | Riesgo aceptado. El límite por IP irá en otra spec si hace falta. |
| El autocompletado del navegador rellena el campo trampa y se pierde un mensaje real. | `autoComplete="off"` y prueba con el autocompletado activo. |
| React vacía los campos no controlados al terminar una acción y se perdería lo escrito tras un error. | Campos controlados. |
| Next.js oculta la ruta con `<Activity>` y conservaría la terminal o los avisos. | Reinicio en el cleanup del efecto, como en `components/auth-form.tsx`. |

---

## Lo que **no** está en esta spec

- Dominio propio en Resend.
- Confirmación al visitante.
- Límite por IP y CAPTCHA.
- Guardado de mensajes.
- Correos con diseño.

Cada uno de estos puntos, si llega, irá en su propia spec.
