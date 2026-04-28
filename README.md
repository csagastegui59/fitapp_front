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
