# Pruebas del frontend

## Herramientas

- Vitest para pruebas unitarias, configurado en `vite.config.js` con `jsdom`,
  el setup `src/test/setup.js` y `@testing-library/jest-dom/vitest`.
- React Testing Library y `user-event` para probar componentes y flujos de UI.
- Selenium WebDriver con Chrome para E2E.
- Page Object Model (POM) para encapsular navegación, localizadores y acciones
  de las páginas.

## Pruebas unitarias

Los archivos están en `src/**/__tests__/`:

| Área | Archivo | Casos en la última validación registrada |
| --- | --- | ---: |
| AuthContext | `src/context/__tests__/AuthContext.test.jsx` | 17 |
| LoginPage | `src/pages/__tests__/LoginPage.test.jsx` | 15 |
| ProtectedRoute | `src/routes/__tests__/ProtectedRoute.test.jsx` | 5 |
| Axios API | `src/services/__tests__/api.test.js` | 12 |
| API config | `src/services/__tests__/apiConfig.test.js` | 2 |
| authService | `src/services/__tests__/authService.test.js` | 4 |
| **Total** | **6 archivos** | **55** |

Ejecuta desde `frontend/`:

```powershell
npm ci
npm run test
npm run test:watch
npm run test:coverage
```

Los tests de servicios usan mocks/adaptadores; no hacen llamadas al backend.

## E2E local contra el mock

El mock nativo de Node está en `tests_ui_selenium/support/mockApiServer.js`.
Las credenciales y el token definidos en `tests_ui_selenium/config.js` son
fixtures ficticios, no credenciales de usuarios reales.

```powershell
npm run test:e2e
```

El runner inicia el mock en `127.0.0.1:4174` y Vite en un puerto libre desde
`5174` en adelante, apuntándolo al mock. Usa `--bypass-lock` para coexistir con
otro Vite del proyecto; no detiene procesos preexistentes y cierra únicamente
el Vite que inicia, el mock y el navegador. Requiere Chrome; Selenium Manager
resuelve ChromeDriver si no está disponible localmente.

Si un puerto está ocupado, el runner prueba el siguiente disponible. No es
necesario detener otro servidor Vite antes de ejecutar `npm run test:e2e`.

`npm run test:e2e:external` es una opción manual para Selenium contra esos
servidores mock/Vite iniciados por separado. No ejecuta pruebas contra Render.

Los siete escenarios mock son:

1. Acceso inicial y redirección al login.
2. Login válido y acceso a la página protegida.
3. Login inválido sin crear sesión.
4. Acceso directo a ruta protegida sin token.
5. Restauración de sesión tras recargar.
6. Logout, eliminación del token y navegación al login.
7. Acceso protegido después del logout.

## Page Object Model

- `tests_ui_selenium/pages/BasePage.js`: navegación, esperas, visibilidad,
  interacción, lectura de texto y ruta actual.
- `tests_ui_selenium/pages/LoginPage.js`: campos, envío y mensajes del login.
- `tests_ui_selenium/pages/HomePage.js`: contenido protegido, token de sesión
  y logout.
- `tests_ui_selenium/test_suite.js` ejecuta escenarios mediante esos objetos;
  la creación y cierre del driver son responsabilidades de ciclo de vida del
  runner.

## E2E remoto contra Render

La suite remota es independiente del mock. Inicia Vite local en un puerto libre
desde `5174` en adelante, configura su `VITE_API_URL` con el backend remoto y
ejecuta los mismos siete flujos de autenticación mediante Selenium. Si
`E2E_REMOTE_VITE_PORT` es `5173` o el puerto preferido está ocupado, selecciona
otro puerto disponible. Usa `--bypass-lock` para coexistir con un Vite ya
ejecutándose y solo detiene el proceso que ella misma inicia. No crea ni elimina
usuarios.

Requiere una cuenta de QA ya autorizada. No uses credenciales personales ni
la cuenta administradora de producción. Configura estas variables en el
entorno local protegido o como secretos de un entorno CI dedicado:

