# 🛠️ Tech Context - Stack, Ports & Commands

**Version:** 1.0  
**Last Updated:** 2026-12-05  
**Based on:** verification.md, docker-compose.yml, Dockerfiles, package.json, requirements.txt

---

## 🌐 Network & Ports Reference

### External Access (from host machine)

| Service | URL | Port | Purpose | Status |
|---------|-----|------|---------|--------|
| **Frontend** | http://localhost:5173 | 5173 | React dev server + Vite | ✅ Hot-reload enabled |
| **Backend API** | http://localhost:8000 | 8000 | FastAPI + Uvicorn | ✅ Hot-reload enabled |
| **API Docs** | http://localhost:8000/docs | 8000 | Swagger UI (interactive) | ✅ Automatic |
| **Backend Debugger** | localhost:5678 | 5678 | Python debugpy (VSCode remote debug) | ✅ Internal only |

### Internal Docker Network (service-to-service)

| Connection | URL | Purpose | Verification |
|-----------|-----|---------|--------------|
| Frontend → Backend | http://backend:8000 | API proxy for /api routes | [vite.config.ts:11-15](../frontend/vite.config.ts) |
| Client → Frontend | http://frontend:5173 | Via depends_on | [docker-compose.yml:7-8](../docker-compose.yml) |

---

## 🐳 Docker Services

### Frontend Service

**Container Details:**
```yaml
Service Name: frontend
Image: node:24-alpine
Build Context: ./frontend/
Port Mapping: 5173:5173 (host:container)
Entry Point: npm run dev -- --host 0.0.0.0 --port 5173
```

**Volumes:**
- `./frontend:/app` - Code (live sync, hot-reload)
- `/app/node_modules` - Cached dependencies

**Dependencies:** `backend` (waits for backend to be healthy)

**Verification:** ✅ [docker-compose.yml:1-9](../docker-compose.yml), [frontend/Dockerfile](../frontend/Dockerfile)

### Backend Service

**Container Details:**
```yaml
Service Name: backend
Image: python:3.13-slim
Build Context: ./backend/
Port Mappings: 
  - 8000:8000 (HTTP API)
  - 5678:5678 (Debugger)
Entry Point: python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Volumes:**
- `./backend:/app` - Code (live sync, hot-reload)

**Dependencies:** None

**Verification:** ✅ [docker-compose.yml:11-15](../docker-compose.yml), [backend/Dockerfile](../backend/Dockerfile)

---

## 📦 Frontend Stack

### Runtime & Build

| Technology | Version | Purpose | File |
|-----------|---------|---------|------|
| **Node.js** | 24-alpine | Runtime in Docker | Dockerfile |
| **npm** | bundled | Package manager | package.json |
| **Vite** | 8.0.4 | Dev server + build tool | package.json:34 |
| **React** | 19.2.4 | UI framework | package.json:14 |
| **TypeScript** | ~6.0.2 | Type safety | package.json:35 |

**Verification:** ✅ [frontend/package.json](../frontend/package.json)

### UI Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| **React-DOM** | 19.2.4 | Virtual DOM rendering |
| **Tailwind CSS** | 4.2.2 | Utility-first styling |
| **Tailwind Vite Plugin** | 4.2.2 | Vite integration |
| **Recharts** | 3.8.1 | React charting library |
| **Lucide React** | 1.8.0 | Icon library |
| **clsx** | 2.1.1 | Conditional className helper |
| **tailwind-merge** | 3.5.0 | Tailwind class merging (cn utility) |
| **class-variance-authority** | 0.7.1 | Component variant patterns |

**Verification:** ✅ [frontend/package.json lines 13-19](../frontend/package.json)

### Developer Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **TypeScript** | ~6.0.2 | Type checking |
| **ESLint** | 9.39.4 | Code linting |
| **Vitest** | 4.1.4 | Unit testing |
| **@vitest/coverage-v8** | 4.1.4 | Coverage reports |
| **@vitejs/plugin-react** | 6.0.1 | React Fast Refresh |
| **autoprefixer** | 10.4.27 | CSS vendor prefixes |
| **postcss** | 8.5.9 | CSS transformations |

**Verification:** ✅ [frontend/package.json lines 24-40](../frontend/package.json)

### Scripts

```bash
npm run dev              # Start dev server (Vite) on :5173
npm run build            # TypeScript compile + Vite bundle
npm run lint             # Run ESLint
npm run preview          # Preview production build locally
npm run test             # Run Vitest (single run)
npm run test:watch       # Run Vitest in watch mode
npm run test:coverage    # Run Vitest with coverage report
```

**Verification:** ✅ [frontend/package.json lines 5-11](../frontend/package.json)

### Configuration Files

| File | Purpose | Key Settings |
|------|---------|--------------|
| [vite.config.ts](../frontend/vite.config.ts) | Vite configuration | Proxy to backend, React plugin, Tailwind, alias @ → ./src |
| [tsconfig.json](../frontend/tsconfig.json) | TypeScript strict mode | target: ES2020, strict: true |
| [eslint.config.js](../frontend/eslint.config.js) | Linting rules | ESLint + TypeScript rules |
| [.env.example](../frontend/.env.example) | Environment template | VITE_API_BASE_URL (optional) |
| [components.json](../frontend/components.json) | Shadcn/ui config | Component aliases |

---

## 🐍 Backend Stack

### Runtime & Framework

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Python** | 3.13-slim | Runtime in Docker |
| **FastAPI** | latest | Web framework |
| **Uvicorn** | with [standard] | ASGI server |
| **debugpy** | latest | Python debugger (VSCode remote debug) |

**Verification:** ✅ [backend/Dockerfile:1-11](../backend/Dockerfile), [requirements.txt:1-3](../backend/requirements.txt)

### Testing & Quality

| Tool | Version | Purpose |
|------|---------|---------|
| **pytest** | latest | Test framework |
| **pytest-cov** | latest | Coverage reports |
| **httpx** | latest | HTTP client for tests |

**Verification:** ✅ [backend/requirements.txt:4-6](../backend/requirements.txt)

### Project Structure

```
backend/
├── Dockerfile          # Build instructions (Python 3.13-slim)
├── requirements.txt    # Python dependencies
├── app/
│   ├── __init__.py
│   ├── main.py        # FastAPI app setup + CORS middleware
│   └── routes.py      # 9 endpoints, Pydantic models, business logic
└── tests/
    ├── conftest.py    # pytest configuration
    └── test_routes.py # 17 test cases
