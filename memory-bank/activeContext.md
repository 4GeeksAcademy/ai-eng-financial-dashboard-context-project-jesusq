# 📊 Active Context - Current State & Status

**Version:** 1.0  
**Last Updated:** 2026-12-05  
**Repository:** `4GeeksAcademy/ai-eng-financial-dashboard-context-project-jesusq`

---

## ✅ Current Project Status

### Overall Health: ✅ **STABLE**

The project is in a **working, stable state** with:
- ✅ All 17 backend tests passing
- ✅ Fully functional API (9 endpoints)
- ✅ Working frontend dashboard
- ✅ Docker Compose configuration verified
- ✅ Hot-reload enabled for both frontend and backend
- ✅ Type-safe communication (Pydantic + TypeScript)

---

## 🎯 What's Currently Built

### Frontend Features (Complete)

#### Dashboard Layout
- ✅ **Header:** "Financial Metrics Dashboard | 2024 - Full Year"
- ✅ **KPI Row:** 4 cards (Total Income, Total Outcome, Profit, Profit %)
- ✅ **Charts:** 2 charts (Income vs Outcome line chart, Profit % trend)
- ✅ **Responsive:** Works on desktop, tablet, mobile
- ✅ **Dark Mode:** Always active, Oklch color model

#### Loading States
- ✅ Skeleton loaders for all KPI cards
- ✅ Skeleton loaders for all charts
- ✅ Proper state management (loading → error → success)

#### Error Handling
- ✅ Error banner if API fails
- ✅ User-friendly message: "No se pudo cargar la información financiera"
- ✅ Graceful fallback (shows error, not crash)

#### Data Processing
- ✅ Fetch `/api/metrics` on mount
- ✅ Compute KPIs from raw movements (income, outcome, profit, profit%)
- ✅ Compute monthly aggregations (12-month view)
- ✅ Format currency (USD, no decimals)
- ✅ Format percentages (1 decimal)

**Files:**
- [frontend/src/App.tsx](../frontend/src/App.tsx) - Main component
- [frontend/src/components/dashboard/](../frontend/src/components/dashboard/) - Dashboard components
- [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts) - Calculations
- [frontend/src/lib/financial-types.ts](../frontend/src/lib/financial-types.ts) - Types

### Backend Features (Complete)

#### 9 Endpoints Implemented

1. **GET /health** - Health check
2. **GET /api/metrics** - All movements (filterable)
3. **GET /api/metrics/facets** - Available filters + date range
4. **GET /api/metrics/summary** - Aggregated by period (day/week/month)
5. **GET /api/metrics/categories/top** - Top N categories by amount
6. **GET /api/metrics/comparison** - Compare two periods
7. **GET /api/metrics/alerts** - Detect expense anomalies
8. **GET /api/metrics/b2b** - B2B movements only
9. **GET /api/metrics/b2c** - B2C movements only

#### Data Models (Pydantic)
- ✅ FinancialMovement - Core entity
- ✅ MetricsFacets - Filter options
- ✅ MetricsSummaryItem - Period aggregation
- ✅ TopCategoryItem - Category ranking
- ✅ MetricsComparison - Period comparison
- ✅ MetricsAlert - Anomaly detection
- ✅ All with automatic validation

#### Business Logic
- ✅ Mock data generation (seed=42 → 360 deterministic movements)
- ✅ Filtering (by date, category, operation type, business type)
- ✅ Aggregation (by day/week/month)
- ✅ Calculations (net value, profit, percentages)
- ✅ Anomaly detection (threshold-based comparison to historical average)
- ✅ Comparisons (current period vs previous period)

**Files:**
- [backend/app/main.py](../backend/app/main.py) - FastAPI app + CORS
- [backend/app/routes.py](../backend/app/routes.py) - 9 endpoints + logic
- [backend/tests/test_routes.py](../backend/tests/test_routes.py) - 17 tests

### Infrastructure (Complete)

#### Docker Compose
- ✅ Frontend service (Node 24-alpine, npm run dev)
- ✅ Backend service (Python 3.13-slim, uvicorn with debugpy)
- ✅ Port mappings (5173 frontend, 8000 backend, 5678 debugger)
- ✅ Volume mounts for hot-reload
- ✅ Service dependencies (frontend depends_on backend)

#### Documentation
- ✅ README.md (English)
- ✅ README.es.md (Spanish)
- ✅ verification.md (Complete technical verification)
- ✅ .agents/rules/ (Development rules and conventions)

---

## 📈 Development Status by Component

