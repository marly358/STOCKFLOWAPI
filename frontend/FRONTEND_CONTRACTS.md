# Contratos compartidos del frontend

Este documento coordina la integración entre Evelin, Vaca y Marly. Define
responsabilidades y nombres para evitar implementaciones duplicadas; no
implementa autenticación ni enrutamiento.

## Cliente HTTP y servicios

- `src/services/api.js` será la instancia Axios compartida y exportará `api`.
  Configurará `baseURL` desde `API_BASE_URL`, importado de
  `src/services/apiConfig.js` (que ya lee `VITE_API_URL`).
- Las páginas y componentes no crearán instancias Axios ni harán solicitudes
  HTTP directamente. Usarán funciones de servicios por dominio.
- `src/services/authService.js` exportará `login(credentials)` y
  `getCurrentUser()`, implementadas usando `api`. La URL base ya incluye
  `/api`; por eso las rutas de servicio serán `/auth/login` y `/auth/me`, sin
  repetir el prefijo.

## JWT y AuthContext

- El backend responde a `POST /api/auth/login` con `{ token, usuario }`.
  `GET /api/auth/me` responde con `{ user }`; el perfil autenticado contiene
  `id`, `email` y `role`. Los roles vigentes son `admin` y `bodeguero`.
- `src/context/AuthContext.jsx` exportará `AuthProvider` y el hook `useAuth()`.
  Su interfaz pública será:

  ```jsx
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
  } = useAuth()
  ```

- `login({ email, password })` delega en `authService`, guarda el JWT y
  normaliza el usuario en `{ id, email, role }`. `logout()` borra ambos datos.
  Al iniciar, el contexto restaura el token y consulta `/auth/me`; `isLoading`
  permanece activo hasta resolver esa sesión.
- `src/services/tokenStorage.js` centralizará el acceso a `localStorage` con la
  clave `stockflow_token` y funciones para leer, guardar y borrar el JWT. Solo
  AuthContext lo guarda o elimina; el cliente HTTP solo lo lee.
- El interceptor de `api` añadirá `Authorization: Bearer <token>` a solicitudes
  autenticadas. No se enviará el token en parámetros, ni se guardará en el
  código fuente o en logs. Si `/auth/me` rechaza el token, AuthContext limpiará
  la sesión.

## React Router y ProtectedRoute

- `src/routes/AppRouter.jsx` definirá las rutas de la aplicación.
  `BrowserRouter` envolverá `AuthProvider` y `AppRouter` en `main.jsx`, para
  que las rutas puedan usar el contexto.
- `src/routes/ProtectedRoute.jsx` consumirá `useAuth()`: mientras
  `isLoading` sea verdadero no redirigirá; con sesión válida renderizará
  `<Outlet />`; sin sesión usará `<Navigate to="/login" replace
  state={{ from: location }} />`. Tras iniciar sesión, se podrá regresar a la
  ruta solicitada o ir a la página inicial.
- Las rutas protegidas se anidarán bajo `<Route element={<ProtectedRoute />}>`.
  La protección de rutas en el cliente no sustituye la autorización del
  backend.

## Estructura compartida

Mantener responsabilidades separadas y reutilizar las carpetas existentes:

```text
src/
  assets/       recursos estáticos
  components/   componentes reutilizables
  context/      AuthContext
  pages/        pantallas
  routes/       AppRouter, ProtectedRoute y definición de rutas
  services/     apiConfig.js, api.js, authService.js, tokenStorage.js
  styles/       estilos globales y de la aplicación
```

Los archivos React usarán JSX. No duplicar clientes HTTP, almacenamiento de
JWT ni estado de autenticación en páginas o componentes.

## Verificaciones disponibles

Desde `frontend/`:

```bash
npm run lint
npm run build
```

`lint` ejecuta Oxlint y `build` ejecuta la compilación de producción de Vite.
No se añaden aquí comandos de pruebas; se incorporarán cuando exista la
configuración correspondiente.
