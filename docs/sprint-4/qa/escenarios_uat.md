# Escenarios UAT — Sprint 4 / FLOW123-62

## Condiciones de aceptación

- Ejecutar únicamente en un servicio identificado como QA y con base de datos
  aislada de Producción. La documentación de HU-001 no demuestra que el
  endpoint Render conocido sea QA.
- Usar cuentas ADMIN y BODEGUERO autorizadas, credenciales entregadas por canal
  seguro y datos ficticios. No escribir credenciales, JWT ni datos personales
  en evidencias.
- Para operaciones CRUD o de inventario, crear fixtures solo con autorización
  en QA y conservar/limpiar datos según el procedimiento aprobado del ambiente.
  No crear ni borrar datos en Producción.
- Las pantallas existentes son inicio de sesión, página de inicio protegida,
  encabezado con identidad y cierre de sesión. Los demás escenarios se prueban
  mediante API/Postman; no se consideran pantallas frontend existentes.
- Completar resultado y aprobación únicamente después de ejecutar. No se
  atribuye firma ni aprobación al Product Owner o a otra persona.

## Datos requeridos

| Dato | Requisito |
| --- | --- |
| Ambiente | URL HTTPS de QA, confirmación de servicio y base aislados, versión/commit bajo aceptación. |
| Cuenta ADMIN | Cuenta de prueba autorizada y activa; contraseña mediante gestor/canal seguro. |
| Cuenta BODEGUERO | Cuenta de prueba autorizada y activa; contraseña mediante gestor/canal seguro. |
| Producto | Registro ficticio creado en QA con stock inicial cero; obtener su ID sin exponer información personal. |
| Movimientos | Entrada y salida de prueba, cantidades acordadas con stock suficiente y resultado final verificable. |
| Categoría | Nombre ficticio y único para el ambiente QA. El modelo actual no relaciona categorías con productos. |
| Evidencia | Códigos HTTP, resultados redactados y captura de UI si aplica; nunca guardar token, contraseña o datos reales. |

## Escenarios

| ID / Rol | Escenario y canal | Pasos | Resultado esperado | Criterio de aceptación | Resultado / evidencia |
| --- | --- | --- | --- | --- | --- |
| UAT-01 ADMIN | Inicio de sesión (UI existente y API). | Abrir `/login`; usar cuenta ADMIN de QA; comprobar destino y sesión; opcionalmente consultar perfil por API. | Login exitoso; acceso a inicio protegido; perfil autenticado corresponde a ADMIN. | El usuario entra con su identidad autorizada y un token no se expone en pantalla/logs. | Pendiente. |
| UAT-02 ADMIN | Gestión de usuarios (API/Postman; no hay pantalla frontend). | Crear un BODEGUERO de prueba; consultar listado; comprobar que respuesta omite hash; comprobar restricciones de la cuenta si se acuerdan. | Administración permitida solo a ADMIN; nuevo usuario tiene rol BODEGUERO. | Respuestas y rol coinciden con contrato; no se filtran campos sensibles. | Pendiente; usar solo QA y cuentas ficticias. |
| UAT-03 ADMIN | Gestión de productos (API/Postman; no hay pantalla frontend). | Crear producto ficticio; leerlo; actualizar nombre/precio/descripcion; verificar que no se acepte cambio directo de stock. | Creación 201, consulta/actualización 200, stock inicial cero; stock directo rechazado. | Solo campos permitidos cambian y stock se administra por movimientos. | Pendiente; no ejecutar en Producción. |
| UAT-04 ADMIN | Gestión de categorías (API/Postman; no hay pantalla frontend). | Crear categoría ficticia; listar; cambiar descripción/nombre; validar rechazo de duplicado. | CRUD autorizado; lista actualizada; duplicado rechazado según contrato (409). | Resultado coincide con reglas de nombre único normalizado. | Pendiente; no ejecutar en Producción. |
| UAT-05 ADMIN | Consulta y gestión de inventario (API/Postman; no hay pantalla frontend). | Consultar existencias e historial; registrar entrada/salida sobre producto ficticio; revisar saldo e historial. | Lecturas 200; movimientos aceptados 201; saldo final e historial consistentes. | El stock cambia solo por movimiento; responsable corresponde al usuario autenticado. | Pendiente; ambiente QA y autorización requeridos. |
| UAT-06 BODEGUERO | Inicio de sesión (UI existente y API). | Abrir `/login`; usar cuenta BODEGUERO de QA; comprobar inicio protegido e identidad. | Acceso autenticado permitido. | Identidad/rol correctos, sin exponer JWT. | Pendiente. |
| UAT-07 BODEGUERO | Consultar funcionalidades permitidas (API/Postman; frontend sin pantallas de gestión). | Consultar productos activos, categorías, existencias e historial con token BODEGUERO. | Lecturas permitidas (200) y datos según rol; campos sensibles ausentes. | Puede consultar únicamente los recursos previstos para su rol. | Pendiente. |
| UAT-08 BODEGUERO | Registrar movimiento permitido (API/Postman; no hay pantalla frontend). | Sobre producto ficticio en QA, registrar entrada; validar saldo e historial; registrar salida no superior a existencias y validar de nuevo. | Movimientos permitidos a BODEGUERO; saldo y trazabilidad correctos. | HTTP y saldo final cumplen el contrato; responsable es el usuario autenticado. | Pendiente; no ejecutar en Producción. |
| UAT-09 BODEGUERO | Rechazo de operaciones administrativas (API/Postman; no hay pantalla frontend). | Intentar crear usuario, producto y categoría con sesión BODEGUERO en QA. | HTTP 403; sin cambios en recursos. | Se conserva el estado antes/después y cada operación queda denegada. | Pendiente; solo con token QA y ambiente aislado. |
| UAT-10 ADMIN/BODEGUERO | Cierre de sesión (UI existente). | Iniciar sesión; seleccionar “Cerrar sesión”; volver a abrir la ruta protegida. | Token local eliminado; redirección a login; ruta privada no se muestra. | No se conserva sesión tras logout. | Pendiente; se puede ejecutar con datos de cuenta QA. |

## Registro de ejecución y aprobación

Completar durante la sesión UAT, sin completar por anticipado:

- Ambiente / URL QA (sin secretos): ______________________________________
- Versión o commit evaluado: _____________________________________________
- Fecha de ejecución: ___________________________________________________
- Responsable de ejecutar: _____________________________________________
- Escenarios ejecutados y enlaces a evidencia redactada: __________________
- Resultado global (ACEPTADO / RECHAZADO / BLOQUEADO): ___________________
- Observaciones / incidencias: __________________________________________
- Responsable de aceptación: ___________________________________________
- Decisión/aprobación expresa y fecha (a completar por esa persona): _______

La línea de aprobación queda en blanco hasta que la persona responsable
comunique su decisión. Este documento no representa una aprobación.
