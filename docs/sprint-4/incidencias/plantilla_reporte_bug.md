# Plantilla de reporte de incidencia — STOCKFLOWAPI

Completar un registro por defecto reproducible. Sustituir los textos entre
corchetes; si un dato se desconoce, indicar **No determinado** o
**Pendiente**, no inferirlo. Mantener secretos y datos sensibles fuera del
reporte. Una clave Jira se incorpora solo después de que una persona autorizada
haya creado o identificado el issue.

## Registro para copiar y completar

### Identificación

- **Identificador Jira:** [Clave confirmada o `Pendiente de registrar en Jira`]
- **Historia / relación:** [Clave de historia y caso de prueba relacionado]
- **Título:** [Módulo] [acción/resultado observado de forma breve y específica]
- **Estado:** [Nuevo / Reportado; usar el estado vigente en Jira]
- **Fecha de reporte:** [AAAA-MM-DD; fecha en que se registra el reporte]
- **Responsable / asignado:** [Nombre o rol; `Pendiente` si no está asignado]

### Contexto

- **Ambiente:** [QA local/CI, QA remoto confirmado, Staging confirmado,
  Producción u otro ambiente confirmado; indicar cuál y cómo se identificó]
- **Versión / commit afectado:** [Tag, versión o hash exacto, si se conoce;
  de otro modo `No determinado`]
- **Módulo afectado:** [Autenticación/usuarios, productos, categorías,
  inventario/movimientos, frontend u otro módulo confirmado]
- **Severidad (QA/Ingeniería):** [Crítica / Alta / Media / Baja] — motivo:
  [...]
- **Prioridad (Product Owner / negocio):** [P1 / P2 / P3 / P4] — motivo:
  [...]

### Descripción y reproducción

- **Descripción:** [Qué falla, a quién/qué flujo afecta y bajo qué condición.
  Separar hechos observados de hipótesis.]
- **Precondiciones:** [Rol, datos ficticios, configuración o estado requerido;
  no incluir credenciales.]
- **Pasos para reproducir:**
  1. [...]
  2. [...]
  3. [...]
- **Frecuencia de reproducción:** [Siempre / intermitente con proporción y
  número de intentos / una vez / no reproducido nuevamente / desconocida]

### Resultados

- **Resultado esperado:** [Comportamiento definido por contrato/caso de
  prueba; citar referencia cuando exista.]
- **Resultado actual:** [Comportamiento observado; incluir código HTTP o
  síntoma visible si aplica.]
- **Impacto observado:** [Flujo, roles y datos afectados; no exagerar el
  impacto no comprobado.]

### Evidencia y seguimiento

- **Evidencia:** [Enlace/ID de captura, log redactado, respuesta HTTP resumida,
  ejecución CI, caso QA o evidencia equivalente.]
- **Redacciones aplicadas:** [Confirmar que tokens, contraseñas, URI, datos
  personales y campos sensibles se excluyeron.]
- **Resultado del triage:** [Defecto confirmado / duplicado / no reproducible /
  comportamiento esperado / requiere más datos; motivo y vínculo si aplica.]
- **Corrección / commit:** [Completar al resolver; no inventar]
- **Validación QA:** [Ambiente, versión probada, pasos, resultado y evidencia]
- **Fecha de verificación / cierre:** [Completar solo cuando ocurra]

## Ejemplo hipotético — no es un incidente real

El siguiente ejemplo ilustra el formato únicamente. Es inventado y **no**
describe una ejecución de STOCKFLOWAPI, no es una incidencia confirmada y no
se ha registrado en Jira.

- **Identificador Jira:** Pendiente de Jira (ejemplo hipotético)
- **Historia / relación:** FLOW123-62 (ejemplo hipotético)
- **Título:** `[Inventario] Ejemplo hipotético: respuesta inesperada al consultar existencias`
- **Estado:** Nuevo / Reportado (ejemplo hipotético)
- **Fecha de reporte:** 2099-01-01 (fecha ficticia para el ejemplo)
- **Responsable / asignado:** Pendiente (ejemplo hipotético)
- **Ambiente:** QA remoto (escenario hipotético; no afirma que exista ni que
  esté confirmado)
- **Versión / commit afectado:** No determinado (ejemplo hipotético)
- **Módulo afectado:** Inventario / existencias (ejemplo hipotético)
- **Severidad:** Media (propuesta hipotética de QA; requiere triage)
- **Prioridad:** P3 (propuesta hipotética de negocio; requiere decisión del PO)
- **Descripción:** En este escenario ficticio, una consulta autorizada no
  presenta los datos de prueba esperados.
- **Pasos para reproducir:** 1) Usar una cuenta ficticia autorizada en un QA
  aislado; 2) consultar existencias del fixture; 3) comparar la respuesta con
  el estado inicial documentado.
- **Frecuencia de reproducción:** 2 de 3 intentos (dato inventado para el
  ejemplo).
- **Resultado esperado:** Respuesta coincidente con el fixture de prueba
  (ejemplo hipotético).
- **Resultado actual:** Respuesta diferente al fixture de prueba (ejemplo
  hipotético; no se proporciona un código HTTP real).
- **Evidencia:** Enlace a respuesta JSON redactada (marcador ficticio; no
  existe evidencia real).

## Reglas de uso

- Para incidencias de la ejecución HU-002, completar una fila por defecto
  realmente reproducido y enlazar su evidencia `EV-*` correspondiente.
- Si no se detecta un defecto real, registrar esa conclusión en el seguimiento
  con las ejecuciones que sí se realizaron; no crear un issue ficticio.
- Las observaciones de lint, instalación o dependencias se documentan aparte,
  salvo que QA/Ingeniería reproduzca un defecto del producto y lo clasifique
  como tal.
- No apuntar pruebas con escritura a Producción para completar pasos o crear
  evidencia.
