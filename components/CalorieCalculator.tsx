'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { extractCaloriesPer100g, calculateCalories, parseNutritionInfo } from '@/lib/nutrition';
import { api } from '@/lib/api';

interface SelectedFood {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
}

interface CalorieCalculatorProps {
  selectedFood: SelectedFood;
  onClose: () => void;
}

export function CalorieCalculator({ selectedFood, onClose }: CalorieCalculatorProps) {
  // State: grams input (Requirement 8)
  const [grams, setGrams] = useState<string>('100');
  
  // State: calculated total calories
  const [totalCalories, setTotalCalories] = useState<number>(0);
  
  // State: loading when saving to backend
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Extract nutrition info from food description
  const caloriesPer100g = extractCaloriesPer100g(selectedFood.food_description);
  const nutrition = parseNutritionInfo(selectedFood.food_description);

  // Real-time calorie calculation (Requirement 7)
  // Recalculates whenever grams input changes
  useEffect(() => {
    const gramsNum = parseFloat(grams);
    
    if (!isNaN(gramsNum) && caloriesPer100g !== null) {
      const calculated = calculateCalories(gramsNum, caloriesPer100g);
      setTotalCalories(calculated);
    } else {
      setTotalCalories(0);
    }
  }, [grams, caloriesPer100g]);

  const handleGramsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or valid numbers (including decimals)
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setGrams(value);
    }
  };

  const handleAddToDiary = async () => {
    try {
      setIsSaving(true);

      // Get current date in YYYY-MM-DD format
      const today = new Date();
      const mealDate = today.toISOString().split('T')[0];

      // Prepare meal data according to backend CreateMealDto
      const mealData = {
        name: selectedFood.food_name,
        quantity: parseFloat(grams) || 0,
        unit: 'g',
        calories_per_100g: caloriesPer100g || 0,
        calories: totalCalories,
        meal_date: mealDate,
      };

      const response = await api.post('/meals', mealData);

      toast.success('Alimento agregado', {
        description: `${selectedFood.food_name}: ${grams}g - ${totalCalories.toFixed(1)} kcal`,
      });
      
      // Close modal after successful save
      onClose();
    } catch (error) {
      console.error('Error al agregar meal:', error);
      toast.error('Error al guardar', {
        description: 'Verifica que estés autenticado y que el backend esté corriendo.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
      onClick={(e) => {
        // Close modal when clicking backdrop
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto my-4">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-start z-10">
          <div className="flex-1 min-w-0 pr-2">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">{selectedFood.food_name}</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                {selectedFood.food_type}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            aria-label="Cerrar"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 py-4 sm:py-6">
          {/* Placeholder Image - Hidden on mobile */}
          <div className="mb-4 sm:mb-6 bg-gray-100 rounded-lg h-32 sm:h-48 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-xs sm:text-sm">Imagen no disponible</p>
            </div>
          </div>

          {/* Food Description */}
          <div className="mb-4 sm:mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Información Nutricional</h3>
            <p className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded">
              {selectedFood.food_description}
            </p>
          </div>

          {/* Nutrition Facts (per 100g) */}
          {nutrition.calories !== null && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="bg-blue-50 rounded p-2 sm:p-3">
                <p className="text-[10px] sm:text-xs text-gray-600">Calorías</p>
                <p className="text-lg sm:text-xl font-bold text-blue-900">{nutrition.calories}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">kcal/100g</p>
              </div>
              {nutrition.fat !== null && (
                <div className="bg-yellow-50 rounded p-2 sm:p-3">
                  <p className="text-[10px] sm:text-xs text-gray-600">Grasa</p>
                  <p className="text-lg sm:text-xl font-bold text-yellow-900">{nutrition.fat}g</p>
                  <p className="text-[10px] sm:text-xs text-gray-500">por 100g</p>
                </div>
              )}
              {nutrition.carbs !== null && (
                <div className="bg-purple-50 rounded p-2 sm:p-3">
                  <p className="text-[10px] sm:text-xs text-gray-600">Carbohidratos</p>
                  <p className="text-lg sm:text-xl font-bold text-purple-900">{nutrition.carbs}g</p>
                  <p className="text-[10px] sm:text-xs text-gray-500">por 100g</p>
                </div>
              )}
              {nutrition.protein !== null && (
                <div className="bg-red-50 rounded p-2 sm:p-3">
                  <p className="text-[10px] sm:text-xs text-gray-600">Proteína</p>
                  <p className="text-lg sm:text-xl font-bold text-red-900">{nutrition.protein}g</p>
                  <p className="text-[10px] sm:text-xs text-gray-500">por 100g</p>
                </div>
              )}
            </div>
          )}

          {/* Grams Input */}
          <div className="mb-4 sm:mb-6">
            <label htmlFor="grams-input" className="block text-sm font-semibold text-gray-700 mb-2">
              Gramos Consumidos
            </label>
            <div className="relative">
              <input
                id="grams-input"
                type="text"
                inputMode="decimal"
                value={grams}
                onChange={handleGramsChange}
                placeholder="Ingresa los gramos"
                className="w-full px-3 sm:px-4 py-2 sm:py-3 pr-10 sm:pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base sm:text-lg font-medium"
              />
              <span className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm sm:text-base">
                g
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Ingresa la cantidad en gramos para calcular las calorías totales
            </p>
          </div>

          {/* Calculated Calories */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 sm:p-6 text-white">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs sm:text-sm opacity-90 mb-1">Calorías Totales</p>
                <p className="text-4xl sm:text-5xl font-bold">{totalCalories.toFixed(1)}</p>
                <p className="text-xs sm:text-sm opacity-90 mt-1">kcal</p>
              </div>
              {grams && parseFloat(grams) > 0 && caloriesPer100g !== null && (
                <div className="text-right hidden sm:block">
                  <p className="text-sm opacity-90">Fórmula:</p>
                  <p className="text-xs opacity-75 mt-1">
                    ({grams}g / 100) × {caloriesPer100g}kcal
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Info */}
          {caloriesPer100g === null && (
            <div className="mt-4 p-2 sm:p-3 bg-yellow-50 border border-yellow-200 rounded text-xs sm:text-sm text-yellow-800">
              ⚠️ No se pudo extraer información calórica de este alimento
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={onClose}
              className="w-full sm:flex-1 px-3 sm:px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base font-medium order-2 sm:order-1"
            >
              Cerrar
            </button>
            <button
              className="w-full sm:flex-1 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base font-medium disabled:bg-gray-400 disabled:cursor-not-allowed order-1 sm:order-2"
              onClick={handleAddToDiary}
              disabled={isSaving || !grams || parseFloat(grams) <= 0}
            >
              {isSaving ? 'Guardando...' : 'Agregar a mi Diario'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
