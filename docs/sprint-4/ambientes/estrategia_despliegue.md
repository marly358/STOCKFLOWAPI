# Estrategia y procedimiento de despliegue

## Estado actual y ramas

La rama activa al inspeccionar fue `feature/FLOW123-61-env-deploy`. En las
referencias remotas disponibles aparecen `develop` y `main`, además de ramas
`feature/*` y `fix/*`; no aparece una rama `release`, `staging` o `qa`.
Esto describe las referencias locales/remotas visibles en este checkout, no
una política completa de protección de ramas.

`.github/workflows/ci.yml` ejecuta Jest y Newman en push a `main`, `develop`,
`feature/**` y `fix/**`, y en PR hacia `main`/`develop`. El workflow
`.github/workflows/frontend-ci.yml` ejecuta lint, tests, Selenium local y build
en push/PR según los filtros declarados. Ninguno tiene pasos de despliegue,
promoción, despliegue a Render o publicación de frontend.

Por tanto, el flujo
`develop → QA → release → Staging → main → Producción` es una **propuesta**,
no una descripción de automatización existente. QA y Staging requieren
servicios y bases aislados aún no demostrados. No se crearon ramas ni se
modificaron workflows.

## Modelos de despliegue

| Estrategia | Funcionamiento | Aplicabilidad a STOCKFLOWAPI |
| --- | --- | --- |
| Rolling Deployment | Reemplaza gradualmente instancias antiguas por nuevas, manteniendo capacidad disponible durante el cambio. | Puede ser apropiado si el servicio/plano de Render usado ofrece y confirma ese comportamiento, hay varias instancias y existe comprobación de salud. La configuración actual no demuestra ninguna de esas condiciones. No afirmar que Render lo ejecuta para este servicio. |
| Blue-Green Deployment | Mantiene dos entornos equivalentes; despliega y valida el nuevo (green) mientras el anterior (blue) sigue atendiendo, y luego cambia el tráfico. Permite volver a blue si falla. | No está configurado. Requeriría dos servicios/despliegues, configuración equivalente, bases compatibles y un mecanismo de cambio de tráfico probado. Puede proponerse para una evolución que requiera corte controlado, pero no es ejecutable con la evidencia actual. |
| Canary Release | Envía una fracción controlada del tráfico a la versión nueva, mide errores/latencia y aumenta o revierte la exposición según umbrales. | No hay evidencia de balanceador, división de tráfico, métricas o alertas asociadas. No es aplicable operativamente en el estado documentado. Requiere soporte/configuración adicional antes de adoptarla. |

### Recomendación

Para el estado actual, usar una liberación **controlada del servicio existente**
solo tras comprobar en Render el comportamiento real de despliegue y rollback.
No etiquetarla como Rolling, Blue-Green o Canary sin evidencia del mecanismo.
Como objetivo de bajo riesgo, provisionar primero Staging independiente y
validar allí el mismo candidato que irá a Producción. Si se requiere despliegue
sin interrupción, evaluar Blue-Green o rolling únicamente después de verificar
soporte del proveedor, health checks, compatibilidad de esquema y ruta de
rollback. Canary no se recomienda hasta tener control de tráfico y métricas.

La conexión a MongoDB debe seguir funcionando durante cualquier cambio. Antes
de una migración incompatible de datos, preparar una estrategia de
compatibilidad/restauración; esta historia no configura ni ejecuta migraciones
ni respaldos.

## Flujo propuesto de liberación

Este flujo conserva los nombres requeridos, pero no presupone ramas de
ambiente. `release` se trata como candidato versionado (PR/tag/identificador
inmutable de commit), no como rama permanente inexistente. En cada transición
promover el mismo commit/artefacto y registrar responsable, evidencia y
resultado.

1. **`develop` — integración:** integrar cambios mediante PR; exigir CI verde.
   Para backend, la CI actual ejecuta Jest y Newman aislado. Para cambios de
   frontend ejecuta lint, tests, Selenium mock y build según los filtros del
   workflow. La CI no despliega.
2. **QA — verificación:** desplegar el candidato a un servicio QA separado,
   con variables y base no productivas. Ejecutar pruebas de API permitidas,
   verificación de CORS/autenticación, pruebas frontend y regresión manual.
   Para Selenium remoto, proporcionar `E2E_REMOTE_API_URL`,
   `E2E_REMOTE_EMAIL` y `E2E_REMOTE_PASSWORD` mediante un entorno protegido.
   La configuración de un destino QA dedicado está pendiente.
3. **`release` — preparar candidato:** fijar la versión/commit, notas,
   cambios de configuración y dependencias; comprobar CI, resultados QA,
   compatibilidad con datos existentes y plan de rollback. No iniciar
   despliegue si la versión no es reproducible.