```

**Verification:** ✅ [backend/](../backend)

### Scripts

```bash
# (Run from backend/ directory)

# Development - with debugger on 5678
python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Testing
pytest tests/test_routes.py -v         # Run all tests with verbose output
pytest tests/test_routes.py -k test_name  # Run specific test
pytest tests/test_routes.py --cov      # Run with coverage report

# No production build (not needed - FastAPI is dynamic)
```

**Verification:** ✅ [backend/Dockerfile line 11](../backend/Dockerfile)

### Configuration

| Aspect | Setting | Location |
|--------|---------|----------|
| **Port** | 8000 | Hardcoded in Dockerfile CMD |
| **Host** | 0.0.0.0 | Accessible from outside container |
| **Reload** | Enabled | --reload flag on uvicorn |
| **CORS** | allow_origins=["*"] | [app/main.py:8-12](../backend/app/main.py) |
| **API Title** | "Financial Metrics API" | [app/main.py:6](../backend/app/main.py) |

---

## 🌍 Environment Variables

### Frontend (.env)

**Optional** - only needed if targeting non-default backend:

```bash
# Copy from .env.example if needed
VITE_API_BASE_URL=http://localhost:8000
```

**Purpose:** Override API endpoint (default is empty string, uses Vite proxy)

**Usage in Code:**
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ""
```

**Verification:** ✅ [frontend/.env.example](../frontend/.env.example), [App.tsx:12](../frontend/src/App.tsx)

### Backend

**No environment variables** - all configuration is hardcoded/defaults.

---

## 🔄 Data Flow & API Integration

### Frontend API Calls

```typescript
// File: frontend/src/App.tsx

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ""  // Empty string uses proxy

async function fetchFinancialData(): Promise<FinancialMovement[]> {
  const response = await fetch(`${API_BASE_URL}/api/metrics`)
  if (!response.ok) {
    throw new Error(`Failed to fetch: ${response.status}`)
  }
  return response.json()
}
```

**Flow:**
1. Browser requests `/api/metrics`
2. Vite proxy intercepts (configured in vite.config.ts)
3. Redirects to `http://backend:8000/api/metrics` (inside Docker)
4. Backend returns JSON array of FinancialMovement

**Verification:** ✅ [App.tsx:12-19](../frontend/src/App.tsx), [vite.config.ts:10-15](../frontend/vite.config.ts)

---

## 🔌 API Endpoints Reference

**Base URL:** `http://localhost:8000` or `http://backend:8000` (Docker)

### Complete Endpoint List

