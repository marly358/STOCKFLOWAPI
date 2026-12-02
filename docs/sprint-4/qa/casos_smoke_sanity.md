# Casos Smoke y Sanity — Sprint 4 / FLOW123-62

## Convenciones de resultado

- **PASS / FAIL:** solo para una comprobación ejecutada.
- **PENDIENTE (no ejecutada):** requiere credenciales autorizadas, QA aislado o
  datos de prueba. No significa fallo.
- Las respuestas de autenticación se registran como código HTTP; no se guardan
  tokens ni cuerpos que pudieran contener datos sensibles.
- Las pruebas de escritura y validación de inventario son solo para QA aislado.
  No ejecutar movimientos ni CRUD de datos contra Render/Atlas sin confirmar
  autorización y aislamiento.

Fecha de las comprobaciones en vivo documentadas: **2026-12-02**. El detalle
consolidado y las limitaciones están en
[informe_resultados_qa.md](./informe_resultados_qa.md).

## Smoke testing

| ID | Objetivo | Precondiciones | Procedimiento | Resultado esperado | Resultado obtenido | Estado | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SMK-01 | Comprobar disponibilidad básica de la API. | URL documentada; solicitud anónima. | `GET https://stockflowapi-nstl.onrender.com/`. | HTTP 200 y JSON con `status=ok`, `service=StockFlowAPI`. | HTTP 200; el resumen de respuesta indicó `status=ok`, `service=StockFlowAPI`. | PASS | EV-S4-01; resumen de ejecución en el informe. |
| SMK-02 | Verificar que la ruta de perfil existe y exige autenticación. | Sin token. | `GET /api/auth/me`. | HTTP 401 sin token. | HTTP 401. | PASS | EV-S4-02; se omitió el cuerpo. |
| SMK-03 | Verificar inicio de sesión rechazando una identidad ficticia inválida. | No usar credenciales reales; usar correo de dominio `.invalid` y contraseña sintética. | `POST /api/auth/login` con credenciales sintéticas incorrectas. | HTTP 401; no emitir ni registrar token. | HTTP 401; cuerpo y token no capturados. | PASS | EV-S4-07; estado HTTP solamente. |
| SMK-04 | Iniciar sesión con cuenta ADMIN QA autorizada. | Endpoint QA aislado y credencial autorizada disponible por canal seguro. | `POST /api/auth/login`; no copiar token a logs. | HTTP 200 y rol `admin`; token solo en memoria de la sesión de prueba. | No ejecutado: no se proporcionó cuenta QA autorizada. | PENDIENTE | Requiere responsable/credencial QA. |
| SMK-05 | Consultar perfil autenticado como ADMIN. | SMK-04 completado; token temporal protegido. | `GET /api/auth/me` con Bearer token. | HTTP 200 y perfil del ADMIN sin `passwordHash`. | No ejecutado. | PENDIENTE | Requiere SMK-04 en QA aislado. |
| SMK-06 | Iniciar sesión con cuenta BODEGUERO QA autorizada. | Endpoint QA aislado y credencial autorizada disponible por canal seguro. | `POST /api/auth/login`; no copiar token a logs. | HTTP 200 y rol `bodeguero`. | No ejecutado. | PENDIENTE | Requiere responsable/credencial QA. |
| SMK-07 | Consultar perfil autenticado como BODEGUERO. | SMK-06 completado; token temporal protegido. | `GET /api/auth/me` con Bearer token. | HTTP 200 y perfil del BODEGUERO sin `passwordHash`. | No ejecutado. | PENDIENTE | Requiere SMK-06 en QA aislado. |
| SMK-08 | Consultar productos, existencias, movimientos y categorías con rol autorizado. | QA aislado; ADMIN o BODEGUERO autorizado. | GET `/api/productos`, `/api/categorias`, `/api/inventario/existencias` y `/api/inventario/movimientos` con Bearer token. | HTTP 200 y respuestas según permisos/datos de prueba. | No ejecutado con token. Las consultas anónimas están en SMK-09. | PENDIENTE | Requiere credencial QA; no se capturan datos reales. |
| SMK-09 | Confirmar que rutas privadas no son accesibles anónimamente. | Sin token. | GET `/api/productos`, `/api/inventario/existencias`, `/api/inventario/movimientos` y `/api/users`. | HTTP 401 en todas las rutas. | HTTP 401 en las cuatro rutas. | PASS | EV-S4-03 a EV-S4-06; cuerpos omitidos. |

## Sanity testing

