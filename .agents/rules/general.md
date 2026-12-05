# 🌍 Reglas Generales del Proyecto

## Convenciones de Código Globales

### 1. 🔄 El Seed de Datos es Crítico: seed=42

**Hecho:** ✅ [backend/app/routes.py:253 y líneas posteriores](../../backend/app/routes.py)
- Todos los endpoints utilizan `seed=42` para generar datos mockados
- Genera exactamente **360 movimientos financieros** (30 por mes × 12 meses)
- Los tests del backend dependen de este seed para verificaciones

**Regla:**
```
⚠️ NUNCA cambiar seed=42 sin verificación exhaustiva
   - Si cambias el seed, TODOS los tests fallarán
   - Los datos serán completamente diferentes
   - Las alertas de anomalías cambiarán
   - Verifica que test_routes.py sigue pasando: pytest backend/tests/test_routes.py
```

**Acción Recomendada:**
Si necesitas cambiar datos mockados:
1. Propón cambios a través de issues/PRs
2. Ejecuta tests: `pytest backend/tests/test_routes.py -v`
3. Verifica datos frontend con: `npm run test` en frontend/

---

### 2. 🌐 El Proxy de Vite es la Conexión Frontend↔Backend

**Hecho:** ✅ [frontend/vite.config.ts:10-14](../../frontend/vite.config.ts)
```typescript
server: {
  host: "0.0.0.0",
  proxy: {
    "/api": {
      target: "http://backend:8000",
      changeOrigin: true,
    },
  },
}
```

**Regla:**
```
⚠️ NUNCA modificar la configuración del proxy sin revisar:
   - Cambios aquí rompen la comunicación frontend→backend
   - El frontend no tiene variable de entorno en desarrollo local
   - En producción, se usa frontend/.env con VITE_API_BASE_URL
   - Dominio destino DEBE ser "http://backend:8000" (nombre interno Docker)
```

**Acción Recomendada:**
Si necesitas cambiar la URL del backend:
1. En desarrollo: Modifica solo frontend/.env (crea copia de .env.example)
2. En Docker: Verifica que backend sigue en puerto 8000
3. En producción: Usa variable VITE_API_BASE_URL en .env del frontend

---

### 3. 🔌 Los Puertos Son Fijos y Documentados

**Hecho:** ✅ [docker-compose.yml:4-5, 11-12](../../docker-compose.yml)

| Puerto | Servicio | Propósito | ¡NO CAMBIAR! |
|--------|----------|----------|--------------|
| 5173 | Frontend | Vite dev server | El URL es http://localhost:5173 |
| 8000 | Backend | FastAPI + Uvicorn | El proxy apunta a http://backend:8000 |
| 5678 | Backend | Python debugpy | Debugging remoto, solo en desarrollo |

**Regla:**
```
⚠️ NUNCA cambiar puertos sin revisar:
   - Dockerfile frontend: puerto hardcodeado en CMD
   - Dockerfile backend: puertos hardcodeados en CMD y EXPOSE
   - docker-compose.yml: puertos en servicio frontend y backend
   - vite.config.ts: proxy usa puerto 8000
   - README.es.md: documentación menciona estos puertos
   
Si cambias un puerto, DEBES cambiar también:
   - Dockerfile correspondiente
   - docker-compose.yml
   - vite.config.ts (si es backend)
   - verification.md (este documento de verificación)
   - README.es.md
```

**Acción Recomendada:**
Los puertos están documentados en verification.md. Antes de cambiar:
1. Busca todas las referencias del puerto: `grep -r "5173\|8000\|5678" .`
2. Actualiza verificación.md después de cambios
3. Verifica que `docker compose up` todavía funciona

---

### 4. 📋 Los Tipos de Datos Son Compartidos Frontend↔Backend

**Hecho:** ✅ [backend/app/routes.py:10-16](../../backend/app/routes.py) y [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts)

Backend (Python + Pydantic):
```python
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]
```

Frontend (TypeScript):
```typescript
export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'
```

**Regla:**
```
⚠️ NUNCA modificar estas enumeraciones sin sincronizar AMBOS lados:
   - Backend define tipos Pydantic (validation automática)
   - Frontend define tipos TypeScript (validación en compile-time)
   - Deben ser idénticos en AMBOS lados
   - Si cambias en backend, DEBES cambiar en frontend (y viceversa)
   
Ejemplo de quiebre:
   - Backend acepta category="new_category"
   - Frontend rechaza (TypeScript error)
   - Tests fallan: test_routes.py::test_metrics_facets_returns_filter_options_and_date_range
```

**Acción Recomendada:**
Antes de agregar nuevas categorías, tipos, o enumeraciones:
1. Modifica [backend/app/routes.py](../../backend/app/routes.py) líneas 10-16
2. Modifica [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts)
3. Ejecuta tests: `npm run test` y `pytest backend/tests/test_routes.py`

---

### 5. 🏗️ La Estructura de Carpetas Sigue Convenciones Claras

**Hecho:** ✅ [verificado en archivos del repositorio]

**Backend:**
```
backend/
├── Dockerfile           (Python 3.13-slim, debugpy en 5678)
├── requirements.txt     (Dependencias pip)
└── app/
    ├── __init__.py
    ├── main.py          (FastAPI + CORS)
    └── routes.py        (9 endpoints, Pydantic models)
└── tests/
    ├── conftest.py      (Configuración pytest)
    └── test_routes.py   (Tests exhaustivos)
```

