# Frontend Specifications: Complete Data Contract

**Version 1.0** | Last Updated: 2025-12-05

This document serves as a complete, authoritative contract for three frontend features:
1. **Date Range Filter + Facets Reference View**
2. **Alerts Table (Anomalies)**
3. **Top Categories Comparison Table (B2B vs B2C)**

Each section is self-contained and specifies exact endpoints, request types, response types, parameter constraints, and concrete UI behavior for edge cases.

---

## Table of Contents

- [Feature 1: Facets + Date Range Reference](#feature-1-facets--date-range-reference)
- [Feature 2: Alerts Table](#feature-2-alerts-table)
- [Feature 3: Top Categories Table](#feature-3-top-categories-table)
- [Type References](#type-references)
- [Common Patterns](#common-patterns)

---

# FEATURE 1: Facets + Date Range Reference

**Purpose:** Display available date range, operation types, business types, and categories from the dataset. Act as a reference panel and filter control.

## 1.1 Endpoint

```
GET /api/metrics/facets
```

### Location in Backend
- **File:** `backend/app/routes.py`
- **Lines:** 236-239
- **Handler:** `def get_metrics_facets() -> MetricsFacets`

### HTTP Method & Status
- **Method:** GET
- **Success Status:** 200 OK
- **No query parameters accepted**

## 1.2 Request Type

**Interface:** `FacetsParams` (defined in `frontend/specs/param-types.ts`)

```typescript
export type FacetsParams = Record<string, never>  // No parameters
```

**URL Examples:**
```
GET /api/metrics/facets
GET /api/metrics/facets?  (trailing ? is acceptable, no params)
```

## 1.3 Response Type

**Interface:** `FacetsResponse` (defined in `frontend/specs/api-types.ts`)

```typescript
export interface FacetsResponse {
  operation_types: OperationType[]  // ["income", "outcome"] or subset
  business_types: BusinessType[]    // ["B2B", "B2C"] or subset
  categories: Category[]             // sorted list of available categories
  min_date: string                   // "YYYY-MM-DD"
  max_date: string                   // "YYYY-MM-DD"
}
```

### Field Details

| Field | Type | Format | Valid Values | Constraints | Example |
|-------|------|--------|--------------|-------------|---------|
| `operation_types` | `OperationType[]` | Array | "income", "outcome" | Contains types present in dataset; sorted alphabetically | `["income", "outcome"]` |
| `business_types` | `BusinessType[]` | Array | "B2B", "B2C" | Contains types present in dataset; sorted alphabetically | `["B2B", "B2C"]` |
| `categories` | `Category[]` | Array | "suppliers", "sales", "operational", "administrative", "others" | Sorted alphabetically; only includes categories with data | `["administrative", "operational", "others", "sales", "suppliers"]` |
| `min_date` | `string` | "YYYY-MM-DD" | ISO 8601 date | Earliest transaction date in dataset | `"2024-01-02"` |
| `max_date` | `string` | "YYYY-MM-DD" | ISO 8601 date | Latest transaction date in dataset; always >= min_date | `"2024-12-28"` |

### Field Constraints

- `operation_types` and `business_types` are **always non-empty** (dataset always has data)
- `categories` is **always non-empty** (dataset always has transactions)
- `min_date` <= `max_date` (always satisfied by backend logic)
- All dates are ISO 8601 strings, never `Date` objects
- No null values in this response

## 1.4 Concrete Edge Cases & UI Behavior

### Edge Case 1: Single Day of Data
**Precondition:** Dataset contains transactions only on one date

**Backend Returns:**
```json
{
  "operation_types": ["income", "outcome"],
  "business_types": ["B2B", "B2C"],
  "categories": ["administrative", "others", "sales", "suppliers"],
  "min_date": "2024-06-15",
  "max_date": "2024-06-15"
}
```

**UI Must Display:**
- Text: "Available: Jun 15, 2024 to Jun 15, 2024"
- Badges: "Income", "Outcome" (capitalized)
- Badges: "B2B", "B2C" (as-is)
- Grid/List: "Administrative", "Others", "Sales", "Suppliers" (capitalized)
- No error message; treat as valid edge case

### Edge Case 2: Only One Category or Business Type
**Precondition:** Dataset filtered to show only B2B transactions in one category

**Backend Returns:**
```json
{
  "operation_types": ["income", "outcome"],
  "business_types": ["B2B"],
  "categories": ["sales"],
  "min_date": "2024-01-01",
  "max_date": "2024-12-31"
}
```

**UI Must Display:**
- Date range: "Available: Jan 1, 2024 to Dec 31, 2024"
- Single badge "B2B" under Business Types section
- Single item "Sales" under Categories section
- All sections render (no hidden/disabled sections)

---

# FEATURE 2: Alerts Table

**Purpose:** Detect and display periods where outcome (expenses) exceeded historical baseline by a user-defined threshold.

## 2.1 Endpoint

```
GET /api/metrics/alerts
```

### Location in Backend
- **File:** `backend/app/routes.py`
- **Lines:** 318-335
- **Handler:** `def get_metrics_alerts(threshold, group_by, start_date, end_date, business_type) -> list[MetricsAlert]`

### HTTP Method & Status
- **Method:** GET
- **Success Status:** 200 OK
- **Response:** JSON array

## 2.2 Request Type

**Interface:** `AlertsParams` (defined in `frontend/specs/param-types.ts`)

```typescript
export interface AlertsParams extends DateRangeFilter {
  threshold?: number      // Default: 0.3
  group_by?: GroupBy      // Default: "month"
  business_type?: BusinessType
}
```

### Query Parameter Details

| Parameter | Type | Required | Default | Valid Values | Constraints | Format | Example |
|-----------|------|----------|---------|--------------|-------------|--------|---------|
| `threshold` | number | No | 0.3 | 0 to ∞ | >= 0 (no maximum) | Decimal | 0.3, 0.5, 1.0, 2.5 |
| `group_by` | string | No | "month" | "day", "week", "month" | Enum only | Literal | "month" |
| `start_date` | string | No | null | "YYYY-MM-DD" | ISO 8601 | "YYYY-MM-DD" | "2024-01-01" |
| `end_date` | string | No | null | "YYYY-MM-DD" | ISO 8601, >= start_date if both provided | "YYYY-MM-DD" | "2024-12-31" |
| `business_type` | string | No | null | "B2B", "B2C" | Enum only | Literal | "B2B" |

### URL Examples

```
GET /api/metrics/alerts
  → Uses defaults: threshold=0.3, group_by="month", no date filter

GET /api/metrics/alerts?threshold=0.5&group_by=month
  → Threshold 50%, monthly grouping, no date filter

GET /api/metrics/alerts?group_by=day&start_date=2024-01-01&end_date=2024-01-31
  → Daily alerts for January 2024, threshold=0.3 (default)

GET /api/metrics/alerts?threshold=0.2&business_type=B2B&group_by=week
  → 20% threshold, B2B only, weekly grouping

GET /api/metrics/alerts?start_date=2024-06-01&end_date=2024-06-30&business_type=B2C
  → June 2024, B2C only, monthly grouping (default)
```

## 2.3 Response Type

**Interface:** `AlertsResponse` (defined in `frontend/specs/api-types.ts`)

```typescript
export type AlertsResponse = AlertEntry[]

export interface AlertEntry {
  period: string           // "YYYY-MM" or "YYYY-Www" or "YYYY-MM-DD"
  outcome_total: number    // Total expenses for period
  baseline_average: number // Historical average for comparison
  increase_ratio: number   // (outcome_total - baseline_average) / baseline_average
}
```

### Field Details

| Field | Type | Format | Constraints | Example |
|-------|------|--------|------------|---------|
| `period` | string | Varies by `group_by` param | Determined by backend | "2024-06", "2024-W26", "2024-06-15" |
| `outcome_total` | number | Float, 2 decimals | >= 0 | 33500.5 |
| `baseline_average` | number | Float, 2 decimals | >= 0 | 30000.0 |
| `increase_ratio` | number | Float, 4 decimals | Can be negative if outcome < baseline | 0.1167 (11.67% above), -0.1 (-10% below) |

### Response Characteristics

- **Array Order:** Sorted chronologically by period (ascending)
- **Empty Response:** Empty array `[]` if no anomalies match the threshold
- **Period Format Mapping:**
  - `group_by: "day"` → `period: "YYYY-MM-DD"` (e.g., "2024-06-15")
  - `group_by: "week"` → `period: "YYYY-Www"` (e.g., "2024-W26", where W26 = week 26)
  - `group_by: "month"` → `period: "YYYY-MM"` (e.g., "2024-06")

## 2.4 Concrete Edge Cases & UI Behavior

### Edge Case 1: No Anomalies Detected (Empty Response)
**Request:**
```
GET /api/metrics/alerts?threshold=0.3&group_by=month&start_date=2024-01-01&end_date=2024-03-31
```

**Backend Returns:**
```json
[]
```

**UI Must Display:**
- Render Card container
- Show message: **"No anomalies detected with current threshold (30%). Adjust threshold or date range."**
- Display Table header (Period, Outcome Total, Baseline Avg, Increase %) but no rows
- Threshold and GroupBy controls remain enabled
- No error styling; this is a valid state

### Edge Case 2: High Threshold, Many Anomalies in Low-Threshold Scenario
**Request 1 (Low Threshold):**
```
GET /api/metrics/alerts?threshold=0.1&group_by=month&start_date=2024-01-01&end_date=2024-12-31
```

**Backend Returns:**
```json
[
  {
    "period": "2024-02",
    "outcome_total": 36000.0,
    "baseline_average": 30000.0,
    "increase_ratio": 0.2
  },
  {
    "period": "2024-06",
    "outcome_total": 35000.0,
    "baseline_average": 30000.0,
    "increase_ratio": 0.1667
  }
]
```

**Request 2 (High Threshold):**
```
GET /api/metrics/alerts?threshold=0.3&group_by=month&start_date=2024-01-01&end_date=2024-12-31
```

**Backend Returns:**
```json
[]
```

**UI Must Display for Request 1:**
- Table with 2 rows
- Row 1: Period = "Feb 2024" | Outcome = "$36,000" | Baseline = "$30,000" | Increase = "20.0%"
- Row 2: Period = "Jun 2024" | Outcome = "$35,000" | Baseline = "$30,000" | Increase = "16.7%"
- Threshold control shows "0.1" (10%)

**UI Must Display for Request 2:**
- Empty state message: "No anomalies detected with current threshold (30%). Adjust threshold or date range."
- Threshold control shows "0.3" (30%)
- Same table header visible, no rows

### Edge Case 3: Weekly Grouping with Period Format
**Request:**
```
GET /api/metrics/alerts?group_by=week&start_date=2024-01-01&end_date=2024-02-29
```

**Backend Returns:**
```json
[
  {
    "period": "2024-W04",
    "outcome_total": 34500.0,
    "baseline_average": 32000.0,
    "increase_ratio": 0.0781
  },
  {
    "period": "2024-W09",
    "outcome_total": 38000.0,
    "baseline_average": 32000.0,
    "increase_ratio": 0.1875
  }
]
```

**UI Must Display:**
- Row 1: Period = "2024-W04 (Jan 22–28)" | Outcome = "$34,500" | Baseline = "$32,000" | Increase = "7.8%"
- Row 2: Period = "2024-W09 (Feb 26–Mar 3)" | Outcome = "$38,000" | Baseline = "$32,000" | Increase = "18.8%"
- **Formatting Rule:** Display "YYYY-Www (Start Date–End Date)" for readability

---

# FEATURE 3: Top Categories Table

**Purpose:** Display top N spending or revenue categories, comparable across B2B and B2C business types.

## 3.1 Endpoint

```
GET /api/metrics/categories/top
```

### Location in Backend
- **File:** `backend/app/routes.py`
- **Lines:** 268-280
- **Handler:** `def get_top_categories(operation_type, limit, start_date, end_date, business_type) -> list[TopCategoryItem]`

### HTTP Method & Status
- **Method:** GET
- **Success Status:** 200 OK
- **Response:** JSON array

## 3.2 Request Type

**Interface:** `TopCategoriesParams` (defined in `frontend/specs/param-types.ts`)

```typescript
export interface TopCategoriesParams extends DateRangeFilter {
  operation_type?: OperationType  // Default: "outcome"
  limit?: number                  // Default: 5, Range: 1-20
  business_type?: BusinessType
}
```

### Query Parameter Details

| Parameter | Type | Required | Default | Valid Values | Constraints | Format | Example |
|-----------|------|----------|---------|--------------|-------------|--------|---------|
| `operation_type` | string | No | "outcome" | "income", "outcome" | Enum only | Literal | "outcome" |
| `limit` | integer | No | 5 | 1 to 20 | >= 1 AND <= 20 (backend validates) | Integer | 5, 10, 20 |
| `start_date` | string | No | null | "YYYY-MM-DD" | ISO 8601 | "YYYY-MM-DD" | "2024-01-01" |
| `end_date` | string | No | null | "YYYY-MM-DD" | ISO 8601, >= start_date if both provided | "YYYY-MM-DD" | "2024-12-31" |
| `business_type` | string | No | null | "B2B", "B2C" | Enum only | Literal | "B2B" |

### URL Examples

```
GET /api/metrics/categories/top
  → Returns top 5 outcome categories (defaults)

GET /api/metrics/categories/top?operation_type=income&limit=10
  → Top 10 income categories

GET /api/metrics/categories/top?limit=3&business_type=B2B&start_date=2024-01-01&end_date=2024-06-30
  → Top 3 outcome categories (default) for B2B in H1 2024

GET /api/metrics/categories/top?operation_type=outcome&limit=20&business_type=B2C
  → All 20 B2C outcome categories
```

## 3.3 Response Type

**Interface:** `TopCategoriesResponse` (defined in `frontend/specs/api-types.ts`)

```typescript
export type TopCategoriesResponse = CategoryEntry[]

export interface CategoryEntry {
  category: Category        // "suppliers", "sales", etc.
  operation_type: OperationType  // "income" or "outcome"
  total_amount: number      // Aggregated total for category
}
```

### Field Details

| Field | Type | Format | Constraints | Example |
|-------|------|--------|------------|---------|
| `category` | Category | String literal | "suppliers", "sales", "operational", "administrative", "others" | "suppliers" |
| `operation_type` | OperationType | String literal | "income" or "outcome" (matches request param) | "outcome" |
| `total_amount` | number | Float, 2 decimals | >= 0 | 162000.0, 48230.5 |

### Response Characteristics

- **Array Order:** Sorted by `total_amount` descending (highest to lowest)
- **Array Length:** Max `limit` items (or fewer if fewer categories exist)
- **Empty Response:** Empty array `[]` if no data matches filters
- **Backend Behavior:** Backend returns categories sorted by total_amount descending (routes.py:276)

## 3.4 Concrete Edge Cases & UI Behavior

### Edge Case 1: Limit=1, Single Top Category
**Request:**
```
GET /api/metrics/categories/top?operation_type=income&limit=1&start_date=2024-01-01&end_date=2024-12-31
```

**Backend Returns:**
```json
[
  {
    "category": "sales",
    "operation_type": "income",
    "total_amount": 598500.0
  }
]
```

**UI Must Display:**
- Table with 1 row
- Row 1: Category = "Sales" | Type = "Income" (badge) | Total = "$598,500"
- Confirm "Limit: 1" in control, operation_type shows "Income"
- No pagination or "see more" message needed

### Edge Case 2: Business Type B2B, Only 2 Categories Have Data
**Request:**
```
GET /api/metrics/categories/top?operation_type=outcome&limit=5&business_type=B2B&start_date=2024-01-01&end_date=2024-12-31
```

**Backend Returns:**
```json
[
  {
    "category": "suppliers",
    "operation_type": "outcome",
    "total_amount": 125000.0
  },
  {
    "category": "operational",
    "operation_type": "outcome",
    "total_amount": 87500.0
  }
]
```

**UI Must Display:**
- Table with 2 rows (fewer than requested limit of 5)
- Row 1: Category = "Suppliers" | Type = "Outcome" (badge) | Total = "$125,000"
- Row 2: Category = "Operational" | Type = "Outcome" (badge) | Total = "$87,500"
- No error or "incomplete data" message
- Control shows "Limit: 5" but only 2 rows display (this is correct behavior)

### Edge Case 3: Empty Result for Specific Filter Combination
**Request:**
```
GET /api/metrics/categories/top?operation_type=income&business_type=B2C&start_date=2024-01-01&end_date=2024-01-31
```

**Backend Returns:**
```json
[]
```

**UI Must Display:**
- Render Card container
- Show message: **"No categories available for income in selected date range."**
- Display Table header (Category, Type, Total Amount) but no rows
- Operation Type shows "Income", Date range shows "Jan 1–31, 2024"
- No error styling; treat as valid edge case

---


# Type References

This section provides quick lookup for all types used in this contract. Full JSDoc definitions are in `frontend/specs/api-types.ts` and `frontend/specs/param-types.ts`.

## Enum Types (Defined in Backend & Frontend)

### OperationType
```typescript
type OperationType = "income" | "outcome"
```
- **income:** Revenue or positive cash flow transactions
- **outcome:** Expenses or negative cash flow transactions

### Category
```typescript
type Category = "suppliers" | "sales" | "operational" | "administrative" | "others"
```
- **suppliers:** Payments to suppliers
- **sales:** Revenue from sales
- **operational:** Operational costs
- **administrative:** Administrative expenses
- **others:** Uncategorized transactions

### BusinessType
```typescript
type BusinessType = "B2B" | "B2C"
```
- **B2B:** Business-to-Business transactions
- **B2C:** Business-to-Consumer transactions

### GroupBy
```typescript
type GroupBy = "day" | "week" | "month"
```
- **day:** Daily grouping; period format = "YYYY-MM-DD"
- **week:** Weekly grouping (ISO week); period format = "YYYY-Www"
- **month:** Monthly grouping; period format = "YYYY-MM"

## Parameter Type: DateRangeFilter

**File:** `frontend/specs/param-types.ts`, lines 11–26

```typescript
export interface DateRangeFilter {
  start_date?: string    // Format: "YYYY-MM-DD"
  end_date?: string      // Format: "YYYY-MM-DD"
}
```

**Constraints:**
- Both fields optional (null/undefined = no filter)
- If both provided: `start_date` <= `end_date` (backend validates)
- Format: ISO 8601 date string only, **never** `Date` objects
- Filtering is **inclusive** on both boundaries (backend date filter uses `>=` and `<=`)

---

# Common Patterns

## 1. Date Formatting Rules

### In Request (Query Parameters)
- **Format:** "YYYY-MM-DD" (ISO 8601)
- **Example:** `start_date=2024-01-15&end_date=2024-12-31`
- **JavaScript:** `new Date(2024, 0, 15).toISOString().split('T')[0]` → "2024-01-15"

### In Response (Period Field)
- **Daily:** "2024-06-15" (same as request format)
- **Weekly:** "2024-W26" (ISO week format, W26 = week 26)
- **Monthly:** "2024-06"

### UI Display Format
- **Daily:** "Jun 15, 2024" (formatted with locale)
- **Weekly:** "2024-W26 (Jun 24–30)" (show week number and approximate date range)
- **Monthly:** "June 2024" (formatted name + year)

## 2. Currency Formatting

All `total_amount`, `outcome_total`, and `baseline_average` fields must be formatted as currency:
- **Format:** `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
- **Example:** 36000.0 → "$36,000.00"
- **Decimal handling:** Show 2 decimals always; trim trailing zeros only if .00

**Reference:** Utility function exists in `frontend/src/utils/formatCurrency.ts`

## 3. Percentage Formatting

The `increase_ratio` field (from Alerts) must be formatted as percentage:
- **Format:** `(value * 100).toFixed(1) + "%"`
- **Example:** 0.1167 → "11.7%"
- **Rounding:** 1 decimal place
- **Negative values:** "-10.5%" (prefix minus sign)

**Reference:** Utility function exists in `frontend/src/utils/formatPercent.ts`

## 4. Period-to-Date-Range Conversion (For UI Display)

When displaying periods in weekly format, convert to date range for user clarity:

```typescript
// Example: "2024-W26" → show "Jun 24–30, 2024"
function getWeekDateRange(isoWeekString: string): { start: Date; end: Date } {
  const [year, week] = isoWeekString.split('-W').map(Number)
  const jan4 = new Date(year, 0, 4)
  const dayOfWeek = jan4.getDay()
  const firstMonday = new Date(jan4)
  firstMonday.setDate(jan4.getDate() - dayOfWeek + 1)
  const startDate = new Date(firstMonday)
  startDate.setDate(firstMonday.getDate() + (week - 1) * 7)
  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)
  return { start: startDate, end: endDate }
}
```

## 5. Null & Missing Value Handling

### Never Occurs (Backend Guarantees)
- `FacetsResponse` fields are **never null**
- Array responses are **never null** (empty array `[]` instead)
- `period`, `category`, `operation_type`, `business_type` are **never null**

### Potential Issues (Handled by Frontend)
- If numeric fields like `total_amount` are unexpectedly null: treat as 0
- If `increase_ratio` is null: show "N/A" (edge case; should not occur per backend)
- If `business_type` omitted in request: backend returns both B2B and B2C mixed

## 6. Table Sorting & Ordering

### Alerts Table
- **Fixed Order:** Chronological by period (ascending)
- **Example:** "2024-01" → "2024-02" → "2024-03"
- **User Sort:** Optional UI sort by Outcome, Baseline, Increase (optional feature, not in this spec)

### Top Categories Table
- **Fixed Order:** Descending by `total_amount` (highest to lowest)
- **Backend Provides:** Already sorted (routes.py:276)
- **Frontend Rule:** Do not re-sort; display in received order

### Facets Panel
- **operation_types, business_types:** Alphabetically sorted (backend sorts, frontend may re-sort for UI consistency)
- **categories:** Alphabetically sorted (backend sorts)

## 7. Default Values & Validation

### Alerts Parameters
| Parameter | Default | Min | Max | Validation |
|-----------|---------|-----|-----|-----------|
| `threshold` | 0.3 | 0 | None | value >= 0 |
| `group_by` | "month" | N/A | N/A | "day" \| "week" \| "month" |
| `start_date` | null | N/A | N/A | "YYYY-MM-DD" or null |
| `end_date` | null | N/A | N/A | "YYYY-MM-DD" or null |
| `business_type` | null | N/A | N/A | "B2B" \| "B2C" or null |

### Top Categories Parameters
| Parameter | Default | Min | Max | Validation |
|-----------|---------|-----|-----|-----------|
| `operation_type` | "outcome" | N/A | N/A | "income" \| "outcome" |
| `limit` | 5 | 1 | 20 | 1 <= value <= 20 |
| `start_date` | null | N/A | N/A | "YYYY-MM-DD" or null |
| `end_date` | null | N/A | N/A | "YYYY-MM-DD" or null |
| `business_type` | null | N/A | N/A | "B2B" \| "B2C" or null |

## 8. Error Handling (Backend Responsibility)

The following are handled by backend validation (routes.py):

| Scenario | HTTP Status | Backend Response |
|----------|-------------|-----------------|
| `limit` < 1 | 422 | Validation error |
| `limit` > 20 | 422 | Validation error |
| `threshold` < 0 | 422 | Validation error |
| `start_date` > `end_date` | 422 | Validation error |
| Invalid date format | 400 | Parse error |
| Invalid enum value | 422 | Validation error |

**Frontend Rule:** Assume backend rejects invalid inputs; frontend should validate before sending.

---

# Integration Checklist

Use this checklist when implementing features:

## Facets Panel (Feature 1)
- [ ] Fetch GET /api/metrics/facets on component mount
- [ ] Display date range as "Available: MMM D, YYYY to MMM D, YYYY"
- [ ] Render operation_types as badges (capitalized: "Income", "Outcome")
- [ ] Render business_types as badges (as-is: "B2B", "B2C")
- [ ] Render categories as grid/list items (capitalized)
- [ ] Handle edge case: single day (min_date == max_date)
- [ ] Handle edge case: single category or business type
- [ ] No null/error handling needed (response always complete)

## Alerts Table (Feature 2)
- [ ] Accept threshold (default 0.3), group_by (default "month"), date range, business_type as filters
- [ ] Fetch GET /api/metrics/alerts with query params
- [ ] Format period: "2024-06" → "Jun 2024", "2024-W26" → "2024-W26 (Jun 24–30)", "2024-06-15" → "Jun 15, 2024"
- [ ] Format outcome_total and baseline_average as currency ($36,000.00)
- [ ] Format increase_ratio as percentage (11.7%)
- [ ] Display table with Period, Outcome Total, Baseline Avg, Increase % columns
- [ ] Handle edge case: empty array (show "No anomalies detected with current threshold (X%)" message)
- [ ] Handle edge case: low threshold, many results (paginate or truncate at reasonable limit)
- [ ] Display rows sorted chronologically (ascending by period)
- [ ] Threshold control: show "0.3 (30%)" or "30%" in label for clarity

## Top Categories Table (Feature 3)
- [ ] Accept operation_type (default "outcome"), limit (default 5, range 1–20), date range, business_type as filters
- [ ] Validate limit on client before sending (1 <= limit <= 20)
- [ ] Fetch GET /api/metrics/categories/top with query params
- [ ] Format category name (capitalized: "Suppliers" → "Suppliers")
- [ ] Format operation_type as badge ("Income" or "Outcome")
- [ ] Format total_amount as currency ($125,000.00)
- [ ] Display table with Category, Type, Total Amount columns
- [ ] Display rows sorted by total_amount descending (backend provides sorted)
- [ ] Handle edge case: empty array (show "No categories available for [operation_type] in selected date range")
- [ ] Handle edge case: fewer results than limit (display what exists, don't error)

## Shared
- [ ] All query params sent as lowercase snake_case (threshold, group_by, start_date, end_date, operation_type, business_type)
- [ ] All date strings in "YYYY-MM-DD" format only
- [ ] No Date objects in query params; always convert to ISO string
- [ ] Handle API errors (5xx, network): show generic error message in UI
- [ ] Respect CORS headers from backend (backend sets Access-Control-Allow-Origin)

---

# References

**Type Definition Files:**
- `frontend/specs/api-types.ts` — Response type interfaces (lines 32–145)
- `frontend/specs/param-types.ts` — Request parameter interfaces (lines 11–180)
- `frontend/specs/components.md` — Component architecture and state management

**Backend Source:**
- `backend/app/routes.py` — Endpoint implementations and validation (lines 236–335)

**Utility Functions:**
- `frontend/src/utils/formatCurrency.ts` — Format numbers as USD currency
- `frontend/src/utils/formatPercent.ts` — Format decimals as percentages

**Component Implementation:**
- Each feature should reference this README for exact contracts
- Avoid assumptions; prefer concrete examples (edge cases) over inference
- Validate thresholds, limits, and date ranges before sending to backend

---

**Document Version:** 1.0  
**Last Updated:** 2025-12-05  
**Status:** Final Data Contract