4. **Staging — ensayo equivalente a Producción:** desplegar el candidato
   inmutable en servicio separado; configurar secretos y base propios;
   realizar smoke tests, flujos críticos, observación de logs y aceptación.
   Aprobar explícitamente antes de promover. Staging aún no está provisionado.
5. **`main` — autorización de Producción:** integrar el mismo candidato en
   `main` mediante PR/revisión conforme a las reglas del equipo. Las referencias
   remotas muestran `main`, pero la política de aprobación/protección no está
   comprobada.
6. **Producción — despliegue controlado:** aplicar la versión aprobada al
   servicio Render documentado, usando variables ya revisadas en Render y la
   conexión autorizada de Atlas. No ejecutar seeds, Newman ni casos
   modificadores contra Producción. Registrar versión, hora, operador y
   resultado.
7. **Validación posterior:** comprobar respuesta de `/`, una solicitud
   controlada de lectura bajo `/api`, logs del servicio y conectividad a la
   base sin mostrar URI ni datos sensibles. Observar métricas/errores durante
   el periodo acordado. La prueba remota de autenticación con credenciales QA
   solo se ejecuta si el destino está aprobado como QA.

## Preparación y lista de comprobación

### Antes

- Confirmar commit, revisión, versión y que no se despliegue una rama de
  trabajo por accidente.
- Confirmar CI verde y resultados QA/Staging, incluidas pruebas de regresión.
- Confirmar configuración del servicio y disponibilidad de la base destino;
  mantener separadas las variables y datos por ambiente.
- Revisar `MONGO_URI`, `JWT_SECRET`, `PORT`, `JWT_EXPIRES_IN` y, para build
  frontend, `VITE_API_URL` en la matriz. Revisar cambios desde los paneles sin
  copiarlos al repositorio, logs o documentación.
- Verificar respaldo/restauración reciente y plan de rollback si el cambio
  toca persistencia. El respaldo debe comprobarse con el operador de Atlas.
- Acordar ventana, responsable, contacto y criterios de observación.

### Durante

- Desplegar el commit/artefacto aprobado al ambiente previsto usando el
  procedimiento autorizado en el panel/herramienta del servicio.
- No sustituir secretos por valores de ejemplo ni reutilizar credenciales de
  CI.
- Seguir el estado de despliegue y los logs; no declarar éxito solo porque el
  proveedor aceptó la orden.

### Después

- Verificar `/` y pruebas de humo seguras; revisar errores, latencia,
  conectividad y comportamiento de login solo con cuenta autorizada.
- Confirmar que frontend apunta al ambiente esperado y que ningún secreto
  quedó en el bundle.
- Registrar resultado, evidencia, incidentes y decisión de continuar o volver
  a la versión anterior.
- No afirmar disponibilidad/recuperación hasta contar con mediciones y prueba
  de restauración.

## Criterios para detener o revertir

Detener la promoción o activar el procedimiento de rollback acordado si ocurre
cualquiera de estas condiciones:

- CI, pruebas de integración, smoke tests o aceptación fallan.
- El servicio no inicia, el endpoint de salud no responde, o la conexión a la
  base falla o apunta al ambiente equivocado.
- Aparecen errores de autenticación/autorización, errores 5xx o degradación
  por encima de umbrales acordados antes del cambio.
- Hay indicios de exposición de secretos/datos, pérdida o corrupción de datos,
  incompatibilidad de esquema o comportamiento inesperado en operaciones de
  inventario.
- No hay respaldo verificable, responsable disponible o procedimiento de
  rollback seguro para un cambio de datos.
- La configuración efectiva difiere de lo revisado o falta aprobación de
  QA/Staging.

Los umbrales numéricos de disponibilidad, latencia y tasa de errores no están
definidos por los archivos inspeccionados; el equipo debe acordarlos antes de
automatizar decisiones de rollback. No se debe revertir esquema/datos de forma
automática sin evaluar consistencia e impacto.

## Evidencia para demostrar cada etapa

- Captura o enlace a ejecución CI con commit y jobs exitosos.
- URL/identificador de QA y evidencia de que usa base y secretos aislados, sin
  mostrar valores secretos.
- Resultado de pruebas y aprobación de QA; identidad de la cuenta autorizada,
  no su contraseña.
- Identificador inmutable del candidato y registro de aprobación de Staging.
- Evidencia del servicio destino/versión desplegada y smoke tests posteriores.
- Evidencia de política y restauración de respaldos, disponibilidad y rollback
  acordado.
- Capturas redactadas o registros que oculten tokens, URI, datos personales y
  contraseñas.

Ver la situación por ambiente en
[configuracion_ambientes.md](./configuracion_ambientes.md) y el inventario de
variables en [matriz_variables_entorno.md](./matriz_variables_entorno.md).
