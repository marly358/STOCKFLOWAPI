# Configuración de ambientes

## Alcance y evidencia

Este documento separa lo que está comprobado en el repositorio de lo que se
propone configurar. No se crearon bases de datos ni se verificaron cambios en
Render o MongoDB Atlas durante esta tarea.

La aplicación obtiene su conexión de MongoDB desde `MONGO_URI`; el repositorio
incluye código de conexión y un `.env.example` con placeholders, pero no una
configuración versionada del servicio de Render, de una instancia real de
Atlas o de un servicio frontend (por ejemplo, un archivo `render.yaml`). El
README y la guía de Selenium documentan el backend en Render como
`https://stockflowapi-nstl.onrender.com`, y la guía registra una ejecución
E2E remota contra ese endpoint el 2026-12-02. El contexto de la historia
también informa que el backend está conectado a Atlas. Esta documentación del
repositorio y ese contexto no demuestran por sí solos la configuración actual
del panel de Render, la separación de bases, los respaldos ni el estado de
disponibilidad en vivo.

| Ambiente | Qué está implementado o documentado | Parcialmente configurado | Pendiente / no demostrado |
| --- | --- | --- | --- |
| QA | Jest usa MongoDB Memory Server para integración; Postman local crea una API y un replica set efímeros; CI ejecuta pruebas contra `stockflow_test` en un MongoDB 7 local con replica set `rs0`. Hay una suite Selenium para mock y otra para ejecutar flujos de autenticación contra una API HTTPS remota con una cuenta QA. | El E2E remoto permite validar el backend documentado en Render, pero no demuestra que dicho servicio sea una instancia QA independiente. El workflow CI es una etapa automatizada de pruebas, no un servicio QA desplegado. | Servicio QA persistente, endpoint QA dedicado, base Atlas QA separada, política de datos/fixtures para ese servicio y secretos QA protegidos en un entorno CI dedicado. |
| Staging | No se encontró servicio, workflow de despliegue, configuración ni URL de Staging versionados. | Ninguna configuración equivalente a Producción está demostrada. | Servicio y dominio de Staging, variables propias, base separada o datos anonimizados, permisos, pruebas de aceptación y aprobación de liberación. |
| Producción | El repositorio documenta un backend en Render en `https://stockflowapi-nstl.onrender.com`; el contexto de la historia informa uso de MongoDB Atlas. La API monta rutas bajo `/api`. | El código admite configuración por variables de entorno y la guía documenta una comprobación remota. No hay evidencia en el repositorio sobre valores configurados en Render, servicio frontend, política de disponibilidad, configuración de Atlas o respaldos. | Evidencia actual de conexión y titularidad de servicios, configuración segura del servicio, política y prueba de restauración de respaldos, monitoreo/alertas y procedimiento de recuperación. No se debe usar esta URL con pruebas que creen o modifiquen datos sin autorización. |

## QA

**Propósito:** detectar regresiones con datos ficticios antes de promover una
versión. Mantener las pruebas destructivas aisladas de datos reales.

**Configuración existente:**

- `npm test` ejecuta pruebas Jest; la integración descrita por el README usa
  MongoDB Memory Server configurado como replica set.
- En modo local, `npm run test:postman` inicia servicios efímeros y no usa
  Atlas ni una instancia local ya iniciada. En CI, el mismo comando se ejecuta
  con `POSTMAN_TARGET=ci`; `.github/workflows/ci.yml` prepara el MongoDB local
  de CI con base `stockflow_test` y replica set `rs0`.
- `npm run test:e2e` utiliza un backend mock. `npm run test:e2e:remote` acepta
  endpoint y cuenta QA provistos por el operador; no crea ni elimina usuarios.
- Los workflows existentes ejecutan pruebas, no despliegues.

**Configuración esperada para QA remoto (propuesta):**

1. Crear/autorizar una instancia QA y, si requiere persistencia, una base de
   datos distinta de Producción. No usar la URI ni credenciales productivas.
2. Crear cuentas de prueba de privilegios mínimos y datos ficticios. Acordar
   limpieza y reinicio de datos antes de habilitar casos que escriban.
3. Guardar credenciales de prueba en un entorno protegido del proveedor CI, no
   en el repositorio ni en archivos `.env` versionados.
