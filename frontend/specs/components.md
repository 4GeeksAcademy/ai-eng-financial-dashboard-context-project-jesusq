# Frontend Component Architecture Specification

Based on existing dashboard patterns (`kpi-row`, `kpi-card`, Card component) and strict API types from `api-types.ts` and `param-types.ts`.

---

## 1. FEATURE: Date Range Filter + Facets Reference View

### 1.1 Purpose
Display available date range (min/max), business types (B2B/B2C), operation types (income/outcome), and categories from `/api/metrics/facets`. Act as reference panel and filter control for other features.

**Data source**: `GET /api/metrics/facets` → `FacetsResponse`
**Input**: `DateRangeFilter` (optional start_date, end_date)

### 1.2 Component Hierarchy

```
<FacetsPanel>
  ├─ <CardContainer>
  │  ├─ <CardHeader>
  │  │  └─ Title: "Date Range & References"
  │  ├─ <CardContent>
  │  │  ├─ <DateRangeSection>
  │  │  │  └─ Display: "Available: {min_date} to {max_date}"
  │  │  │  └─ Format: ISO string (YYYY-MM-DD) → Display as "MMM DD, YYYY"
  │  │  │
  │  │  ├─ <BusinessTypeSection>
  │  │  │  └─ Badges/Pills: ["B2B", "B2C"]
  │  │  │  └─ From: response.business_types (OperationType[])
  │  │  │
  │  │  ├─ <OperationTypeSection>
  │  │  │  └─ Badges/Pills: ["income", "outcome"]
  │  │  │  └─ From: response.operation_types (OperationType[])
  │  │  │
  │  │  └─ <CategoriesSection>
  │  │     └─ Grid/List of category names
  │  │     └─ From: response.categories (Category[])
  │  │
  │  └─ <Skeleton> (when loading)
```

### 1.3 Props Interface

```typescript
interface FacetsPanelProps {
  /** Initial date range filter (optional); if not provided, facets loads all data */
  dateFilter?: DateRangeFilter;
  
  /** Loading state from API call */
  loading?: boolean;
  
  /** Error from API call; if present, show error message instead of data */
  error?: string;
  
  /** Callback when date filter changes (optional); allows parent to refetch other features */
  onDateFilterChange?: (filter: DateRangeFilter) => void;
  
  /** Facets response data from API */
  data?: FacetsResponse;
}

/** 
 * Internal state management pattern:
 * - loading: boolean (default: false when mounted, true during fetch)
 * - error: string | null (default: null)
 * - facetsData: FacetsResponse | null (default: null)
 * 
 * Fetch triggered:
 *   1. On component mount
 *   2. When dateFilter prop changes
 *   3. Debounced (500ms) if user interacts with filter controls
 */
```

### 1.4 Data Rendering Details

| Field | Type | Display Format | Notes |
|-------|------|---|---|
| `min_date` | string (YYYY-MM-DD) | "MMM DD, YYYY" | ISO string from backend; parse and format via `toLocaleDateString` |
| `max_date` | string (YYYY-MM-DD) | "MMM DD, YYYY" | ISO string from backend |
| `operation_types` | OperationType[] | Pills: "Income", "Outcome" | Capitalize first letter |
| `business_types` | BusinessType[] | Pills: "B2B", "B2C" | Display as-is |
| `categories` | Category[] | List/Grid | Display: capitalize first letter of each category |

### 1.5 States & Behavior

**Loading State:**
- Render Card with Skeleton placeholders (3 skeleton bars for dates, 2 for types, grid of category skeletons)
- No interaction possible

**Empty State:**
- If `facetsData` exists but `operation_types`, `business_types`, or `categories` arrays are empty:
  - Display "No facets available for current date range"

**Error State:**
- If `error` is set, display centered error message in Card:
  - `<AlertCircle /> "Failed to load facets: {error}"`

**Data State:**
- Render all sections in full detail
- If `onDateFilterChange` callback provided, make date inputs interactive (optional refinement for future)

### 1.6 Decisions

