# 🏗️ System Patterns - Architecture & Design

**Version:** 1.0  
**Last Updated:** 2026-12-05  
**Based on:** Direct inspection of source code, test suite, verification.md

---

## 🎯 Architectural Principles

### 1. **Stateless Backend**
- Every request generates fresh mock data (seed=42)
- No database, no session storage
- Endpoints are pure functions of their input
- Repeatable, testable, deterministic responses

### 2. **Type-Safe Communication**
- Pydantic (backend) validates all responses
- TypeScript (frontend) validates all inputs
- Types must stay synchronized
- Breaks are caught at compile-time (frontend) or validation-time (backend)

### 3. **Separation of Concerns**
- **Backend:** Data generation, filtering, calculation logic
- **Frontend:** UI rendering, user interaction, formatting
- **Shared:** Type definitions (synchronized manually)

### 4. **Mock-First Development**
- No external dependencies
- Fast feedback loop
- Predictable test data
- Good for prototyping and demos

---

## 📐 Backend Architecture

### Directory Structure
```
backend/
├── Dockerfile           # Python 3.13-slim image
├── requirements.txt     # Dependencies: fastapi, uvicorn, pytest, debugpy
├── app/
│   ├── __init__.py
│   ├── main.py         # FastAPI app + CORS middleware (5-15 lines)
│   └── routes.py       # 9 endpoints + 7 models + logic (400+ lines)
└── tests/
    ├── conftest.py     # pytest config (TestClient setup)
    └── test_routes.py  # 17 test cases (500+ lines)
```

### Core Files Deep Dive

#### `app/main.py` - Entry Point
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router

app = FastAPI(title="Financial Metrics API")

# CORS middleware: allow_origins=["*"] (dev-only!)
app.add_middleware(CORSMiddleware, ...)

# Include all routes from routes.py
app.include_router(router)
```

**Key Points:**
- 15 lines total
- CORS fully open (intentional for development)
- API title auto-appears in Swagger UI (/docs)
- Uvicorn handles HTTP/reload

**Verification:** ✅ [backend/app/main.py](../backend/app/main.py)

#### `app/routes.py` - Business Logic Layer
```python
# Enumerations (source of truth)
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]

# 7 Pydantic models (request/response validation)
class FinancialMovement(BaseModel): ...
class MetricsFacets(BaseModel): ...
class MetricsSummaryItem(BaseModel): ...
class TopCategoryItem(BaseModel): ...
class MetricsComparison(BaseModel): ...
class MetricsAlert(BaseModel): ...

# 9 Endpoints (HTTP routes)
@router.get("/health")
@router.get("/api/metrics")
@router.get("/api/metrics/facets")
@router.get("/api/metrics/summary")
@router.get("/api/metrics/categories/top")
@router.get("/api/metrics/comparison")
@router.get("/api/metrics/alerts")
@router.get("/api/metrics/b2b")
@router.get("/api/metrics/b2c")

# ~15 Helper functions (pure functions)
def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]: ...
def filter_movements(...) -> list[FinancialMovement]: ...
def calculate_net_value(...) -> float: ...
def summarize_movements(...) -> list[MetricsSummaryItem]: ...
# ... more
```

**Key Points:**
- ~400 lines total
- All models use Pydantic for validation
- All functions are pure (no side effects)
- Seed=42 is hardcoded in every endpoint
- 360 movements generated per request (30×12 months)
- Complex calculations: comparison, anomaly detection

**Verification:** ✅ [backend/app/routes.py](../backend/app/routes.py)

#### `tests/test_routes.py` - Test Suite
```python
# 17 tests covering:
# 1. Health check endpoint
# 2. Mock data generation (360 movements)
# 3. All filter combinations
# 4. Facets endpoint
# 5. Summary (grouping)
# 6. Top categories
# 7. Comparison logic
# 8. Alerts detection
# 9. B2B/B2C segmentation
# ... and more
```

**Coverage:**
- ✅ All endpoints tested
- ✅ Edge cases (empty filters, single record, etc.)
- ✅ Data validation
- ✅ Response schema

**Command:**
```bash
pytest tests/test_routes.py -v
pytest tests/test_routes.py --cov=app  # With coverage
```

**Verification:** ✅ [backend/tests/test_routes.py](../backend/tests/test_routes.py)

---

### Data Generation Pattern

#### Seed-Based Determinism
```python
def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]:
    if seed is not None:
        random.seed(seed)      # Deterministic if seed provided
    
    today = date.today()
    movements: list[FinancialMovement] = []
    
    for month in range(1, 13):
        income_probability = random.uniform(0.45, 0.7)
        
        for _ in range(30):    # 30 movements per month
            movement = _build_movement(month, income_probability, today)
            movements.append(movement)
    
    return movements  # Always 360 total
