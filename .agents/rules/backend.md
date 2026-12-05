# 🔧 Reglas Backend (FastAPI + Python)

## Convenciones de Código Backend

### 1. 📝 Pydantic Models Definen la Realidad

**Hecho:** ✅ [backend/app/routes.py:25-73](../../backend/app/routes.py)

Los modelos Pydantic son la **fuente de verdad** para validación:

```python
class FinancialMovement(BaseModel):
    create_date: date
    amount: float
    operation_type: OperationType
    category: Category
    business_type: BusinessType

class MetricsSummaryItem(BaseModel):
    period: str
    income: float
    outcome: float
    net: float
```

**Regla:**
```
✅ Los modelos Pydantic:
   - Validan automáticamente TODAS las respuestas
   - Convierten tipos (string "2025-01-15" → date object)
   - Rechazan campos inválidos
   - Documentan tipos en OpenAPI/Swagger

⚠️ NUNCA modificar modelos sin entender las consecuencias:
   - Cambiar tipos de campos rompe clientes antiguos
   - Agregar campos requeridos (sin default) rompe API
   - Eliminar campos rompe frontend

✅ Si necesitas cambiar un modelo:
   1. Agregar campos NUEVOS siempre con valores por defecto
   2. NUNCA eliminar campos existentes
   3. NUNCA cambiar tipos de campos existentes
   4. Ejecuta tests: pytest backend/tests/test_routes.py
```

**Acción Recomendada:**
```python
# ✅ CORRECTO - Agregar nuevo campo con default
class FinancialMovement(BaseModel):
    create_date: date
    amount: float
    operation_type: OperationType
    category: Category
    business_type: BusinessType
    # ✅ Nuevo campo - tiene valor por defecto
    source: str = "api"

# ❌ INCORRECTO - Cambiar tipo existente
# class FinancialMovement(BaseModel):
#     create_date: str  # ❌ Era date, ahora string
#     amount: int       # ❌ Era float, ahora int
```

---

### 2. 🔐 El Seed es Determinístico, NO Aleatorio

**Hecho:** ✅ [backend/app/routes.py:164-181](../../backend/app/routes.py)

```python
def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]:
    if seed is not None:
        random.seed(seed)  # <-- Determinístico si seed está definido
    today = date.today()
    movements: list[FinancialMovement] = []
    for month in range(1, 13):
        # Genera 360 movimientos totales (30 × 12)
```

**Regla:**
```
⚠️ El seed=42 es CRÍTICO para reproducibilidad:
   - Siempre se pasan 360 movimientos (30 por mes)
   - Los movimientos son determinísticos (mismos datos cada vez)
   - Los tests dependen de esto para verificaciones

✅ Si necesitas variabilidad:
   - Crear nuevo endpoint con lógica diferente
   - NO modificar generate_mock_movements()
   - NO cambiar seed=42 en endpoints existentes

❌ No hagas esto:
   - generate_mock_movements()  # Sin seed → datos aleatorios cada vez
   - generate_mock_movements(seed=99)  # Cambia los datos para todos
```

---

### 3. 🎯 Endpoints Siempre Generan Datos Nuevos

**Hecho:** ✅ [backend/app/routes.py:248, 262, 268, 287, etc.](../../backend/app/routes.py)

Cada endpoint llama `generate_mock_movements(seed=42)`:
```python
@router.get("/api/metrics")
def get_metrics(...) -> list[FinancialMovement]:
    movements = generate_mock_movements(seed=42)  # ✅ Genera datos cada vez
    filtered = filter_movements(movements, start_date, end_date, ...)
    return ensure_chronological_order(filtered)
```

**Regla:**
```
⚠️ Esta arquitectura significa:
   - NO hay estado/base de datos persistente
   - Cada solicitud genera los mismos 360 movimientos
   - Se filtra después según parámetros

✅ Beneficios:
   - Sin dependencias externas
   - Desarrollo simple
   - Tests predecibles

❌ NUNCA hagas esto:
   - Cachear movimientos en variable global
   - Usar database/archivo para persistencia
   - Agregar estado entre requests sin revisar con equipo

Si necesitas persistence:
   1. Propón cambio en un issue
   2. Implementa con SQLAlchemy + base de datos
   3. Mantén tests pasando
```

---

### 4. 📋 Filtros Están Composables y Seguros

**Hecho:** ✅ [backend/app/routes.py:109-141](../../backend/app/routes.py)

