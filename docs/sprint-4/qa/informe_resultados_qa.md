# Informe de resultados QA post-despliegue — Sprint 4 / FLOW123-62

## Resumen ejecutivo

Se revisaron las pruebas y la documentación existentes y se realizaron
comprobaciones no destructivas a la URL pública documentada de Render el
**2026-12-02**. El endpoint básico respondió 200; las rutas privadas
consultadas sin token y el login con una identidad sintética inválida
respondieron 401, como se esperaba.

No se ejecutó login con credenciales autorizadas, consulta de perfil con token,
verificación de permisos por rol ni movimientos contra el servicio desplegado.
Faltan un ambiente QA demostrado como aislado y cuentas autorizadas. No se
registró ni modificó información real; no se afirma aprobación UAT.

## A. Pruebas existentes antes de este Sprint

La tabla describe artefactos y resultados **documentados antes de esta
ejecución**; no los presenta como pruebas ejecutadas durante Sprint 4.

| Artefacto existente | Evidencia de cobertura/resultado disponible | Distinción y limitación |
| --- | --- | --- |
| Backend Jest: `tests/integration/auth.integration.test.js` | Código para credenciales incorrectas, login, `/auth/me`, control de roles y administración de cuentas. | La existencia de los casos no demuestra que se ejecutaran en este Sprint ni contra Render. |
| Backend Jest: `tests/integration/api.test.js` | Código para estado, productos, categorías, roles, stock, movimientos, entradas/salidas, validaciones y atomicidad. Usa MongoDB Memory Server replica set. | Prueba local aislada, no prueba post-despliegue. |
| Newman: `postman/collections/stockflowapi.postman_collection.json` | Casos para auth/usuarios, productos, categorías, inventario, validaciones y permisos. | Incluye escrituras y eliminaciones. El runner local usa API y base efímeras; no enviar directamente a Render. No se encontró en la revisión una salida de Newman de una ejecución anterior que permita afirmar un resultado. |
| Vitest / React Testing Library: `frontend/src/**/__tests__` | La guía del frontend documenta 55 pruebas aprobadas en seis archivos en su validación local registrada. | Resultado histórico citado de `frontend/tests_ui_selenium/README.md`; no se repitió como evidencia del Sprint 4. |
| Selenium local: `frontend/tests_ui_selenium/test_suite.js` | La guía registra siete escenarios mock aprobados en su validación local. | Mock de API; no equivale a validar Render. |
| Selenium remoto: `frontend/tests_ui_selenium/remote_test_suite.js` | La guía registra siete escenarios remotos aprobados en una ejecución local documentada el 2026-12-02. | Evidencia documental preexistente, no repetida en esta ejecución; falta confirmar destino QA aislado y no se dispone de credenciales para revalidar. |
| GitHub Actions | Workflows existentes ejecutan Jest, Newman local aislado y frontend lint/tests/Selenium mock/build conforme a sus disparadores. | Se inspeccionó la configuración; no se inició ni verificó una nueva ejecución de Actions durante este Sprint. |
| JMeter | El CSV histórico informa 455 muestras agregadas, error 0.000%, promedio 429 ms, mediana 387 ms, p95 994 ms, p99 1431 ms y máximo 3035 ms. | El JMX apunta a `localhost:3000`; el reporte no basta para atribuir esos resultados a Render, a una versión concreta ni a Sprint 4. No se reejecutó. |

## B. Pruebas ejecutadas específicamente durante Sprint 4

### Comprobaciones en vivo

Destino: `https://stockflowapi-nstl.onrender.com`. Las llamadas solo consultaron
estado o recursos privados sin autenticación, excepto el login con datos
sintéticos inválidos. Las respuestas se resumieron por código HTTP; no se
registraron tokens ni cuerpos de recursos.

