# ⚛️ Reglas Frontend (React + TypeScript + Tailwind)

## Convenciones de Código Frontend

### 1. 🎨 Tailwind CSS con Variables Oklch

**Hecho:** ✅ [frontend/src/index.css:1-80](../../frontend/src/index.css)

```css
:root {
  --background: oklch(0.97 0.005 240);
  --foreground: oklch(0.15 0.01 240);
  --chart-income: oklch(0.55 0.2 255);
  --chart-outcome: oklch(0.65 0.18 30);
  --income-badge: oklch(0.93 0.06 155);
  /* ... 30+ variables de color ... */
}

.dark {
  /* Mismo tema pero valores oscuros */
  --background: oklch(0.13 0.01 240);
  --foreground: oklch(0.94 0.005 240);
  /* ... */
}
```

**Regla:**
```
✅ Colores se definen en index.css:
   - Formato oklch (lightness, chroma, hue)
   - Variables CSS compartidas entre light/dark
   - Componentes usan var(--color-name) en Tailwind

⚠️ NUNCA hagas esto:
   - Hardcodear colores en componentes (#FF5733)
   - Usar rgb() / hex directamente en JSX
   - Crear nuevas variables sin revisar el tema completo

Si necesitas nuevo color:
   1. Agrega variable en index.css :root y .dark
   2. Úsalo en componentes con var()
   3. Ejemplo:
      badge: 'bg-[var(--new-badge)] text-[var(--new-badge-fg)]'

Referencia de colores existentes:
   - --chart-income (verde)
   - --chart-outcome (rojo)
   - --chart-profit (azul)
   - --income-badge, --outcome-badge, --profit-badge
```

---

### 2. 📐 Tipos Compartidos con Backend

**Hecho:** ✅ [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts)

```typescript
export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'

export interface FinancialMovement {
  create_date: string // ISO date, ejemplo: "2025-01-15"
  amount: number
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
```

**Regla:**
```
✅ Estos tipos DEBEN coincidir con backend:
   - OperationType, Category, BusinessType
   - Campos de FinancialMovement
   - Tipos de datos (number, string, etc.)

⚠️ Si backend cambia enum:
   1. Frontend debe cambiar también
   2. TypeScript compilation fallará (bueno)
   3. Verifica: npm run build
   4. Ejecuta: npm run test

Sincronización:
   Si backend/app/routes.py tiene:
     Category = Literal["suppliers", "sales", ...]
   
   Frontend debe tener:
     type Category = 'suppliers' | 'sales' | ...

Búsqueda rápida de desincronizaciones:
   grep -r "suppliers.*sales.*operational" .
   grep -r "OperationType" . | grep -v node_modules
```

---

### 3. 🔧 Funciones Puras en lib/financial-utils.ts

**Hecho:** ✅ [frontend/src/lib/financial-utils.ts](../../frontend/src/lib/financial-utils.ts)

```typescript
export function computeKPIs(movements: FinancialMovement[]): KPIMetrics {
  // No modifica entrada
  // No tiene side effects
  // Retorna nuevo objeto

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
  // Siempre formatea igual, sin decimales
}
```

**Regla:**
```
✅ Las utilidades son puras:
   - Entrada determinada → salida siempre igual
   - NO modifican variables de estado
   - Fáciles de testear

✅ Formato de divisas:
   - Siempre dólares USD ($)
   - Sin decimales (minimumFractionDigits: 0)
   - Ejemplo: $1,000 (no $1,000.00)

✅ Formato de porcentajes:
   - 1 decimal (toFixed(1))
   - Ejemplo: "15.6%" (no "15.555%")

⚠️ NUNCA hagas esto:
   - formatCurrency() que depende de locale del user
   - Cambiar divisas a EUR, GBP, etc. sin coordinación
   - Redondear diferente

Mejora: Si necesitas soporte multi-moneda:
   1. Agrega parámetro: formatCurrency(value, currency = "USD")
   2. Propón en issue
   3. Coordina con backend
```

---

### 4. 🧪 Tests con Vitest

**Hecho:** ✅ [frontend/src/lib/financial-utils.test.ts](../../frontend/src/lib/financial-utils.test.ts)

```typescript
import { describe, expect, it } from "vitest"
import { computeKPIs, formatCurrency, formatPercent } from "./financial-utils"

describe("computeKPIs", () => {
  it("calculates totals and profit values", () => {
    const metrics = computeKPIs(sampleMovements)
    expect(metrics).toEqual({ ... })
  })
  
  it("returns 0 profitPercent when there is no income", () => {
    const metrics = computeKPIs(onlyOutcomes)
    expect(metrics.profitPercent).toBe(0)
  })
})

describe("formatters", () => {
  it("formats currency without decimals", () => {
    expect(formatCurrency(1234.56)).toBe("$1,235")
  })
})
```

