/**
 * Query Parameter Types
 * Strict TypeScript interfaces for API endpoint query parameters
 * Derived from FastAPI Query parameters in backend/app/routes.py
 * No `any` or `object` types - all properties are explicitly typed
 */

import type { OperationType, Category, BusinessType, GroupBy } from './api-types'

/**
 * DateRangeFilter - Optional date range filtering parameters
 * Common filter used by multiple endpoints
 * @backend routes.py uses: date | None = Query(default=None) for start_date and end_date
 */
export interface DateRangeFilter {
  /**
   * Start date for filtering results (inclusive)
   * ISO 8601 date format: YYYY-MM-DD
   * Optional - if omitted, no lower date bound is applied
   * @example "2024-01-01"
   * @backend date | None - used in routes.py:218, 242, 269, 320, 350, 365
   */
  start_date?: string

  /**
   * End date for filtering results (inclusive)
   * ISO 8601 date format: YYYY-MM-DD
   * Optional - if omitted, no upper date bound is applied
   * @example "2024-12-31"
   * @backend date | None - used in routes.py:219, 243, 270, 321, 351, 366
   */
  end_date?: string
}

/**
 * MetricsParams - Query parameters for GET /api/metrics
 * Filters financial movements by various criteria
 * @backend routes.py:217
 */
export interface MetricsParams extends DateRangeFilter {
  /**
   * Filter movements by operation type
   * Optional - if omitted, both income and outcome are included
   * @example "income"
   * @backend OperationType | None = Query(default=None) - routes.py:220
   */
  operation_type?: OperationType

  /**
   * Filter movements by category
   * Optional - if omitted, all categories are included
   * @example "sales"
   * @backend Category | None = Query(default=None) - routes.py:221
   */
  category?: Category
}

/**
 * MetricsSummaryParams - Query parameters for GET /api/metrics/summary
 * Fetches time-aggregated summaries of financial data
 * @backend routes.py:241
 */
export interface MetricsSummaryParams extends DateRangeFilter {
  /**
   * Time grouping granularity for aggregation
   * Default: "month"
   * - "day": daily aggregation
   * - "week": ISO week aggregation (YYYY-Www format)
   * - "month": monthly aggregation (YYYY-MM format)
   * @example "month"
   * @backend GroupBy = Query(default="month") - routes.py:242
   */
  group_by?: GroupBy

  /**
   * Filter by operation type
   * Optional - if omitted, both income and outcome are included
   * @example "outcome"
   * @backend OperationType | None = Query(default=None) - routes.py:244
   */
  operation_type?: OperationType

  /**
   * Filter by category
   * Optional - if omitted, all categories are included
   * @example "suppliers"
   * @backend Category | None = Query(default=None) - routes.py:245
   */
  category?: Category

  /**
   * Filter by business type
   * Optional - if omitted, both B2B and B2C are included
   * @example "B2B"
   * @backend BusinessType | None = Query(default=None) - routes.py:246
   */
  business_type?: BusinessType
}

/**
 * TopCategoriesParams - Query parameters for GET /api/metrics/categories/top
 * Retrieves top categories by total amount
 * @backend routes.py:268
 */
export interface TopCategoriesParams extends DateRangeFilter {
  /**
   * Operation type to aggregate
   * Default: "outcome"
   * Specifies whether to get top income or top outcome (expense) categories
   * @example "outcome"
   * @backend OperationType = Query(default="outcome") - routes.py:269
   */
  operation_type?: OperationType

  /**
   * Maximum number of categories to return
   * Default: 5
   * Valid range: 1 to 20
   * @example 5
   * @backend int = Query(default=5, ge=1, le=20) - routes.py:270
   */
  limit?: number

  /**
   * Filter by business type
   * Optional - if omitted, both B2B and B2C are included
   * @example "B2B"
   * @backend BusinessType | None = Query(default=None) - routes.py:272
   */
  business_type?: BusinessType
}

/**
 * ComparisonParams - Query parameters for GET /api/metrics/comparison
 * Compares financial metrics between two periods
 * @backend routes.py:290
 */
export interface ComparisonParams {
  /**
   * Start date of the current period (inclusive)
   * ISO 8601 date format: YYYY-MM-DD
   * REQUIRED - must be provided
   * @example "2025-03-01"
   * @backend date = Query(...) - routes.py:291
   */
  start_date: string

  /**
   * End date of the current period (inclusive)
   * ISO 8601 date format: YYYY-MM-DD
   * REQUIRED - must be provided
   * @example "2025-03-31"
   * @backend date = Query(...) - routes.py:292
   */
  end_date: string

  /**
   * Filter by business type
   * Optional - if omitted, both B2B and B2C are included
   * @example "B2B"
   * @backend BusinessType | None = Query(default=None) - routes.py:293
   */
  business_type?: BusinessType
}

/**
 * AlertsParams - Query parameters for GET /api/metrics/alerts
 * Detects outcome anomalies based on historical trends
 * @backend routes.py:319
 */
export interface AlertsParams extends DateRangeFilter {
  /**
   * Anomaly detection threshold
   * Default: 0.3
   * Minimum increase ratio (as decimal) to trigger an alert
   * Example: 0.3 means alert if outcome > baseline * 1.3 (30% increase)
   * Valid range: >= 0
   * @example 0.3
   * @backend float = Query(default=0.3, ge=0) - routes.py:320
   */
  threshold?: number

  /**
   * Time grouping granularity for anomaly detection
   * Default: "month"
   * - "day": detect daily anomalies
   * - "week": detect weekly anomalies (ISO week format)
   * - "month": detect monthly anomalies
   * @example "month"
   * @backend GroupBy = Query(default="month") - routes.py:321
   */
  group_by?: GroupBy

  /**
   * Filter by business type
   * Optional - if omitted, both B2B and B2C are included
   * @example "B2B"
   * @backend BusinessType | None = Query(default=None) - routes.py:323
   */
  business_type?: BusinessType
}

/**
 * B2bMetricsParams - Query parameters for GET /api/metrics/b2b
 * Retrieves only B2B financial movements (business_type="B2B")
 * @backend routes.py:349
 */
export interface B2bMetricsParams extends DateRangeFilter {
  /**
   * Filter by operation type
   * Optional - if omitted, both income and outcome are included
   * @example "income"
   * @backend OperationType | None = Query(default=None) - routes.py:351
   */
  operation_type?: OperationType

  /**
   * Filter by category
   * Optional - if omitted, all categories are included
   * @example "sales"
   * @backend Category | None = Query(default=None) - routes.py:352
   */
  category?: Category
}

/**
 * B2cMetricsParams - Query parameters for GET /api/metrics/b2c
 * Retrieves only B2C financial movements (business_type="B2C")
 * @backend routes.py:364
 */
export interface B2cMetricsParams extends DateRangeFilter {
  /**
   * Filter by operation type
   * Optional - if omitted, both income and outcome are included
   * @example "outcome"
   * @backend OperationType | None = Query(default=None) - routes.py:366
   */
  operation_type?: OperationType

  /**
   * Filter by category
   * Optional - if omitted, all categories are included
   * @example "operational"
   * @backend Category | None = Query(default=None) - routes.py:367
   */
  category?: Category
}

/**
 * FacetsParams - Query parameters for GET /api/metrics/facets
 * No query parameters accepted by this endpoint
 * @backend routes.py:236
 */
export type FacetsParams = Record<string, never>
