# Seguimiento de incidencias — Sprint 4 / FLOW123-63

## Estado de incidencias de HU-002

El informe de HU-002 declara **ninguna incidencia funcional confirmada en las
pruebas ejecutadas**. Por esa razón este seguimiento no crea ni simula tickets
Jira. La conclusión se limita a la evidencia que ese informe describe; no
significa que todas las funciones hayan sido validadas ni que no existan
defectos fuera del alcance probado.

### Ejecuciones que respaldan el estado

| Evidencia HU-002 | Ejecución/alcance documentado | Resultado informado | Estado para seguimiento |
| --- | --- | --- | --- |
| EV-S4-01 a EV-S4-07 | Comprobaciones remotas acotadas: endpoint básico, rutas privadas sin token y login con identidad sintética inválida. | Respuestas HTTP esperadas (200 para `/`, 401 para las solicitudes no autenticadas); no se enviaron operaciones de escritura. | No se reportó defecto funcional reproducido en estas comprobaciones. |
| EV-S4-LOCAL-01 | Jest backend. | 8 suites y 44 pruebas aprobadas. | Sin incidencia funcional reportada por esta ejecución. |
| EV-S4-LOCAL-02 | Newman con API y MongoDB efímeros. | 39 solicitudes, 40 aserciones, 0 fallidas. | Sin incidencia funcional reportada por esta ejecución. |
| EV-S4-LOCAL-03 | Lint frontend. | Exit code 0; un warning `react(globals)` en una prueba de `AuthContext`. | Observación de herramienta, no defecto funcional Jira confirmado. Revisar por separado si el equipo decide darle seguimiento técnico. |
| EV-S4-LOCAL-04 | Vitest frontend. | 6 archivos, 55 pruebas aprobadas. | Sin incidencia funcional reportada por esta ejecución. |
| EV-S4-LOCAL-05 | Selenium contra mock local. | 7 escenarios aprobados, 0 fallidos. | Sin incidencia funcional reportada por esta ejecución. |
| EV-S4-LOCAL-06 | Build frontend. | Build correcto; 93 módulos transformados. | Sin incidencia funcional reportada por esta ejecución. |
| Observación de `npm ci` backend | Conteo informado por el informe: 39 vulnerabilidades en el árbol instalado (24 moderadas, 13 altas y 2 críticas). | No se ejecutó `npm audit fix`; el conteo por sí solo no demuestra impacto explotable en Producción ni un defecto funcional reproducido. | Observación de dependencias pendiente de valoración; no registrar como defecto funcional sin triage y evidencia pertinentes. |

La evidencia detallada, sus limitaciones y resultados pendientes están en
[informe_resultados_qa.md](../qa/informe_resultados_qa.md). No se adjuntó una
captura ni una exportación con cabeceras para las llamadas remotas; el informe
conserva un resumen de estados HTTP. Por tanto, las referencias `EV-*` son
trazabilidad documental, no enlaces a adjuntos externos.

### Pruebas pendientes — no son incidencias

El login válido de ADMIN/BODEGUERO, las operaciones autenticadas por rol,
CRUD/UAT, movimientos de inventario, Selenium remoto y pruebas de carga
post-despliegue figuran como pendientes o no ejecutadas en HU-002. No se
clasifican como PASS, FAIL ni como defectos. Requieren las precondiciones,
autorización y ambiente aislado descritos en el informe y plan de HU-002.

No se afirma que Producción sea QA. QA remoto persistente y Staging no se han
demostrado como servicios configurados según HU-001. Antes de registrar una
prueba con uno de esos nombres, confirmar el ambiente con el responsable.

## Procedimiento de seguimiento por etapa

| Etapa | Registrar | Clasificar y asignar | Corrección, validación y cierre |
| --- | --- | --- | --- |
| Pruebas QA | Caso/suite, fecha, ambiente realmente usado, versión/commit si se conoce, pasos, esperado/actual, frecuencia y evidencia redactada. | QA/Ingeniería determina reproducibilidad, módulo y severidad; Product Owner/responsable fija prioridad. Persona autorizada crea o vincula el issue Jira. | Ingeniería registra arreglo y commit; QA repite pasos y regresión en ambiente permitido; guardar evidencia final y cerrar solo tras verificación. Si persiste, reabrir. |
| Validación post-despliegue | Identificador de la ejecución HU-002, endpoint autorizado, versión conocida, solicitud/respuesta resumida y hora; no registrar secretos. | Triage comprueba que el resultado esperado está respaldado por contrato/caso de prueba. Asignar a responsable de módulo/servicio y fijar prioridad con negocio. | Corregir mediante el flujo de entrega autorizado. Validar en QA/Staging cuando estén confirmados; cualquier validación productiva debe coordinarse y ser segura. Adjuntar resultado redactado. |
| Staging | Solo después de que exista un ambiente confirmado: servicio, base aislada, candidato y autorización; enlazar evidencia de despliegue/prueba. | Registrar si el mismo commit/candidato que se promueve presenta el defecto. QA/Ingeniería y negocio clasifican según sus responsabilidades. | Corregir y volver a desplegar el candidato según el proceso del equipo; repetir la prueba en Staging; documentar decisión y commit. Staging no se declara operativo por esta plantilla. |
| Producción | Registrar observación real, hora, síntoma, alcance, versión conocida y referencia a logs/monitoreo con acceso restringido y datos redactados. No realizar operaciones destructivas para reproducir. | Triage coordinado con operación/Ingeniería y Product Owner; fijar severidad y prioridad, preservar evidencia y definir acción segura. | Responsable autorizado coordina mitigación/corrección. Validar con comprobaciones no destructivas y evidencia aprobada; conservar resultado final y decisión operativa. No asumir rollback automático. |