### Backend
| Component | Status | Coverage | Notes |
|-----------|--------|----------|-------|
| Data Generation | ✅ Complete | 100% | seed=42 fully deterministic |
| Filtering Logic | ✅ Complete | 100% | All 4 filter types implemented |
| Endpoints | ✅ Complete | 9/9 | All documented in Swagger |
| Testing | ✅ Complete | 17/17 tests | 100% passing |
| Pydantic Models | ✅ Complete | 7 models | All validated |
| Calculations | ✅ Complete | 100% | Pure functions, well-tested |
| CORS | ✅ Configured | Dev-only | allow_origins=["*"] |

**Last Verified:** 2026-12-05  
**Command to verify:** `pytest backend/tests/test_routes.py -v`

### Frontend
| Component | Status | Coverage | Notes |
|-----------|--------|----------|-------|
| App Component | ✅ Complete | 100% | Fetch on mount, error handling |
| KPI Cards | ✅ Complete | 4 cards | Income, Outcome, Profit, Profit% |
| Charts | ✅ Complete | 2 charts | Line chart + Percent chart |
| Skeleton Loaders | ✅ Complete | All components | Proper loading states |
| Responsive Design | ✅ Complete | Mobile-first | Tailwind grid system |
| Dark Mode | ✅ Complete | Always active | Oklch color model |
| Utilities | ✅ Complete | 100% tested | formatCurrency, formatPercent |
| Types | ✅ Complete | Synchronized | Synced with backend |
| Testing | ✅ Complete | Tests in Vitest | Utility tests only |
| Linting | ✅ Configured | ESLint | TypeScript strict mode |

**Last Verified:** 2026-12-05  
**Command to verify:** `npm run build && npm run lint && npm run test`

---

## 🔧 Configuration Status

### Backend Configuration
```python
# backend/app/routes.py

OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]

OUTCOME_CATEGORIES = ["suppliers", "operational", "administrative", "others"]

# seed=42 (hardcoded in every endpoint)
# 360 movements (30 × 12 months)
# Dates: previous 12 months from today
# CORS: allow_origins=["*"]
```

✅ **Status:** Stable and verified  
⚠️ **To Change:** See [.agents/rules/](../.agents/rules/)

### Frontend Configuration
```typescript
// frontend/src/lib/financial-types.ts

export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'

// MUST stay synchronized with backend types
```

✅ **Status:** Synchronized with backend  
⚠️ **To Change:** Update backend AND frontend together

### Environment Variables
```bash
# Frontend (.env, optional)
VITE_API_BASE_URL=http://localhost:8000  # Only if NOT using Vite proxy

# Backend
# (No environment variables - all hardcoded/defaults)
```

✅ **Status:** Defaults work for local dev + Docker  
⚠️ **Production:** Would need external config system

---

## 📊 Data Model Status

### Mock Data Specification
```
Volume:        360 movements total (30 per month × 12 months)
Seed:          42 (deterministic)
Date Range:    Previous 12 months (months 1-12 of the year)
Movements:     Each has:
               - create_date (ISO 8601)
               - amount (USD, 2 decimals)
               - operation_type ("income" or "outcome")
               - category (5 options)
               - business_type ("B2B" or "B2C")

Income:        ~40-70% probability per month
Income Amount: $800 - $12,000
Outcome Amount: $500 - $9,000
Categories:    income → "sales" (90%) or "others" (10%)
              outcome → "suppliers", "operational", "administrative", "others"
Business Type: B2B 55% / B2C 45%
```

✅ **Verified:** Every test run produces same 360 movements  
✅ **Reproducible:** seed=42 is immutable

---

## 🗂️ File Structure Status

### Backend
```
backend/
├── ✅ Dockerfile           (Python 3.13-slim)
├── ✅ requirements.txt     (7 dependencies)
├── ✅ app/
│   ├── ✅ __init__.py
│   ├── ✅ main.py         (15 lines, CORS setup)
│   └── ✅ routes.py       (400+ lines, 9 endpoints)
└── ✅ tests/
    ├── ✅ conftest.py     (pytest config)
    └── ✅ test_routes.py  (17 tests, 500+ lines)
```

**All files present and verified** ✅

