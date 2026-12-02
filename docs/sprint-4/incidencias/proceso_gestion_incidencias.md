# Proceso de gestión de incidencias — Sprint 4 / FLOW123-63

## Propósito y alcance

Establecer cómo registrar, clasificar, asignar, corregir, validar y cerrar
defectos detectados en STOCKFLOWAPI, manteniendo trazabilidad entre la historia
de usuario, la versión evaluada, la ejecución de QA y su evidencia.

Este proceso prepara información para Jira; no confirma acceso a la instancia,
no crea tickets y no supone que una incidencia haya sido registrada. La clave
Jira solo se completa cuando una persona autorizada crea o localiza el issue.
No se deben inventar defectos ni completar resultados de pruebas no ejecutadas.

## Referencias y contexto confirmado

- La historia de esta documentación es **FLOW123-63**, dentro de la épica
  **FLOW123-60**. La persona responsable indicada para esta historia es Vaca.
- El backend es una API Express protegida por JWT y roles `admin` y
  `bodeguero`; los módulos funcionales críticos incluyen autenticación y
  usuarios, productos, categorías e inventario/movimientos.
- El backend responde, entre otros, con códigos HTTP de autenticación y
  autorización (401/403), validación (400), recurso no encontrado (404),
  conflicto de inventario (409) y errores internos (500). Un código esperado
  por el contrato no constituye por sí solo un defecto.
- El cliente React puede mostrar errores HTTP, de red y de timeout. Al
  reportarlos, describir la operación visible y adjuntar evidencia redactada,
  no tokens ni datos privados.
- Según HU-001, QA existe como categoría de pruebas locales/CI, pero no se ha
  demostrado un servicio QA remoto persistente. Staging no está provisionado o
  demostrado. Producción es el servicio Render documentado; la URL o el
  contexto no prueban por sí solos su configuración actual. Confirmar el
  ambiente antes de probar y no enviar operaciones que escriban datos a
  Producción.
- HU-002 registra suites locales/efímeras y comprobaciones remotas acotadas.
  Su informe no confirma defectos funcionales reproducidos durante esas
  pruebas; detalla pruebas pendientes y observaciones de herramientas por
  separado.

Fuentes: [configuración de ambientes HU-001](../ambientes/configuracion_ambientes.md),
[estrategia de despliegue HU-001](../ambientes/estrategia_despliegue.md),
[informe de resultados QA HU-002](../qa/informe_resultados_qa.md) y
[README del proyecto](../../../README.md).

## Roles y responsabilidades

| Rol | Responsabilidad |
| --- | --- |
| QA / Ingeniería | Reproducir el comportamiento, describir evidencia, proponer y determinar severidad técnica, vincular pruebas/commit y validar la corrección. |
| Product Owner / responsable de negocio | Determinar prioridad según impacto, urgencia y objetivos del negocio; acordar orden de atención. |
| Persona asignada a corrección | Investigar, implementar el arreglo, indicar el commit/versión y dejar notas de resolución reproducibles. |
| Responsable autorizado de Jira | Crear o actualizar el ticket, completar su clave y mantener el estado del issue en Jira. No se presupone que quien prepara este documento tenga permisos. |

La severidad y prioridad son campos distintos. QA/Ingeniería determina la
severidad; Product Owner o responsable de negocio determina la prioridad. Si
hay desacuerdo, registrar el motivo y solicitar decisión al rol responsable,
sin cambiar silenciosamente la clasificación.

## Flujo y criterios de transición

```text
Nuevo / Reportado → Triage → Asignado / En progreso → Resuelto (En QA) → Verificado → Cerrado
                                                           ↘ Reabierto → Asignado / En progreso
```

