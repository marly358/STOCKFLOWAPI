# Plan de rollback de STOCKFLOWAPI

**Estado:** procedimiento operativo propuesto y no ejecutado.  
**Fecha de aprobación:** pendiente.  
**Responsable de autorizar:** líder técnico/DevOps o persona designada por el equipo.  
**Ambientes objetivo:** Producción o Staging confirmados; nunca QA ni pruebas con datos reales sin autorización.

## Objetivo

Recuperar una versión estable del backend y, si existe un despliegue frontend independiente, del frontend, minimizando pérdida de datos y registrando evidencia.

Este plan no reemplaza la configuración real de Render ni modifica datos. No ejecuta rollback ni restauraciones.

## Supuestos y comprobaciones previas

Antes de usar el plan se debe confirmar:

- URL y servicio real en Render.
- Commit/tag y versión anterior estable.
- Variables efectivas de Render sin revelar secretos.
- Conexión a MongoDB Atlas y base destino.
- Respaldos disponibles y política de retención.
- Responsable disponible y canal de comunicación.
- Si existe migración de esquema pendiente o ya aplicada.
- Si el frontend tiene despliegue independiente.

No hay evidencia versionada de `render.yaml`, respaldo Atlas probado ni automatización de despliegue en el repositorio.

## Fase 1: Detección

Registrar una señal confirmada de al menos una de las siguientes categorías:

| Riesgo | Indicadores |
|---|---|
| Errores 5xx | Aumento sostenido de respuestas 5xx, fallos en `/api`, excepciones en logs |
| Disponibilidad | `/` no responde, reinicios repetidos o salud degradada |
| Autenticación | Login masivo fallando, tokens rechazados o errores JWT |
| MongoDB | Errores de conexión, timeout, selección de servidor o autenticación |
| Smoke | Smoke posterior al despliegue falla |
| Degradación | Latencia, disponibilidad o tasa de errores por encima del umbral acordado |

Los umbrales numéricos no están definidos en el repositorio y deben acordarse antes de activar automatización.

## Fase 2: Evaluación

Iniciar la evaluación inmediatamente:

1. Confirmar alcance, hora y versión/commit afectado.
2. Revisar logs y métricas sin mostrar URI, tokens ni datos personales.
3. Determinar si es una falla reversible por configuración.
4. Identificar la versión estable anterior ya probada.
5. Confirmar si el nuevo código alteró la base o ejecutó migraciones.
6. Registrar riesgo de compatibilidad de esquema y pérdida de datos.
7. Solicitar autorización al responsable definido.

Activar rollback si se confirma cualquiera de estas condiciones:

- Servicio indisponible o fuera de umbral acordado.
- 5xx o fallos de autenticación generalizados.
- Pérdida de conexión MongoDB o base apuntando al ambiente incorrecto.
- Smoke crítico falla.
- Corrupción o incompatibilidad de datos.
- No existe una corrección rápida segura más adecuada.

No activar rollback automático por una sola alerta sin confirmar el alcance. No revertir datos automáticamente si el esquema puede ser incompatible.

## Fase 3: Recuperación del código

### 3.1 Backend en Render

El procedimiento exacto depende de la configuración real del servicio:

1. Desde el panel autorizado de Render, confirmar el despliegue o el commit actual.
2. Identificar el commit/tag de la versión estable anterior y registrar su hash.
3. Si Render ofrece la acción **Redeploy** sobre un despliegue histórico existente, revisar el commit, variables y resultado antes de ejecutarla.
4. Si el proveedor no permite redeploy de un despliegue histórico, revertir mediante Git y crear un nuevo commit/candidato aprobado:
   - crear el revert a partir de la revisión aprobada;
   - esperar revisión y CI verde;
   - desplegar el commit de reversión por el flujo autorizado.
5. Confirmar qué versión está activa después del despliegue.
6. No declarar éxito hasta verificar servicio, logs y smoke.

**Diferencias:**

- **Redeploy:** reutiliza un artefacto/despliegue anterior conocido en Render.
- **Reversión Git:** crea código nuevo que deshace cambios; requiere CI y revisión.
- **Versión estable:** identifica un commit/tag ya validado y aprobado como recuperación.

No se conoce si el servicio actual usa auto-deploy, artefactos inmutables o un plan que permite redeploy. Debe comprobarse desde el panel antes de actuar.

### 3.2 Frontend independiente

Si existe frontend desplegado de forma independiente:

1. Identificar el proveedor y el artefacto/build estable anterior.
2. Revisar `VITE_API_URL` y que el build apunte al backend correcto.
3. Ejecutar el redeploy o rollback que el proveedor admita para ese despliegue.
4. Si no existe acción nativa, crear un revert/commit aprobado, construir y desplegar el mismo flujo normal.
5. Las variables `VITE_*` quedan visibles en el navegador; no deben contener secretos.

No asumir que existe un frontend desplegado hasta que el equipo confirme la plataforma real.

## Fase 4: Protección de base de datos

- Antes del despliegue, registrar si Atlas documenta respaldos disponibles.
- Verificar el punto de restauración más reciente y su integridad con el operador autorizado.
- No existe en el repositorio evidencia de backups automáticos.
- No ejecutar restauraciones ni cambios de datos durante el diagnóstico.

Antes de recuperar datos:

1. Congelar escrituras o detener el servicio si el responsable lo considera necesario.
2. Confirmar versión de esquema y compatibilidad con el código recuperado.
3. Identificar el alcance exacto de pérdida/corrupción.
4. Solicitar respaldo y aprobación del incidente.
5. Restaurar únicamente desde Atlas mediante el procedimiento autorizado del operador.
6. Validar integridad y conteos críticos en un entorno seguro cuando sea posible.
7. Reanudar el servicio solo con versión compatible y aprobación.

Restaurar solo si hay pérdida/corrupción confirmada o si el plan aprobado lo exige. Una restauración puede borrar cambios posteriores al respaldo.

## Fase 5: Validación posterior

Ejecutar y registrar estas verificaciones:

- `/` responde HTTP 200 con `status=ok`.
- MongoDB acepta conexiones y operaciones autorizadas.
- Inicio de sesión válido con cuenta QA autorizada, nunca credenciales reales en logs.
- `GET /api/auth/me` devuelve perfil sin `passwordHash`.
- ADMIN puede operaciones administrativas permitidas.
- BODEGUERO puede consultar existencias/movimientos y registrar movimientos permitidos.
- BODEGUERO recibe 403 en acciones administrativas.
- Productos, categorías y movimientos críticos mantienen consistencia.
- Smoke JMeter/Postman no se ejecuta contra Producción sin autorización.
- Logs sin errores de arranque o conexión.
- Frontend carga la sesión y protege rutas.
- Evidencia de commit/versión activa conservada sin secretos.

## Fase 6: Comunicación

Registrar al menos:

- causa preliminar;
- hora de detección;
- impacto observado;
- versión anterior y nueva;
- acciones ejecutadas;
- responsable de la autorización;
- respaldo o migración revisados;
- hora de recuperación;
- tiempo total de recuperación;
- resultado de validación;
- decisión final y seguimiento.

Usar una cuenta temporal de registro si el canal de Jira está disponible; no adjuntar secretos.

## Checklist operativo

- [ ] Incidente confirmado y alcance identificado.
- [ ] Hora y responsable registrados.
- [ ] Versión estable conocida por commit/tag.
- [ ] Despliegue actual documentado.
- [ ] Variables Render revisadas sin copiar secretos.
- [ ] MongoDB/base destino confirmados.
- [ ] Backup/restauración revisada por el operador.
- [ ] Migraciones y compatibilidad evaluadas.
- [ ] Responsable autoriza rollback.
- [ ] Backend redeploy/reversión ejecutado según el procedimiento real.
- [ ] Frontend recuperado si es desplegado por separado.
- [ ] `/` verifica estado.
- [ ] Conexión MongoDB validada.
- [ ] Login y perfil validados con cuenta autorizada.
- [ ] Roles validados.
- [ ] Operaciones críticas validadas.
- [ ] Smoke posterior completado.
- [ ] Sin errores nuevos en logs.
- [ ] Tiempo de recuperación registrado.
- [ ] Evidencia conservada sin secretos.

## Escenario de ejemplo simulado

**Ejemplo no ocurrido en Producción.** Suponga que una versión nueva responde 500 en `/api/auth/me`, no conecta a la base y falla el smoke.

1. Operaciones detectan inicio a las 10:00.
2. DevOps identifica la versión 2026-12-02 y registra 10:05.
3. Se confirma incompatibilidad de configuración `MONGO_URI`.
4. El líder técnico autoriza redespliegue de la versión anterior.
5. Render redepliega el despliegue previo o crea el revert aprobado.
6. La base no se restaura si sigue intacta.
7. Se verifica `/`, MongoDB, login QA y perfil.
8. Se completa el registro a las 10:25.
9. MTTR simulado: 25 minutos, solo con fines ilustrativos.

Este escenario no demuestra una incidencia real ni un procedimiento probado.