**Regla:**
```
✅ Tests con Vitest:
   - Cubren funciones utilidades
   - Verifican casos edge (sin ingresos, sin datos, etc.)
   - Se ejecutan con: npm run test
   - Coverage con: npm run test:coverage

✅ Al agregar función nueva:
   1. Escribe test
   2. Implementa función
   3. Verifica: npm run test

⚠️ NUNCA hagas esto:
   - Función sin test
   - Test que solo copia la implementación
   - Cambiar función sin actualizar test

Ejecutar tests:
   npm run test                # Modo watch
   npm run test:coverage       # Con reporte de coverage
```

---

### 5. 🎯 Componentes Reutilizables

**Hecho:** ✅ [frontend/src/components/ui/](../../frontend/src/components/ui/)

```
components/
├── ui/              ← Componentes de shadcn/ui (reutilizables)
│   ├── card.tsx     (Card + CardHeader + CardContent)
│   └── skeleton.tsx (Skeleton para loading)
└── dashboard/       ← Componentes específicos del dominio
    ├── dashboard-header.tsx
    ├── kpi-row.tsx
    ├── kpi-card.tsx
    ├── income-outcome-chart.tsx
    └── profit-percent-chart.tsx
```

**Regla:**
```
✅ Estructura de componentes:
   - ui/ → Componentes genéricos (Card, Button, Skeleton, etc.)
   - dashboard/ → Componentes de dominio específicos
   - Reutiliza componentes ui/ en dashboard/

✅ Componentes bien hechos tienen:
   - Interfaz TypeScript explícita (Props)
   - Props opcionales con defaults
   - Componentes de loading (Skeleton)
   - Accesibilidad (aria-labels)

Ejemplo de nuevo componente:
```typescript
// ✅ CORRECTO - Interfaz clara
interface KPICardProps {
  label: string
  value: string
  helperText: string
  icon: LucideIcon
  variant: 'income' | 'outcome' | 'profit' | 'profitPercent'
  loading?: boolean
}

export function KPICard({ label, value, ... }: KPICardProps) {
  if (loading) {
    return <Skeleton /> // ✅ Estado loading
  }
  return <Card>...</Card>
}
```

⚠️ NUNCA hagas esto:
   - Componentes sin TypeScript props
   - Props opcionales sin defaults
   - Hardcodear datos en componentes
```

---

### 6. 🔌 Comunicación API en App.tsx

**Hecho:** ✅ [frontend/src/App.tsx:9-23](../../frontend/src/App.tsx)

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ""

async function fetchFinancialData(): Promise<FinancialMovement[]> {
  const response = await fetch(`${API_BASE_URL}/api/metrics`)
  if (!response.ok) {
    throw new Error(`Failed to fetch financial data: ${response.status}`)
  }
  return response.json()
}

function App() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFinancialData()
      .then((movements) => {
        setMetrics(computeKPIs(movements))
        setMonthlyData(computeMonthlyData(movements))
      })
      .catch(() => {
        setError("No se pudo cargar la informacion financiera...")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])
```

**Regla:**
```
✅ Patrón de llamada API:
   1. Usa VITE_API_BASE_URL de .env (default = "" para proxy)
   2. Verifica response.ok
   3. Parsea JSON con response.json()
   4. Maneja errores con .catch()
   5. Actualiza estado: loading → data/error

✅ Estados a manejar:
   - loading: true (mostrar Skeleton)
   - error: null o mensaje (mostrar error)
   - data: metrics y monthlyData (mostrar charts)

⚠️ NUNCA hagas esto:
   - Llamar API en componentes child (antis pattern)
   - No validar response.ok
   - Cambiar estructura de /api/metrics sin coordinar
   - Olvidar try/catch o .catch()

Si necesitas nueva llamada API:
   1. Crea función fetchXXX() en App.tsx o nuevo archivo
   2. Tipifica retorno: Promise<TipoEsperado>
   3. Maneja loading/error/success
   4. Verifica que endpoint existe en backend
