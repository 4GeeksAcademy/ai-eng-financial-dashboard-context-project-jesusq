# 🧠 Memory Bank - Project Knowledge Base

**Version:** 1.0  
**Last Updated:** 2026-12-05  
**Repository:** `4GeeksAcademy/ai-eng-financial-dashboard-context-project-jesusq`

---

## 📚 Documentation Overview

This directory contains comprehensive, verified documentation about the Financial Metrics Dashboard project. All information is **extracted from actual repository files** and verified against real code, not invented.

### Quick Navigation

| Document | Purpose | Audience | Read Time |
|----------|---------|----------|-----------|
| **[projectbrief.md](./projectbrief.md)** | Product vision, features, design | Product & Business | 10 min |
| **[techContext.md](./techContext.md)** | Stack, ports, commands, dependencies | Developers | 15 min |
| **[systemPatterns.md](./systemPatterns.md)** | Architecture, design patterns, code organization | Senior Developers | 20 min |
| **[activeContext.md](./activeContext.md)** | Current state, test status, known limitations | All Team Members | 15 min |

---

## 🚀 Start Here (5-Minute Overview)

### For Quick Learners

1. **What is this project?**
   - Financial metrics dashboard: displays income, outcome, profit, and anomalies
   - Built with React (frontend) + FastAPI (backend)
   - Runs in Docker with hot-reload

2. **How do I run it?**
   ```bash
   docker compose up --build
   # Frontend: http://localhost:5173
   # Backend: http://localhost:8000
   ```

3. **Are tests passing?**
   - ✅ 17/17 backend tests: PASSING
   - ✅ Frontend utility tests: PASSING
   - ✅ Lint: PASSING
   - ✅ Build: PASSING

4. **What are the main files?**
   - Frontend: `frontend/src/App.tsx` (main component)
   - Backend: `backend/app/routes.py` (9 endpoints)
   - Tests: `backend/tests/test_routes.py` (17 test cases)

5. **What's the critical rule?**
   - ⚠️ **seed=42** is deterministic and immutable
   - ⚠️ Types must stay synchronized between backend and frontend
   - ✅ See [.agents/rules/](../.agents/rules/) for complete guidelines

---

## 📖 Document Details

### 1. **projectbrief.md** - The Product Story

**What it covers:**
- Product overview and primary objectives
- Architecture diagram (text format)
- Key features (KPIs, charts, filters, anomaly detection)
- Design system (dark mode, colors, components)
- Data model (FinancialMovement structure)
- Use cases and stakeholders
- Security posture
- Success metrics

**When to read:**
- ✅ First thing for new team members
- ✅ Before designing new features
- ✅ To understand business requirements
- ✅ To explain the product to non-technical stakeholders

**Key Takeaways:**
- Dashboard displays 12-month financial trends
- 360 mock movements generated per request (seed=42)
- 5 expense categories, 2 business types
- Income vs outcome segmentation
- Anomaly detection threshold-based

---

### 2. **techContext.md** - The Technical Foundation

**What it covers:**
- Network topology (ports, URLs, internal Docker network)
- Docker services (frontend: node:24-alpine, backend: python:3.13-slim)
- Complete dependency lists (npm packages, pip packages)
- All npm scripts and their purposes
- Backend API endpoints (9 endpoints, query parameters, responses)
- Environment variables (optional VITE_API_BASE_URL)
- Data model reference (types, enumerations)
- Quick start commands (3 options: compose, frontend-only, backend-only)

**When to read:**
- ✅ Before setting up development environment
- ✅ When troubleshooting connection issues
- ✅ When adding new dependencies
- ✅ To understand what commands do what
- ✅ For API documentation (all 9 endpoints listed)

**Key Takeaways:**
- 3 main ports: 5173 (frontend), 8000 (backend), 5678 (debugger)
- Vite proxy redirects /api to http://backend:8000
- All endpoints support optional query parameters
- 7 Pydantic models for type validation
- 360 movements: 30 per month × 12 months

