# Matriz de variables de entorno

## Variables de aplicación

Los nombres de esta sección se comprobaron en los archivos indicados. Los
valores de ejemplo son placeholders; reemplazarlos localmente o en el gestor
de secretos correspondiente. No guardar valores reales en el repositorio.

| Variable | Consumidor | Obligatoria | Propósito / ejemplo seguro |
| --- | --- | --- | --- |
| `MONGO_URI` | Backend: `config/db.js`; también inicializador/CI | Sí para iniciar el backend. El runner Postman en modo CI también la exige y valida que sea local. | URI privada de MongoDB. Ejemplo: `mongodb+srv://<usuario>:<password>@<cluster>/<base>?retryWrites=true&w=majority`. CI usa un MongoDB local aislado y `stockflow_test`; no usar esa cadena para QA remoto o Producción. |
| `JWT_SECRET` | Backend: `controllers/authController.js`, `middleware/auth.js`; runner Postman de CI | No impide arrancar el servidor, pero sí es necesaria para firmar/verificar JWT; el código responde error si falta. No tiene valor por defecto. | Secreto aleatorio de alta entropía, distinto por ambiente. Ejemplo: `<secreto-aleatorio-de-alta-entropia>`. No usar el placeholder ni un secreto compartido. |
| `PORT` | Backend: `server.js`; runner Postman local fija `0` para elegir puerto efímero | No; el servidor usa `3000` si falta. | Puerto HTTP asignado al proceso. Ejemplo local `3000`; en hosting confirmar el valor inyectado por el proveedor. |
| `JWT_EXPIRES_IN` | Backend: `controllers/authController.js` | No; el código usa `1h` si falta. | Duración aceptada por la biblioteca JWT, por ejemplo `1h`. Establecer conscientemente si el requisito por ambiente difiere. |
| `ADMIN_NAME` | `scripts/seedAdmin.js`; runner Newman puede usarlo como nombre por defecto | Condicional: requerido al ejecutar `npm run seed:admin`. | Nombre del administrador inicial, por ejemplo `<nombre-admin-inicial>`. |
| `ADMIN_EMAIL` | `scripts/seedAdmin.js`; fallback de credenciales del runner Newman local | Condicional: requerido al inicializar admin; Newman permite override. | Correo de cuenta inicial/de pruebas, por ejemplo `qa-admin@example.test`. No reutilizar el admin productivo para QA. |
| `ADMIN_PASSWORD` | `scripts/seedAdmin.js`; fallback de credenciales del runner Newman local | Condicional: requerido al inicializar admin; Newman permite override. | Contraseña fuerte y exclusiva de la cuenta que se inicializa; ejemplo seguro: `<contraseña-fuerte-no-compartida>`. Guardarla solo en gestor seguro. |
| `VITE_API_URL` | Frontend: `frontend/src/services/apiConfig.js`; tests E2E la inyectan al proceso Vite | No; default `http://localhost:3000/api`. | URL base de API, incluido `/api`, definida al compilar/ejecutar Vite. QA: `https://<host-qa>/api`; Staging: `https://<host-staging>/api`; Producción documentada: `https://stockflowapi-nstl.onrender.com/api`. Solo URL pública, nunca credenciales o secretos. |
| `NODE_ENV` | No se encontró lectura explícita en el código ni definición en los workflows revisados | No configurada por el proyecto. | No agregarla como requisito funcional sin confirmar cómo la usa el despliegue. El comportamiento de Render/Node puede establecer valores fuera del repositorio; no está verificado aquí. |

## Comparación por ambiente

La tabla describe valores recomendados, no valores configurados en los paneles.
`Pendiente de verificar` significa que no hay evidencia versionada de la
configuración efectiva.

| Variable | QA (recomendado) | Staging (propuesto) | Producción (documentado / a verificar) |
| --- | --- | --- | --- |
| `MONGO_URI` | Para CI, el workflow define URI de MongoDB local, base `stockflow_test`, replica set `rs0`. Para una instancia QA persistente, usar URI/base QA aislada: pendiente. | URI y base separadas, o base con datos anonimizados: pendiente. | El contexto indica Atlas; URI y base reales son privadas y no están en Git: verificar en Render y Atlas sin copiarlas. |
| `JWT_SECRET` | CI genera secreto aleatorio para ese job. Para QA remoto persistente, almacenar un secreto QA independiente. | Secreto independiente en gestor de secretos: pendiente. | Secreto privado, único y fuerte en Render: pendiente de verificar. |
| `PORT` | `3000` en CI; servidor local también tiene default `3000`. | Valor asignado por host o `3000` según el servicio: pendiente de confirmar. | Valor asignado por Render o default del código (`3000`): verificar en el panel. |
| `JWT_EXPIRES_IN` | Default de código `1h`, salvo override controlado. | Default `1h` o valor acordado para validar configuración de producción. | Default `1h` salvo valor explícito en servicio; no demostrado. |
| `ADMIN_NAME` | Fixture del workflow o nombre de una cuenta QA; evitar cuenta productiva. | Solo si se ejecuta inicialización controlada; pendiente. | Solo para inicialización administrativa explícita; no dejarlo configurado permanentemente sin necesidad. |
| `ADMIN_EMAIL` | Email de fixture/QA. CI fija `newman-ci-admin@example.test`; no es una cuenta de Producción. | Cuenta de prueba exclusiva; pendiente. | No usar el valor CI; si se inicializa, secreto/configuración temporal controlada. |
| `ADMIN_PASSWORD` | El workflow genera contraseña enmascarada para CI; fuera de CI usar gestor seguro. | Contraseña de una cuenta de prueba, almacenada como secreto: pendiente. | No registrar en Git ni logs; para seed, uso controlado y posterior retiro si corresponde. |
| `VITE_API_URL` | API QA aislada si existe; suite remota requiere HTTPS y `/api`. Los workflows actuales usan E2E mock/local, sin host QA. | URL HTTPS de Staging: pendiente hasta provisionar. | API documentada: `https://stockflowapi-nstl.onrender.com/api`. No hay workflow de build/deploy frontend que la configure. |
| `NODE_ENV` | No utilizado explícitamente por el proyecto; no asumir valor. | No utilizado/configurado en archivos revisados. | Confirmar lo que establece el host; no hay lectura propia documentada. |

