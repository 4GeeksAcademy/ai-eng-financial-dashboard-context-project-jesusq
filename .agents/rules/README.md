# 📋 Reglas del Proyecto - Guía para Agentes IA

Esta carpeta contiene reglas concretas y accionables basadas en el código real del proyecto.

## 📁 Archivos

### 1. **general.md** - Reglas Globales
- Seed determinístico (seed=42)
- Proxy de Vite y conexión frontend↔backend
- Puertos fijos (5173, 8000, 5678)
- Tipos de datos compartidos
- Estructura de carpetas
- CORS abierto para desarrollo
- Tests y validación

**Lee esto si:** Vas a hacer cambios que afecten ambos servicios

### 2. **backend.md** - Reglas Backend (FastAPI + Python)
- Modelos Pydantic y validación automática
- Generación de datos determinística
- Endpoints sin estado (stateless)
- Filtros composables y seguros
- Parámetros query opcionales (excepto /comparison)
- Funciones puras de cálculo
- Formato ISO 8601 para fechas
- Enumeraciones sincronizadas
- Lógica de alertas por anomalías
- Testing con pytest

**Lee esto si:** Vas a editar backend/ o app/

### 3. **frontend.md** - Reglas Frontend (React + TypeScript + Tailwind)
- Variables CSS oklch en index.css
- Tipos compartidos con backend
- Funciones puras en lib/financial-utils.ts
- Tests con Vitest
- Componentes reutilizables (ui/ vs dashboard/)
- Comunicación API en App.tsx
- Gráficos con Recharts
- TypeScript strict mode
- Dark mode por defecto
- Estados de carga completos (loading, error, empty, success)

**Lee esto si:** Vas a editar frontend/ o src/

---

## 🚨 Puntos Críticos (Riesgos Altos)

| Riesgo | Dónde | Impacto | Acción |
|--------|-------|--------|--------|
| **Cambiar seed=42** | backend/app/routes.py:253 | 🔴 Todos datos mockados cambian | Nunca cambiar sin PR |
| **Modificar proxy Vite** | frontend/vite.config.ts:10-14 | 🔴 Frontend desconecta de backend | Revisar antes de editar |
| **Cambiar puertos** | docker-compose.yml, Dockerfiles | 🔴 Docker Compose no arranca | Actualizar 5 archivos |
| **Desincronizar tipos** | routes.py + financial-types.ts | 🔴 Backend y Frontend incompatibles | Cambiar en AMBOS lados |
| **Olvidar tests** | backend/tests/, frontend/src/lib/ | 🟡 Bugs silenciosos | Ejecutar antes de commit |

---

## ✅ Checklist Rápido Antes de Editar

```
Paso 0: ¿Qué voy a cambiar?
  [ ] Solo frontend → Lee frontend.md
  [ ] Solo backend → Lee backend.md
  [ ] Ambos → Lee general.md primero

Paso 1: Ejecuta tests ANTES de cambiar
  [ ] npm run test (frontend)
  [ ] pytest backend/tests/ -v (backend)

Paso 2: Haz cambios respetando las reglas

Paso 3: Ejecuta tests DESPUÉS de cambiar
  [ ] npm run build && npm run test (frontend)
  [ ] pytest backend/tests/ -v (backend)
  
Paso 4: Verifica localmente
  [ ] docker compose up --build
  [ ] Frontend accesible en http://localhost:5173
  [ ] Backend API en http://localhost:8000/docs
  [ ] Datos cargan correctamente
```

---

## 🔍 Búsquedas Rápidas de Verificación

**Para verificar que tipos están sincronizados:**
```bash
grep -r "suppliers.*sales.*operational" .
grep -r "OperationType" . | grep -v node_modules
```

**Para encontrar referencias de puertos:**
```bash
grep -r "5173\|8000\|5678" .
```

**Para encontrar referencias de seed:**
```bash
grep -r "seed=42\|seed=" backend/
```

**Para encontrar hardcodeos de colores:**
```bash
grep -rE "#[0-9A-F]{6}|rgb\(" frontend/src --include="*.tsx" --include="*.ts"
```

---

## 📚 Referencias Rápidas

