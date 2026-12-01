# Arquitectura

## Vista general

```
Navegador ──► src/proxy.ts (refresca la sesión y protege /libros)
                 │
                 ▼
          src/app (rutas + Server Actions)      ← adaptador de entrada
                 │  valida con Zod (domain)
                 ▼
          src/application (casos de uso)        ← depende de puertos
                 │  BookRepository (interfaz)
                 ▼
          src/infrastructure/supabase           ← adaptador de salida
                 │
                 ▼
          Supabase Postgres (RLS por auth.uid())
```

Es una **arquitectura hexagonal ligera**. El dominio no sabe que existe Supabase ni Next.
Por eso los casos de uso se prueban con un repositorio en memoria, rápido y sin red, y la base de datos podría cambiarse sin tocar las reglas.

## Capas

| Capa            | Carpeta              | Contiene                                                                 | Puede importar                         |
| --------------- | -------------------- | ------------------------------------------------------------------------ | -------------------------------------- |
| Dominio         | `src/domain`         | `Book`, estados, esquemas Zod, reglas (`changeStatus`, `computeStats`)   | nada externo salvo Zod                 |
| Aplicación      | `src/application`    | casos de uso, puerto `BookRepository`, repositorio en memoria para tests | `domain`                               |
| Infraestructura | `src/infrastructure` | clientes Supabase (server/browser), `SupabaseBookRepository`             | `domain`, `application`, `@supabase/*` |
| Entrada         | `src/app`            | páginas, layouts, Server Actions                                         | todo                                   |
| UI              | `src/components`     | componentes presentacionales                                             | `domain` (tipos y etiquetas)           |

## Modelo

| Campo        | Tipo                             | Regla                                                   |
| ------------ | -------------------------------- | ------------------------------------------------------- |
| `status`     | `pending` \| `reading` \| `read` | En la UI: Pendiente, Leyendo, Leído                     |
| `rating`     | 1–5 o `null`                     | Solo si `status = read`                                 |
| `finishedAt` | fecha o `null`                   | Se fija al pasar a `read` y se borra al salir de `read` |

Las reglas se aplican **dos veces a propósito**: en el dominio, para dar buenos mensajes de error, y como `CHECK` en Postgres, para garantizar la integridad aunque alguien salte la app.

## Seguridad

- **RLS** en `books`: cada política exige `user_id = auth.uid()`. La clave pública anon puede estar en el cliente sin riesgo, porque sin sesión no ve nada.
- La **service_role key** nunca está en la app. Solo se usa fuera, para tareas administrativas como crear el usuario de prueba.
- `proxy.ts` refresca la cookie de sesión y redirige a `/login` si no hay usuario. Además, cada página privada vuelve a comprobarlo con `getUser()` (defensa en profundidad).

## Decisiones

| #   | Decisión                                                           | Alternativa descartada                  | Motivo                                                                                                             |
| --- | ------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1   | Supabase                                                           | Firebase                                | SQL relacional + RLS declarativo, y migraciones versionadas en el repo                                             |
| 2   | Server Actions + `useActionState`                                  | API Routes + fetch                      | Menos código, validación en servidor y funciona sin JS                                                             |
| 3   | Hexagonal ligera                                                   | Llamar a Supabase desde los componentes | Testabilidad: el 90 % de la lógica se prueba sin red                                                               |
| 4   | Enum en inglés, etiquetas en español                               | Enum en español                         | Código en inglés (D-51), la UI traduce                                                                             |
| 5   | Vitest + Playwright                                                | Jest                                    | Vitest es nativo ESM/TS y más rápido; Playwright cubre el flujo real                                               |
| 6   | `/api/health` consulta Postgres directamente desde infraestructura | Pasar por `BookRepository`              | Es un chequeo de vida (keep-alive del plan Free), no un acceso a datos del producto; no debe depender de la sesión |
