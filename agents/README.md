# Equipo de agentes

Índice de los documentos que definen el equipo con el que se ha construido Estantería.
Los archivos viven donde cada herramienta los espera. Esta carpeta solo los reúne para encontrarlos rápido.

| #   | Rol                    | Archivo                                                       | Para qué sirve                                                           |
| --- | ---------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | **Orquestador** (Opus) | [`AGENTS.md`](../AGENTS.md)                                   | Divide el trabajo, asigna tareas, cierra el bucle y acepta el resultado  |
| —   | Entrada de Claude Code | [`CLAUDE.md`](../CLAUDE.md)                                   | Importa `AGENTS.md` para que Claude Code lo cargue como agente principal |
| 2   | **Develop** (Sonnet)   | [`.claude/agents/develop.md`](../.claude/agents/develop.md)   | Subagente que programa: arquitectura, convenciones, tests y entrega      |
| 3   | **Testing** (Sonnet)   | [`.claude/agents/testing.md`](../.claude/agents/testing.md)   | Subagente revisor: audita con evidencia y devuelve fallos `[D-xx]`       |
| —   | **Directrices**        | [`docs/agents/DIRECTRICES.md`](../docs/agents/DIRECTRICES.md) | Contrato de calidad que Develop cumple y Testing verifica                |
| —   | **Registro de rondas** | [`docs/agents/LOG.md`](../docs/agents/LOG.md)                 | Historial real del bucle: entregas, rechazos, causas y decisiones        |

## Cómo se usan

1. Abre el proyecto en Claude Code. `CLAUDE.md` carga `AGENTS.md`, así que la sesión principal actúa como orquestador.
2. El orquestador delega en los subagentes `develop` y `testing`, que están definidos en `.claude/agents/`, cada uno con su modelo y sus herramientas.
3. Testing nunca modifica código: solo devuelve el veredicto. Develop corrige hasta que Testing aprueba.
4. El orquestador mira el resultado funcionando antes de hacer commit.

## Resumen del bucle real

5 tareas (T1 a T5; T3 y T4 se revisaron juntas) y 11 rondas de revisión. Testing rechazó 5 entregas (una por un fallo del propio orquestador), y el orquestador anuló 1 aprobado tras revisar la app en el navegador.
De esos fallos salieron dos directrices nuevas:

- **D-35**: tests de Server Actions.
- **D-36**: los e2e no dejan datos residuales.

Y de la auditoría de T5 salieron otras tres: **D-26** (cabeceras de seguridad), **D-37** (test de aislamiento RLS) y **D-45** (axe sin violaciones).

El detalle está en el [LOG](../docs/agents/LOG.md).