---

### 3. **systemPatterns.md** - The Architecture Blueprint

**What it covers:**
- Architectural principles (stateless, type-safe, composable)
- Backend architecture (directory structure, core files)
- Data generation pattern (seed-based determinism)
- Filter composition (how filters work together)
- Pure function pattern (calculations)
- Frontend architecture (components, utils, styling)
- Component pattern (TypeScript props, loading states)
- Styling pattern (CSS variables + Tailwind)
- Type synchronization challenges and solutions
- Testing strategy (pytest vs Vitest)
- Hot-reload architecture

**When to read:**
- ✅ Before writing any code
- ✅ When adding new endpoints or components
- ✅ To understand why things are structured certain ways
- ✅ To follow established patterns correctly
- ✅ When debugging unexpected behavior

**Key Takeaways:**
- Seed=42 creates reproducible 360 movements
- Filters are composable and safe (no SQL injection)
- Pure functions throughout (calculations are side-effect free)
- 4-state loading pattern: loading → error → empty → success
- CSS variables via Tailwind for theming
- Type synchronization handled via shared git repo + tests

---

### 4. **activeContext.md** - The Current Status Report

**What it covers:**
- Project health status (✅ STABLE)
- What's currently built (all features, all endpoints)
- Component status by component (complete/tested)
- Configuration status (backend + frontend)
- Data model specification (360 movements, structure)
- File structure status (all files verified present)
- Deployment readiness (local ✅, codespaces ✅, production ⚠️)
- Testing status (17/17 backend ✅)
- Known limitations (intentional design decisions)
- Development rules being enforced
- Recommended learning path
- Quick reference (commands, ports, files)

**When to read:**
- ✅ Every morning (status check)
- ✅ Before starting development session
- ✅ When onboarding new team members
- ✅ To understand what's not built yet
- ✅ To know production readiness gaps

**Key Takeaways:**
- All 9 endpoints working, all tests passing
- Production NOT ready (no auth, mock data, open CORS)
- Development environment fully functional
- Seed=42, 360 movements, 5 categories, 2 business types
- Must follow .agents/rules/ for any changes

---

## 🔄 Document Relationships

```
projectbrief.md (WHAT)
        ↓
   "I want to understand the product"
        ↓
   Read: Business requirements, features, design

        ↓
        
techContext.md (HOW - Technically)
        ↓
   "I need to work with the code"
        ↓
   Read: Ports, commands, dependencies, endpoints

        ↓
        
systemPatterns.md (HOW - Architecturally)
        ↓
   "I need to write correct code"
        ↓
   Read: Patterns, structures, design decisions

        ↓
        
activeContext.md (WHERE ARE WE NOW)
        ↓
   "I need to know current status"
        ↓
   Read: What's done, what's missing, what's broken
```

---

## 🎓 Learning Paths

### Path 1: Product Manager
1. Read [projectbrief.md](./projectbrief.md)
2. Skim [activeContext.md](./activeContext.md) for status
3. Done - you understand the product

### Path 2: Frontend Developer
1. Read [projectbrief.md](./projectbrief.md) - understand the product
2. Read [techContext.md](./techContext.md) - know the stack
3. Read [systemPatterns.md](./systemPatterns.md) - understand patterns
4. Run `docker compose up --build`
5. Study [frontend/src/App.tsx](../frontend/src/App.tsx)
6. Run `npm run test` to see utilities
7. Review [.agents/rules/frontend.md](../.agents/rules/frontend.md)

### Path 3: Backend Developer
1. Read [projectbrief.md](./projectbrief.md) - understand the product
2. Read [techContext.md](./techContext.md) - know the stack
3. Read [systemPatterns.md](./systemPatterns.md) - understand patterns
4. Run `docker compose up --build`
5. Study [backend/app/routes.py](../backend/app/routes.py)
6. Run `pytest backend/tests/test_routes.py -v`
7. Review [.agents/rules/backend.md](../.agents/rules/backend.md)

