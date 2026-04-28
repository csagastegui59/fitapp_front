/**
 * Extracts calories per 100g from food description
 * Supports both English and Spanish formats
 * Examples: 
 * - "Per 100g - Calories: 60kcal | Fat: 3.25g..."
 * - "Por 100g - Calorías: 112kcal | Grasa: 1.5g..."
 * @param description - Food description string
 * @returns Calories per 100g or null if not found
 */
export function extractCaloriesPer100g(description: string): number | null {
  // Try both English and Spanish formats
  const caloriesMatch = description.match(/(Calories|Calorías):\s*(\d+\.?\d*)kcal/i);
  
  if (caloriesMatch && caloriesMatch[2]) {
    return parseFloat(caloriesMatch[2]);
  }
  
  return null;
}

/**
 * Calculates total calories based on grams consumed
 * Formula: (grams / 100) * caloriesPer100g
 * @param grams - Grams consumed
 * @param caloriesPer100g - Calories per 100g
 * @returns Total calories
 */
export function calculateCalories(grams: number, caloriesPer100g: number): number {
  if (grams <= 0 || caloriesPer100g <= 0) {
    return 0;
  }
  
  return (grams / 100) * caloriesPer100g;
}

/**
 * Extracts all nutrition information from food description
 * Supports both English and Spanish formats
 * @param description - Food description string
 * @returns Nutrition info object
 */
export function parseNutritionInfo(description: string) {
  // Support both English and Spanish with alternation
  const caloriesMatch = description.match(/(Calories|Calorías):\s*(\d+\.?\d*)kcal/i);
  const fatMatch = description.match(/(Fat|Grasa):\s*(\d+\.?\d*)g/i);
  const carbsMatch = description.match(/(Carbs|Carbohidratos):\s*(\d+\.?\d*)g/i);
  const proteinMatch = description.match(/(Protein|Proteína):\s*(\d+\.?\d*)g/i);

  return {
    calories: caloriesMatch ? parseFloat(caloriesMatch[2]) : null,
    fat: fatMatch ? parseFloat(fatMatch[2]) : null,
    carbs: carbsMatch ? parseFloat(carbsMatch[2]) : null,
    protein: proteinMatch ? parseFloat(proteinMatch[2]) : null,
  };
}
