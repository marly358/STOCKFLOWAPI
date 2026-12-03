# Informe de métricas de calidad

**Proyecto:** STOCKFLOWAPI  
**Historia:** FLOW123-64 — Métricas, rollback y documentación final  
**Fecha de ejecución:** 2026-12-02  
**Rama inspeccionada:** `feature/FLOW123-64-metrics-rollback-docs`

## 1. Objetivo

Presentar métricas verificables del comportamiento y la calidad de STOCKFLOWAPI, separando ejecuciones locales, remotas, históricas y Sprint 4. No se declararán aprobaciones globales para pruebas no ejecutadas o pendientes.

## 2. Metodología

Se combinaron artefactos existentes con ejecuciones locales realizadas el 2026-12-02:

- `npm run test:unit`;
- `npm run test:integration`;
- `frontend: npm run test`;
- `frontend: npm run test:coverage`;
- `frontend: npm run test:e2e`;
- `npx jest --runInBand tests/unit --coverage`;
- Inspección del CSV JMeter y del JMX.
- Inspección de informes HU-002 y registros HU-003.

Una prueba remota de carga, Newman con credenciales, acciones de GitHub Actions y una restauración no se ejecutaron en esta entrega.

## 3. Fórmulas

- **Tasa de aprobación:** `(pruebas exitosas / pruebas ejecutadas) × 100`.
- **Defect Escape Rate:** `(bugs encontrados en Producción / (bugs de QA + bugs de Producción)) × 100`.
- **MTTR:** `Tiempo total de recuperación / número de incidentes recuperados`.
- **Cobertura:** porcentaje informado por el instrumento de cobertura sobre statements, branches, functions y lines.

## 4. Tasa de aprobación

### 4.1 Backend Jest

| Tipo | Resultado histórico documentado | Sprint 4 — ejecución actual | Aprobación |
|---|---:|---:|---:|
| Unitarias backend | 44 pruebas aprobadas en el informe HU-002, sin desglose unitarias/integración separado | 25 de 25 aprobadas en 6 suites | `25 / 25 × 100 = 100 %` |
| Integración backend | Incluidas en las 44 pruebas totales históricas | 9 aprobadas y 10 fallidas al iniciar `MongoMemoryReplSet`; 19 ejecutadas por Jest | `9 / 19 × 100 = 47.37 %` |
| Jest total backend | Informe anterior: 44 aprobadas y 0 fallidas | 34 aprobadas y 10 fallidas por resultado actual; 44 pruebas reportadas por Jest | `34 / 44 × 100 = 77.27 %` |

Fuente histórica: `docs/sprint-4/qa/informe_resultados_qa.md`, evidencia EV-S4-LOCAL-01.  
Fuente Sprint 4: ejecución local del 2026-12-02. La suite `api.test.js` no pudo iniciar el replica set efímero dentro de 10 segundos. Las 10 pruebas de esa suite quedaron fallidas por el fallo de infraestructura, no como fallos funcionales confirmados.

### 4.2 Newman/Postman

| Tipo | Resultado |
|---|---|
| Histórico documentado | 39 solicitudes, 40 aserciones, 0 fallidas |
| Reejecución Sprint 4 | No ejecutada: el runner indicó “Falta configurar POSTMAN_ADMIN_EMAIL o ADMIN_EMAIL” |

Tasa histórica: `40 / 40 × 100 = 100 %` sobre las aserciones documentadas. No representa una ejecución actual ni un resultado contra Producción.  
No se debe calcular una tasa actual con la ejecución bloqueada por falta de credenciales porque no llegó a ejecutar solicitudes.

### 4.3 Frontend Vitest

| Tipo | Histórico | Sprint 4 |
|---|---:|---:|
| Pruebas unitarias frontend | 55 aprobadas según la guía/documento HU-002 | 55 de 55 aprobadas en 6 archivos |

Aprobación Sprint 4: `55 / 55 × 100 = 100 %`.

### 4.4 Selenium E2E

| Tipo | Histórico | Sprint 4 |
|---|---:|---:|
| Mock local | 7 escenarios aprobados en la guía | 7 de 7 aprobados contra mock local |
| Remoto documentado | 7 escenarios remotos aprobados el 2026-12-02 | No reejecutado en esta sesión |

Aprobación local: `7 / 7 × 100 = 100 %`. Las pruebas de mock no validan el backend desplegado ni la base real.

### 4.5 JMeter

JMeter no se reejecutó durante Sprint 4. El reporte histórico contiene 455 muestras y 0.000 % de errores, por lo que la tasa histórica calculable es `455 / 455 × 100 = 100 %` sobre las muestras; no debe confundirse con pruebas unitarias.

## 5. Defect Escape Rate

No es calculable con los datos disponibles.

Los registros reales disponibles indican cero defectos funcionales confirmados y no contienen bugs recuperados o encontrados en Producción separados de QA. Fuente: `docs/sprint-4/incidencias/seguimiento_incidencias.md`.

Con la evidencia actual:

- Bugs confirmados en QA: no registrados.
- Bugs confirmados en Producción: no registrados.
- Bugs totales de QA y Producción: no determinables.

No se sustituirá por cero ni se asignará el 0 % al indicador.

## 6. MTTR

No es calculable.

No existen registros reales con fecha/hora de detección, fecha/hora de recuperación, duración ni número de incidentes recuperados. Fuente: `docs/sprint-4/incidencias/seguimiento_incidencias.md`.

Datos pendientes para calcularlo:

1. Hora de detección.
2. Hora de recuperación.
3. Duración por incidente.
4. Identificador y estado de recuperación.
5. Número de incidentes recuperados.