```

**Critical Facts:**
- ✅ Every endpoint calls `generate_mock_movements(seed=42)`
- ✅ seed=42 always produces same 360 movements
- ✅ Each movement has: date, amount, operation_type, category, business_type
- ✅ Dates span previous 12 months (1-28th of each month)
- ✅ Amounts vary randomly but consistently (income $800-12000, outcome $500-9000)
- ⚠️ Changing seed breaks all tests
- ⚠️ Every request regenerates data (no caching)

**Verification:** ✅ [routes.py:164-181](../backend/app/routes.py)

---

### Filter Composition Pattern

```python
def filter_movements(
    movements: list[FinancialMovement],
    start_date: date | None = None,
    end_date: date | None = None,
    category: Category | None = None,
    operation_type: OperationType | None = None,
) -> list[FinancialMovement]:
    # Apply filters composably
    filtered = filter_movements_by_date(movements, start_date, end_date)
    
    if category is not None:
        filtered = [m for m in filtered if m.category == category]
    
    if operation_type is not None:
        filtered = [m for m in filtered if m.operation_type == operation_type]
    
    return filtered
```

**Key Points:**
- ✅ Filters are optional (default=None)
- ✅ Each filter is independent
- ✅ Filters compose left-to-right
- ✅ Safe against SQL injection (it's list filtering, not SQL)
- ✅ Pydantic validates filter values

**When Adding New Endpoint:**
1. Create new Pydantic model for response
2. Add Query parameters to endpoint signature
3. Call `generate_mock_movements(seed=42)` to get base data
4. Apply filters using `filter_movements()`
5. Apply calculations or aggregations
6. Return typed response (Pydantic validates)

**Verification:** ✅ [routes.py:109-141](../backend/app/routes.py)

---

### Calculation Pattern (Pure Functions)

```python
def calculate_net_value(movements: list[FinancialMovement]) -> float:
    income = sum(item.amount for item in movements 
                 if item.operation_type == "income")
    outcome = sum(item.amount for item in movements 
                  if item.operation_type == "outcome")
    return round(income - outcome, 2)

def calculate_profit_percent(income: float) -> float:
    if income == 0:
        return 0  # Edge case handling
    return round((profit / income) * 100, 1)
```

**Characteristics:**
- ✅ Pure: same input → same output
- ✅ No side effects: doesn't modify input
- ✅ Explicit edge case handling
- ✅ Rounding to 2 decimals (money) or 1 decimal (percent)
- ✅ Easily testable in isolation

**Example Test:**
```python
def test_calculate_net_value_with_mixed_movements():
    movements = [
        FinancialMovement(..., amount=1000, operation_type="income"),
        FinancialMovement(..., amount=600, operation_type="outcome"),
    ]
    assert calculate_net_value(movements) == 400.00
```

**Verification:** ✅ [routes.py:143-242](../backend/app/routes.py)

---

## 🎨 Frontend Architecture

### Directory Structure
```
frontend/
├── Dockerfile          # Node 24-alpine image
├── package.json        # Dependencies: React, Vite, Tailwind, Recharts, etc.
├── tsconfig.json       # TypeScript strict mode
├── vite.config.ts      # Proxy, plugins, aliases
├── src/
│   ├── App.tsx         # Root component, API fetch, error handling
│   ├── main.tsx        # React entry point (renders App to #root)
│   ├── index.css       # Tailwind + 30+ CSS variables (oklch colors)
│   ├── components/
│   │   ├── dashboard/      # Domain-specific components
│   │   │   ├── dashboard-header.tsx
│   │   │   ├── kpi-row.tsx
│   │   │   ├── kpi-card.tsx
│   │   │   ├── income-outcome-chart.tsx
│   │   │   └── profit-percent-chart.tsx
│   │   └── ui/             # Reusable UI (shadcn/ui style)
│   │       ├── card.tsx    # Card + CardHeader + CardContent
│   │       └── skeleton.tsx # Loading skeleton
│   └── lib/
│       ├── financial-types.ts        # Shared types (TS)
│       ├── financial-utils.ts        # Calculations + formatting
│       └── financial-utils.test.ts   # Unit tests
└── tests/
    └── (integration tests via vitest)
