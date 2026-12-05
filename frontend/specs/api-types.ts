/**
 * API Response Types
 * Strict TypeScript interfaces derived from backend/app/routes.py
 * No `any` or `object` types - all properties are explicitly typed
 */

/**
 * Operation type for financial movements
 * @backend OperationType = Literal["income", "outcome"] in routes.py:11
 */
export type OperationType = 'income' | 'outcome'

/**
 * Financial movement category
 * @backend Category = Literal["suppliers", "sales", "operational", "administrative", "others"] in routes.py:12
 */
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'

/**
 * Business type classification
 * @backend BusinessType = Literal["B2B", "B2C"] in routes.py:13
 */
export type BusinessType = 'B2B' | 'B2C'

/**
 * Grouping option for time-based aggregations
 * @backend GroupBy = Literal["day", "week", "month"] in routes.py:14
 */
export type GroupBy = 'day' | 'week' | 'month'

/**
 * FacetsResponse - Metadata about available filters and date range
 * Response from: GET /api/metrics/facets
 * @backend MetricsFacets class in routes.py:30
 */
export interface FacetsResponse {
  /**
   * List of available operation types in the dataset
   * Always contains the operations present in the data
   * @example ["income", "outcome"]
   * @backend list[OperationType] - routes.py:32
   */
  operation_types: OperationType[]

  /**
   * List of available business type classifications in the dataset
   * @example ["B2B", "B2C"]
   * @backend list[BusinessType] - routes.py:33
   */
  business_types: BusinessType[]

  /**
   * List of available transaction categories in the dataset
   * @example ["administrative", "operational", "others", "sales", "suppliers"]
   * @backend list[Category] - routes.py:34
   */
  categories: Category[]

  /**
   * Minimum date in the dataset (earliest transaction)
   * ISO 8601 date format: YYYY-MM-DD
   * @example "2024-01-01"
   * @backend date - routes.py:35
   */
  min_date: string

  /**
   * Maximum date in the dataset (latest transaction)
   * ISO 8601 date format: YYYY-MM-DD
   * @example "2024-12-31"
   * @backend date - routes.py:36
   */
  max_date: string
}

/**
 * AlertEntry - A single anomaly detection result
 * Individual item in the response from: GET /api/metrics/alerts
 * @backend MetricsAlert class in routes.py:56
 */
export interface AlertEntry {
  /**
   * Time period identifier for the anomaly
   * Format depends on grouping: "YYYY-MM" (month), "YYYY-Www" (week), or "YYYY-MM-DD" (day)
   * @example "2024-06"
   * @backend str - routes.py:57
   */
  period: string

  /**
   * Total outcome (expenses) for this period
   * Monetary amount in currency units (not cents)
   * @example 33500.0
   * @backend float - routes.py:58
   */
  outcome_total: number

  /**
   * Historical average of outcomes for previous periods
   * Used as baseline to calculate increase_ratio
   * @example 30000.0
   * @backend float - routes.py:59
   */
  baseline_average: number

  /**
   * Ratio of increase above baseline (outcome_total - baseline_average) / baseline_average
   * Positive ratio indicates expenses exceeded baseline, negative indicates below baseline
   * @example 0.1167 (11.67% above baseline)
   * @backend float - routes.py:60
   */
  increase_ratio: number
}

/**
 * AlertsResponse - Array of anomaly detection entries
 * Response from: GET /api/metrics/alerts
 * @backend list[MetricsAlert] - routes.py:319
 */
export type AlertsResponse = AlertEntry[]

/**
 * CategoryEntry - A single category with aggregated totals
 * Individual item in the response from: GET /api/metrics/categories/top
 * @backend TopCategoryItem class in routes.py:46
 */
export interface CategoryEntry {
  /**
   * The financial category name
   * One of the standard category values
   * @example "suppliers"
   * @backend Category - routes.py:47
   */
  category: Category