| Method | Endpoint | Query Params | Returns |
|--------|----------|--------------|---------|
| GET | /health | - | {status: "ok"} |
| GET | /api/metrics | start_date?, end_date?, category?, operation_type? | FinancialMovement[] |
| GET | /api/metrics/facets | - | MetricsFacets |
| GET | /api/metrics/summary | group_by?, start_date?, end_date?, category?, operation_type?, business_type? | MetricsSummaryItem[] |
| GET | /api/metrics/categories/top | operation_type?, limit?, start_date?, end_date?, business_type? | TopCategoryItem[] |
| GET | /api/metrics/comparison | start_date*, end_date*, business_type? | MetricsComparison |
| GET | /api/metrics/alerts | threshold?, group_by?, start_date?, end_date?, business_type? | MetricsAlert[] |
| GET | /api/metrics/b2b | start_date?, end_date?, category?, operation_type? | FinancialMovement[] |
| GET | /api/metrics/b2c | start_date?, end_date?, category?, operation_type? | FinancialMovement[] |

*Note: `*` = required, `?` = optional*

**Verification:** ✅ [backend/app/routes.py:243-392](../backend/app/routes.py)

---

## 🔐 Key Configuration Values

### Critical Values (Do Not Change Without Review)

| Value | Usage | Current | Reason | File |
|-------|-------|---------|--------|------|
| seed=42 | Mock data generation | 42 | Deterministic for tests | routes.py:164-181 |
| 360 movements | Total mock records | 360 (30×12) | 12 months × 30/month | routes.py:171-173 |
| Backend URL | Vite proxy target | http://backend:8000 | Docker service name | vite.config.ts:11-14 |
| Frontend port | Vite listen | 5173 | Hardcoded | docker-compose.yml:4 |
| Backend port | Uvicorn listen | 8000 | Hardcoded | docker-compose.yml:12 |
| Debugger port | Python debugpy | 5678 | Hardcoded | docker-compose.yml:13 |

**Verification:** ✅ [verification.md](../verification.md)

---

## 📊 Data Model Reference

### TypeScript Types (Frontend)

Located: [frontend/src/lib/financial-types.ts](../frontend/src/lib/financial-types.ts)

```typescript
export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'

export interface FinancialMovement {
  create_date: string        // ISO 8601 date
  amount: number             // USD with 2 decimals
  operation_type: OperationType
  category: Category
  business_type: BusinessType
}

export interface KPIMetrics {
  totalIncome: number
  totalOutcome: number
  profit: number
  profitPercent: number
}

export interface MonthlyDataPoint {
  month: string              // Format: "2025-01"
  income: number
  outcome: number
  profitPercent: number
}
```

### Python Models (Backend)

Located: [backend/app/routes.py:10-73](../backend/app/routes.py)

```python
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]

class FinancialMovement(BaseModel):
    create_date: date        # Date object (not string)
    amount: float            # With 2 decimals
    operation_type: OperationType
    category: Category
    business_type: BusinessType

# 7 more model classes for responses...
```

---

## 🚀 Quick Start Commands

### Option 1: Docker Compose (Recommended)
```bash
cd /workspaces/ai-eng-financial-dashboard-context-project-jesusq
docker compose up --build
# Wait for "Uvicorn running on..." and "Local: http://..."
# Then visit http://localhost:5173
```

### Option 2: Frontend Only (Local Node)
```bash
cd frontend
npm install
npm run dev
# Backend must be running separately on :8000
```

### Option 3: Backend Only (Local Python)
```bash
cd backend
pip install -r requirements.txt
python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Testing
```bash
# Backend tests (17 tests)
cd backend && pytest tests/test_routes.py -v

# Frontend tests (Vitest)
cd frontend && npm run test
```

### Build for Production
```bash
# Frontend
cd frontend && npm run build  # Outputs to dist/

# Backend
# (No build needed - FastAPI runs directly)
```

---

## 📋 Checklist: Tech Context Understanding

Before proceeding with development:

- [ ] Know the 3 main ports (5173, 8000, 5678)
- [ ] Understand Vite proxy to backend:8000
- [ ] Can explain why seed=42 is critical
- [ ] Know all 9 API endpoints
- [ ] Understand data types on both sides
- [ ] Can run `docker compose up --build` successfully
- [ ] Can explain the volume mounts for hot-reload
- [ ] Know how to run backend tests
- [ ] Know how to run frontend tests
- [ ] Understand CORS is fully open (dev-only)

---

**Related Documentation:**
- [projectbrief.md](./projectbrief.md) - Product overview
- [systemPatterns.md](./systemPatterns.md) - Architecture & patterns
- [activeContext.md](./activeContext.md) - Current state
- [.agents/rules/backend.md](../.agents/rules/backend.md) - Backend conventions
- [.agents/rules/frontend.md](../.agents/rules/frontend.md) - Frontend conventions
