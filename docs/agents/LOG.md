# Registro del equipo de agentes

Cada tarea pasa por Develop y luego por Testing. Aquí se anota cada ronda: qué se pidió, qué fallos encontró Testing y cómo se cerró.

| Tarea                     | Ronda | Agente      | Resultado | Fallos / notas                                                                                                                                                |
| ------------------------- | ----- | ----------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T0 Base del proyecto      | —     | Orquestador | Hecho     | Scaffold Next 16, scripts, Vitest, migración SQL con RLS, contratos de agentes                                                                                |
| T1 Dominio + casos de uso | 1     | Develop     | Entregado | 70 tests, 100 % cobertura. Orquestador encadena `next typegen` al typecheck                                                                                   |
| T1 Dominio + casos de uso | 1     | Testing     | RECHAZADO | D-01 lint roto con `coverage/`; D-30 búsqueda con falsos positivos entre título/autor; D-30 año en UTC (mal en España); D-30 faltaba caso límite read→reading |
| T1 Dominio + casos de uso | 2     | Orquestador | Decisión  | Zona `Europe/Madrid`; `deleteBook` devuelve `not_found`; tests solo con `fixedClock`                                                                          |
| T1 Dominio + casos de uso | 2     | Develop     | Entregado | Corrige los 4 fallos; 76 tests, 100 % cobertura                                                                                                               |
| T1 Dominio + casos de uso | 2     | Testing     | APROBADO  | Fallos de ronda 1 verificados. Sugerencia: consumir `statusSchema`/`STATUS_LABELS` en T2                                                                      |
| T2 Infra + auth + UI      | 1     | Develop     | Entregado | 129 tests; proxy, Server Actions, diseño con tokens, README                                                                                                   |
| T2 Infra + auth + UI      | 1     | Testing     | RECHAZADO | D-52 código muerto (`listBooks`, `getBookStats`, `Spinner`, prop `size`); D-41 decimal con punto; D-42 `overflow-x: hidden` ocultaba desbordamientos          |
| T2 Infra + auth + UI      | 2     | Orquestador | Decisión  | Nueva directriz D-35 (tests de Server Actions); acepta sugerencias de foco, contraste y límites en dominio                                                    |
| T2 Infra + auth + UI      | 2     | Develop     | Entregado | 163 tests; tests de Server Actions (D-35), foco accesible en borrado, contraste de estrellas                                                                  |
| T2 Infra + auth + UI      | 2     | Testing     | RECHAZADO | D-35 incompleto: `rateBookAction`/`deleteBookAction` sin test de fuga de error interno; aserción débil en `changeStatusAction`                                |
| T2 Infra + auth + UI      | 3     | Develop     | Entregado | Los 3 casos de D-35 con aserciones exactas en todas las acciones; 169 tests                                                                                   |
| T2 Infra + auth + UI      | 3     | Testing     | APROBADO  | Pendiente para T3: verificación en vivo (RLS, 360 px, e2e)                                                                                                    |
