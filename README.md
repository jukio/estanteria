# Estantería

Registro personal de lecturas. Cada usuario inicia sesión, añade libros (título, autor, notas), los mueve entre
**Pendiente → Leyendo → Leído**, valora del 1 al 5 los que ha terminado, filtra y busca, y ve sus estadísticas
(totales, valoración media y leídos este año). Cada usuario solo ve sus libros: lo garantiza Row Level Security en la base de datos.

- Producción: <<URL_PRODUCCION>>
- Usuario de prueba: <<USUARIO_PRUEBA>>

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

## Equipo de agentes

El proyecto se ha construido con un bucle orquestador, desarrollador y revisor:

- [AGENTS.md](AGENTS.md): orquestador y bucle de trabajo.
- [.claude/agents/develop.md](.claude/agents/develop.md): programa cada tarea con sus tests.
- [.claude/agents/testing.md](.claude/agents/testing.md): audita contra las directrices.
- [docs/agents/DIRECTRICES.md](docs/agents/DIRECTRICES.md): contrato de calidad (`D-xx`).
- [docs/agents/LOG.md](docs/agents/LOG.md): registro de rondas.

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

## Scripts

| Script                  | Qué hace                                       |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo                         |
| `npm run build`         | Build de producción                            |
| `npm start`             | Sirve el build                                 |
| `npm run lint`          | ESLint (sin warnings)                          |
| `npm run typecheck`     | Genera tipos de rutas y ejecuta `tsc --noEmit` |
| `npm test`              | Vitest (unitarios y componentes)               |
| `npm run test:coverage` | Vitest con cobertura (dominio y aplicación)    |
| `npm run test:e2e`      | Playwright (requiere `.env.local` y `E2E_*`)   |
| `npm run format`        | Prettier                                       |
| `npm run format:check`  | Comprueba el formato sin escribir              |