- `E2E_REMOTE_API_URL`: URL HTTPS base de la API, incluyendo `/api`.
- `E2E_REMOTE_EMAIL`: correo de la cuenta QA.
- `E2E_REMOTE_PASSWORD`: contraseña de la cuenta QA.
- `E2E_REMOTE_VITE_PORT`: puerto preferido opcional; por defecto `5174`. Si no
  está disponible, se busca el siguiente puerto libre.
- `E2E_HEADLESS`: opcional; headless está habilitado por defecto y solo se
  desactiva con el valor `false`.

Ejemplo PowerShell (reemplaza únicamente la URL y el correo; la contraseña se
solicita de forma oculta y no debe escribirse en el repositorio):

```powershell
$env:E2E_REMOTE_API_URL = 'https://tu-servicio.onrender.com/api'
$env:E2E_REMOTE_EMAIL = 'qa@example.test'
$securePassword = Read-Host 'Contraseña de la cuenta QA' -AsSecureString
$env:E2E_REMOTE_PASSWORD = [System.Net.NetworkCredential]::new('', $securePassword).Password
npm run test:e2e:remote
Remove-Item Env:E2E_REMOTE_PASSWORD
```

El runner falla explícitamente si faltan variables, la URL no es HTTPS y no
termina en `/api`, o el endpoint `/auth/me` no responde `401` sin token. La
prueba desde Chrome permite verificar además que el navegador puede comunicarse
con la API (incluido CORS). No imprime credenciales ni tokens.

El backend está desplegado en Render en
`https://stockflowapi-nstl.onrender.com`; la base API es
`https://stockflowapi-nstl.onrender.com/api`.

La suite remota no está conectada al workflow CI por defecto: el CI continúa
ejecutando los tests unitarios y E2E mock sin depender de Render ni de secretos.
Solo debe habilitarse en CI mediante un entorno protegido con una cuenta QA
autorizada.

## Comandos de validación y resultados

Desde `frontend/`:

```powershell
npm run lint
npm run test
npm run build
npm run test:e2e
```

Validaciones locales del 2026-12-02, con Node.js 22.15.0:

- `npm run lint`, `npm run test`, `npm run test:e2e` y `npm run build` se
  ejecutaron en la misma copia temporal aislada después de `npm ci`.
- `npm ci`: aprobado en una copia temporal aislada del frontend; instaló 166
  paquetes y reportó 0 vulnerabilidades. En el checkout activo, `npm ci` no
  pudo completar porque Windows devolvió `EPERM` al intentar retirar un binding
  nativo de Vite en uso por el proceso preexistente PID 13992. Ese proceso no
  fue detenido.
- El intento posterior de `npm run test:e2e` en el checkout activo falló antes
  de iniciar escenarios porque la instalación incompleta dejó
  `selenium-webdriver` ausente. No se detuvo el Vite preexistente; la suite se
  validó en la copia aislada.
- `npm run lint`: código 0; un warning no bloqueante en
  `AuthContext.test.jsx` por reasignar `currentAuth` durante render.
- `npm run test`: 55 aprobadas en 6 archivos.
- `npm run test:e2e`: 7 escenarios mock aprobados. Vite se inició en
  `127.0.0.1:5174`; el proceso preexistente que escuchaba en 5173 (PID 13992)
  seguía activo antes y después de la prueba.
- `npm run build`: correcto; Vite transformó 93 módulos.
- E2E remoto: 7 escenarios aprobados contra
  `https://stockflowapi-nstl.onrender.com/api` en la ejecución local del
  2026-12-02. Las credenciales de QA se proporcionan mediante variables de
  entorno y no se guardan en este repositorio.
- Comprobación de disponibilidad sin credenciales: respuesta HTTP 401 de
  `GET /api/auth/me`, como se espera sin token. Esta comprobación no sustituye
  la suite E2E remota.
- GitHub Actions: se revisó la configuración del workflow, pero no se ejecutó
  una ejecución de GitHub Actions como parte de esta validación.

La ejecución remota anterior no se repitió durante esta validación local porque
las variables `E2E_REMOTE_API_URL`, `E2E_REMOTE_EMAIL` y `E2E_REMOTE_PASSWORD`
no estaban configuradas en el entorno.