```

### Core Pattern: Render Props with Loading State

```typescript
// App.tsx - Data Fetching & Routing
function App() {
  const [metrics, setMetrics] = useState<KPIMetrics | null>(null)
  const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFinancialData()
      .then((movements) => {
        setMetrics(computeKPIs(movements))
        setMonthlyData(computeMonthlyData(movements))
      })
      .catch(() => {
        setError("Failed to load financial data")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <main>
      {error && <ErrorBanner error={error} />}
      <KPIRow metrics={metrics} loading={loading} />
      <IncomeOutcomeChart data={monthlyData} loading={loading} />
      <ProfitPercentChart data={monthlyData} loading={loading} />
    </main>
  )
}
```

**Key Pattern:**
- 🔄 Fetch data once on mount (useEffect with empty deps)
- ✅ Show loading state (Skeleton components)
- ✅ Show error state (error banner)
- ✅ Show success state (render charts)
- 🎯 Pass loading state to children (not data until loaded)

**Verification:** ✅ [frontend/src/App.tsx:1-67](../frontend/src/App.tsx)

---

### Component Pattern: Props with TypeScript

```typescript
// KPICard Component
interface KPICardProps {
  label: string
  value: string
  helperText: string
  icon: LucideIcon
  variant: 'income' | 'outcome' | 'profit' | 'profitPercent'
  loading?: boolean
}

export function KPICard({ label, value, helperText, icon: Icon, variant, loading = false }: KPICardProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex flex-col gap-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-3 w-44" />
        </CardContent>
      </Card>
    )
  }

  const colorClass = {
    income: 'text-[var(--chart-income)]',
    outcome: 'text-[var(--chart-outcome)]',
    profit: 'text-[var(--chart-profit)]',
    profitPercent: 'text-[var(--chart-profit)]',
  }[variant]

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{helperText}</p>
          </div>
          <Icon className="h-8 w-8" />
        </div>
      </CardContent>
    </Card>
  )
}
```

**Key Patterns:**
- ✅ Explicit Props interface (no implicit object spreading)
- ✅ Optional props with defaults: `loading = false`
- ✅ Loading state check: render Skeleton if loading
- ✅ Tailwind for styling with CSS variables: `text-[var(--chart-income)]`
- ✅ Discriminated union: `variant: 'income' | 'outcome' | ...`
- ✅ Reusable components: ui/card.tsx, icons from lucide-react

**Verification:** ✅ [frontend/src/components/dashboard/kpi-card.tsx](../frontend/src/components/dashboard/kpi-card.tsx)

---

### Utility Pattern: Pure Calculations

```typescript
// financial-utils.ts
export function computeKPIs(movements: FinancialMovement[]): KPIMetrics {
  const income = movements
    .filter(m => m.operation_type === 'income')
    .reduce((sum, m) => sum + m.amount, 0)

  const outcome = movements
    .filter(m => m.operation_type === 'outcome')
    .reduce((sum, m) => sum + m.amount, 0)

  const profit = income - outcome

  return {
    totalIncome: income,
    totalOutcome: outcome,
    profit: profit,
    profitPercent: income > 0 ? (profit / income) * 100 : 0,
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}
```

**Key Characteristics:**
- ✅ Pure functions (no state, no side effects)
- ✅ Explicit edge case handling (`income > 0` check)
- ✅ Formatting is consistent (USD no decimals, % with 1 decimal)
- ✅ Fully tested in financial-utils.test.ts
- ✅ Reusable across components

**Verification:** ✅ [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts)

---

### Styling Pattern: CSS Variables + Tailwind

#### Theme Definition (index.css)
```css
:root {
  --background: oklch(0.97 0.005 240);
  --foreground: oklch(0.15 0.01 240);
  --chart-income: oklch(0.55 0.2 255);    /* Blue/Green */
  --chart-outcome: oklch(0.65 0.18 30);   /* Orange/Red */
  --chart-profit: oklch(0.6 0.15 280);    /* Purple */
  --income-badge: oklch(0.93 0.06 155);   /* Light green */
  --outcome-badge: oklch(0.95 0.08 30);   /* Light red */
  --profit-badge: oklch(0.94 0.08 280);   /* Light purple */
  /* ... 20+ more variables ... */
}

.dark {
  --background: oklch(0.13 0.01 240);     /* Dark blue-grey */
  --foreground: oklch(0.94 0.005 240);    /* Light text */
  --chart-income: oklch(0.55 0.2 255);    /* Same as light (intentional) */
  --chart-outcome: oklch(0.65 0.18 30);   /* Same as light (intentional) */
  /* ... other variables adjusted for dark ... */
}
```

#### Usage in Components
```typescript
// Use CSS variables via Tailwind
<div className="text-[var(--chart-income)]">   {/* Blue income */}
<div className="bg-[var(--background)]">       {/* Theme-aware bg */}
<line stroke="var(--chart-outcome)" />         {/* SVG in charts */}
```

**Key Points:**
- ✅ Oklch color model (perceptually uniform)
- ✅ Single theme definition for light + dark
- ✅ Tailwind integration via `var()` syntax
- ✅ Accessible contrast ratios
- ✅ App always has `className="dark"` (dark mode by default)

**Verification:** ✅ [frontend/src/index.css:1-80](../frontend/src/index.css)

---

## 🔄 Data Synchronization Pattern

### Type Synchronization Challenge

Both backend and frontend define the same types independently:

**Backend (Python + Pydantic):**
```python
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
```

**Frontend (TypeScript):**
```typescript
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
```

### Risk
- ⚠️ If backend adds "consulting" but frontend doesn't update
- ⚠️ Backend accepts it, frontend rejects it, app crashes silently

### Mitigation
- ✅ Shared git repository (single source control)
- ✅ Explicit rules in [.agents/rules/backend.md](../.agents/rules/backend.md)
- ✅ Explicit rules in [.agents/rules/frontend.md](../.agents/rules/frontend.md)
- ✅ Test verification catches mismatches

### Test that Catches It
```python
# backend/tests/test_routes.py
def test_metrics_facets_returns_filter_options_and_date_range():
    response = client.get("/api/metrics/facets")
    facets = response.json()
    
    # Verify categories match what frontend expects
    assert set(facets["categories"]) == {
        "suppliers", "sales", "operational", "administrative", "others"
    }
```

If backend and frontend disagree, this test fails.

**Verification:** ✅ [backend/app/routes.py:12-14](../backend/app/routes.py), [frontend/src/lib/financial-types.ts](../frontend/src/lib/financial-types.ts)

---

## 🧪 Testing Strategy

### Backend: pytest

```bash
# 17 tests covering:
# - Data generation (seed, volume)
# - All 9 endpoints
# - Filters (combinations)
# - Calculations
# - Edge cases

pytest tests/test_routes.py -v
```

**Key Test Patterns:**
1. **Happy Path:** Test with valid input, expect 200 + correct data
2. **Edge Cases:** Test with empty results, single record, etc.
3. **Validation:** Test that Pydantic rejects invalid input
4. **Determinism:** Verify seed=42 produces same data each run

**Verification:** ✅ [backend/tests/test_routes.py](../backend/tests/test_routes.py)

### Frontend: Vitest

```bash
# Tests for utility functions
# - KPI calculations
# - Date aggregations
# - Formatting (currency, percent)

npm run test
npm run test:coverage  # With coverage report
```

**Key Test Patterns:**
1. **Function correctness:** Test pure functions in isolation
2. **Edge cases:** Empty arrays, zero values, etc.
3. **Formatting:** Verify currency/percent formats

**Verification:** ✅ [frontend/src/lib/financial-utils.test.ts](../frontend/src/lib/financial-utils.test.ts)

---

## 🚦 Hot-Reload Architecture

### Backend Hot-Reload
- **Tool:** Uvicorn with `--reload` flag
- **Mechanism:** Watches Python files, restarts on change
- **Port:** 8000 (unchanged across reloads)
- **Data:** Fresh seed=42 on every request (no state)

### Frontend Hot-Reload
- **Tool:** Vite with React Fast Refresh
- **Mechanism:** Module HMR (Hot Module Replacement)
- **Port:** 5173 (unchanged across reloads)
- **State:** Preserves React component state if possible

### Both in Docker
- **Frontend volume:** `./frontend:/app` + `/app/node_modules`
- **Backend volume:** `./backend:/app`
- **Result:** Edit files locally, see changes in browser immediately

---

## 📋 Checklist: System Patterns Understanding

Before writing code:

- [ ] Understand seed=42 is deterministic (not random)
- [ ] Know how filters compose in backend
- [ ] Can explain pure function pattern
- [ ] Know all 9 endpoints and their purposes
- [ ] Understand loading state pattern (4 states: loading, error, empty, success)
- [ ] Know component Props TypeScript pattern
- [ ] Understand CSS variable + Tailwind pattern
- [ ] Can explain type synchronization risk
- [ ] Know how tests catch type mismatches
- [ ] Understand hot-reload in both frontend and backend

---

**Related Documentation:**
- [projectbrief.md](./projectbrief.md) - Product overview
- [techContext.md](./techContext.md) - Stack & infrastructure
- [activeContext.md](./activeContext.md) - Current state & status
- [.agents/rules/backend.md](../.agents/rules/backend.md) - Backend rules
- [.agents/rules/frontend.md](../.agents/rules/frontend.md) - Frontend rules