- **Date Format**: Backend returns YYYY-MM-DD; display as "MMM DD, YYYY" (e.g., "Jan 15, 2024")
- **Default Behavior**: Load all available data on mount (no initial filter applied)
- **Reload Trigger**: If parent changes `dateFilter` prop, re-fetch with new parameters
- **Empty Categories**: Treat as valid edge case; show empty state message rather than error

---

## 2. FEATURE: Alerts Table (Anomalies Detection)

### 2.1 Purpose
Display detected anomalies (periods where outcome exceeded baseline by threshold). Table shows period, outcome total, historical baseline, and increase ratio.

**Data source**: `GET /api/metrics/alerts` → `AlertsResponse` (array of `AlertEntry`)
**Input**: `AlertsParams` (threshold, group_by, start_date, end_date, business_type)

### 2.2 Component Hierarchy

```
<AlertsTable>
  ├─ <CardContainer>
  │  ├─ <CardHeader>
  │  │  ├─ Title: "Anomaly Alerts"
  │  │  ├─ Description: "Periods where outcome exceeded baseline by {threshold}%"
  │  │  │
  │  │  └─ <CardAction>
  │  │     ├─ <ThresholdControl>
  │  │     │  └─ Slider or Input: 0–1.0 (displays as percentage)
  │  │     │  └─ Default: 0.3 (30%)
  │  │     │  └─ Change triggers re-fetch
  │  │     │
  │  │     └─ <GroupByControl>
  │  │        └─ Dropdown: ["day", "week", "month"]
  │  │        └─ Default: "month"
  │  │        └─ Change triggers re-fetch
  │  │
  │  ├─ <CardContent>
  │  │  ├─ <Table>
  │  │  │  ├─ Columns:
  │  │  │  │  ├─ Period: string (formatted based on group_by)
  │  │  │  │  ├─ Outcome Total: currency (USD, 0 decimals)
  │  │  │  │  ├─ Baseline Avg: currency (USD, 0 decimals)
  │  │  │  │  └─ Increase %: percentage (1 decimal)
  │  │  │  │
  │  │  │  └─ Rows: AlertEntry[] sorted by period (ascending)
  │  │  │
  │  │  └─ <Skeleton> (when loading)
  │  │
  │  └─ Empty/Error states
```

### 2.3 Props Interface

```typescript
interface AlertsTableProps {
  /**
   * Initial query parameters for alerts fetch.
   * threshold: anomaly detection threshold (0–1.0, default 0.3)
   * group_by: time granularity (default "month")
   * start_date, end_date: optional date range filter
   * business_type: optional filter to B2B or B2C
   */
  params: AlertsParams;
  
  /** Loading state from API call */
  loading?: boolean;
  
  /** Error from API call */
  error?: string;
  
  /** Callback when params change (threshold, group_by, etc.) */
  onParamsChange: (params: AlertsParams) => void;
  
  /** Alerts data from API */
  data?: AlertsResponse;
}

/**
 * Internal state management:
 * - params: AlertsParams (track current threshold, group_by, filters)
 * - loading: boolean
 * - error: string | null
 * - alerts: AlertEntry[] | null
 * 
 * Fetch triggered:
 *   1. On component mount
 *   2. When params prop changes
 *   3. When threshold/group_by controls change (debounced 500ms)
 * 
 * Side effect: Call onParamsChange(newParams) when user changes controls
 */
```

### 2.4 Data Rendering Details

| Field | Type | Display Format | Notes |
|-------|------|---|---|
| `period` | string | Varies by group_by | day: "MMM DD, YYYY"; week: "2024-W01 (Jan 1–7)"; month: "MMM YYYY" |
| `outcome_total` | number | Currency | `formatCurrency(value)` → "$1,234" (USD, 0 decimals) |
| `baseline_average` | number | Currency | `formatCurrency(value)` → "$1,234" |
| `increase_ratio` | number | Percentage | `(ratio * 100).toFixed(1) + '%'` → "45.3%" |

**Period Parsing Logic:**
- If `period` = "2024-01-15" (day): Display "Jan 15, 2024"
- If `period` = "2024-W02" (week): Display "2024-W02 (Jan 8–14, 2024)"
- If `period` = "2024-01" (month): Display "Jan 2024"

### 2.5 States & Behavior

