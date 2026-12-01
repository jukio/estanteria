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
