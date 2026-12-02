# Plan de pruebas post-despliegue — Sprint 4 / FLOW123-62

## Objetivo y alcance

Comprobar de forma segura la disponibilidad del backend desplegado, el acceso a
la autenticación y las barreras de autorización; preparar la aceptación de los
flujos de ADMIN y BODEGUERO; y dejar trazabilidad de pruebas anteriores,
ejecutadas en este Sprint y pendientes.

La URL de Render documentada es
`https://stockflowapi-nstl.onrender.com`, con API bajo `/api`. La documentación
de ambientes de HU-001 no demuestra que Render sea un ambiente QA separado ni
que use una base Atlas aislada. Por ello, las comprobaciones en vivo de este
Sprint se limitaron a solicitudes sin autenticación, login con credenciales
sintéticas inválidas y consultas GET. No se crearon ni modificaron datos.

## Base funcional verificada en el repositorio

Rutas comprobadas en `README.md`, `server.js` y `routes/`:

| Método | Ruta | Acceso documentado | Uso en QA |
| --- | --- | --- | --- |
| GET | `/` | Público | Estado básico: `{ "status": "ok", "service": "StockFlowAPI" }`. |
| POST | `/api/auth/login` | Público | Inicio de sesión; el token no debe incluirse en evidencias. |
| GET | `/api/auth/me` | Autenticado | Perfil del token vigente. |
| POST / GET / GET por ID / PATCH / PATCH password / PATCH desactivar | `/api/users` y subrutas | ADMIN; propietario en operaciones expresamente autorizadas | Administración de cuentas y prueba de permisos. |
| GET / GET por ID | `/api/productos` y subruta | ADMIN y BODEGUERO | Consultar productos. |
| POST / PATCH / DELETE | `/api/productos` y subruta | ADMIN | Administración de productos. |
| GET | `/api/categorias` | ADMIN y BODEGUERO | Consultar categorías. |
| POST / PATCH / DELETE | `/api/categorias` y subruta | ADMIN | Administración de categorías. |
| GET | `/api/inventario/existencias` | ADMIN y BODEGUERO | Consultar stock. |
| GET | `/api/inventario/movimientos` | ADMIN y BODEGUERO | Consultar historial. |
| POST | `/api/inventario/entradas`, `/api/inventario/salidas` | ADMIN y BODEGUERO | Movimientos; ejecutar solo en ambiente aislado y con datos ficticios. |

No se agregó ni se asumió una ruta de health check distinta de `GET /`.
La matriz de roles y reglas de stock se describen en el README. El frontend
implementa login, protección de la ruta de inicio, encabezado y cierre de
sesión; la página de inicio indica que la aplicación está lista para continuar
su desarrollo. No hay pantallas frontend implementadas para CRUD de usuarios,
productos, categorías o inventario.

## Reutilización y estrategia

| Recurso existente | Cobertura reutilizable | Aplicación |
| --- | --- | --- |
| `tests/integration/auth.integration.test.js` | Login, credenciales incorrectas, `/auth/me`, autenticación, permisos de usuarios y protección de datos. | Suite local aislada con Jest; no equivale a prueba del servicio desplegado. |
| `tests/integration/api.test.js` | Estado, productos, categorías, permisos, existencias, entradas/salidas, validaciones y consistencia transaccional. | Suite local aislada con Jest y MongoDB Memory Server replica set. |
| `postman/collections/stockflowapi.postman_collection.json` | Flujos API de autenticación, usuarios, productos, categorías e inventario; incluye validaciones y permisos. | Newman solo con el runner local que levanta API y MongoDB efímeros. La colección incluye escrituras y eliminaciones: no apuntarla a Producción. |
| `frontend/src/**/__tests__` | Componentes y servicios de autenticación, rutas protegidas y configuración HTTP. | Vitest local; los servicios usan mocks. |
| `frontend/tests_ui_selenium/test_suite.js` | Siete flujos E2E de autenticación con API mock local. | Selenium local; no es una prueba de API desplegada. |
| `frontend/tests_ui_selenium/remote_test_suite.js` | Siete flujos de autenticación en navegador contra API HTTPS y cuenta QA. | No ejecutar sin destino identificado como QA y credenciales autorizadas. La documentación de HU-001 no demuestra aislamiento de la URL conocida de Render. |
| `docs/pruebas-jmeter/REPORTE_DE_CARGA_DEFINITIVO.csv` y `.jmx` | Reporte agregado de carga preexistente. | Evidencia histórica solamente; el plan JMX apunta a `localhost:3000`, no a Render. No se reejecutó ni se usa como resultado de Sprint 4. |

Las pruebas nuevas de este Sprint son las comprobaciones manuales seguras en
vivo registradas en [casos_smoke_sanity.md](./casos_smoke_sanity.md) y los
escenarios UAT de [escenarios_uat.md](./escenarios_uat.md). No se duplican
pruebas unitarias ni se añaden casos de escritura a Producción.

## Ambientes, datos y precondiciones

1. **Comprobaciones públicas seguras:** URL documentada de Render; no se envía
   token ni credencial real. Se permiten `GET` sin autenticación y un `POST
   /api/auth/login` con una identidad ficticia de dominio inválido y contraseña
   sintética incorrecta.
2. **Pruebas locales existentes:** Jest, Newman y Vitest usan servicios/datos
   aislados según la configuración del proyecto. Newman local exige credenciales
   configuradas y el runner crea un replica set efímero; no usar la colección
   Postman directamente con la URL de Render.
3. **Pruebas autenticadas/UAT:** requieren que el responsable confirme un
   servicio QA, base aislada, cuenta ADMIN y cuenta BODEGUERO de prueba, datos
   ficticios y autorización para las operaciones previstas. No usar cuentas
   personales o productivas.
4. **Pruebas de inventario:** preparar un producto sintético en QA. Registrar
   stock y movimientos únicamente allí; verificar el saldo y el historial.
   No hacer entradas/salidas contra Producción.
5. **Evidencia:** registrar ID, fecha, endpoint, código HTTP y resultado
   esperado/obtenido. Redactar cuerpos, correos, datos personales, contraseñas y
   tokens. No tomar capturas que muestren secretos.

## Criterios de ejecución y salida

- **PASS:** el resultado observado coincide con el esperado y existe evidencia
  sin secretos.
- **FAIL:** una prueba ejecutada no cumple lo esperado; documentar reproducción,
  evidencia redactada e impacto antes de proponer una incidencia.
- **PENDIENTE / NO EJECUTADA:** falta ambiente, cuenta autorizada, datos seguros
  o autorización. No contarla como PASS ni FAIL.
- La validación no certifica seguridad integral, rendimiento, disponibilidad
  sostenida, aislamiento de Atlas, despliegue ni recuperación.
- Cerrar UAT solo después de completar escenarios en QA aislado y obtener una
  decisión explícita del responsable; este documento no implica aprobación.

## Fuentes de configuración

- [README.md](../../../README.md)
- [Workflows backend CI](../../../.github/workflows/ci.yml) y
  [frontend CI](../../../.github/workflows/frontend-ci.yml)
- [Configuración de ambientes HU-001](../ambientes/configuracion_ambientes.md)
- [Matriz de variables HU-001](../ambientes/matriz_variables_entorno.md)
- [Estrategia de despliegue HU-001](../ambientes/estrategia_despliegue.md)
- [Guía de pruebas del frontend](../../../frontend/tests_ui_selenium/README.md)
