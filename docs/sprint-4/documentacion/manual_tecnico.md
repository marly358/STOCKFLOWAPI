# Manual técnico de STOCKFLOWAPI

## 1. Introducción

Esta guía explica instalación, ejecución, arquitectura, pruebas y mantenimiento de STOCKFLOWAPI. Los valores reales de infraestructura deben consultarse en los paneles autorizados de Render y Atlas, no copiarse a este documento.

## 2. Arquitectura

- Backend: Node.js, Express y Mongoose.
- Base de datos: MongoDB.
- Autenticación: JWT.
- Roles: `admin` y `bodeguero`.
- Frontend: React 19 y Vite.
- Pruebas: Jest, Supertest, Newman, Vitest, React Testing Library y Selenium.
- CI: GitHub Actions.
- Backend desplegado: Render.
- Base documentada: MongoDB Atlas.

El servidor expone `/` y monta `/api/auth`, `/api/users`, `/api/productos`, `/api/categorias` y `/api/inventario`.

## 3. Tecnologías y versiones reales

Versiones principales verificadas en los package.json:

| Componente | Versión |
|---|---|
| Backend | Node.js requerido 20.19+ según README |
| `express` | `^4.22.3` |
| `mongoose` | `^9.11.1` |
| `jsonwebtoken` | `^9.0.3` |
| `jest` | `^30.5.2` |
| Frontend React | `^19.3.1` |
| React Router | `^7.18.7` |
| Vite | `^8.4.0` |
| Vitest | `^5.1.2` |
| Selenium WebDriver | `^4.51.0` |

El workflow backend usa Node.js 20. El workflow frontend usa Node.js 22.15.0.

## 4. Estructura

```text
server.js
config/db.js
controllers/
middleware/
models/
routes/
services/
scripts/
tests/
postman/
frontend/
.github/workflows/
docs/
```

## 5. Requisitos de instalación

- Node.js 20.19 o posterior.
- npm.
- MongoDB compatible con replica set o clúster sharded para transacciones.
- MongoDB local o Atlas.
- Chrome/ChromeDriver para Selenium.
- Docker para el flujo CI de MongoDB cuando corresponda.

## 6. Clonación

```powershell
git clone https://github.com/marly358/STOCKFLOWAPI.git
cd STOCKFLOWAPI
```

## 7. Instalación

```powershell
npm ci
```

Frontend:

```powershell
cd frontend
npm ci
```

## 8. Variables de entorno

Backend:

```powershell
Copy-Item .env.example .env
```

Ejemplo seguro:

```dotenv
MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>/<base>?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=<secreto-aleatorio-alta-entropia>
JWT_EXPIRES_IN=1h
ADMIN_NAME=<nombre-admin-inicial>
ADMIN_EMAIL=<correo-admin-inicial>
ADMIN_PASSWORD=<contraseña-fuerte-local>
```

Frontend:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

No registrar URI, contraseñas, JWT ni secretos en Git, logs o variables `VITE_*`.

## 9. MongoDB

Para desarrollo local use una conexión compatible con transacciones. Las pruebas Jest de inventario utilizan `MongoMemoryReplSet`. No reutilice una base de datos real ni datos productivos.

Inicializar administrador:

```powershell
npm run seed:admin
```

Migración única de roles heredados:

```powershell
npm run migrate:roles
```

Revisar la URI antes de ejecutarla.

## 10. Ejecución backend

```powershell
npm start
```

El puerto predeterminado es `3000`.

## 11. Ejecución frontend

```powershell
cd frontend
npm run dev
```

## 12. Scripts disponibles

Backend:

| Comando | Propósito |
|---|---|
| `npm start` | Ejecuta el servidor |
| `npm run seed:admin` | Crea el administrador inicial |
| `npm run migrate:roles` | Migra rol heredado `usuario` a `bodeguero` |
| `npm test` | Ejecuta todo Jest |
| `npm run test:unit` | Ejecuta pruebas unitarias |
| `npm run test:integration` | Ejecuta integración |
| `npm run test:postman` | Ejecuta Newman con API y MongoDB efímeros |

Frontend:

| Comando | Propósito |
|---|---|
| `npm run dev` | Servidor Vite |
| `npm run build` | Build de producción |
| `npm run lint` | Oxlint |
| `npm run test` | Vitest |
| `npm run test:coverage` | Vitest con cobertura V8 |
| `npm run test:e2e` | Selenium con mock local |
| `npm run test:e2e:external` | Selenium con destino externo |
| `npm run test:e2e:remote` | Selenium remoto |

## 13. JWT

El login devuelve un JWT que debe enviarse en el encabezado:

```http
Authorization: Bearer <token>
```

El middleware vuelve a validar que la cuenta exista y esté activa. `JWT_SECRET` no tiene valor por defecto seguro y debe configurarse.

## 14. Roles y autorización

- `admin`: administración de usuarios, productos y categorías.
- `bodeguero`: consulta, perfil propio y movimientos de inventario permitidos.
- El registro público está bloqueado.
- La protección frontend no reemplaza la autorización backend.

