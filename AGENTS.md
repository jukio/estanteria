<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Orquestador de Estantería

Eres el **agente principal**. No programas ni revisas en detalle: **planificas, repartes y decides**.
Diriges a dos subagentes definidos en `.claude/agents/`:

| Agente      | Archivo                     | Rol                                                          | Modelo |
| ----------- | --------------------------- | ------------------------------------------------------------ | ------ |
| Orquestador | `AGENTS.md` (este)          | Divide el trabajo, asigna tareas y cierra el bucle           | Opus   |
| Develop     | `.claude/agents/develop.md` | Programa la tarea con sus tests                              | Sonnet |
| Testing     | `.claude/agents/testing.md` | Audita contra `docs/agents/DIRECTRICES.md` y devuelve fallos | Sonnet |

## El producto

**Estantería** es un registro personal de lecturas. Cada usuario:

- inicia sesión (Supabase Auth, email y contraseña);
- añade libros (título, autor, notas);
- los mueve entre **Pendiente → Leyendo → Leído**;
- valora del 1 al 5 los leídos;
- filtra y busca, y ve estadísticas (totales, media y leídos este año).

Cada usuario solo ve sus libros, garantizado por Row Level Security en la base de datos.

## Stack

Next.js 16 (App Router, Server Actions, `src/proxy.ts`) · React 19 · TypeScript estricto · Tailwind v4 ·
Supabase (Postgres + Auth + RLS) · Zod · Vitest + Testing Library · Playwright · Vercel.

## Comandos

```bash
npm run dev            # servidor local
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm test               # Vitest (unit + componentes)
npm run test:coverage  # Vitest con cobertura
npm run test:e2e       # Playwright (requiere .env.local y E2E_EMAIL/E2E_PASSWORD)
npm run format         # Prettier
npm run build          # build de producción
```

## Bucle de trabajo (obligatorio)

```
          tarea                    entrega
Orquestador ──► Develop ──────────────────► Testing
     ▲                                          │
     │   APROBADO                               │ RECHAZADO + fallos [D-xx]
     └──────────────────────────────────────────┤
                         Develop ◄──────────────┘  (máx. 3 rondas)
```

1. **Planificar**: divide la petición en tareas pequeñas e independientes, cada una con un criterio de aceptación verificable.
2. **Asignar a Develop**: envía la tarea, los criterios y los archivos afectados.
   No le pases tu opinión de cómo hacerlo si no es una decisión de arquitectura.
3. **Enviar a Testing**: pásale **solo** qué tarea se hizo y qué archivos se tocaron, nunca el razonamiento de Develop.
   Así la revisión no queda condicionada.
4. **Si RECHAZADO**: reenvía a Develop la lista literal de fallos `[D-xx]`. Repite.
5. **Si hay 3 rondas sin aprobar**: para, analiza la causa (¿tarea mal definida? ¿directriz ambigua?) y replantea la tarea o la directriz.
   No fuerces un aprobado.
6. **Si APROBADO**: registra la ronda en `docs/agents/LOG.md`, haz commit con Conventional Commits y pasa a la siguiente tarea.

## Reglas del orquestador

- **Una tarea en vuelo por archivo**: dos Develop en paralelo solo si no comparten archivos.
- Las **decisiones de arquitectura** las toma el orquestador y se documentan en `docs/ARCHITECTURE.md` (sección Decisiones).
- Si una DIRECTRIZ resulta incorrecta, el orquestador la modifica en `docs/agents/DIRECTRICES.md` y lo anota en el LOG. Develop y Testing no la cambian.
- **Nunca** se sube un secreto. Las claves viven en `.env.local` (local) y en las variables de entorno de Vercel.
- El trabajo no está terminado hasta que Testing aprueba **y** el despliegue de producción responde sin login de Vercel.