## Variables de pruebas y herramientas

No son variables requeridas para arrancar la API normal. Configurarlas solo en
el proceso de pruebas que las consume. La variable `bodegueroPassword` del
archivo Postman es una variable de fixture del entorno, no una variable de
proceso ni una credencial para otros ambientes.

| Variable exacta | Consumidor / requisito | Uso seguro |
| --- | --- | --- |
| `POSTMAN_TARGET` | `scripts/runPostman.js`; solo el valor `ci` activa el modo CI | CI usa `ci`; modo local, al omitirse, carga dotenv y crea recursos efímeros. |
| `POSTMAN_BASE_URL` | Newman; opcional local, default `http://127.0.0.1:3000`; modo CI valida que sea exactamente esa URL | Mantener loopback en CI; nunca usar la URL de Producción para la colección actual. |
| `POSTMAN_ADMIN_EMAIL` | Opcional; sobreescribe `ADMIN_EMAIL` para Newman | Cuenta de prueba autorizada. |
| `POSTMAN_ADMIN_PASSWORD` | Opcional; sobreescribe `ADMIN_PASSWORD` para Newman | Secreto temporal de pruebas, no guardar en el entorno Postman versionado. |
| `POSTMAN_BODEGUERO_PASSWORD` | Opcional; sobreescribe `bodegueroPassword` del entorno Postman | Fixture exclusivo de pruebas. |
| `E2E_REMOTE_API_URL` | Selenium remoto; requerido, URL absoluta HTTPS, ruta `/api`, sin credenciales/query/hash | Solo endpoint de QA autorizado; no apuntar a Producción salvo aprobación explícita. |
| `E2E_REMOTE_EMAIL` | Selenium remoto; requerido | Cuenta QA autorizada y de privilegios mínimos. |
| `E2E_REMOTE_PASSWORD` | Selenium remoto; requerido | Secreto de cuenta QA; introducir mediante gestor seguro/entrada oculta; no imprimirlo. |
| `E2E_REMOTE_VITE_PORT` | Selenium remoto; opcional, default `5174`; debe estar entre `1024` y `65535` | Puerto local preferido de Vite. |
| `E2E_HEADLESS` | Suites Selenium local/remota; opcional, headless excepto si vale `false` | No contiene credenciales. |
| `E2E_HOST` | Selenium mock/local; opcional, default `127.0.0.1` | Host loopback local de pruebas. |
| `E2E_API_PORT` | Selenium mock/local; opcional, default `4174` | Puerto local del mock API. |
| `E2E_VITE_PORT` | Selenium mock/local; opcional, default `5173` | Puerto local de Vite. |

El workflow backend define además `POSTMAN_TARGET`, `POSTMAN_BASE_URL`,
`MONGO_URI`, `PORT`, `ADMIN_NAME` y `ADMIN_EMAIL`, y genera `JWT_SECRET`,
`ADMIN_PASSWORD` y `POSTMAN_BODEGUERO_PASSWORD` durante el job. No necesita
secretos persistentes de Producción. El workflow frontend no define
`VITE_API_URL` para un despliegue; corre lint, tests, Selenium mock y build.

## Reglas para gestionar secretos

- Mantener `.env` local fuera de Git: el `.gitignore` raíz excluye `.env`; el
  del frontend excluye `.env` y `.env.*`, con excepción explícita para
  `.env.example`.
- En Render/CI usar el almacén de variables/secrets de la plataforma, con
  permisos mínimos y separación por servicio/ambiente.
- Nunca incluir `MONGO_URI`, `JWT_SECRET`, contraseñas o tokens en
  `VITE_*`: las variables Vite son visibles para clientes del frontend.
- El entorno Postman versionado contiene una variable de contraseña fixture.
  Tratarla exclusivamente como dato ficticio de pruebas, no reutilizarla ni
  copiarla a QA persistente, Staging o Producción.
- Rotar secretos expuestos y verificar logs/builds antes de publicar artefactos.