## 15. Endpoints reales

Contraste directo con `docs/Documentacion_Rutas_API_STOCKFLOWAPI_APA.docx`, README y routers.

| Método | Ruta | Permiso |
|---|---|---|
| POST | `/api/auth/login` | Público |
| POST | `/api/auth/register` | Público, rechaza `403` |
| GET | `/api/auth/me` | Usuario autenticado |
| POST | `/api/users` | ADMIN |
| GET | `/api/users` | ADMIN |
| GET | `/api/users/:id` | ADMIN o propietario |
| PATCH | `/api/users/:id` | ADMIN o propietario, nombre/email |
| PATCH | `/api/users/:id/password` | ADMIN o propietario |
| PATCH | `/api/users/:id/desactivar` | ADMIN |
| GET | `/api/productos` | ADMIN/BODEGUERO |
| GET | `/api/productos/:id` | ADMIN/BODEGUERO |
| POST | `/api/productos` | ADMIN |
| PATCH | `/api/productos/:id` | ADMIN |
| DELETE | `/api/productos/:id` | ADMIN |
| GET | `/api/categorias` | ADMIN/BODEGUERO |
| POST | `/api/categorias` | ADMIN |
| PATCH | `/api/categorias/:id` | ADMIN |
| DELETE | `/api/categorias/:id` | ADMIN |
| GET | `/api/inventario/existencias` | ADMIN/BODEGUERO |
| GET | `/api/inventario/movimientos` | ADMIN/BODEGUERO |
| POST | `/api/inventario/entradas` | ADMIN/BODEGUERO |
| POST | `/api/inventario/salidas` | ADMIN/BODEGUERO |

No existe relación producto-categoría en el modelo actual.

## 16. Pruebas backend

```powershell
npm run test:unit
npm run test:integration
npm test
npx jest --runInBand tests/unit --coverage
```

Las pruebas de integración requieren MongoDB replica set. No ejecutarlas contra una base real.

## 17. Pruebas frontend

```powershell
cd frontend
npm run lint
npm run test
npm run test:coverage
npm run build
```

## 18. Selenium

Mock local:

```powershell
cd frontend
npm run test:e2e
```

Remoto:

```powershell
$env:E2E_REMOTE_API_URL="https://<host-qa>/api"
$env:E2E_REMOTE_EMAIL="<cuenta-qa>"
$env:E2E_REMOTE_PASSWORD="<secreto-qa>"
npm run test:e2e:remote
```

No apuntar a Producción salvo autorización expresa.

## 19. Newman/Postman

```powershell
npm run test:postman
```

El runner crea servicios efímeros y no usa `MONGO_URI` ni una API local iniciada en modo local. En CI requiere credenciales temporales y una URI local.

No apuntar la colección completa a Producción.

## 20. GitHub Actions

`ci.yml` ejecuta Jest y Newman aislado en los disparadores definidos.

`frontend-ci.yml` ejecuta lint, Vitest, Selenium mock y build.

Los workflows no contienen pasos de despliegue Render o publicaciones frontend.

## 21. Despliegue en Render

- Confirmar el servicio backend real y sus variables.
- Confirmar commit/tag aprobado.
- Desplegar el mismo candidato probado en CI/QA.
- Configurar `MONGO_URI`, `JWT_SECRET`, `PORT` y JWT expiry según el ambiente.
- No desplegar secretos frontend en `VITE_*`.
- Ejecutar smoke seguro después del despliegue.
- Registrar versión, hora y operador.

No hay archivo `render.yaml` ni workflow de despliegue versionado.

## 22. Diagnóstico frecuente

- **El servidor no inicia:** revisar `MONGO_URI`; el backend exige conexión obligatoria.
- **401:** falta token o token inválido/expirado.
- **403:** la sesión es válida, pero el rol no tiene permiso.
- **CORS:** revisar la URL frontend y el origen configurado.
- **Replica set no inicia:** usar MongoDB compatible y dar tiempo a la descarga/arranque.
- **Selenium no encuentra Chrome:** revisar Chrome/ChromeDriver o ejecutar con `E2E_HEADLESS=true`.
- **Build frontend usa API incorrecta:** revisar `VITE_API_URL` y recompilar.

## 23. Procedimiento de rollback

Consultar [plan_rollback.md](../rollback/plan_rollback.md). La recuperación puede usar redeploy histórico, revert Git o una versión estable aprobada. No ejecutar restauraciones ni cambios destructivos sin autorización.

## 24. Mantenimiento

- Mantener CI verde antes de promover.
- Revisar dependencias y vulnerabilidades sin cambios reactivos no aprobados.
- Conservar evidencia sin credenciales.
- Mantener la matriz de variables actualizada.
- Mantener QA/Staging separados de Producción.
- Preparar respaldos y restauración probada en Atlas.
- Revisar migraciones antes de cada cambio de esquema.
- Actualizar documentos cuando cambien endpoints o permisos.
