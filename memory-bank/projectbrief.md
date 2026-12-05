# 📊 Financial Metrics Dashboard - Project Brief

**Version:** 1.0  
**Last Updated:** 2026-12-05  
**Repository:** `4GeeksAcademy/ai-eng-financial-dashboard-context-project-jesusq`

---

## 🎯 Project Overview

**Financial Metrics Dashboard** is a full-stack web application that visualizes and analyzes business financial metrics. It displays income, outcome, profit, and anomaly detection through interactive charts and KPI cards.

### Primary Objective
Provide business stakeholders with a clear, real-time view of financial movements categorized by:
- **Operation Type:** Income vs. Outcome
- **Business Channel:** B2B vs. B2C
- **Expense Categories:** Suppliers, Operations, Administration, Sales, Others
- **Time Periods:** Daily, Weekly, Monthly analysis

---

## 🏗️ Architecture at a Glance

```
┌─────────────────────────────────────────────────┐
│          Financial Metrics Dashboard            │
├─────────────────────────────────────────────────┤
│                                                 │
│  Frontend (React 19 + TypeScript + Tailwind)   │
│  ┌────────────────────────────────────────┐   │
│  │ http://localhost:5173                 │   │
│  │ - KPI Cards (Income, Outcome, Profit) │   │
│  │ - Income vs Outcome Line Chart        │   │
│  │ - Profit % Trend Chart                │   │
│  │ - Responsive Dark Mode                │   │
│  └────────────────────────────────────────┘   │
│                    │                           │
│         (Vite Proxy /api ↓)                    │
│                    │                           │
│  Backend (FastAPI + Python 3.13)              │
│  ┌────────────────────────────────────────┐   │
│  │ http://localhost:8000                 │   │
│  │ - 9 RESTful Endpoints                 │   │
│  │ - Pydantic Models + Validation        │   │
│  │ - Mock Data Generation (seed=42)      │   │
│  │ - Anomaly Detection Logic             │   │
│  │ - Swagger UI Documentation            │   │
│  └────────────────────────────────────────┘   │
│                                                 │
│  Deployment: Docker Compose (Dev + Staging)   │
└─────────────────────────────────────────────────┘
```

---

## 📋 Key Features

### 1. KPI Cards (Real-time Metrics)
- **Total Income:** Sum of all income movements
- **Total Outcome:** Sum of all expense movements
- **Profit:** Income minus Outcome
- **Profit %:** Percentage of profit relative to income

### 2. Historical Charts (12-month view)
- **Income vs Outcome:** Line chart showing trends
- **Profit %:** Percentage evolution over time

### 3. Filtering & Segmentation
- Filter by date range (start_date, end_date)
- Filter by operation type (income/outcome)
- Filter by business channel (B2B/B2C)
- Filter by expense category (suppliers, sales, operational, etc.)

### 4. Anomaly Detection
- Detects months with unusual expense spikes
- Compares current period against historical average
- Configurable threshold (default: 30% increase)

### 5. Comparative Analysis
- Compare current period vs. previous period
- Calculate delta (absolute and percentage)
- Support for custom date ranges

### 6. Business Intelligence
- Top categories by spending
- Facets (available filters and date ranges)
- B2B vs B2C segmentation
- Monthly/Weekly/Daily aggregation

---

## 🎨 Design & UX

### Theme
- **Dark Mode by Default** (Oklch color model)
- **Responsive Design:** Mobile-first, optimized for all screen sizes
- **Accessibility:** ARIA labels, semantic HTML, contrast-compliant colors

### Color System
Located in [frontend/src/index.css](../frontend/src/index.css):
```
--chart-income:    oklch(0.55 0.2 255)   # Green/Blue
--chart-outcome:   oklch(0.65 0.18 30)   # Orange/Red
--chart-profit:    oklch(0.6 0.15 280)   # Purple/Blue
--background:      oklch(0.13 0.01 240)  # Dark background
--foreground:      oklch(0.94 0.005 240) # Light text
```

### Components
- **Card-based Layout:** Shadcn/ui components (Card, Skeleton)
- **Charts:** Recharts (responsive, interactive)
- **Icons:** Lucide React (consistent, accessible)

---

## 💾 Data Model

### Core Entity: FinancialMovement
```typescript
{
  create_date: string        // ISO 8601 date (YYYY-MM-DD)
  amount: number             // USD, with 2 decimals
  operation_type: "income" | "outcome"
  category: "suppliers" | "sales" | "operational" | "administrative" | "others"
  business_type: "B2B" | "B2C"
}
```

### Source
- **Mock Data:** Generated with deterministic seed (42)
- **Volume:** 360 movements total (30 per month × 12 months)
- **Date Range:** Spans previous 12 months from today
- **Purpose:** Demonstration and testing (no persistence)

---

## 🔄 Data Flow

