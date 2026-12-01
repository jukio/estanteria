# DIRECTRICES de calidad

Contrato que **Develop** debe cumplir y que **Testing** verifica en cada entrega.
Cada directriz tiene un identificador (`D-xx`) para que los informes de fallos sean concretos.
Una entrega se aprueba solo si **todas** las directrices obligatorias pasan.

## 1. Puertas automáticas (obligatorias)

| ID   | Directriz                                                      | Cómo se verifica        |
| ---- | -------------------------------------------------------------- | ----------------------- |
| D-01 | `npm run lint` termina sin errores ni warnings                 | Ejecutar el comando     |
| D-02 | `npm run typecheck` (tsc --noEmit) sin errores                 | Ejecutar el comando     |
| D-03 | `npm test` pasa al 100 %                                       | Ejecutar el comando     |
| D-04 | Cobertura de `src/domain` y `src/application` ≥ 90 % de líneas | `npm run test:coverage` |
| D-05 | `npm run build` compila sin errores                            | Ejecutar el comando     |
| D-06 | `npm run format:check` sin diferencias                         | Ejecutar el comando     |

## 2. Arquitectura

| ID   | Directriz                                                                                                            |
| ---- | -------------------------------------------------------------------------------------------------------------------- |
| D-10 | `src/domain` es TypeScript puro: no importa React, Next, Supabase ni nada de `infrastructure` o `app`.               |
| D-11 | `src/application` solo depende de `domain` y de **puertos** (interfaces). Nunca importa Supabase directamente.       |
| D-12 | Todo acceso a datos pasa por un repositorio que implementa el puerto `BookRepository`.                               |
| D-13 | Los componentes de `src/components` son presentacionales: reciben datos y callbacks por props, no llaman a Supabase. |
| D-14 | Las Server Actions validan la entrada con el esquema Zod del dominio antes de llamar a un caso de uso.               |
| D-15 | No hay lógica de negocio duplicada: reglas (estados, valoración, estadísticas) viven solo en `domain`.               |

## 3. Seguridad

| ID   | Directriz                                                                                                                                                                                       |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-20 | Ninguna clave, token ni contraseña en el repositorio. Solo `.env.example` con valores vacíos.                                                                                                   |
| D-21 | La `service_role` key **no** se usa en código de la app. Solo la clave pública (anon/publishable).                                                                                              |
| D-22 | Toda tabla tiene Row Level Security activado y políticas que limitan cada fila a su `user_id = auth.uid()`.                                                                                     |
| D-23 | Las rutas privadas están protegidas en servidor (proxy + comprobación en la página), no solo ocultas en el cliente.                                                                             |
| D-24 | El servidor obtiene el usuario con `supabase.auth.getUser()` (verificado), nunca confiando en datos enviados por el cliente.                                                                    |
| D-25 | Los mensajes de error mostrados al usuario no filtran detalles internos (SQL, stack traces).                                                                                                    |
| D-26 | Las respuestas incluyen cabeceras de seguridad: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y HSTS en producción. Si no hay CSP, se documenta por qué. |

## 4. Tests

| ID   | Directriz                                                                                                                                                                            |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-30 | Cada regla de dominio tiene al menos un test del caso feliz y uno del caso límite o de error.                                                                                        |
| D-31 | Los casos de uso se prueban con un repositorio en memoria (sin red).                                                                                                                 |
| D-32 | Los componentes con interacción (formularios, filtros) tienen test con Testing Library, consultando por rol o etiqueta accesible.                                                    |
| D-33 | Hay al menos un test e2e (Playwright) del flujo principal: login, crear libro, cambiar estado, borrar.                                                                               |
| D-34 | Los tests no dependen del orden ni de la hora real (fechas inyectadas o simuladas).                                                                                                  |
| D-35 | Las Server Actions tienen tests con Supabase simulado: sin usuario no tocan el repositorio, la entrada inválida no llega al caso de uso y los errores internos no llegan al mensaje. |
| D-36 | Los tests e2e no dejan datos residuales: cada test limpia lo que crea y un teardown global borra cualquier resto con prefijo `E2E`. Se verifica consultando la base tras la suite.   |
| D-37 | Existe un test de aislamiento RLS con dos usuarios reales (leer, modificar, borrar e insertar en nombre de otro deben fallar) y pasa.                                                |

## 5. UX y accesibilidad

| ID   | Directriz                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------- |
| D-40 | Todo input tiene `<label>` asociado; los errores se anuncian (`aria-live` o `role="alert"`).                  |
| D-41 | La interfaz está en español de España, con tono claro y sin tecnicismos.                                      |
| D-42 | Se ve bien desde 360 px de ancho, sin scroll horizontal.                                                      |
| D-43 | Los botones muestran estado de carga mientras una acción está pendiente y no permiten doble envío.            |
| D-44 | Hay estados vacíos con mensaje útil (por ejemplo, «Aún no tienes libros»).                                    |
| D-45 | axe (WCAG 2 A/AA) no encuentra violaciones en `/`, `/login`, `/registro` y `/libros`, en modo claro y oscuro. |

## 6. Código y documentación

| ID   | Directriz                                                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------ |
| D-50 | Nada de `any`, `@ts-ignore` ni `eslint-disable` sin comentario que lo justifique.                            |
| D-51 | Nombres en inglés en el código; textos de interfaz en español.                                               |
| D-52 | Sin código muerto, `console.log` ni TODO sin issue asociado.                                                 |
| D-53 | Los cambios de esquema van en una migración nueva en `supabase/migrations/`, nunca editando una ya aplicada. |
| D-54 | El README refleja cualquier cambio en scripts, variables de entorno o arquitectura.                          |

## Formato del informe de Testing

```
VEREDICTO: APROBADO | RECHAZADO
FALLOS:
- [D-xx] archivo:línea — qué falla — qué se espera
PUERTAS: lint OK | typecheck OK | test OK (N tests) | coverage X % | build OK | format OK
```
