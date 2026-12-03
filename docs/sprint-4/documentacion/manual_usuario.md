# Manual de usuario de STOCKFLOWAPI

## 1. Introducción

STOCKFLOWAPI permite consultar datos de inventario y administrar usuarios según el rol asignado. La interfaz web actual está limitada a inicio de sesión, sesión protegida y página de bienvenida. No muestra pantallas completas de CRUD de productos, categorías o movimientos.

## 2. Objetivo

Ayudar a administradores y bodegueros a conocer qué pueden hacer desde la interfaz web y qué operaciones deben realizar mediante la API/Postman.

## 3. Requisitos de acceso

- Navegador compatible.
- Cuenta activa creada por el administrador o cuenta inicial autorizada.
- Correo y contraseña.
- Para usar la API: herramienta Postman y entorno autorizado.
- No usar cuentas ni contraseñas reales en documentación, capturas o archivos compartidos.

## 4. URL de acceso

El backend documentado es `https://stockflowapi-nstl.onrender.com`; la interfaz frontend no tiene una URL de despliegue confirmada en el repositorio.

No se debe usar Producción para pruebas de escritura sin autorización. Las operaciones descritas mediante API pueden requerir un entorno QA aislado.

## 5. Inicio de sesión

1. Abrir la URL del frontend cuando haya sido proporcionada por el equipo.
2. Seleccionar **Iniciar sesión**.
3. Introducir correo y contraseña.
4. Si las credenciales son válidas, se abre la página protegida.
5. Para finalizar, seleccionar **Cerrar sesión**.

Si la sesión caduca o el token deja de ser válido, la aplicación pide iniciar sesión nuevamente.

## 6. Roles

### Administrador

Puede iniciar sesión, consultar su perfil y administrar usuarios. También puede crear, editar y eliminar productos y categorías, consultar existencias e historial y registrar entradas/salidas.

### Bodeguero

Puede iniciar sesión, consultar su perfil y actualizar datos propios permitidos. Puede consultar productos, categorías, existencias e historial y registrar entradas/salidas. No puede administrar usuarios ni crear, editar o eliminar productos/categorías.

## 7. Permisos disponibles

| Operación | Administrador | Bodeguero |
|---|:---:|:---:|
| Iniciar sesión y consultar perfil | Sí | Sí |
| Crear usuarios/bodegueros | Sí | No |
| Consultar usuarios | Sí | Solo acceso propio según la operación |
| Consultar productos y categorías | Sí | Sí |
| Crear, editar o eliminar productos/categorías | Sí | No |
| Consultar existencias e historial | Sí | Sí |
| Registrar entradas y salidas | Sí | Sí |

## 8. Funcionalidades reales del frontend

La interfaz actual permite:

- acceder a `/login`;
- iniciar sesión;
- conservar una sesión en el navegador;
- restaurar la sesión al recargar;
- cerrar sesión;
- acceder a una página protegida de inicio;
- mostrar una página no encontrada para rutas desconocidas;
- restringir rutas protegidas si no existe sesión válida.

No existen actualmente pantallas visuales documentadas para administrar usuarios, productos, categorías ni movimientos. El frontend no debe presentarse como un sistema completo de gestión gráfica de inventario.

## 9. Uso de la API mediante Postman

Use Postman solo en local o QA aislado. La colección se encuentra en `postman/collections/stockflowapi.postman_collection.json`.

Procedimiento general:

1. Configurar `baseUrl` con el ambiente autorizado.
2. Usar credenciales de prueba, no credenciales reales.
3. Ejecutar `POST /api/auth/login`.
4. Conservar el token recibido en memoria o como variable temporal, no compartirlo.
5. Enviar el token como `Authorization: Bearer <token>` en rutas protegidas.
6. Consultar perfiles, productos o existencias antes de realizar escrituras.
7. Para movimientos, enviar `productoId` y `cantidad`, sin enviar `stock` ni datos internos.
8. Registrar y limpiar los datos de prueba según el procedimiento del ambiente.

Ejemplos protegidos:

- `GET /api/auth/me`
- `GET /api/productos`
- `GET /api/categorias`
- `GET /api/inventario/existencias`
- `GET /api/inventario/movimientos`

Operaciones disponibles solo para ADMIN:

- `POST /api/users`
- `POST /api/productos`
- `PATCH /api/productos/:id`
- `DELETE /api/productos/:id`
- `POST /api/categorias`
- `PATCH /api/categorias/:id`
- `DELETE /api/categorias/:id`

El registro público `POST /api/auth/register` está bloqueado.

## 10. Preguntas frecuentes

**¿Por qué aparece 401?**  
La solicitud no incluyó una sesión válida o el token expiró.

**¿Por qué aparece 403?**  
El usuario inició sesión, pero su rol no tiene permiso para esa operación.

**¿Puedo cambiar el stock al crear o editar un producto?**  
No. El stock inicial es cero y solo cambia mediante entradas/salidas.

**¿Una salida puede dejar stock negativo?**  
No. Si la cantidad supera el saldo disponible, la API rechaza la salida.

**¿Qué pantalla permite gestionar inventario?**  
Actualmente no hay una pantalla gráfica de CRUD/movimientos. Utilice la API en un ambiente autorizado.

## 11. Seguridad

- No compartir contraseñas ni tokens.
- No almacenar secretos en capturas o formularios.
- Cerrar sesión al terminar en equipos compartidos.
- Solicitar cuentas individuales.
- Rotar una contraseña inmediatamente si se sospecha exposición.
- No ejecutar la colección Postman contra Producción por defecto.

## 12. Soporte

No se define un canal público de soporte ni un SLA en el repositorio. Para incidencias, el usuario debe contactar al responsable interno del proyecto y proporcionar:

- hora aproximada;
- usuario/rol sin compartir la contraseña;
- URL utilizada;
- operación;
- código HTTP;
- descripción breve;
- evidencia redactada sin tokens ni datos personales.
