# Estantería

[![CI](https://github.com/jukio/estanteria/actions/workflows/ci.yml/badge.svg)](https://github.com/jukio/estanteria/actions/workflows/ci.yml) [![Keep-alive](https://github.com/jukio/estanteria/actions/workflows/keep-alive.yml/badge.svg)](https://github.com/jukio/estanteria/actions/workflows/keep-alive.yml)

Registro personal de lecturas. Cada usuario inicia sesión, añade libros (título, autor, notas), los mueve entre
**Pendiente → Leyendo → Leído**, valora del 1 al 5 los que ha terminado, filtra y busca, y ve sus estadísticas
(totales, valoración media y leídos este año). Cada usuario solo ve sus libros: lo garantiza Row Level Security en la base de datos.

- Producción: **https://estanteria-rho.vercel.app** (pública, sin login de Vercel)
- Usuario de prueba: `prueba@estanteria.dev` (contraseña facilitada en la entrega). También puedes crear tu propia cuenta en [/registro](https://estanteria-rho.vercel.app/registro): no requiere confirmar el email.

## Equipo de agentes

La app se ha construido con un equipo de **tres agentes**.

- El **orquestador** reparte el trabajo.
- **Develop** programa cada tarea.
- **Testing** revisa lo que entrega Develop contra unas **directrices** y le devuelve los fallos hasta que todo pasa.

Índice completo en [`agents/`](agents/README.md).

| Agente / documento | Archivo                                                               | Qué contiene                                                                |
| ------------------ | --------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Orquestador**    | [`AGENTS.md`](AGENTS.md) (+ [`CLAUDE.md`](CLAUDE.md), que lo importa) | Reparto de tareas, bucle de trabajo, aceptación y lecciones aprendidas      |
| **Develop**        | [`.claude/agents/develop.md`](.claude/agents/develop.md)              | Cómo programar: arquitectura, convenciones, trampas de Next 16 y e2e        |
| **Testing**        | [`.claude/agents/testing.md`](.claude/agents/testing.md)              | Cómo auditar: puertas, comprobaciones con evidencia y formato del veredicto |
| **Directrices**    | [`docs/agents/DIRECTRICES.md`](docs/agents/DIRECTRICES.md)            | El contrato `D-01…D-54` que Develop cumple y Testing verifica               |
| **Registro**       | [`docs/agents/LOG.md`](docs/agents/LOG.md)                            | Cada ronda real: qué se pidió, qué rechazó Testing y por qué                |

```
Orquestador ──► Develop ──► Testing ──► APROBADO ──► aceptación del orquestador ──► commit
                  ▲            │
                  └─RECHAZADO──┘  (fallos citando D-xx)
```

Los subagentes están en `.claude/agents/` porque es donde Claude Code los carga.

## Stack

Next.js 16 (App Router, Server Actions, `src/proxy.ts`, Cache Components) · React 19 · TypeScript estricto · Tailwind v4 ·
Supabase (Postgres + Auth + RLS) · Zod · Vitest + Testing Library · Playwright · Vercel.

## Arquitectura

Hexagonal ligera, con la dependencia siempre hacia dentro:

```
src/domain/          Reglas puras: tipos, esquemas Zod, funciones sin efectos
src/application/     Casos de uso + puerto BookRepository (+ repositorio en memoria para tests)
src/infrastructure/  Adaptadores: clientes Supabase, mapper y SupabaseBookRepository
src/app/             Rutas, Server Actions y proxy (adaptador de entrada)
src/components/      UI presentacional (props in, eventos out)
```

Detalles y decisiones en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Puesta en marcha

1. Instala dependencias: `npm install` (Node 22 o superior).
2. Crea un proyecto en Supabase y aplica las migraciones de `supabase/migrations/` (SQL Editor o `supabase db push`).
   En Authentication, desactiva la confirmación por email si quieres entrar justo después de registrarte.
3. Copia `.env.example` a `.env.local` y rellena:
   - `NEXT_PUBLIC_SUPABASE_URL`: URL del proyecto.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: clave pública (anon/publishable). Nunca uses la `service_role`.
   - `E2E_EMAIL` y `E2E_PASSWORD`: usuario de prueba, solo para los tests e2e.
4. `npm run dev` y abre http://localhost:3000.

El build no necesita variables de entorno: se validan al crear el cliente de Supabase.

## Tests e2e

Playwright (`e2e/`) cubre el flujo principal contra una build real: iniciar sesión, añadir un libro, moverlo a
Leyendo y Leído, valorarlo, filtrar, buscar y eliminarlo, además de las páginas públicas y la ausencia de
desbordamiento horizontal a 360 px.

```bash
npx playwright install chromium   # una vez
npm run test:e2e                  # construye y arranca la app (npm run build && npm run start)
E2E_BASE_URL=https://mi-despliegue npm run test:e2e   # o contra una URL ya desplegada
```

Variables (en `.env.local` o en el entorno):

| Variable                                                    | Para qué                                             |
| ----------------------------------------------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | La app no arranca sin ellas: sin ellas todo se omite |
| `E2E_EMAIL`, `E2E_PASSWORD`                                 | Usuario de prueba para los tests con sesión          |

Si faltan, los tests afectados se **omiten con el motivo** en vez de fallar. Los tests crean un libro con título
único (`E2E Libro <timestamp>`) y lo eliminan al terminar, incluso si fallan a medias; no tocan otros libros. Además, un `globalTeardown` (`e2e/global-teardown.ts`) borra al terminar cualquier libro cuyo título
empiece por `E2E` (con la clave pública y RLS) e imprime cuántos eliminó; `npm run e2e:clean` hace lo mismo a mano.

### Datos de demostración

`scripts/seed-demo.mts` (Node 22 con `--experimental-strip-types`) inicia sesión como `E2E_EMAIL` con la clave pública
(nunca la `service_role`, así que aplica RLS). Los datos viven en una única constante, `DEMO_BOOKS`.

- `npm run seed:demo`: si el usuario no tiene libros, inserta los de demostración; si ya hay, imprime "ya hay libros" y no hace nada.
- `npm run seed:demo:reset`: borra TODOS los libros del usuario de prueba y reinserta el estado demo exacto.

Estado esperado (8 libros): 2 pendientes (Cien años de soledad, La sombra del viento), 2 leyendo (Patria, El Quijote) y
4 leídos con valoración y fecha entre 2025 y 2026 (Pedro Páramo 5, La carretera 4, Tokio blues 3, Nada 4 en enero de 2026).
Los tests e2e no tocan estos libros.

## CI

`.github/workflows/ci.yml` ejecuta en cada push y PR a `main`: formato, lint, typecheck, tests con cobertura y
build. El job `e2e` solo corre si los secretos `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`E2E_EMAIL` y `E2E_PASSWORD` están configurados; si fallan, sube `playwright-report` como artefacto.

## Keep-alive

Supabase pausa los proyectos del plan Free tras 7 días con poca actividad en la base de datos
([documentación](https://supabase.com/docs/guides/platform/free-project-pausing)); unas pocas peticiones al día suelen bastar.
`GET /api/health` hace una consulta real a Postgres (con la clave pública) y responde `200 {"status":"ok","db":"up"}`
o `503 {"status":"degraded","db":"down"}` sin detalles internos. El workflow `.github/workflows/keep-alive.yml`
lo llama cada 6 horas (y a mano con "Run workflow") con reintentos, y falla si no recibe un 200.

- **Configurarlo**: en GitHub, Settings, Secrets and variables, Actions, pestaña Variables, crea `APP_URL`
  con la URL de producción (por ejemplo `https://mi-app.vercel.app`). Sin ella el workflow termina con un aviso y no falla.
- **Ojo**: GitHub desactiva automáticamente los workflows programados tras 60 días sin actividad en el repositorio; si pasa, reactívalo en la pestaña Actions (o haz cualquier commit).
- **Reanudar un proyecto pausado**: en el dashboard de Supabase abre el proyecto y pulsa "Restore project"
  (los datos se conservan hasta 90 días tras la pausa). Después, lanza el workflow a mano para comprobar `/api/health`.

## Scripts

| Script                    | Qué hace                                       |
| ------------------------- | ---------------------------------------------- |
| `npm run dev`             | Servidor de desarrollo                         |
| `npm run build`           | Build de producción                            |
| `npm start`               | Sirve el build                                 |
| `npm run lint`            | ESLint (sin warnings)                          |
| `npm run typecheck`       | Genera tipos de rutas y ejecuta `tsc --noEmit` |
| `npm test`                | Vitest (unitarios y componentes)               |
| `npm run test:coverage`   | Vitest con cobertura (dominio y aplicación)    |
| `npm run test:e2e`        | Playwright (ver sección Tests e2e)             |
| `npm run e2e:clean`       | Borra los libros `E2E*` que dejen los tests    |
| `npm run seed:demo`       | Inserta libros de demostración (idempotente)   |
| `npm run seed:demo:reset` | Restaura el estado demo exacto (borra todo)    |
| `npm run format`          | Prettier                                       |
| `npm run format:check`    | Comprueba el formato sin escribir              |