```
1. Frontend Loads (App.tsx)
   ↓
2. Fetch /api/metrics (all movements, seed=42)
   ↓
3. Backend generates 360 deterministic movements
   ↓
4. Frontend processes:
   - Compute KPIs (sum, profit, %)
   - Compute monthly aggregates
   - Format currency (USD, no decimals)
   ↓
5. Render:
   - KPI Cards with values
   - Charts with monthly trend
   - Load state: Skeleton loaders
   - Error state: User-friendly message
```

---

## 🚀 Deployment Model

### Local Development
```bash
docker compose up --build
```
- Runs both frontend and backend in containers
- Hot-reload enabled for both
- Backend debugger available on port 5678

### Environments
| Environment | Frontend URL | Backend URL | Purpose |
|-------------|-------------|------------|---------|
| Local | localhost:5173 | localhost:8000 | Development |
| Docker | frontend:5173 | backend:8000 | Containerized dev |
| Codespaces | URL forwarded | URL forwarded | Cloud dev |
| Production | External domain | External domain | Requires `.env` setup |

---

## 📌 Important Constraints

### No Database Persistence
- ✅ Mock data only (seed=42)
- ✅ Stateless endpoints
- ⚠️ Every request regenerates data
- ⚠️ No user authentication
- ⚠️ No user accounts

### CORS Configuration
- ✅ CORS fully open: `allow_origins=["*"]`
- ⚠️ Only suitable for development
- ⚠️ Production requires restriction to specific domains

### Type Safety
- ✅ Backend: Pydantic validation
- ✅ Frontend: TypeScript strict mode
- ⚠️ Types MUST stay synchronized between backend and frontend
- ⚠️ Mismatches cause silent errors or crashes

---

## 👥 Stakeholders & Use Cases

### Primary User: Business Analyst
- Views KPI dashboard
- Monitors income vs expense trends
- Identifies anomalies
- Exports reports (future)

### Secondary User: Developer
- Tests new features
- Validates data transformations
- Debugs API endpoints
- Extends functionality

### Technical User: DevOps/Platform Team
- Maintains Docker infrastructure
- Monitors performance
- Manages deployment pipelines
- Handles infrastructure as code

---

## 🔐 Security Posture

### Current (Development Only)
- ✅ No authentication required
- ✅ No sensitive data
- ✅ CORS fully open
- ✅ Debugger exposed (intentional for dev)

### Production Requirements (Future)
- ⚠️ Implement authentication
- ⚠️ Add authorization layer
- ⚠️ Restrict CORS to known domains
- ⚠️ Enable HTTPS/TLS
- ⚠️ Hide debugger port
- ⚠️ Add rate limiting

---

## 📈 Success Metrics

### Technical
- ✅ All 17 backend tests passing
- ✅ All frontend tests passing
- ✅ Build succeeds (npm run build)
- ✅ Linting passes (eslint + typescript)
- ✅ Docker Compose starts cleanly

### User Experience
- ✅ Dashboard loads in <2 seconds
- ✅ Charts responsive on mobile
- ✅ Dark mode readable and pleasant
- ✅ Error messages clear and actionable

### Code Quality
- ✅ TypeScript strict mode
- ✅ No hardcoded values
- ✅ DRY principles followed
- ✅ Tests cover edge cases

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [README.md](../README.md) | Project overview & quick start |
| [README.es.md](../README.es.md) | Spanish version of README |
| [verification.md](../verification.md) | Full technical verification |
| [techContext.md](./techContext.md) | Stack & commands reference |
| [systemPatterns.md](./systemPatterns.md) | Architecture & code patterns |
| [activeContext.md](./activeContext.md) | Current state & status |
| [.agents/rules/](../.agents/rules/) | Development rules & constraints |

---

## 🎓 Learning Path

1. **Understand the Product:** Read this brief
2. **Explore the Stack:** Review [techContext.md](./techContext.md)
3. **Study Architecture:** Read [systemPatterns.md](./systemPatterns.md)
4. **Review Rules:** Check [.agents/rules/general.md](../.agents/rules/general.md)
5. **Run Locally:** `docker compose up --build`
6. **Inspect Code:** Start with [frontend/src/App.tsx](../frontend/src/App.tsx)
7. **Read Tests:** Study [backend/tests/test_routes.py](../backend/tests/test_routes.py)

---

## ✅ Verification Checklist

Before considering this project understood:

- [ ] Can explain what the dashboard displays
- [ ] Can identify all 9 API endpoints
- [ ] Know the seed value and why it matters
- [ ] Understand data flow from frontend to backend
- [ ] Know how to start the project locally
- [ ] Can identify the 5 expense categories
- [ ] Know which colors represent income/outcome
- [ ] Understand why CORS is fully open (and why it's a limitation)

---

**Next Steps:**
1. Review [techContext.md](./techContext.md) for stack details
2. Review [systemPatterns.md](./systemPatterns.md) for architecture patterns
3. Check [.agents/rules/](../.agents/rules/) for development guidelines
4. Start the project: `docker compose up --build`