```

---

### 7. 📊 Componentes de Gráficos (Recharts)

**Hecho:** ✅ [frontend/src/components/dashboard/income-outcome-chart.tsx](../../frontend/src/components/dashboard/income-outcome-chart.tsx)

```typescript
export function IncomeOutcomeChart({ data, loading }: IncomeOutcomeChartProps) {
  if (loading) {
    return <Card><CardContent><Skeleton className="h-[280px]" /></CardContent></Card>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income vs. Outcome</CardTitle>
        <CardDescription>Monthly revenue and expenditure evolution</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              dataKey="income"
              stroke="var(--chart-income)"
              strokeWidth={2}
            />
            <Line
              dataKey="outcome"
              stroke="var(--chart-outcome)"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```

**Regla:**
```
✅ Componentes Recharts:
   - ResponsiveContainer para adaptarse a pantalla
   - Usar var(--color-*) para consistencia
   - CustomTooltip personalizado con formatCurrency
   - Loading state con Skeleton

✅ Formato de eje Y:
   - Dinero: formatter (v) => `$${(v / 1000).toFixed(0)}k`
   - Porcentajes: formatter (v) => `${v.toFixed(0)}%`

⚠️ NUNCA hagas esto:
   - Hardcodear colores en gráficos
   - Olvidar responsive container
   - No mostrar loading state
   - Usando datos sin verificar si están vacíos

Si necesitas nuevo chart:
   1. Consulta Recharts docs: https://recharts.org
   2. Usa colores de index.css
   3. Implementa CustomTooltip
   4. Verifica responsividad en mobile
```

---

### 8. 🎯 TypeScript Strict Siempre

**Hecho:** ✅ [frontend/tsconfig.app.json](../../frontend/tsconfig.app.json)

TypeScript está en modo strict (default de Vite).

**Regla:**
```
✅ TypeScript strict significa:
   - No puedes usar `any` sin buena razón
   - Tipos explícitos en funciones
   - null/undefined se tratan con cuidado
   - npm run build falla con errores de tipo

✅ Beneficios:
   - Bugs encontrados en compile-time
   - Autocompletado mejor en IDE
   - Código autosuficiente (tipos son documentación)

⚠️ Si build falla por tipos:
   1. NO uses `as any`
   2. Busca el error: npm run build
   3. Corrige tipos reales
   4. Verifica lógica (el error suele indicar bug)

Ejemplo - ❌ INCORRECTO:
```typescript
function calculateProfit(movements: any) {  // ❌ No uses any
  return movements.income - movements.outcome
}

// ✅ CORRECTO:
function calculateProfit(movements: FinancialMovement[]) {
  const income = movements.filter(m => m.operation_type === 'income').reduce(...)
  const outcome = movements.filter(m => m.operation_type === 'outcome').reduce(...)
  return income - outcome
}
```

Build y lint:
   npm run build      # Falla si errores de tipo
   npm run lint       # ESLint + TypeScript errors
```

---

### 9. 🌙 Dark Mode por Defecto

**Hecho:** ✅ [frontend/src/App.tsx:49](../../frontend/src/App.tsx)

```typescript
<main className="dark min-h-screen bg-background text-foreground">
  {/* Siempre usa clase "dark" */}
</main>
```

**Regla:**
```
✅ El app usa dark mode:
   - Clase "dark" siempre activa
   - Variables CSS en index.css respetan tema dark

✅ Colores:
   - background/foreground adaptan automáticamente
   - Charts visibles tanto en light como dark
   - Badges con colores diferenciados

Si necesitas agregar elemento con color:
   1. Define color en index.css :root y .dark
   2. Úsalo con var(--nombre)
   3. Verificar que se ve en ambos temas

⚠️ NUNCA hagas esto:
   - Hardcodear #fff o #000 en componentes
   - Cambiar clase "dark" (es app-wide)
   - Usar colores Tailwind raw sin themear
```

---

### 10. 🎯 Estados de Carga Completos

**Hecho:** ✅ [frontend/src/components/dashboard/kpi-card.tsx:33-43](../../frontend/src/components/dashboard/kpi-card.tsx)

```typescript
if (loading) {
  return (
    <Card className="border-border/60">
      <CardContent className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-3 w-44" />
      </CardContent>
    </Card>
  )
}
```

**Regla:**
```
✅ Todos los componentes que muestran datos deben tener:
   1. loading state con Skeleton
   2. error state (si aplica)
   3. empty state (si sin datos)
   4. success state (con datos)

✅ Skeleton debería tener:
   - Mismo tamaño del contenido real
   - Misma estructura/layout
   - Altura y ancho apropiados

Ejemplo - 4 estados:
```typescript
export function MyChart({ data, loading, error }: Props) {
  // 1. LOADING
  if (loading) return <Card><CardContent><Skeleton /></CardContent></Card>
  
  // 2. ERROR
  if (error) return <Card><CardContent className="text-destructive">{error}</CardContent></Card>
  
  // 3. EMPTY
  if (!data?.length) return <Card><CardContent className="text-muted-foreground">No data</CardContent></Card>
  
  // 4. SUCCESS
  return <Card><CardContent>{/* render chart */}</CardContent></Card>
}
```

⚠️ NUNCA hagas esto:
   - Mostrar undefined/null en pantalla
   - Loading state que cambia layout
   - Ocultar errores (mostrar en UI)
```

---

## Checklist Cambios Frontend

```
Antes de editar frontend/:

□ ¿Modifiqué types/enumeraciones?
  → npm run build (verify TypeScript)
  → Actualiza también backend si cambió
  
□ ¿Cambié componentes React?
  → npm run lint
  → npm run test
  
□ ¿Modifiqué estilos/colores?
  → Verifica en ambos temas (light/dark)
  → Revisa en mobile (responsivo)
  
□ ¿Agregué llamada API?
  → Verifica que endpoint existe en backend
  → Maneja loading, error, success states
  → Tipifica respuesta correctamente
  
□ ¿Cambié variables de Tailwind?
  → Verifica index.css (light y dark)
  → Verifica que componentes siguen viendo bien
  
□ ¿Modifiqué App.tsx o fetchFinancialData?
  → ⚠️ ALTO RIESGO - Verifica todo funciona
  → npm run dev && navega a http://localhost:5173
  
□ Cambios listos?
  npm run build      # Compilation + type checking
  npm run lint       # ESLint
  npm run test       # Vitest
```