4. Proveer `E2E_REMOTE_API_URL` con una base HTTPS que termine en `/api`,
   `E2E_REMOTE_EMAIL` y `E2E_REMOTE_PASSWORD` a la suite Selenium cuando se
   ejecute contra QA. Los valores no están configurados por los workflows
   actuales.
5. Para pruebas backend desplegadas, configurar el proceso QA con los valores
   requeridos de `MONGO_URI` y `JWT_SECRET`; `PORT` lo asigna el host o usa
   `3000` por defecto. Consultar la matriz de variables antes de provisionar.

**Pendiente:** no hay evidencia de un servicio QA persistente ni de una base
Atlas QA separada. La ejecución remota documentada verifica flujos de
autenticación; no constituye prueba de aislamiento de datos, rendimiento,
recuperación ni despliegue continuo a QA.

## Staging

**Propósito:** validar el candidato de liberación en una configuración cercana
a Producción antes de promover el mismo cambio a `main`.

**Configuración esperada (propuesta):**

- Un servicio separado de Producción con runtime, build y configuración
  equivalentes, evitando que ambos compartan secretos o datos.
- Una base dedicada de Staging, preferiblemente separada; si se necesitan
  datos realistas, deben anonimizarse antes de cargarlos. Nunca copiar
  credenciales ni datos personales de Producción sin autorización y controles.
- Variables y cuentas exclusivas de Staging, HTTPS, acceso restringido según
  las capacidades del proveedor y pruebas de humo/aceptación acordadas.
- Desplegar el candidato identificado por commit/tag, ejecutar las
  comprobaciones y registrar la aprobación antes de promover ese mismo
  artefacto.

**Estado real:** no se encontró servicio, dominio, base, archivo de
configuración ni workflow de Staging. Todo lo anterior queda pendiente de
provisión y evidencia; no se debe registrar Staging como ambiente operativo.

## Producción

**Propósito:** atender usuarios y datos reales con controles de acceso,
continuidad y recuperación.

**Evidencia disponible:** el README de la suite E2E documenta
`https://stockflowapi-nstl.onrender.com` como backend en Render y la base de
API `https://stockflowapi-nstl.onrender.com/api`. El contexto de esta historia
indica conexión con MongoDB Atlas. El servidor escucha en `PORT` o `3000`,
conecta obligatoriamente usando `MONGO_URI` y expone `/` como comprobación
básica de estado. Estas referencias no equivalen a una verificación del panel
ni a una prueba en vivo.

**Controles que deben confirmarse en el proveedor antes de declarar
Producción lista:**

- `MONGO_URI` privada, con usuario de mínimo privilegio y acceso de red
  restringido; no escribirla en logs, tickets ni commits.
- `JWT_SECRET` aleatorio, fuerte y exclusivo de Producción; no reutilizar el
  secreto de QA o Staging. Rotación controlada si se expone.
- HTTPS para el cliente y API; no exponer secretos en variables `VITE_*`,
  porque Vite las incorpora al bundle visible en el navegador.
- Política de respaldo de Atlas, retención, monitoreo y restauración probada.
  La existencia de respaldos no está demostrada por el repositorio.
- Cuenta administrativa creada mediante procedimiento controlado; evitar
  dejar `ADMIN_PASSWORD` como secreto permanente del servicio si solo se
  necesita para inicialización.
- Verificar límites, disponibilidad/instancias y comportamiento de
  reinicios/rollback con la configuración y plan reales de Render.
- Antes de ejecutar Newman o pruebas remotas contra esta URL, confirmar que
  son de solo lectura y están autorizadas. La colección Postman contiene
  escenarios que crean/actualizan/eliminan recursos; no apuntarla a Producción
  de forma predeterminada.

**Pendiente:** revisar la configuración real de Render y Atlas, confirmar
dominios y variables desde los paneles sin copiarlas a documentación,
demostrar alertas y probar restauración/rollback. No se ejecutó ningún
despliegue ni se contactó a los proveedores en esta tarea.

## Relación con la matriz

Los nombres exactos, consumidores, obligatoriedad y valores seguros se
detallan en [matriz_variables_entorno.md](./matriz_variables_entorno.md).
La promoción entre ambientes y los criterios de liberación están en
[estrategia_despliegue.md](./estrategia_despliegue.md).