## Registro de incidencias reales

| Clave Jira | Historia/caso | Estado | Severidad / prioridad | Ambiente y versión | Evidencia | Nota |
| --- | --- | --- | --- | --- | --- | --- |
| — | HU-002 / ejecuciones `EV-S4-*` indicadas arriba | No aplica: no se reportó defecto funcional confirmado | No aplica | Según cada fila de la sección anterior; versión del servicio no determinada en el informe | Informe HU-002, referencias `EV-S4-*` y `EV-S4-LOCAL-*` | No se creó ticket Jira. |

Si una ejecución posterior encuentra un defecto, añadir aquí solo después de
verificarlo. Completar la plantilla de
[reporte de bug](./plantilla_reporte_bug.md), conseguir/confirmar la clave
Jira mediante una persona autorizada y enlazar el caso de prueba y la evidencia.
No reutilizar la fila de estado de HU-002 para incidencias nuevas.

## Plantilla vacía para hallazgos futuros de HU-002

Copiar una fila por cada incidencia **realmente reproducida**. Si no hay
hallazgos, dejar la tabla sin filas de defectos y conservar la declaración de
estado de esta sección, junto con la ejecución que la respalda.

| Clave Jira | Fecha | Historia / caso de prueba | Título | Ambiente confirmado | Versión / commit | Módulo | Severidad (QA/Ing.) | Prioridad (PO/negocio) | Frecuencia | Responsable | Estado | Resultado esperado / actual | Evidencia redactada | Última validación / evidencia final |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Completar al registrarse] | [AAAA-MM-DD] | [HU-002, ID caso/EV] | [Título claro] | [QA/CI, QA remoto, Staging o Producción confirmados] | [Hash/versión o No determinado] | [Módulo] | [Nivel + motivo] | [P1–P4 + motivo/decisor] | [Conteo/proporción] | [Persona/rol] | [Estado Jira] | [Esperado / observado] | [Enlace/ID seguro] | [Pendiente o enlace/resultado QA] |

## Reglas de actualización y evidencia

- Actualizar el estado solo cuando el criterio de transición correspondiente
  se haya cumplido; conservar fecha, responsable y motivo.
- Mantener una relación trazable incidencia ↔ historia/caso ↔ commit/versión
  ↔ ejecución/evidencia. Si alguno no se conoce, anotarlo explícitamente.
- Al resolver, QA debe probar los pasos originales y el riesgo/regresión
  pertinente. Si el error persiste, cambiar a **Reabierto**, añadir evidencia
  nueva y devolver a asignación/en progreso.
- Para el cierre, registrar la versión validada, ambiente confirmado, fecha,
  resultado y evidencia final. Cierre en Jira requiere acceso autorizado.
- Para métricas HU-004, contar issues reales con claves confirmadas y estados
  trazables; no contar este documento, el ejemplo de la plantilla, ejecuciones
  pendientes o advertencias de herramientas como defectos.
- No copiar capturas, logs, respuestas o cabeceras que expongan credenciales,
  JWT, URI de base de datos, datos personales o información sensible.

## Gestión manual pendiente en Jira

1. Confirmar acceso, permisos y proyecto **FLOW123** con el equipo; esta tarea
   no se autenticó en Jira ni creó tickets.
2. Cuando un defecto real sea reproducido, crear issue del tipo acordado,
   completar campos, historia/épica relacionada y evidencia, y anotar su clave
   confirmada en esta documentación/registro.
3. QA/Ingeniería debe acordar severidad; Product Owner/responsable de negocio
   debe fijar prioridad; asignación, transiciones y cierre corresponden a
   personas con permisos en Jira.
4. Para incidencias HU-002 de una ejecución futura, adjuntar enlaces o
   artefactos de ejecución que hoy no existen. En particular, el informe
   actual no contiene captura/exportación HTTP de las comprobaciones remotas,
   una versión del servicio confirmada ni evidencia de login autenticado y
   roles contra un QA aislado.
5. Si Jira no está disponible, mantener un registro temporal restringido sin
   inventar claves y migrarlo cuando el acceso esté restablecido.