## 7. Cobertura de código

### 7.1 Backend

No existía cobertura configurada en `jest.config.js` ni script de cobertura en `package.json`. Se ejecutó cobertura sobre las pruebas unitarias sin modificar archivos de prueba ni configuración persistente:

```powershell
npx jest --runInBand tests/unit --coverage
```

Resultado generado el 2026-12-02:

| Statements | Branches | Functions | Lines |
|---:|---:|---:|---:|
| 42.16 % (193/458) | 38.1 % (67/176) | 47.88 % (34/71) | 42.16 % (193/458) |

Es cobertura de pruebas unitarias backend únicamente. No demuestra cobertura de integración ni un umbral aprobado. El resultado se conserva bajo `coverage/` si no fue excluido por configuración local.

### 7.2 Frontend

Existe el script `npm run test:coverage` y cobertura V8 instalada:

```powershell
cd frontend
npm run test:coverage
```

Resultado generado el 2026-12-02:

| Statements | Branches | Functions | Lines |
|---:|---:|---:|---:|
| 93.43 % (128/137) | 82.17 % (83/101) | 95 % (19/20) | 93.43 % (128/137) |

Archivos cubiertos principalmente: `AuthContext.jsx`, `LoginPage.jsx`, `api.js`. El reporte no cubre pantallas inexistentes ni operaciones completas que no tienen interfaz.

## 8. Resultados JMeter

Fuente: `docs/pruebas-jmeter/REPORTE_DE_CARGA_DEFINITIVO.csv` y `docs/pruebas-jmeter/STOCKFLOWAPIFINAL.jmx`. El JMX apunta a `localhost:3000`; no se reejecutó ni se atribuye a Render o Sprint 4.

| Rótulo | Muestras | Promedio ms | Mediana ms | 90 % ms | 95 % ms | 99 % ms | Mín. ms | Máx. ms | Error % | Throughput | Received KB/s | Sent KB/s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Prueba estado API | 70 | 20 | 5 | 90 | 105 | 121 | 2 | 123 | 0 | 0.10194 | 0.04 | 0.04 |
| Login API | 70 | 796 | 626 | 1229 | 1335 | 2745 | 369 | 3035 | 0 | 0.10185 | 0.09 | 0.05 |
| Consultar Productos | 70 | 402 | 346 | 641 | 877 | 998 | 207 | 1149 | 0 | 0.10195 | 0.08 | 0.04 |
| Consultar Existencias | 70 | 468 | 400 | 759 | 785 | 938 | 211 | 938 | 0 | 0.10200 | 0.06 | 0.05 |
| Consultar movimientos | 70 | 665 | 583 | 1109 | 1249 | 1431 | 317 | 1495 | 0 | 0.10207 | 0.12 | 0.05 |
| Consultar Perfil | 70 | 251 | 213 | 481 | 507 | 621 | 106 | 624 | 0 | 0.10222 | 0.04 | 0.04 |
| Consultar categorías | 35 | 379 | 348 | 580 | 594 | 684 | 220 | 684 | 0 | 1.65219 | 1.08 | 0.71 |
| **TOTAL** | **455** | **429** | **387** | **811** | **994** | **1431** | **2** | **3035** | **0** | **0.66086** | **0.46** | **0.29** |

Las 455 muestras son solicitudes/respuestas JMeter, no pruebas unitarias. El total reporta promedio 429 ms, mediana 387 ms, p95 994 ms, p99 1431 ms y máximo 3035 ms.

## 9. Interpretación

- Las pruebas unitarias backend y frontend tienen tasas muy altas en las ejecuciones disponibles.
- La ejecución integrada actual no pudo iniciar MongoDB efímero, por lo que no debe interpretarse como evidencia funcional negativa.
- Newman histórico pasó todas las aserciones documentadas, pero faltan una ejecución Sprint 4 y credenciales persistidas de forma segura.
- Selenium local cubre autenticación y rutas del frontend frente a mock; no sustituye pruebas remotas.
- JMeter muestra 0 % de errores en su reporte histórico y una latencia máxima alta en login, pero no permite atribuir el resultado a una versión o ambiente actual.

## 10. Limitaciones

- No se encontró salida exportada de Newman propia para anexar a esta carpeta.
- No se dispone de identificadores reales de GitHub Actions ejecutados durante esta sesión.
- No se confirmó una ejecución remota de Selenium contra QA aislado.
- No se verificó cobertura de integración backend ni de todo el backend.
- No existen registros de bugs en Producción ni datos de MTTR.
- No se confirmó versión/commit de JMeter ni ambiente de origen.

## 11. Conclusiones

El sistema tiene evidencia positiva para unitarias backend, unitarias frontend y Selenium mock. Newman histórico pasó; JMeter histórico tuvo 0 % de errores. Persisten pendientes de integración real, credenciales, métricas de incidentes y carga en un ambiente autorizado.

## 12. Evidencias y pendientes

| Evidencia | Estado |
|---|---|
| Unitarias backend | Ejecutadas el 2026-12-02: 25/25 PASS |
| Integración backend | Ejecución parcial: 9 PASS, 10 fallos por arranque de replica set |
| Newman | Bloqueado por falta de `POSTMAN_ADMIN_EMAIL` o `ADMIN_EMAIL` |
| Frontend Vitest | Ejecutadas: 55/55 PASS |
| Selenium mock | Ejecutadas: 7/7 PASS |
| Cobertura frontend | Conservada en el reporte generado por Vitest |
| Cobertura backend unitarias | Conservada en el reporte generado por Jest |
| JMeter | CSV/JMX históricos conservados; no reejecutados |