```python
def filter_movements(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
    category: Category | None,
    operation_type: OperationType | None,
) -> list[FinancialMovement]:
    # Aplica filtros de forma segura
    filtered = filter_movements_by_date(movements, start_date, end_date)
    if category is not None:
        filtered = [m for m in filtered if m.category == category]
    if operation_type is not None:
        filtered = [m for m in filtered if m.operation_type == operation_type]
    return filtered
```

**Regla:**
```
✅ Los filtros son seguros:
   - Solo aceptan valores literales (Literal types)
   - Pydantic valida automáticamente
   - No hay SQL injection (es lista de dicts)
   - Ningún parámetro es requerido

⚠️ Si necesitas agregar nuevo filtro:
   1. Mantén el patrón: parámetro | None con default
   2. Agrega lógica en filter_movements()
   3. Actualiza docstring
   4. Escribe test en test_routes.py

Ejemplo para agregar filtro por rango de monto:
```python
def filter_movements(..., min_amount: float | None = None, ...) -> list[FinancialMovement]:
    # ... código existente ...
    if min_amount is not None:
        filtered = [m for m in filtered if m.amount >= min_amount]
    return filtered
```

---

### 5. 🔄 Query Parameters Deben Ser Opcionales

**Hecho:** ✅ [backend/app/routes.py:248-260](../../backend/app/routes.py)

```python
@router.get("/api/metrics")
def get_metrics(
    start_date: date | None = Query(default=None),  # ✅ Opcional
    end_date: date | None = Query(default=None),    # ✅ Opcional
    category: Category | None = Query(default=None), # ✅ Opcional
    operation_type: OperationType | None = Query(default=None), # ✅ Opcional
) -> list[FinancialMovement]:
```

**Excepción:** [backend/app/routes.py:305-306](../../backend/app/routes.py)
```python
@router.get("/api/metrics/comparison")
def get_metrics_comparison(
    start_date: date = Query(...),  # ❌ REQUERIDO
    end_date: date = Query(...),    # ❌ REQUERIDO
    business_type: BusinessType | None = Query(default=None), # ✅ Opcional
) -> MetricsComparison:
```

**Regla:**
```
✅ Parámetros opcionales (default=None):
   - El endpoint funciona sin ellos
   - Flexible para clientes
   - Mejor UX

❌ Parámetros requeridos (Query(...)):
   - Úsalos SOLO si es absolutamente necesario
   - /api/metrics/comparison necesita ambas fechas para calcular diferencia
   - Documenta POR QUÉ es requerido
   - Los tests deben verificar error si falta

Si haces parámetro requerido:
   1. Añade test que verifique error sin parámetro
   2. Documenta en endpoint docstring
   3. Verifica que frontend está preparado
```

---

### 6. 🧮 Funciones de Cálculo Son Puras

**Hecho:** ✅ [backend/app/routes.py:143-242](../../backend/app/routes.py)

```python
def calculate_net_value(movements: list[FinancialMovement]) -> float:
    income = sum(item.amount for item in movements if item.operation_type == "income")
    outcome = sum(item.amount for item in movements if item.operation_type == "outcome")
    return round(income - outcome, 2)

def summarize_movements(movements: list[FinancialMovement], group_by: GroupBy) -> list[MetricsSummaryItem]:
    # No modifica entrada
    # No tiene side effects
    # Retorna resultado determinístico
```

**Regla:**
```
✅ Las funciones de cálculo deben ser puras:
   - Entrada determinada → salida siempre igual
   - NO modifican variables globales
   - NO escriben en archivos/base de datos
   - Fáciles de testear

✅ Redondeo SIEMPRE a 2 decimales:
   - return round(value, 2)  # ✅ Consistente
   - Dinero requiere exactitud de centavos

Si necesitas nueva función de cálculo:
   1. Implementa como función pura
   2. Escribe tests unitarios
   3. Reutiliza en endpoint (no duplicar lógica)
```

---

### 7. 📐 Formato de Fechas: ISO 8601 Siempre

**Hecho:** ✅ [backend/app/routes.py:28, 36](../../backend/app/routes.py)

```python
class FinancialMovement(BaseModel):
    create_date: date  # Pydantic convierte automáticamente

class MetricsFacets(BaseModel):
    min_date: date  # API retorna strings "2025-01-01"
    max_date: date
```

**Regla:**
```
✅ Formato de fechas:
   - Entrada: Pydantic acepta "2025-01-15" ↔ convierte a date
   - Salida: JSON serializa como string ISO "2025-01-15"
   - Interno: Usa date/datetime objects de Python

⚠️ NUNCA hagas esto:
   - Usar strings en funciones (crea bugs)
   - Cambiar formato a "01/15/2025" (localización confunde)
   - Mezclar date con datetime sin ser explícito