**Loading State:**
- Render Card with table skeleton (header + 3–5 skeleton rows)
- Controls disabled

**Empty State:**
- If `alerts.length === 0`:
  - Message: "No anomalies detected with current threshold ({threshold}%). Adjust threshold or date range."

**Error State:**
- Display centered error message:
  - `<AlertCircle /> "Failed to load alerts: {error}"`

**Data State:**
- Render table with all alerts sorted by period (ascending)
- Controls enabled, allow real-time parameter updates
- Highlight rows conditionally if `increase_ratio > threshold` (optional visual feedback)

### 2.6 Decisions

- **Default Threshold**: 0.3 (30% increase) — explicit backend default from routes.py:319
- **Default Group By**: "month" — most common financial reporting granularity
- **Table Sort**: Period ascending (chronological order)
- **Increase Ratio Null Handling**: Backend sets `delta_pct` to null if `previous_period === 0`; display "—" for null
- **Control Updates**: Debounce threshold/group_by changes 500ms to avoid excessive API calls
- **Decimal Precision**: Currency (0 decimals), percentage (1 decimal), ratio as-is

---

## 3. FEATURE: Top Categories Comparison Table (B2B vs B2C)

### 3.1 Purpose
Display top N spending/revenue categories, comparable across B2B and B2C. Allows filtering by operation type (income/outcome) and limits results.

**Data source**: `GET /api/metrics/categories/top` → `TopCategoriesResponse` (array of `CategoryEntry`)
**Input**: `TopCategoriesParams` (operation_type, limit, start_date, end_date, business_type)

### 3.2 Component Hierarchy

```
<TopCategoriesTable>
  ├─ <CardContainer>
  │  ├─ <CardHeader>
  │  │  ├─ Title: "Top Categories"
  │  │  ├─ Description: "By {operation_type} amount"
  │  │  │
  │  │  └─ <CardAction>
  │  │     ├─ <OperationTypeControl>
  │  │     │  └─ Toggle/Radio: ["income", "outcome"]
  │  │     │  └─ Default: "outcome"
  │  │     │  └─ Change triggers re-fetch
  │  │     │
  │  │     └─ <LimitControl>
  │  │        └─ Dropdown or Slider: 1–20 items
  │  │        └─ Default: 5
  │  │        └─ Change triggers re-fetch
  │  │
  │  ├─ <CardContent>
  │  │  ├─ <Table>
  │  │  │  ├─ Columns:
  │  │  │  │  ├─ Category: string (capitalized)
  │  │  │  │  ├─ Type: "income" | "outcome" badge
  │  │  │  │  ├─ Total Amount: currency (USD, 0 decimals)
  │  │  │  │  └─ [Optional] B2B Amount: currency (if business_type filter allows)
  │  │  │  │
  │  │  │  └─ Rows: CategoryEntry[] sorted by total_amount (descending)
  │  │  │
  │  │  └─ <Skeleton> (when loading)
  │  │
  │  └─ Empty/Error states
```

### 3.3 Props Interface

```typescript
interface TopCategoriesTableProps {
  /**
   * Query parameters for top categories fetch.
   * operation_type: "income" | "outcome" (default "outcome")
   * limit: 1–20 items (default 5)
   * start_date, end_date: optional date range filter
   * business_type: optional filter to B2B or B2C
   */
  params: TopCategoriesParams;
  
  /** Loading state from API call */
  loading?: boolean;
  
  /** Error from API call */
  error?: string;
  
  /** Callback when params change (operation_type, limit, etc.) */
  onParamsChange: (params: TopCategoriesParams) => void;
  
  /** Top categories data from API */
  data?: TopCategoriesResponse;
}

/**
 * Internal state management:
 * - params: TopCategoriesParams
 * - loading: boolean
 * - error: string | null
 * - categories: CategoryEntry[] | null
 * 
 * Fetch triggered:
 *   1. On component mount
 *   2. When params prop changes
 *   3. When operation_type/limit controls change (immediately, no debounce)
 * 
 * Side effect: Call onParamsChange(newParams) when user changes controls
 */
```

### 3.4 Data Rendering Details

