# Release Notes — STOCKFLOWAPI

## Nombre del sistema

**STOCKFLOWAPI**

## Versión

**Versión candidata: 1.0.0**

La versión `1.0.0` coincide con `package.json` del backend. Actualmente no se encontró una etiqueta Git, release o procedimiento oficial que confirme una publicación estable. La versión requiere aprobación del equipo antes de declararla liberada.

## Fecha

**Fecha de publicación:** pendiente de confirmación.

Las comprobaciones documentadas en Sprint 4 se realizaron el 2026-12-02.

## Resumen

Esta entrega reúne la API de autenticación, usuarios, productos, categorías y movimientos de inventario, junto con frontend React de acceso protegido y evidencias de QA.

## Funcionalidades implementadas

- Inicio de sesión con JWT.
- Consulta del perfil autenticado.
- Roles `admin` y `bodeguero`.
- Creación administrativa de usuarios/bodegueros.
- Gestión administrativa de productos y categorías.
- Consulta de productos/categorías para ambos roles.
- Consulta de existencias e historial.
- Registro transaccional de entradas y salidas.
- Protección de rutas frontend.
- Persistencia local de sesión y cierre de sesión.
- Página protegida de inicio y página no encontrada.

No se incluyen pantallas frontend para gestionar usuarios, productos, categorías o movimientos.

## Seguridad y autenticación

- Registro público deshabilitado.
- Contraseñas protegidas mediante hash.
- JWT con expiración configurable.
- Validación del usuario activo en solicitudes protegidas.
- Autorización por roles.
- El stock no se acepta directamente al crear/editar productos.
- Entradas/salidas usan reglas de inventario y transacciones.

## Mejoras verificadas

- Pruebas unitarias backend: 25/25 aprobadas en ejecución actual.
- Vitest frontend: 55/55 aprobadas.
- Selenium local/mock: 7/7 aprobados.
- Cobertura frontend: 93.43 % statements/lines, 82.17 % branches, 95 % functions.
- Cobertura backend sobre unitarias: 42.16 % statements/lines, 38.1 % branches, 47.88 % functions.
- Smoke remoto limitado: disponibilidad y rutas protegidas sin token respondieron según lo esperado.
- JMeter histórico: 455 muestras, 0 % errores.

## Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Jest unitarias backend | 25/25 PASS |
| Jest integración backend | Ejecución parcial: 10 pruebas no llegaron a iniciar MongoDB Memory Replica Set |
| Newman histórico documentado | 39 solicitudes, 40 aserciones, 0 fallos |
| Newman reejecución | Bloqueada por credenciales faltantes |
| Vitest frontend | 55/55 PASS |
| Selenium mock | 7/7 PASS |
| Cobertura frontend | Generada |
| JMeter | Histórico, no reejecutado |

## Configuración requerida

- MongoDB replica set/clúster compatible.
- `MONGO_URI`.
- `JWT_SECRET`.
- `PORT` opcional, predeterminado `3000`.
- `JWT_EXPIRES_IN` opcional, predeterminado `1h`.
- Variables de seed si se inicializa el administrador.
- `VITE_API_URL` para el frontend.

Los secretos deben almacenarse en gestores protegidos y nunca en archivos versionados o builds.

## Limitaciones conocidas

- QA/Staging persistentes no están demostrados.
- El despliegue frontend independiente no está confirmado.
- No existe workflow de despliegue Render versionado.
- El login y las operaciones por rol no se validaron con credenciales autorizadas contra el público.
- UAT no está aprobado.
- Defect Escape Rate y MTTR no son calculables por falta de registros.
- JMeter no se reejecutó ni se vinculó a una versión o Render.
- Newman requiere variables reales de fixture para su reejecución actual.
- El frontend no incluye CRUD visual de inventario.

## Procedimiento de despliegue

1. Aprobar el candidato y registrar el commit.
2. Verificar CI y evidencia QA.
3. Confirmar variables de Render y Atlas sin copiar secretos.
4. Verificar compatibilidad de esquema y respaldo.
5. Desplegar el candidato al servicio aprobado.
6. Ejecutar smoke seguro.
7. Validar disponibilidad, MongoDB, login y permisos con cuentas autorizadas.
8. Registrar versión, hora, responsable y resultado.
9. Si falla, seguir [plan_rollback.md](../rollback/plan_rollback.md).

No ejecutar Newman, seeds ni escrituras de prueba contra Producción sin autorización.

## Manuales

- [Manual de usuario](./manual_usuario.md)
- [Manual técnico](./manual_tecnico.md)
