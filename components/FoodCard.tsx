'use client';

interface Food {
  food_id: string;
  food_name: string;
  food_type: string;
  food_description: string;
  food_url: string;
  brand_name?: string;
}

interface FoodCardProps {
  food: Food;
  onClick: () => void;
}

export function FoodCard({ food, onClick }: FoodCardProps) {
  // Parse nutrition info from food_description (supports English & Spanish)
  const getNutritionInfo = (description: string) => {
    const caloriesMatch = description.match(/(Calories|Calorías):\s*(\d+\.?\d*)kcal/i);
    const fatMatch = description.match(/(Fat|Grasa):\s*(\d+\.?\d*)g/i);
    const carbsMatch = description.match(/(Carbs|Carbohidratos):\s*(\d+\.?\d*)g/i);
    const proteinMatch = description.match(/(Protein|Proteína):\s*(\d+\.?\d*)g/i);

    return {
      calories: caloriesMatch ? caloriesMatch[2] : 'N/A',
      fat: fatMatch ? fatMatch[2] : 'N/A',
      carbs: carbsMatch ? carbsMatch[2] : 'N/A',
      protein: proteinMatch ? proteinMatch[2] : 'N/A',
    };
  };

  const nutrition = getNutritionInfo(food.food_description);

  return (
    <div 
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer group"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
        }
      }}
      aria-label={`Seleccionar ${food.food_name}`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
            {food.food_name}
          </h3>
          {food.brand_name && (
            <p className="text-sm text-gray-500">{food.brand_name}</p>
          )}
        </div>
        <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded ml-2">
          {food.food_type}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        <div className="bg-blue-50 rounded p-2">
          <p className="text-xs text-gray-600">Calorías</p>
          <p className="text-lg font-bold text-blue-900">{nutrition.calories}</p>
          <p className="text-xs text-gray-500">kcal/100g</p>
        </div>
        <div className="bg-yellow-50 rounded p-2">
          <p className="text-xs text-gray-600">Grasa</p>
          <p className="text-lg font-bold text-yellow-900">{nutrition.fat}g</p>
          <p className="text-xs text-gray-500">por 100g</p>
        </div>
        <div className="bg-purple-50 rounded p-2">
          <p className="text-xs text-gray-600">Carbohidratos</p>
          <p className="text-lg font-bold text-purple-900">{nutrition.carbs}g</p>
          <p className="text-xs text-gray-500">por 100g</p>
        </div>
        <div className="bg-red-50 rounded p-2">
          <p className="text-xs text-gray-600">Proteína</p>
          <p className="text-lg font-bold text-red-900">{nutrition.protein}g</p>
          <p className="text-xs text-gray-500">por 100g</p>
        </div>
      </div>

      {/* Click indicator */}
      <div className="mt-3 text-xs text-gray-400 group-hover:text-blue-500 transition-colors text-right">
        Click para calcular calorías →
      </div>
    </div>
  );
}