**Frontend:**
```
frontend/
├── Dockerfile           (Node 24-alpine, npm run dev)
├── package.json         (Dependencias npm)
├── vite.config.ts       (Proxy + configuración Vite)
├── tsconfig.json        (TypeScript configuration)
├── eslint.config.js     (Linting rules)
├── components.json      (Shadcn/ui config)
├── .env.example         (Template de variables de entorno)
└── src/
    ├── App.tsx          (Componente principal)
    ├── main.tsx         (Entry point React)
    ├── index.css        (Tailwind + temas oklch)
    ├── components/
    │   ├── dashboard/   (KPI Row, Charts, Header)
    │   └── ui/          (Card, Skeleton reusables)
    └── lib/
        ├── financial-types.ts    (Types compartidos)
        ├── financial-utils.ts    (Funciones de cálculo)
        ├── financial-utils.test.ts (Tests Vitest)
        ├── mock-data.ts          (Datos estáticos opcionales)
        └── utils.ts              (cn() - Tailwind utility)
```

**Regla:**
```
⚠️ Mantener estructura intacta:
   - No mover archivos entre carpetas sin que sea necesario
   - Si añades nuevos archivos, respeta la estructura existente
   - Backend: app/ para código, tests/ para pruebas
   - Frontend: components/ para UI, lib/ para lógica, assets/ para imágenes
   
Si necesitas reorganizar:
   1. Propón cambios en un issue
   2. Verifica que tests siguen pasando
   3. Actualiza imports en archivos que dependen de la estructura
```

---

### 6. 💾 CORS Está Completamente Abierto (Desarrollo Únicamente)

**Hecho:** ✅ [backend/app/main.py:7-12](../../backend/app/main.py)
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Regla:**
```
⚠️ Esta configuración de CORS es para DESARROLLO SOLAMENTE:
   - allow_origins=["*"] acepta solicitudes de cualquier origen
   - Apropiado para localhost y Codespaces
   - NUNCA usar en producción sin restricciones específicas
   
Si necesitas producción:
   - Restringe allow_origins a dominios específicos
   - Ejemplo: allow_origins=["https://example.com", "https://www.example.com"]
   - Revisa documentación FastAPI CORS
```

---

### 7. 🧪 Tests Deben Pasar Siempre

**Hecho:** ✅ [backend/tests/test_routes.py](../../backend/tests/test_routes.py) y [frontend/src/lib/financial-utils.test.ts](../../frontend/src/lib/financial-utils.test.ts)

Backend: 17 tests en pytest  
Frontend: Tests en Vitest

**Regla:**
```
⚠️ Antes de hacer cambios a código crítico:
   1. Ejecuta tests backend: pytest backend/tests/test_routes.py -v
   2. Ejecuta tests frontend: npm run test
   3. Si alguno falla, NO comitas hasta que pasen
   
Los tests verifican:
   - Backend: seed=42, endpoints, filtros, facetas, alertas
   - Frontend: cálculos KPI, formateo de datos, montos mensuales
   - Si cambias tipos de datos, actualiza tests también
```

**Acción Recomendada:**
```bash
# Backend
cd backend && pytest tests/test_routes.py -v

# Frontend
cd frontend && npm run test

# O ambos
cd backend && pytest && cd ../frontend && npm run test
```

---

## Resumen de Riesgos Críticos

| Riesgo | Impacto | Acciones |
|--------|--------|---------|
| Cambiar `seed=42` | 🔴 Todos los datos mockados cambian, tests fallan | Nunca cambiar sin PR |
| Modificar proxy Vite | 🔴 Frontend no conecta con backend | Revisar vite.config.ts |
| Cambiar puertos | 🔴 Docker Compose no arranca | Actualizar 5 archivos |
| Modificar tipos de datos | 🔴 Backend y Frontend desincronizados | Sincronizar ambos lados |
| Cambiar estructura carpetas | 🟡 Imports se rompen | Verificar tests |
| Modificar CORS | 🟡 Desarrollo puede fallar en algunas máquinas | Solo en main.py |
| No ejecutar tests | 🟡 Bugs silenciosos | Ejecutar antes de commit |

---

## Checklist Antes de Hacer Cambios

```
Antes de editar código crítico del proyecto:

□ ¿Modifiqué seed=42?
  ⚠️ Si sí → Ejecuta: pytest backend/tests/test_routes.py
  
□ ¿Cambié vite.config.ts o puertos?
  ⚠️ Si sí → Verifica: docker compose up

□ ¿Modifiqué types/enumerations?
  ⚠️ Si sí → Sincroniza backend Y frontend
  
□ ¿Cambié estructura de carpetas?
  ⚠️ Si sí → Verifica todos los imports

□ ¿Modifiqué endpoints o respuestas?
  ⚠️ Si sí → Ejecuta: pytest backend/tests/ -v

□ ¿Cambié componentes React o utilidades?
  ⚠️ Si sí → Ejecuta: npm run test

□ ¿Hiciste cambios en archivos críticos?
  ⚠️ Ejecuta: npm run lint
```