### Path 4: Full-Stack Developer
1. Follow both Frontend + Backend paths
2. Additional: Understand type synchronization (see systemPatterns.md)
3. Additional: Review Vite proxy configuration (techContext.md)

### Path 5: DevOps/Infrastructure
1. Read [techContext.md](./techContext.md) - stack overview
2. Study [docker-compose.yml](../docker-compose.yml)
3. Study [frontend/Dockerfile](../frontend/Dockerfile)
4. Study [backend/Dockerfile](../backend/Dockerfile)
5. Review [verification.md](../verification.md)
6. Review [.agents/rules/general.md](../.agents/rules/general.md)

---

## 🔍 Fact Reference

### Critical Numbers
- **360** - Total mock movements (30 × 12 months)
- **42** - The seed value (immutable!)
- **9** - Number of API endpoints
- **17** - Number of backend tests
- **7** - Number of Pydantic models
- **5** - Expense categories (suppliers, sales, operational, administrative, others)
- **2** - Business types (B2B, B2C)
- **2** - Operation types (income, outcome)
- **4** - KPI metrics (income, outcome, profit, profit%)

### Critical Ports
- **5173** - Frontend (Vite dev server)
- **8000** - Backend API (Uvicorn)
- **5678** - Python debugger (debugpy, internal only)

### Critical Files (DO NOT DELETE)
- `backend/app/routes.py` - All endpoints + models
- `frontend/src/App.tsx` - Main component
- `docker-compose.yml` - Service orchestration
- `.agents/rules/` - Development guidelines

### Critical Commands
```bash
docker compose up --build                   # Start everything
pytest backend/tests/test_routes.py -v      # Backend tests
npm run build && npm run lint               # Frontend checks
npm run test                                # Frontend tests
```

---

## ⚠️ Critical Rules (Don't Break These!)

1. ✅ **seed=42 is immutable**
   - Used in every endpoint
   - Breaks all tests if changed
   - Makes data deterministic

2. ✅ **Types must stay synchronized**
   - Backend (Pydantic): routes.py:10-16
   - Frontend (TypeScript): financial-types.ts
   - Mismatch causes silent errors

3. ✅ **Query parameters are optional**
   - Unless absolutely necessary
   - Defaults should be provided
   - User-friendly API design

4. ✅ **Functions are pure**
   - No global state mutations
   - No side effects
   - Deterministic output

5. ✅ **Tests must pass**
   - Before any commit
   - 17 backend tests
   - Frontend utility tests

6. ✅ **Endpoints generate fresh data**
   - No caching across requests
   - No persistence
   - Every call regenerates 360 movements

7. ✅ **TypeScript strict mode**
   - No implicit `any`
   - Compile errors matter
   - Build must succeed

---

## 🤔 Common Questions

**Q: Why seed=42?**
A: Provides deterministic, reproducible mock data for testing. Same seed always produces same 360 movements.

**Q: Can I change the port numbers?**
A: Not recommended. Would require updates to 5+ files (Dockerfile, docker-compose.yml, vite.config.ts, documentation). See techContext.md.

**Q: Why is CORS fully open?**
A: Development-only configuration. Makes local/Codespaces development easier. Never for production.

**Q: Why no database?**
A: Intentional design. Simplifies learning project. Focus on UI/API without persistence complexity.

**Q: How do I add a new API endpoint?**
A: See systemPatterns.md "Filter Composition Pattern" and backend.md rules.

**Q: How do I add a new expense category?**
A: Update 3 places: backend routes.py, frontend financial-types.ts, and tests. See general.md rule #9.

**Q: Why TypeScript strict mode?**
A: Catches errors at compile-time. Better DX. Prevents silent bugs.

**Q: How does the proxy work?**
A: Vite proxy in vite.config.ts redirects /api calls to http://backend:8000. See techContext.md.