Cuando recibas parametro de fecha:
   - Pydantic ya lo valida y convierte
   - Úsalo directamente en operaciones
```

---

### 8. 🧪 Tests Deben Ser Exhaustivos

**Hecho:** ✅ [backend/tests/test_routes.py](../../backend/tests/test_routes.py)

17 tests que cubren:
- Generación de datos (360 movimientos)
- Filtros (date ranges, categorías, tipos)
- Endpoints (health, metrics, facets, summary, etc.)
- Combinaciones de filtros
- Modelos de respuesta

**Regla:**
```
✅ Al agregar nuevo endpoint:
   1. Escribe test ANTES de implementar (TDD)
   2. Test verifica: status 200, schema correcto, lógica
   3. Mínimo 2 casos: con datos, sin datos
   4. Test debe fallar sin el endpoint (red)
   5. Test debe pasar con endpoint (green)

Ejemplo:
```python
def test_metrics_endpoint_respects_date_filters():
    base_response = client.get("/api/metrics")
    assert base_response.status_code == 200
    first_date = base_response.json()[0]["create_date"]

    response = client.get("/api/metrics", params={"start_date": first_date, "end_date": first_date})
    assert response.status_code == 200
    payload = response.json()
    assert all(item["create_date"] == first_date for item in payload)
```

Ejecuta tests:
```bash
cd backend
pytest tests/test_routes.py -v
```
```

---

### 9. 🔀 Enumeraciones Deben Existir en Ambos Lados

**Hecho:** ✅ [backend/app/routes.py:10-16](../../backend/app/routes.py) + [frontend/src/lib/financial-types.ts](../../frontend/src/lib/financial-types.ts)

Backend (Pydantic Literal):
```python
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]
```

Frontend (TypeScript type):
```typescript
export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'
```

**Regla:**
```
⚠️ CRÍTICO - Mantener sincronizados:
   - Backend valida en recepción
   - Frontend valida en compile-time
   - Si no coinciden: errores silenciosos o crashes

Si necesitas agregar nueva categoría (ej: "consulting"):
   1. Actualiza backend/app/routes.py línea 12
   2. Actualiza frontend/src/lib/financial-types.ts
   3. Verifica test_metrics_facets_returns_filter_options_and_date_range
   4. Ejecuta: pytest backend/tests/ && npm run test

Búsqueda rápida:
   grep -r "suppliers.*sales.*operational" .
```

---

### 10. 📊 Alertas Usan Comparación Histórica

**Hecho:** ✅ [backend/app/routes.py:199-242](../../backend/app/routes.py)

```python
def detect_outcome_alerts(summary: list[MetricsSummaryItem], threshold: float) -> list[MetricsAlert]:
    alerts: list[MetricsAlert] = []
    historical_outcomes: list[float] = []
    
    for item in summary:
        if historical_outcomes:
            baseline = sum(historical_outcomes) / len(historical_outcomes)
            if baseline > 0:
                increase_ratio = (item.outcome - baseline) / baseline
                if increase_ratio > threshold:
                    # Detecta anomalía cuando gasto aumenta más que threshold
                    alerts.append(...)
        historical_outcomes.append(item.outcome)
    return alerts
```

**Regla:**
```
⚠️ La lógica de alertas:
   - Compara mes actual vs promedio histórico anterior
   - Umbral por defecto: 0.3 (30% de aumento)
   - Solo dispara si hay histórico (segundo mes en adelante)

Si necesitas cambiar lógica de alertas:
   - NO cambies valores por defecto sin discussion
   - Verifica test: test_metrics_alerts_returns_anomaly_candidates
   - Documenta cambios en endpoint docstring

```

---

## Checklist Cambios Backend

```
Antes de editar backend/:

□ ¿Modifiqué un modelo Pydantic?
  → Ejecuta: pytest backend/tests/test_routes.py
  → Verifica que frontend sigue funcionando

□ ¿Cambié o agregué un endpoint?
  → Escribe test ANTES
  → Verifica response schema con Pydantic

□ ¿Modifiqué seed o generate_mock_movements()?
  → ⚠️ ALTO RIESGO - Verifica TODOS los tests
  → pytest backend/tests/ -v

□ ¿Agregué nueva enumeración (Category, BusinessType, etc.)?
  → Actualiza TAMBIÉN frontend/src/lib/financial-types.ts
  → Ejecuta: npm run test

□ ¿Cambié parámetros de un endpoint?
  → Verifica que frontend no rompa
  → Actualiza test correspondiente

□ Ejecuté tests?
  pytest backend/tests/test_routes.py -v
  
□ Verificué formato de respuestas?
  Pydantic lo valida automáticamente ✅
```