| Estado | Qué significa | Criterio para avanzar |
| --- | --- | --- |
| **Nuevo / Reportado** | Se documentó un comportamiento sospechoso, todavía sin decisión de triage. | El reporte contiene los datos disponibles, pasos, resultados, ambiente y evidencia segura; una clave Jira solo se anota tras confirmar el issue. |
| **Triage** | QA/Ingeniería revisa si es reproducible, duplicado, esperado, incompleto o un defecto; acuerda severidad y módulo. | Si es defecto, se confirma el impacto, se propone severidad, y se registra una prioridad acordada con Product Owner/responsable. Si falta información, solicitarla y mantener el estado según la práctica del equipo; no descartarlo sin motivo. |
| **Asignado / En progreso** | Existe una persona responsable y se trabaja en diagnóstico o corrección. | Registrar asignado y, al terminar el arreglo, commit/versión, resumen del cambio y condiciones para probar. |
| **Resuelto (En QA)** | La persona de corrección declara el arreglo disponible para validación; no significa que QA lo haya aceptado. | QA ejecuta los pasos originales y regresión relevante en un ambiente autorizado. Adjuntar resultado y evidencia redactada. Si persiste o aparece el mismo defecto, pasar a **Reabierto**. |
| **Verificado** | QA confirmó que el defecto ya no se reproduce en la versión identificada y que los criterios acordados pasan. | Conservar evidencia de validación, ambiente y versión. Confirmar que no quedan pasos de aceptación pendientes antes del cierre. |
| **Cerrado** | El ciclo de atención se completó y el registro contiene resolución y evidencia final. | Cerrar solo después de verificación, con causa/resumen, versión corregida, fecha y resultado de QA. El cierre administrativo en Jira lo hace una persona con acceso. |
| **Reabierto** | QA reprodujo el defecto tras marcarlo resuelto/verificado, o la corrección no satisface el criterio acordado. | Añadir pasos y evidencia de la repetición, versión probada y diferencia respecto al resultado esperado; reasignar para continuar en progreso. No borrar el historial de la resolución anterior. |

Si un defecto resulta duplicado o no reproducible, dejar en Jira el motivo,
evidencia y vínculo al issue original o al intento de reproducción. No forzar
su avance por el flujo de corrección como si hubiera sido arreglado.

## Procedimiento según etapa y ambiente

1. **Pruebas QA:** usar ambiente local/CI aislado o un servicio identificado
   explícitamente como QA. Registrar suite/caso, resultado, versión/commit si
   se conoce, y evidencia. Diferenciar FAIL reproducible de PENDIENTE/NO
   EJECUTADA. No tratar una prueba no ejecutada como defecto.
2. **Validación post-despliegue:** seguir los casos de
   [HU-002](../qa/plan_pruebas_post_despliegue.md) y su informe. Confirmar
   autorización, ambiente y alcance antes de enviar solicitudes. Anotar
   resultado HTTP, fecha y versión/commit conocido; no enviar credenciales,
   tokens ni cuerpos sensibles.
3. **Staging:** HU-001 no demuestra un servicio Staging operativo. No elegir
   una URL ni describir una prueba como realizada en Staging hasta que el
   responsable confirme endpoint, aislamiento y autorización. Cuando exista,
   probar el mismo candidato/version que se pretende promover y registrar su
   identificador.
4. **Producción:** reportar incidentes reales observados por monitoreo u
   operación y conservar la evidencia mínima necesaria. No ejecutar pruebas
   destructivas o colecciones con escrituras para reproducirlos. Coordinar con
   el responsable de operación antes de cualquier intervención y proteger
   datos de clientes.

Para cada incidencia real: **registrar → clasificar → asignar → corregir →
validar → cerrar**, o **reabrir** si QA confirma persistencia. Capturar la
evidencia final al validar y asociarla al issue/historia sin incluir secretos.
Si el sistema de Jira está inaccesible, conservar un registro temporal
controlado y migrarlo a Jira cuando una persona autorizada pueda hacerlo; no
inventar una clave Jira.

## Trazabilidad y compatibilidad con otras historias

Cada defecto debe enlazar, cuando existan, la historia afectada (por ejemplo,
HU-002/FLOW123-62), el caso de prueba o ejecución, ambiente, versión/commit,
issue Jira y evidencia. FLOW123-63 define el proceso, no reemplaza resultados
de HU-002 ni aprobación de UAT.

Los campos estructurados de ambiente, versión, módulo, severidad, prioridad,
estado, fechas y evidencia permiten agregar métricas en HU-004. Medir solo
incidencias reales y estados confirmados; no contar ejemplos, pruebas
pendientes, advertencias de herramientas ni duplicados como defectos nuevos.
No se fijan aquí metas de tiempos ni métricas que HU-004 deba definir.

## Protección de información

- Redactar `Authorization`, JWT, contraseñas, `MONGO_URI`, `JWT_SECRET`,
  correos/personas reales y cualquier dato sensible de capturas, logs y
  respuestas HTTP.
- Guardar solo la evidencia necesaria; enlazar repositorios o ejecuciones con
  los permisos apropiados.
- No pegar respuestas completas de Producción si incluyen datos reales.
- Los ejemplos de las plantillas son hipotéticos y no representan tickets ni
  resultados registrados en Jira.