| Field | Type | Display Format | Notes |
|-------|------|---|---|
| `category` | Category | String | Capitalize: "Suppliers", "Sales", "Operational", "Administrative", "Others" |
| `operation_type` | OperationType | Badge | "Income" or "Outcome"; color-coded |
| `total_amount` | number | Currency | `formatCurrency(value)` → "$1,234" (USD, 0 decimals) |

**Table Column Logic:**
- Always show: Category, Operation Type, Total Amount
- If `business_type` filter is active (B2B or B2C specifically): Show only that type's data
- If `business_type` is not set (null): Show totals across all business types

### 3.5 States & Behavior

**Loading State:**
- Render Card with table skeleton (header + 5 skeleton rows matching limit default)
- Controls disabled

**Empty State:**
- If `categories.length === 0`:
  - Message: "No categories available for {operation_type} in selected date range."

**Error State:**
- Display centered error message:
  - `<AlertCircle /> "Failed to load categories: {error}"`

**Data State:**
- Render table sorted by `total_amount` (descending) — backend already sorts
- Controls enabled, allow real-time parameter updates
- Display exactly `limit` rows (or fewer if fewer categories exist)

### 3.6 Decisions

- **Default Operation Type**: "outcome" (most relevant for cost analysis)
- **Default Limit**: 5 items (backend: min=1, max=20)
- **Table Sort**: Total amount descending (highest spending/revenue first) — backend provides this
- **Category Name Capitalization**: Transform "suppliers" → "Suppliers" at render time
- **Business Type Column**: Only add if `business_type` filter is set; otherwise show aggregated totals
- **Control Updates**: No debounce for operation_type/limit (immediate re-fetch)
- **Decimal Precision**: Currency only (0 decimals)

---

## 4. INTEGRATION & SHARED PATTERNS

### 4.1 Fetch Strategy

All three features follow the same pattern:

```typescript
async function fetchData<T>(endpoint: string, params: URLSearchParams): Promise<T> {
  try {
    const response = await fetch(`${endpoint}?${params}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json() as T;
  } catch (error) {
    throw new Error(`Failed to fetch: ${error instanceof Error ? error.message : 'Unknown'}`);
  }
}
```

### 4.2 Error Handling

- Catch all fetch errors; display user-friendly message in Card
- Never let API errors crash component; always show Card with error state
- Include error details in console (for debugging) but generic message in UI

### 4.3 Skeleton Pattern

All loading states use `<Skeleton>` component (exists in codebase):
- FacetsPanel: 3 date skeletons + 2 type pills + 5 category skeletons
- AlertsTable: Table header + 5 row skeletons
- TopCategoriesTable: Table header + 5 row skeletons

### 4.4 Formatting Utilities (Existing)

Reuse from `frontend/src/lib/financial-utils.ts`:

```typescript
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
```

For dates, add utility:

```typescript
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", { 
    month: "short", 
    day: "numeric", 
    year: "numeric" 
  });
}

export function formatPeriod(period: string, groupBy: GroupBy): string {
  if (groupBy === "day") {
    return formatDate(period); // "Jan 15, 2024"
  } else if (groupBy === "week") {
    // period = "2024-W02"; extract week number and compute date range
    const [year, week] = period.split("-W").map(Number);
    const jan4 = new Date(year, 0, 4);
    const dayDiff = jan4.getDay() - 1; // Monday = 0
    const weekStart = new Date(jan4);
    weekStart.setDate(weekStart.getDate() - dayDiff + (week - 1) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    return `${period} (${formatDate(weekStart.toISOString().split('T')[0])}–${formatDate(weekEnd.toISOString().split('T')[0])})`;
  } else if (groupBy === "month") {
    // period = "2024-01"
    const [year, month] = period.split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric"
    });
  }
  return period;
}
```

### 4.5 URL Parameter Building

```typescript
function buildParams(params: AlertsParams | TopCategoriesParams | DateRangeFilter): URLSearchParams {
  const q = new URLSearchParams();
  if (params.start_date) q.append('start_date', params.start_date);
  if (params.end_date) q.append('end_date', params.end_date);
  if ('threshold' in params && params.threshold !== undefined) {
    q.append('threshold', params.threshold.toString());
  }
  if ('group_by' in params && params.group_by) {
    q.append('group_by', params.group_by);
  }
  if ('operation_type' in params && params.operation_type) {
    q.append('operation_type', params.operation_type);
  }
  if ('limit' in params && params.limit !== undefined) {
    q.append('limit', params.limit.toString());
  }
  if ('business_type' in params && params.business_type) {
    q.append('business_type', params.business_type);
  }
  return q;
}
```

### 4.6 Card Component Wrapper

All three features wrap content in existing `Card` component:

```typescript
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from '@/components/ui/card'