| Evidencia | Solicitud | Esperado | Obtenido | Estado |
| --- | --- | --- | --- | --- |
| EV-S4-01 | GET `/` | 200; estado `ok` y servicio `StockFlowAPI`. | 200; resumen verificado `status=ok`, `service=StockFlowAPI`. | PASS |
| EV-S4-02 | GET `/api/auth/me` sin token | 401. | 401. | PASS |
| EV-S4-03 | GET `/api/productos` sin token | 401. | 401. | PASS |
| EV-S4-04 | GET `/api/inventario/existencias` sin token | 401. | 401. | PASS |
| EV-S4-05 | GET `/api/inventario/movimientos` sin token | 401. | 401. | PASS |
| EV-S4-06 | GET `/api/users` sin token | 401. | 401. | PASS |
| EV-S4-07 | POST `/api/auth/login` con correo `.invalid` y contraseña sintética incorrecta | 401; no iniciar sesión. | 401; cuerpo/token omitidos. | PASS |

No se capturaron duración, trazas del proveedor ni una exportación con cabeceras.
La evidencia disponible para estas pruebas es el resumen de estados incorporado
en este informe; no se adjuntó una captura. Los GET anónimos comprueban
autenticación requerida, pero no demuestran las restricciones 403 entre roles.

### Ejecución de suites locales

Al inicio de la sesión no existían `node_modules` en backend ni frontend. Se
restauraron las dependencias desde los lockfiles y se ejecutaron las suites
locales/efímeras:

| Evidencia | Ejecución | Resultado | Estado |
| --- | --- | --- | --- |
| EV-S4-LOCAL-01 | `npm test` (Jest backend) | 8 suites aprobadas; 44 pruebas aprobadas; 0 fallidas. | PASS |
| EV-S4-LOCAL-02 | `npm run test:postman` (runner local) | 39 solicitudes, 40 aserciones, 0 fallidas. Usa MongoDB replica set y API efímeros. | PASS |
| EV-S4-LOCAL-03 | `frontend: npm run lint` | Exit code 0; un warning `react(globals)` en `src/context/__tests__/AuthContext.test.jsx:21` por reasignar `currentAuth` durante render. | PASS con warning |
| EV-S4-LOCAL-04 | `frontend: npm run test` | Vitest: 6 archivos, 55 pruebas aprobadas. | PASS |
| EV-S4-LOCAL-05 | `frontend: npm run test:e2e` | 7 escenarios Selenium contra mock local, 0 fallidos. | PASS |
| EV-S4-LOCAL-06 | `frontend: npm run build` | Correcto; 93 módulos transformados. | PASS |

Newman se ejecutó con credenciales fixture sintéticas configuradas solo en el
proceso y runner local, no con cuentas reales. El runner crea y descarta su
MongoDB/API efímeros. Ninguna de estas suites contactó Render ni prueba
autenticación válida contra el despliegue.

`npm ci` completó en ambos paquetes. La instalación backend reportó 39
vulnerabilidades en el árbol instalado (24 moderadas, 13 altas y 2 críticas);
no se ejecutó `npm audit fix` ni se cambiaron dependencias. La instalación
frontend reportó 0 vulnerabilidades. El aviso del backend queda como
observación de dependencias pendiente de revisar por el equipo; por sí solo no
demuestra impacto explotable en Producción.

### Smoke, sanity y UAT

- Smoke ejecutado: disponibilidad básica, ruta de perfil sin sesión,
  autenticación con credenciales sintéticas y protección anónima de endpoints.
- Sanity ejecutado: credenciales incorrectas y acceso no autenticado.
- UAT: se documentaron diez escenarios; ninguno se considera aprobado porque
  no se contó con destino QA aislado ni con sesiones autorizadas.
- Ver detalle/casos y criterios: [casos_smoke_sanity.md](./casos_smoke_sanity.md)
  y [escenarios_uat.md](./escenarios_uat.md).

## C. Pruebas pendientes