  /**
   * The operation type for this category total
   * Specifies whether this is total income or total outcome for the category
   * @example "outcome"
   * @backend OperationType - routes.py:48
   */
  operation_type: OperationType

  /**
   * Total monetary amount aggregated for this category
   * Sum of all movements in this category and operation type
   * @example 162000.0
   * @backend float - routes.py:49
   */
  total_amount: number
}

/**
 * TopCategoriesResponse - Array of top categories sorted by total amount
 * Response from: GET /api/metrics/categories/top
 * Sorted in descending order by total_amount
 * @backend list[TopCategoryItem] - routes.py:268
 */
export type TopCategoriesResponse = CategoryEntry[]

/**
 * SummaryEntry - A single period summary with income, outcome, and net
 * Individual item in the response from: GET /api/metrics/summary
 * @backend MetricsSummaryItem class in routes.py:38
 */
export interface SummaryEntry {
  /**
   * Time period identifier
   * Format depends on grouping: "YYYY-MM" (month), "YYYY-Www" (week), or "YYYY-MM-DD" (day)
   * @example "2024-01"
   * @backend str - routes.py:39
   */
  period: string

  /**
   * Total income for the period
   * @example 61000.0
   * @backend float - routes.py:40
   */
  income: number

  /**
   * Total outcome (expenses) for the period
   * @example 28000.0
   * @backend float - routes.py:41
   */
  outcome: number

  /**
   * Net profit (income - outcome) for the period
   * @example 33000.0
   * @backend float - routes.py:42
   */
  net: number
}

/**
 * SummaryResponse - Array of period summaries
 * Response from: GET /api/metrics/summary
 * @backend list[MetricsSummaryItem] - routes.py:241
 */
export type SummaryResponse = SummaryEntry[]

/**
 * ComparisonResponse - Financial comparison between two periods
 * Response from: GET /api/metrics/comparison
 * @backend MetricsComparison class in routes.py:50
 */
export interface ComparisonResponse {
  /**
   * Net profit for the current period (income - outcome)
   * @example 33000.0
   * @backend float - routes.py:51
   */
  current_period: number

  /**
   * Net profit for the previous period (income - outcome)
   * @example 25000.0
   * @backend float - routes.py:52
   */
  previous_period: number

  /**
   * Absolute difference: current_period - previous_period
   * Positive indicates improvement, negative indicates decline
   * @example 8000.0
   * @backend float - routes.py:53
   */
  delta_abs: number

  /**
   * Percentage change: (delta_abs / abs(previous_period)) * 100
   * null if previous_period is 0 (division by zero protection)
   * @example 32.0
   * @backend float | None - routes.py:54
   */
  delta_pct: number | null
}

/**
 * FinancialMovement - A single financial transaction
 * Response from: GET /api/metrics
 * @backend FinancialMovement class in routes.py:22
 */
export interface FinancialMovement {
  /**
   * Date when the transaction was created
   * ISO 8601 date format: YYYY-MM-DD
   * @example "2024-01-05"
   * @backend date - routes.py:23
   */
  create_date: string

  /**
   * Transaction amount in currency units
   * @example 48200.0
   * @backend float - routes.py:24
   */
  amount: number

  /**
   * Whether this is an income or outcome (expense)
   * @example "income"
   * @backend OperationType - routes.py:25
   */
  operation_type: OperationType

  /**
   * The financial category of this transaction
   * @example "sales"
   * @backend Category - routes.py:26
   */
  category: Category

  /**
   * Business type classification (B2B or B2C)
   * @example "B2B"
   * @backend BusinessType - routes.py:27
   */
  business_type: BusinessType
}

/**
 * FinancialMovementsResponse - Array of financial transactions
 * Response from: GET /api/metrics
 * Sorted chronologically by create_date
 * @backend list[FinancialMovement] - routes.py:217
 */
export type FinancialMovementsResponse = FinancialMovement[]
