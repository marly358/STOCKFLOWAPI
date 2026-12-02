# Matriz de severidad y prioridad — STOCKFLOWAPI

## Dos dimensiones distintas

**Severidad** expresa la magnitud técnica y funcional del defecto observado:
qué tan gravemente afecta al sistema, sus datos o un flujo. La determina **QA
o Ingeniería**, basada en reproducción, alcance e impacto demostrable.

**Prioridad** expresa cuándo debe atenderse frente a otros trabajos, según
urgencia, usuarios afectados, compromisos y objetivos del negocio. La determina
el **Product Owner o responsable de negocio**.

No deducir automáticamente una prioridad de la severidad. Un defecto crítico
normalmente necesita revisión urgente, pero la prioridad debe ser acordada por
el rol responsable; registrar cualquier diferencia y su justificación. No
reducir la severidad para reflejar una fecha de entrega ni elevarla solo para
acelerar una solicitud.

## Escala de severidad

| Nivel | Definición acordada | Ejemplos orientativos, no incidentes |
| --- | --- | --- |
| **Crítica (Blocker)** | Caída total o pérdida de datos. Bloquea el servicio o amenaza la integridad de datos de forma confirmada. | Servicio completamente indisponible o pérdida de movimientos confirmada. |
| **Alta (Major)** | Funcionalidad clave rota sin alternativa aceptable. | Operación de inventario clave inutilizable para los roles permitidos, sin alternativa segura. |
| **Media (Minor)** | Fallo parcial con una solución temporal. | Flujo secundario falla, pero puede completarse de forma segura mediante una alternativa documentada. |
| **Baja (Trivial)** | Error visual o de texto sin impacto funcional relevante. | Etiqueta incorrecta o desalineación visual que no impide usar el flujo. |

QA/Ingeniería registra la evidencia y el razonamiento al clasificar. Si no se
puede determinar el impacto, solicitar más datos durante triage en lugar de
atribuir un nivel con certeza no respaldada.

## Escala de prioridad

| Nivel | Definición acordada | Guía para la decisión de negocio |
| --- | --- | --- |
| **P1** | Inmediata. | Atender ahora conforme al proceso operativo acordado, por impacto/urgencia de negocio. |
| **P2** | Alta. | Atender con alta prioridad en el próximo ciclo/ventana acordados. |
| **P3** | Media. | Planificar según capacidad y valor relativo del trabajo. |
| **P4** | Baja. | Atender cuando exista capacidad o junto con mejoras relacionadas. |

La guía de oportunidad anterior no crea SLA ni compromisos de tiempo; el
equipo debe acordarlos fuera de esta matriz. Product Owner/responsable de
negocio registra la decisión y el motivo.

## Apoyo de triage: evaluación independiente

Esta tabla ayuda a revisar ambas dimensiones por separado; **no es una regla
automática de asignación**. La prioridad final requiere decisión de negocio.

| Severidad propuesta por QA/Ingeniería | Preguntas para Product Owner / negocio al fijar P1–P4 |
| --- | --- |
| Crítica (Blocker) | ¿Hay caída activa o pérdida de datos confirmada? ¿Qué usuarios/operaciones están afectados ahora y qué acción urgente se requiere? |
| Alta (Major) | ¿Qué flujo clave está bloqueado, cuántos usuarios/operaciones afecta y hay una alternativa realmente aceptable? |
| Media (Minor) | ¿La solución temporal es segura y viable? ¿Cuánto dura el impacto y qué compromisos dependen del arreglo? |
| Baja (Trivial) | ¿Afecta accesibilidad, comprensión, confianza o un hito cercano pese a no romper funcionalidad? |

Registrar casos excepcionales. Ejemplo **hipotético únicamente**: un error
visual de severidad baja podría recibir prioridad alta si el PO confirma que
impide una demostración contractual inminente. No representa un defecto ni una
decisión real del proyecto.

## Registro mínimo de clasificación

- **Severidad:** nivel + evidencia del impacto; responsable de clasificación
  QA/Ingeniería y fecha.
- **Prioridad:** P1–P4 + razón de negocio; responsable PO/negocio y fecha.
- **Estado del triage:** confirmado, duplicado, no reproducible, esperado o
  requiere información.
- **Alcance:** módulo, ambiente, versión/commit, historia y caso de prueba.
- **Revisión:** si cambian alcance, impacto o contexto de negocio, documentar
  quién actualizó la clasificación y por qué, conservando el historial de Jira.

No se clasifica como defecto la respuesta HTTP que coincide con el contrato
(por ejemplo, 401 sin autenticación o 409 por stock insuficiente). Un
comportamiento solo es defecto si incumple un resultado esperado verificable.
Las pruebas pendientes y las advertencias de herramientas tampoco equivalen,
por sí solas, a severidad o prioridad de incidencia.