| Pendiente | Motivo / requisito para desbloquear |
| --- | --- |
| Login ADMIN y BODEGUERO, perfil autenticado y acceso a recursos | Cuentas QA autorizadas; ejecutar contra un endpoint HTTPS cuyo aislamiento esté confirmado. |
| Restricciones por rol (403 al BODEGUERO en administración) | Tokens de ambos roles y servicio/base QA aislados. Una llamada sin token solo prueba 401. |
| CRUD de usuarios, productos y categorías | Datos ficticios, permiso explícito y colección Newman en runner local efímero o QA aislado. No usar la colección contra Producción. |
| Validación de inventario, entradas/salidas y coherencia del saldo | Producto de prueba en QA, stock acordado y autorización para generar movimientos. Nunca alterar inventario real. |
| UAT con responsable | Completar escenarios y registrar decisión expresa en el formulario de UAT; falta aprobación. |
| Selenium remoto y verificación de CORS | Confirmar ambiente QA, credenciales QA disponibles por canal seguro y autorización. |
| CI actual de backend/frontend | Consultar o ejecutar GitHub Actions con el commit exacto; esta sesión no generó un run de Actions. |
| Carga / rendimiento post-despliegue | Acordar límites de carga, ventana y ambiente separado; el JMeter existente apunta a localhost y no valida Render. |

## Errores, incidencias y riesgos

- **Incidencias funcionales confirmadas en las pruebas ejecutadas:** ninguna.
  No se crea un reporte Jira de defecto sin una reproducción que demuestre un
  error real.
- **Avisos no bloqueantes de herramientas:** lint frontend reportó el warning
  anotado en EV-S4-LOCAL-03; la instalación backend reportó el conteo de
  vulnerabilidades indicado arriba. No se corrigieron porque no son fallos
  reproducidos de los flujos funcionales de esta historia.
- **Restricción de alcance:** la URL pública documentada de Render no se tomó
  como QA aislado. Por esa razón no se enviaron operaciones que creen,
  actualicen o borren datos y no se comprobaron movimientos autenticados.
- **Observación sobre evidencia de carga:** el JMX contiene un dato de
  autenticación de prueba hardcodeado (no reproducido aquí). No se usó durante
  Sprint 4. Confirmar con el propietario del artefacto que es ficticio; si
  alguna vez fue una credencial válida, revocarla/rotarla y retirar la copia
  según el proceso del equipo.
- **Plantilla para incidencia, si una ejecución posterior encuentra un defecto:**
  - Título:
  - Ambiente / versión:
  - Pasos para reproducir:
  - Resultado esperado:
  - Resultado actual:
  - Evidencia redactada:
  - Severidad sugerida y justificación:

## Limitaciones

1. Las comprobaciones en vivo no acreditan disponibilidad sostenida, acceso a
   MongoDB Atlas, versión desplegada, latencia, logs, respaldos ni aislamiento
   de datos.
2. Las respuestas 401 son compatibles con la protección descrita, pero no
   prueban operaciones válidas con tokens, rol ni contenido de respuestas.
3. Las suites Jest, Newman, Vitest y Selenium mock sí se ejecutaron localmente
   durante esta sesión; no equivalen a ejecución remota. JMeter no se ejecutó.
4. No hay aprobación del responsable de UAT en este informe.
5. La fecha de inspección y las respuestas HTTP no sustituyen un registro de
   auditoría firmado ni evidencia exportada desde Render.

## Recomendaciones para el siguiente integrante

1. Confirmar con el responsable cuál servicio y base son QA y obtener
   autorización explícita antes de proporcionar cuentas o datos de prueba.
2. Ejecutar las suites existentes en una instalación limpia/CI. Newman solo
   con el runner aislado; guardar el resumen y commit, nunca secretos ni JWT.
3. Con QA aislado, completar casos de roles y movimientos con datos ficticios;
   verificar stock e historial antes/después.
4. Ejecutar UAT según
   [escenarios_uat.md](./escenarios_uat.md), solicitar decisión al responsable
   y guardar evidencia redactada.
5. Reconciliar el JMX con su dueño: confirmar que las credenciales de fixture
   no son válidas y parametrizarlas fuera del archivo versionado; solo después
   planificar una prueba de carga en ambiente no productivo.
6. Vincular los resultados a la versión desplegada y a la ejecución CI real
   antes de declarar aceptación de post-despliegue.