---

## ✅ Verification Steps

Before each work session, verify:

```bash
# 1. Project starts
docker compose up --build
# Wait for "Uvicorn running" and "Local: http://localhost:5173"

# 2. Frontend responds
curl http://localhost:5173
# Should get HTML response

# 3. Backend responds
curl http://localhost:8000/health
# Should get {"status":"ok"}

# 4. Tests pass
cd backend && pytest tests/test_routes.py -v
cd ../frontend && npm run test

# 5. Build succeeds
npm run build
npm run lint
```

---

## 📋 Checklists

### New Developer Onboarding
- [ ] Read projectbrief.md
- [ ] Read techContext.md
- [ ] Read systemPatterns.md
- [ ] Read activeContext.md
- [ ] Read all .agents/rules/ files
- [ ] Run `docker compose up --build`
- [ ] Verify frontend loads (http://localhost:5173)
- [ ] Verify backend responds (http://localhost:8000/docs)
- [ ] Run all tests
- [ ] Ask questions!

### Before Starting Development
- [ ] All tests passing
- [ ] Project runs locally
- [ ] Reviewed relevant rule file (backend.md or frontend.md)
- [ ] Understand impact of your changes
- [ ] Know which file needs to change

### Before Committing
- [ ] New tests (or updated existing)
- [ ] All tests passing
- [ ] Linting passes
- [ ] Build succeeds
- [ ] No hardcoded values
- [ ] Code follows patterns in systemPatterns.md
- [ ] Type synchronization (if touching types)

---

## 🔗 External References

| Resource | Location | Use |
|----------|----------|-----|
| **Verification Report** | [verification.md](../verification.md) | Deep technical dive |
| **Development Rules** | [.agents/rules/](../.agents/rules/) | Guidelines for changes |
| **README** | [README.md](../README.md) | Project overview (GitHub) |
| **Backend Code** | [backend/](../backend/) | Source code inspection |
| **Frontend Code** | [frontend/](../frontend/) | Source code inspection |

---

## 📞 Quick Links

**To run the project:**
```bash
docker compose up --build
```

**To run tests:**
```bash
# Backend
cd backend && pytest tests/test_routes.py -v

# Frontend
cd frontend && npm run test
```

**To view API docs:**
http://localhost:8000/docs (after `docker compose up`)

**To view dashboard:**
http://localhost:5173 (after `docker compose up`)

**To study patterns:**
See [systemPatterns.md](./systemPatterns.md)

**To follow rules:**
See [.agents/rules/](../.agents/rules/)

---

## 📝 Notes for AI Agents

If you're an AI agent working on this project:

1. **Always start here** - Read this memory bank first
2. **Follow the rules** - See [.agents/rules/](../.agents/rules/)
3. **Don't invent** - Only document what actually exists
4. **Verify everything** - Run tests after changes
5. **Update memory bank** - Keep docs current as code evolves
6. **Ask for clarification** - Better to ask than assume

---

## 🎯 Success Metrics

You understand the project when you can:

- [ ] Explain the product in 2 minutes (product brief)
- [ ] List all 9 API endpoints from memory (techContext)
- [ ] Explain why seed=42 matters (systemPatterns)
- [ ] Name all 5 expense categories (projectbrief)
- [ ] Describe the 4-state loading pattern (systemPatterns)
- [ ] Run all tests successfully (activeContext)
- [ ] Explain type synchronization challenges (systemPatterns)
- [ ] Know when to follow which rule (from .agents/rules/)
- [ ] Understand the Vite proxy setup (techContext)
- [ ] Know the deployment gaps (activeContext)

---

**Last Updated:** 2026-12-05  
**Maintained By:** Copilot Agent  
**Status:** ✅ Accurate and Current  
**Next Update:** When significant architecture changes occur

---

**Welcome to the Financial Metrics Dashboard project! 🚀**

Start with [projectbrief.md](./projectbrief.md) if you're new here.
