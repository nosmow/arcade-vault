# Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

> Estado actual: plantilla de `create-next-app`; aún no hay juegos, puntuaciones, backend ni persistencia.

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo (localhost:3000)
npm run build    # build de producción
npm run start    # servir el build
npm run lint     # ESLint; un solo archivo: npx eslint app/page.tsx
npx next typegen && npx tsc --noEmit   # comprobar tipos
```

`typegen` va antes de `tsc`: genera los tipos globales de rutas (p. ej. `LayoutProps<"/">`), que se usan sin importarlos.

No hay framework de tests configurado.

## Variables de entorno

El formulario de `/about` envía los mensajes con [Resend](https://resend.com). Copia `.env.example` a `.env.local` y rellena:

| Variable             | Contenido                                                                 |
| -------------------- | ------------------------------------------------------------------------- |
| `RESEND_API_KEY`     | Clave de Resend                                                           |
| `CONTACT_FROM_EMAIL` | Remitente; sin dominio propio, `Arcade Vault <onboarding@resend.dev>`     |
| `CONTACT_TO_EMAIL`   | Destino; con `onboarding@resend.dev`, el correo de la cuenta de Resend    |

Son solo de servidor: no usar el prefijo `NEXT_PUBLIC_`. Sin ellas la aplicación compila y funciona, pero el formulario muestra un error al enviar.

## Usa Spec Driven Design

Basado en `/spec` y `/spec-impl`, siguiendo las buenas prácticas recomendadas en [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills):

1. `/spec` escribe `specs/NN-slug.md` en estado `Draft`.
2. El usuario la revisa y la marca como aprobada.
3. `/spec-impl NN-slug` la implementa paso a paso en la rama `spec-NN-slug`.

### Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Revisión de pull requests

`.github/workflows/claude.yml` hace que Claude responda en un PR cuando alguien con acceso al repositorio lo menciona, p. ej. `@claude revisa este PR`. Solo comenta: no modifica código. No actúa en PRs de forks. Requiere:

1. Instalar la [GitHub App de Claude](https://github.com/apps/claude) en el repositorio.
2. Crear el secreto `CLAUDE_CODE_OAUTH_TOKEN` con el token que genera `claude setup-token`.

## Arquitectura

- **App Router** en `app/`; el alias `@/*` apunta a la raíz del repo.
- **Cache Components + Partial Prefetching** activados en `next.config.ts`:
  - Los datos son dinámicos por defecto; se cachean explícitamente con `use cache` (`cacheLife`, `cacheTag`).
  - El acceso a datos sin cachear o de runtime necesita un `<Suspense>` por encima.
  - `export const runtime` no está soportado (solo Node.js).
  - Al navegar, las rutas recientes se ocultan con `<Activity>` en lugar de desmontarse: el estado se conserva, pero los efectos se limpian y se recrean.
- **Tailwind CSS 4** mediante un loader de Turbopack (`@tailwindcss/turbopack` en `next.config.ts`): no hay configuración de PostCSS ni `tailwind.config`. El tema está en `app/globals.css`, bajo `@theme`.