### Frontend
```
frontend/
├── ✅ Dockerfile           (Node 24-alpine)
├── ✅ package.json         (Dependencies verified)
├── ✅ vite.config.ts       (Proxy configured)
├── ✅ tsconfig.json        (Strict mode)
├── ✅ eslint.config.js     (Linting rules)
├── ✅ components.json      (shadcn/ui config)
├── ✅ .env.example         (Optional env vars)
├── ✅ src/
│   ├── ✅ App.tsx          (Main component)
│   ├── ✅ main.tsx         (Entry point)
│   ├── ✅ index.css        (Tailwind + colors)
│   ├── ✅ components/
│   │   ├── ✅ dashboard/   (5 components)
│   │   └── ✅ ui/          (2 components)
│   └── ✅ lib/
│       ├── ✅ financial-types.ts
│       ├── ✅ financial-utils.ts
│       └── ✅ financial-utils.test.ts
└── ✅ public/              (Assets, favicon, etc.)
```

**All files present and verified** ✅

---

## 🚀 Deployment Readiness

### Local Development (✅ Ready)
```bash
docker compose up --build
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

**Status:** ✅ Works perfectly

### GitHub Codespaces (✅ Ready)
```bash
# Automatic forwarding of ports 5173, 8000
# Hot-reload works
# All tests run
```

**Status:** ✅ Works perfectly

### Production (⚠️ Not Ready)

| Aspect | Current | Production Requirement |
|--------|---------|------------------------|
| Database | ❌ None (mock data) | ✅ Needed for persistence |
| Authentication | ❌ None | ✅ Required |
| CORS | ❌ allow_origins=["*"] | ✅ Restrict to known domains |
| HTTPS | ❌ Not configured | ✅ Required for security |
| Environment Variables | ❌ Hardcoded | ✅ External config system |
| Debugger Port | ❌ Exposed 5678 | ✅ Hidden in production |
| Rate Limiting | ❌ None | ✅ Recommended |

**Status:** Development-only, requires significant work for production

---

## 🧪 Testing Status

### Backend Tests
```bash
pytest backend/tests/test_routes.py -v
```

**Result:** ✅ 17/17 PASSING

| Test | Status | Verification |
|------|--------|--------------|
| Health check | ✅ | Endpoint responds |
| Mock data generation | ✅ | 360 movements generated |
| Seed determinism | ✅ | Same data each run |
| Filtering (date range) | ✅ | Respects start_date/end_date |
| Filtering (category) | ✅ | Respects category filter |
| Filtering (operation type) | ✅ | Respects income/outcome |
| Filtering (combinations) | ✅ | Multiple filters work |
| Facets endpoint | ✅ | Returns available options |
| Summary (grouping) | ✅ | Aggregates by period |
| Top categories | ✅ | Ranks by total amount |
| Comparison logic | ✅ | Calculates delta correctly |
| Alerts detection | ✅ | Finds anomalies |
| B2B segmentation | ✅ | Filters B2B only |
| B2C segmentation | ✅ | Filters B2C only |
| Edge cases | ✅ | Handles empty results |

**Last Run:** 2026-12-05  
**Coverage:** High (all endpoints covered)

### Frontend Tests
```bash
npm run test
```

**Result:** ✅ All utility tests passing

| Test | Status |
|------|--------|
| computeKPIs - basic calculation | ✅ |
| computeKPIs - zero income edge case | ✅ |
| formatCurrency - thousands separator | ✅ |
| formatCurrency - no decimals | ✅ |
| formatPercent - 1 decimal place | ✅ |
| computeMonthlyData | ✅ |

**Last Run:** 2026-12-05  
**Coverage:** High for utils, component integration covered via Vitest

### Build & Lint
```bash
npm run build      # TypeScript + Vite bundle
npm run lint       # ESLint
```

**Result:** ✅ Both passing

---

## 🎯 Known Limitations (Intentional)

### Mock Data Only
- ✅ **Intentional:** Simplifies development and testing
- ⚠️ **Limitation:** No persistence between requests
- ⚠️ **Consequence:** Every request regenerates same 360 movements
- 📝 **Future:** Would need database integration

### No Authentication
- ✅ **Intentional:** Focuses on UI/data visualization
- ⚠️ **Limitation:** No user accounts or permissions
- ⚠️ **Consequence:** All endpoints public
- 📝 **Future:** Would need JWT/OAuth integration

### CORS Fully Open
- ✅ **Intentional:** Enables development and Codespaces
- ⚠️ **Limitation:** allow_origins=["*"]
- ⚠️ **Consequence:** Vulnerable in production
- 📝 **Solution:** Restrict in production environment config

### Hardcoded Configuration
- ✅ **Intentional:** Reduces complexity for learning
- ⚠️ **Limitation:** Ports, seed, categories are hardcoded
- ⚠️ **Consequence:** Can't be changed via environment
- 📝 **Solution:** Would need external config system (env vars, .ini files)

---

## 📋 Development Rules Currently Enforced

### By Project
See [.agents/rules/](../.agents/rules/):
- ✅ [general.md](../.agents/rules/general.md) - Project-wide rules
- ✅ [backend.md](../.agents/rules/backend.md) - Backend conventions
- ✅ [frontend.md](../.agents/rules/frontend.md) - Frontend conventions

### Key Constraints
1. ✅ **seed=42 is immutable** - Changing breaks all tests
2. ✅ **Types must stay synchronized** - Backend + Frontend must match
3. ✅ **Pydantic models are validation source** - Backend validates all responses
4. ✅ **Query parameters are optional** - Unless absolutely necessary
5. ✅ **Functions are pure** - No side effects in calculations
6. ✅ **TypeScript strict mode** - No implicit any
7. ✅ **Dark mode always active** - App level className="dark"
8. ✅ **CSS variables for colors** - No hardcoded hex/rgb
9. ✅ **Tests must pass** - Before any commit
10. ✅ **Hot-reload works** - Volume mounts configured

---

## 🔄 Recent Changes & Activity

### Last Verification
- **Date:** 2026-12-05
- **Status:** All systems operational
- **Tests:** 17/17 backend ✅, frontend utils ✅
- **Build:** `npm run build` ✅
- **Lint:** `eslint .` ✅

### Key Files Recently Reviewed
- ✅ docker-compose.yml - Configuration correct
- ✅ backend/requirements.txt - Dependencies current
- ✅ frontend/package.json - Dependencies current
- ✅ verification.md - Comprehensive checks completed
- ✅ .agents/rules/ - Rules documented and enforced

---

## 🎓 Getting Started (Recommended Path)

1. **Understand the Product**
   - Read [projectbrief.md](./projectbrief.md)
   - Understand what the dashboard displays

2. **Learn the Stack**
   - Read [techContext.md](./techContext.md)
   - Know the ports, commands, dependencies

3. **Study the Architecture**
   - Read [systemPatterns.md](./systemPatterns.md)
   - Understand how backend and frontend work

4. **Review Development Rules**
   - Read [.agents/rules/general.md](../.agents/rules/general.md)
   - Read [.agents/rules/backend.md](../.agents/rules/backend.md)
   - Read [.agents/rules/frontend.md](../.agents/rules/frontend.md)

5. **Run Locally**
   ```bash
   docker compose up --build
   # Open http://localhost:5173
   # Inspect http://localhost:8000/docs
   ```

6. **Inspect Code**
   - Start with [frontend/src/App.tsx](../frontend/src/App.tsx)
   - Review [backend/app/routes.py](../backend/app/routes.py)
   - Study tests: [backend/tests/test_routes.py](../backend/tests/test_routes.py)

7. **Run Tests**
   ```bash
   cd backend && pytest tests/test_routes.py -v
   cd ../frontend && npm run test
   ```

---

## ✅ Verification Checklist

Before considering yourself "caught up":

- [ ] Project runs locally: `docker compose up --build`
- [ ] Frontend loads: http://localhost:5173 shows dashboard
- [ ] Backend responds: http://localhost:8000/docs shows Swagger
- [ ] All 17 backend tests pass: `pytest tests/test_routes.py -v`
- [ ] Frontend builds: `npm run build` succeeds
- [ ] Frontend lint passes: `npm run lint` succeeds
- [ ] Can explain the 9 API endpoints
- [ ] Can explain what seed=42 does
- [ ] Can identify all 5 expense categories
- [ ] Know why types must stay synchronized
- [ ] Can explain the 4-state loading pattern
- [ ] Understand hot-reload (volumes in docker-compose.yml)

---

## 📞 Quick Reference

### Commands
```bash
# Start everything
docker compose up --build

# Backend tests
cd backend && pytest tests/test_routes.py -v

# Frontend build
cd frontend && npm run build

# Frontend lint
cd frontend && npm run lint

# Frontend tests
cd frontend && npm run test

# Frontend dev
cd frontend && npm run dev

# View API docs
# (Open http://localhost:8000/docs)
```

### Key Ports
- 5173 - Frontend
- 8000 - Backend API
- 5678 - Debugger

### Key Files
- [backend/app/routes.py](../backend/app/routes.py) - 9 endpoints
- [frontend/src/App.tsx](../frontend/src/App.tsx) - Main component
- [backend/tests/test_routes.py](../backend/tests/test_routes.py) - Tests
- [.agents/rules/](../.agents/rules/) - Development rules

---

**Last Updated:** 2026-12-05  
**Status:** ✅ Stable and Operational  
**Next Steps:** Read [.agents/rules/](../.agents/rules/) before making changes
