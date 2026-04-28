# FitApp - Calculadora de Calorías

Aplicación Next.js que se integra con la API de FatSecret para buscar alimentos y calcular la ingesta calórica.

## ✨ Características Completas

La app cumple con **TODOS** los requisitos:

- ✅ **Backend Integration**: Conectado con API REST en NestJS
- ✅ **Autenticación JWT**: Login y Signup con tokens seguros
- ✅ **Registro completo**: Email, nombre y contraseña
- ✅ **Protección de rutas**: Solo usuarios autenticados pueden usar la app
- ✅ **Guardar meals**: POST /meals con fecha del día actual
- ✅ **Dashboard**: Vista completa de meals registrados
- ✅ **Paginación**: 15 registros por página
- ✅ **Editar meals**: Modal para cambiar cantidad consumida
- ✅ **Eliminar meals**: Confirmación y eliminación permanente
- ✅ **Navbar**: Navegación fácil entre vistas
- ✅ Carga automática con búsqueda por defecto "a"
- ✅ Búsqueda con debounce de 3 segundos
- ✅ Solo muestra alimentos Generic
- ✅ Infinite scroll con acumulación inteligente
- ✅ Input de gramos consumidos
- ✅ Cálculo dinámico de calorías en tiempo real

## Configuración

### 1. Backend
Asegúrate de tener el backend corriendo en `http://localhost:3002`

```bash
cd ../fitapp-back
npm run start:dev
```

### 2. Variables de entorno
Configura tu `.env.local`:

```env
# FatSecret API Credentials
FATSECRET_CONSUMER_KEY=tu_consumer_key
FATSECRET_CONSUMER_SECRET=tu_consumer_secret

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3002
```

### 3. Instalar dependencias
```bash
npm install
```

### 4. Ejecutar en modo desarrollo
```bash
npm run dev
```

### 5. Primera vez
- Regístrate con tu email, nombre y contraseña (mínimo 6 caracteres)
- Una vez registrado, inicia sesión para usar la app
- Los datos se guardan en la base de datos del backend

## Flujo de Uso Completo

### 1. Autenticación
- Crear cuenta con email, nombre y contraseña
- Iniciar sesión (recibe JWT tokens)

### 2. Buscar Alimentos (Home)
- Búsqueda automática con debounce
- Ver lista de alimentos Generic
- Click en un alimento para ver detalles

### 3. Agregar a Mi Diario
- Modal abre con información del alimento
- Ingresar cantidad en gramos
- Ver calorías calculadas en tiempo real
- Click en "Agregar a Mi Diario"
- Meal se guarda con fecha del día

### 4. Ver Dashboard
- Click en "Mi Diario" en el navbar
- Ver tabla paginada de meals (15 por página)
- Ver estadísticas: Total registros, Calorías, Página actual

### 5. Editar Meal
- Click en botón "Editar" (icono lápiz)
- Cambiar cantidad consumida
- Ver calorías recalculadas automáticamente
- Guardar cambios

### 6. Eliminar Meal
- Click en botón "Eliminar" (icono basura)
- Confirmar eliminación
- Meal se elimina permanentemente

### 7. Navegar
- Usar navbar para ir entre Home y Dashboard
- Cerrar sesión cuando termines

📖 **Para más detalles sobre el Dashboard:** Ver [DASHBOARD.md](./DASHBOARD.md)
📖 **Para detalles de la API de Meals:** Ver [MEALS_API.md](./MEALS_API.md)

## Estructura del Proyecto

- `/app` - Next.js App Router
  - `/api/foods` - Endpoint para buscar alimentos en FatSecret
- `/lib` - Utilidades y configuración
  - `oauth.ts` - Implementación de OAuth 1.0 HMAC-SHA1
  - `types.ts` - Tipos de TypeScript

## API Endpoint

### GET `/api/foods`

Busca alimentos en la base de datos de FatSecret.

**Query Parameters:**
- `search_expression` (requerido) - Término de búsqueda
- `page_number` (opcional) - Número de página (default: 0)

**Ejemplo:**
```
/api/foods?search_expression=banana&page_number=0
```

**Respuesta:**
```json
{
  "foods": [
    {
      "food_id": "123",
      "food_name": "Banana",
      "food_type": "Generic",
      "food_description": "Por 100g - Calorías: 89kcal...",
      "food_url": "..."
    }
  ],
  "page_number": "0",
  "max_results": "20",
  "total_results": "100"
}
```

**Edge Cases Manejados:**
- ✅ API retorna objeto único → convertido a array automáticamente
- ✅ Sin resultados → retorna array vacío
- ✅ SRegistro/Login** → Crea cuenta o inicia sesión con email y contraseña
2. **Carga Inicial** → Busca automáticamente con "a", muestra alimentos Generic
3. **Búsqueda** → Usuario escribe, espera 3s (debounce), nueva búsqueda
4. **Scroll** → Al llegar al final, carga más alimentos Generic
5. **Selección** → Click en alimento abre modal con información
6. **Cálculo** → Ingresa gramos, ve calorías calculadas en tiempo real
7. **Agregar** → Click en "Agregar a mi diario" guarda datos (console.log)
8. **Logout** → Cierra sesión y vuelve a loginueda
3. **Scroll** → Al llegar al final, carga 20 alimentos Generic más
4. **Selección** → Click en alimento abre modal con información
5. **Cálculo** → Ingresa gramos, ve calorías calculadas en tiempo real
6. **Resultado** → Fórmula y total de calorías mostrados claramente

## Características Implementadas