| ID | Objetivo | Precondiciones | Procedimiento | Resultado esperado | Resultado obtenido | Estado | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SNY-01 | Rechazar credenciales incorrectas. | Credenciales sintéticas, no asociadas a una persona. | POST `/api/auth/login` con datos inválidos. | HTTP 401; no se crea sesión ni se expone token. | HTTP 401; no se registró cuerpo/token. | PASS | EV-S4-07; coincide con SMK-03. |
| SNY-02 | Bloquear acceso no autenticado a recursos protegidos. | Sin token. | GET `/api/auth/me`, `/api/productos`, `/api/inventario/existencias`, `/api/inventario/movimientos` y `/api/users`. | HTTP 401. | HTTP 401 en las cinco rutas. | PASS | EV-S4-02 a EV-S4-06. |
| SNY-03 | Aplicar restricciones ADMIN/BODEGUERO. | QA aislado; sesiones autorizadas de ambos roles. | Con BODEGUERO, intentar POST usuarios/productos/categorías; con ADMIN comprobar la operación permitida. | BODEGUERO recibe HTTP 403 para administración; ADMIN queda autorizado conforme a contrato. | No ejecutado contra servicio desplegado: faltan cuentas QA y destino aislado. | PENDIENTE | Cubierto por pruebas locales existentes; ver informe. |
| SNY-04 | Validar rechazo de movimiento inválido. | Solo QA aislado; token autorizado y producto de prueba. | POST `/api/inventario/entradas` con cantidad cero; confirmar que stock/historial no cambian. | HTTP 400 y sin cambio de datos. | No ejecutado en servicio desplegado. | PENDIENTE | No enviar a Render; falta producto/ambiente autorizado. |
| SNY-05 | Validar rechazo de salida con stock insuficiente. | Solo QA aislado; producto de prueba con stock conocido. | POST `/api/inventario/salidas` por una cantidad superior al saldo y volver a consultar stock e historial. | HTTP 409; saldo e historial sin cambio parcial. | No ejecutado en servicio desplegado. | PENDIENTE | Cubierto por pruebas locales existentes; ver informe. |
| SNY-06 | Validar entrada y salida seguras de inventario. | Ambiente QA separado, producto ficticio y autorización del responsable. | Registrar entrada y luego salida dentro del saldo; comparar existencias e historial antes/después. | HTTP 201 en ambas; saldo final correcto y movimientos atribuibles al usuario autenticado. | No ejecutado; prohibido en Producción y no se demostró QA aislado. | PENDIENTE | Ejecutar solo con fixture en QA. |
| SNY-07 | Confirmar que stock no se establece directamente en producto. | Solo QA aislado; token ADMIN; no persistir datos. | Intentar POST/PATCH de producto con propiedad `stock`; revisar respuesta. | HTTP 400; inventario no cambia. | No ejecutado contra servicio desplegado. | PENDIENTE | Cubierto por integración local y colección Postman. |

## Endpoints usados y control de seguridad

Las rutas anteriores coinciden con `server.js` y los routers del backend. Los
casos en vivo solo hicieron GET anónimos y un POST de login inválido. No se
crearon usuarios/productos/categorías, no se registraron movimientos, no se
eliminaron registros y no se usaron tokens.

La comprobación anónima de una ruta con rol ADMIN devuelve 401 porque no hay
sesión; **no** demuestra por sí sola el rechazo 403 de un BODEGUERO. Ese caso
requiere ejecutar SNY-03 en QA con ambos roles.

## Regresión local ejecutada durante Sprint 4

Estas suites reutilizan pruebas ya presentes y se ejecutaron contra servicios
locales/efímeros; no son pruebas contra Render ni sustituyen los casos
autenticados pendientes.

| Evidencia | Suite | Resultado | Estado |
| --- | --- | --- | --- |
| EV-S4-LOCAL-01 | `npm test` (Jest backend) | 8 suites, 44 pruebas aprobadas. | PASS |
| EV-S4-LOCAL-02 | `npm run test:postman` (runner local efímero) | 39 solicitudes, 40 aserciones, 0 fallidas. | PASS |
| EV-S4-LOCAL-03 | `frontend: npm run lint` | Exit code 0; un warning de `react(globals)` en `AuthContext.test.jsx`. | PASS con warning |
| EV-S4-LOCAL-04 | `frontend: npm run test` (Vitest) | 6 archivos, 55 pruebas aprobadas. | PASS |
| EV-S4-LOCAL-05 | `frontend: npm run test:e2e` | 7 escenarios Selenium con mock local, 0 fallidos. | PASS |
| EV-S4-LOCAL-06 | `frontend: npm run build` | Build correcto; 93 módulos transformados. | PASS |

Newman usó credenciales fixture sintéticas solo para el proceso local; el
runner creó y descartó MongoDB/API efímeros. No se apuntó Newman a Render.