// FacetsPanel
<Card>
  <CardHeader>
    <CardTitle>Date Range & References</CardTitle>
  </CardHeader>
  <CardContent>
    {/* content */}
  </CardContent>
</Card>

// AlertsTable, TopCategoriesTable follow same structure
```

---

## 5. DEPENDENCIES & IMPORTS

Each component imports from:

```typescript
// API types
import type { FacetsResponse, AlertsResponse, TopCategoriesResponse, AlertEntry, CategoryEntry } from '@/specs/api-types';
import type { DateRangeFilter, AlertsParams, TopCategoriesParams } from '@/specs/param-types';

// UI components
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';

// Utilities
import { formatCurrency, formatPercent } from '@/lib/financial-utils';
import { formatDate, formatPeriod } from '@/lib/financial-utils'; // to be added
```

---

## 6. TESTING CONSIDERATIONS

### Unit Test Scope (Per Feature)

1. **Props Validation**: Ensure component accepts required props and type-checks
2. **Loading State**: Verify Skeleton renders when loading=true
3. **Empty State**: Verify message displays when data is empty
4. **Error State**: Verify error message displays when error prop is set
5. **Data Rendering**: Verify correct data values and formatting in table/grid
6. **Control Changes**: Verify onParamsChange callback fired with correct new params
7. **Data Parsing**: For periods/dates, verify correct formatting based on groupBy

### Integration Test Scope

1. **Fetch Behavior**: Component successfully calls API endpoint with correct params
2. **Error Recovery**: API error triggers error state; retrying works
3. **Param Synchronization**: Parent changes params prop → component re-fetches → data updates
4. **Control Interaction**: User changes threshold/limit → onParamsChange fires → parent updates → component re-fetches

---

## 7. ARCHITECTURAL DECISIONS SUMMARY

| Decision | Value | Rationale |
|----------|-------|-----------|
| Threshold default | 0.3 (30%) | Backend default; common anomaly sensitivity |
| Limit default | 5 items | Balance between information density and usability |
| Group By default | "month" | Financial reporting standard |
| Operation Type default | "outcome" | Cost analysis priority |
| Currency format | USD, 0 decimals | Financial convention |
| Percentage decimals | 1 decimal | Sufficient precision for anomaly ratios |
| Date format display | "MMM DD, YYYY" | User-friendly, unambiguous |
| Period parsing | Varies by groupBy | Provides context-specific clarity |
| Table sort | Ascending/Descending per feature | Alerts: chronological; Categories: by amount |
| Debounce threshold control | 500ms | Balance responsiveness and API load |
| Debounce limit/group_by | None (immediate) | User expects immediate update |
| Null delta_pct display | "—" (em dash) | Standard convention for missing numeric data |
| Empty state message | Descriptive, context-aware | Guides user to adjust filters |
| Error message | Generic + console details | Privacy and usability |

---

## 8. NEXT IMPLEMENTATION STEPS

1. Create `frontend/src/components/dashboard/facets-panel.tsx` implementing FacetsPanelProps
2. Create `frontend/src/components/dashboard/alerts-table.tsx` implementing AlertsTableProps
3. Create `frontend/src/components/dashboard/top-categories-table.tsx` implementing TopCategoriesTableProps
4. Add date/period formatting utilities to `frontend/src/lib/financial-utils.ts`
5. Add param building utility to `frontend/src/lib/api-utils.ts` (new)
6. Integrate three components into main Dashboard page
7. Wire up state management (useState/useCallback for params, loading, error)
8. Add error boundary around feature cards for robustness
9. Test with real API data and edge cases (empty results, null fields, date boundaries)