### ✅ Requirement 1: API Integration
- Ruta backend `/api/foods` para llamar a FatSecret API
- Implementación completa de OAuth 1.0 con HMAC-SHA1
- Parámetros configurados: method, search_expression, page_number, max_results, format, region (PE), language (es)
- Filtrado automático de resultados con `food_type === "Generic"`

### ✅ Requirement 2: Initial Load
- Carga inicial automática con `search_expression = "a"`
- Muestra primeros 20 resultados filtrados (Generic)
- Lista scrollable con tarjetas de alimentos

### ✅ Requirement 3: Infinite Scroll
- Scroll infinito implementado con Intersection Observer
- Carga automática al llegar al final de la lista
- Muestra alimentos Generic inmediatamente conforme se cargan
- Estado de paginación interno separado de la UI

### ✅ Requirement 4: Search Input with Debounce
- Input de búsqueda con debounce de 3 segundos
- Hook personalizado `useDebounce`
- Indicador visual mientras se espera el debounce
- Reset automático: `page_number` a 0 y lista de resultados
- Nueva búsqueda se triggerea automáticamente después del debounce

### ✅ Requirement 5: Food Selection
- Click en cualquier alimento para seleccionarlo
- Estado almacena estructura completa del alimento:
  - `food_description`
  - `food_id`
  - `food_name`
  - `food_type`
  - `food_url`
- Indicador visual hover en tarjetas clickeables

### ✅ Requirement 6: Portion / Calorie Calculator
- Modal que muestra información completa del alimento seleccionado
- Muestra: `food_name`, `food_description`
- Placeholder de imagen
- Input para "gramos consumidos"
- Información nutricional detallada (por 100g)

### ✅ Requirement 7: Calorie Calculation Logic
- Extracción automática de calorías desde `food_description`
- Parser de texto: "Por 100g - Calorías: 112kcal"
- Fórmula: `calories = (grams / 100) * calories_per_100g`
- **Cálculo en tiempo real** cuando el input cambia
- Muestra resultado y fórmula utilizada

### ✅ Requirement 8: State Management
**React Hooks utilizados:**
- `useState`: Para manejo de estado local en todos los componentes
- `useEffect`: Para efectos secundarios (debounce, infinite scroll, cálculos)
- `useRef`: Para referencias (IntersectionObserver, prevención de duplicados)
- `useCallback`: Para memoización de funciones

**Estados principales:**
- `foods list`: Array acumulado de alimentos (useFoodSearch)
- `loading state`: Indicador de carga (isLoading)
- `page`: Tracking interno de paginación (currentPage)
- `search query`: Término de búsqueda debounced (searchExpression)
- `selected food`: Alimento seleccionado para calcular
- `grams input`: Cantidad en gramos (CalorieCalculator)

### ✅ Requirement 9: UX Details
- ✅ Loading spinner durante fetch
- ✅ Prevención de requests duplicados con `isFetchingRef`
- ✅ Edge case: API retorna objeto único → convertido a array
- ✅ Edge case: Sin resultados → mensaje amigable
- ✅ Infinite scroll deshabilitado durante carga
- ✅ Hover states en cards clickeables
- ✅ Keyboard navigation (Enter/Space en FoodCard)
- ✅ Click en backdrop cierra modal

### ✅ Requirement 10: Code Structure
```
/app
  /page.tsx → Main UI con integración de todos los componentes
  /api/foods/route.ts → Proxy de FatSecret con OAuth 1.0
/hooks
  /useDebounce.ts → Hook personalizado de debounce
  /useFoodSearch.ts → Hook de búsqueda e infinite scroll
/components
  /SearchInput.tsx → Input con debounce visual
  /FoodList.tsx → Lista con IntersectionObserver
  /FoodCard.tsx → Tarjeta individual de alimento
  /CalorieCalculator.tsx → Modal de cálculo
/lib
  /oauth.ts → Implementación OAuth 1.0 HMAC-SHA1
  /types.ts → TypeScript interfaces
  /nutrition.ts → Parsing y cálculo de calorías
```

### ✅ Requirement 11: Bonus
- ✅ UI moderna con Tailwind CSS
- ✅ IntersectionObserver para infinite scroll eficiente
- ✅ Gradientes y animaciones smooth
- ✅ Responsive dl Proyecto

```
/app
  ├─ page.tsx                    # Página principal con integración completa
  ├─ dashboard/page.tsx          # Dashboard con tabla de meals
  ├─ layout.tsx                  # Layout raíz con AuthProvider
  ├─ globals.css                 # Estilos globales + Tailwind
  └─ /api/foods/route.ts         # API proxy para FatSecret

/contexts
  └─ AuthContext.tsx             # Context de autenticación

/hooks
  ├─ useDebounce.ts              # Hook de debounce (3s)
  └─ useFoodSearch.ts            # Hook de búsqueda e infinite scroll

/components
  ├─ Login.tsx                   # Componente de inicio de sesión
  ├─ Signup.tsx                  # Componente de registro
  ├─ useDebounce.ts              # Hook de debounce (3s)
  └─ useFoodSearch.ts            # Hook de búsqueda e infinite scroll

/components
  ├─ SearchInput.tsx             # Input con debounce y visual feedback
  ├─ FoodList.tsx                # Lista con IntersectionObserver
  ├─ FoodCard.tsx                # Tarjeta individual (clickeable)
  └─ CalorieCalculator.tsx       # Modal de cálculo de calorías

/lib
  ├─ oauth.ts                    # OAuth 1.0 HMAC-SHA1
  ├─ types.ts                    # TypeScript interfaces
  └─ nutrition.ts                # Utilidades de parsing y cálculo
```