### Backend Endpoints
```
GET /health                      → Health check
GET /api/metrics                 → Movimientos financieros
GET /api/metrics/facets          → Opciones de filtros
GET /api/metrics/summary         → Resumen agrupado
GET /api/metrics/categories/top  → Top categorías
GET /api/metrics/comparison      → Comparación períodos
GET /api/metrics/alerts          → Detectar anomalías
GET /api/metrics/b2b             → Solo B2B
GET /api/metrics/b2c             → Solo B2C
```

### Variables de Entorno Frontend
- `VITE_API_BASE_URL` - URL base del backend (default: "" para proxy)

### Colores Principales (index.css)
```css
--chart-income:   oklch(0.55 0.2 255);    /* Verde/azul */
--chart-outcome:  oklch(0.65 0.18 30);    /* Rojo/naranja */
--chart-profit:   oklch(0.6 0.16 160);    /* Cyan/turquesa */
```

### Scripts npm
```bash
npm run dev                      # Iniciar Vite dev server
npm run build                    # Build + type checking
npm run lint                     # ESLint
npm run test                     # Vitest
npm run test:watch               # Vitest modo watch
npm run test:coverage            # Reporte coverage
```

### Scripts pytest
```bash
pytest backend/tests/test_routes.py -v         # Todos los tests
pytest backend/tests/test_routes.py -k "health" # Test específico
pytest backend/tests/ --tb=short               # Con traceback corto
```

---

## ❓ Preguntas Frecuentes

**P: ¿Puedo cambiar seed=42 a algo más aleatorio?**  
R: No. Todos los tests dependen de seed=42. Si necesitas datos aleatorios, crea nuevo endpoint.

**P: ¿Puedo cambiar puerto 8000 a 3000?**  
R: No sin coordinar. Debes cambiar: docker-compose.yml, Dockerfiles (2), vite.config.ts, README.es.md, verification.md.

**P: ¿Puedo usar `any` en TypeScript?**  
R: No. TypeScript strict está activado. `any` esconde bugs. Usa tipos reales.

**P: ¿Puedo hardcodear colores en componentes?**  
R: No. Define en index.css como variable CSS y úsala con `var()`.

**P: ¿Qué pasa si cambio tipos sin actualizar ambos lados?**  
R: Desincronización. Backend acepta data que frontend rechaza (TypeScript error).

**P: ¿Debo escribir tests para todo?**  
R: Al menos funciones utilidades nuevas y endpoints nuevos. Tests cumplen double duty: documentan y protegen.

**P: ¿Cómo ejecuto tests localmente?**  
R: `npm run test` (frontend) y `pytest backend/tests/ -v` (backend). O en Docker: `docker compose up --build`.

---

## 🎓 Convenciones Resumidas

| Aspecto | Convención | Ejemplo |
|--------|-----------|---------|
| **Tipos compartidos** | Pydantic (backend) ↔ TypeScript (frontend) | `type Category = 'suppliers' \| 'sales'` |
| **Colores** | Variables CSS oklch en index.css | `bg-[var(--chart-income)]` |
| **Divisas** | USD sin decimales | `$1,000` (no $1,000.00) |
| **Porcentajes** | 1 decimal | `15.6%` (no 15.555%) |
| **Fechas** | ISO 8601 (YYYY-MM-DD) | `"2025-01-15"` |
| **Funciones** | Puras (no side effects) | Entrada → salida determinística |
| **Componentes** | 4 estados (loading/error/empty/success) | if (loading) return Skeleton |
| **Enumeraciones** | Literals idénticos en ambos lados | Cambiar en backend Y frontend |
| **Tests** | Mínimo 2 casos (happy path + edge) | Verifica antes de commit |

---

## 📞 Contacto / Escalación

Si encuentras:
- **Conflicto entre reglas**: Revisa general.md primero
- **Cambios necesarios en puertos/seed**: Propón en issue
- **Nueva funcionalidad que rompe regla**: Coordina con equipo
- **Hecho del código que contradice regla**: Actualiza la regla

---

**Última actualización:** 2026-12-05  
**Cobertura:** 100% del código base verificado  
**Próxima verificación:** Tras cambios en docker-compose.yml o package.json
