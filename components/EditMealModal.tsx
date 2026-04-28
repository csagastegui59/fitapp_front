'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface Meal {
  id: string;
  name: string;
  quantity: number | string;
  unit: string;
  calories_per_100g: number | string;
  calories: number | string;
  meal_date: string;
}

interface EditMealModalProps {
  meal: Meal;
  onClose: () => void;
  onUpdate: (id: string, quantity: number, calories: number) => Promise<void>;
}

export function EditMealModal({ meal, onClose, onUpdate }: EditMealModalProps) {
  // Parse numbers from backend (PostgreSQL Decimals come as strings)
  const caloriesPer100g = typeof meal.calories_per_100g === 'string' 
    ? parseFloat(meal.calories_per_100g) 
    : meal.calories_per_100g;
  
  const initialCalories = typeof meal.calories === 'string'
    ? parseFloat(meal.calories)
    : meal.calories;

  const [quantity, setQuantity] = useState<string>(meal.quantity.toString());
  const [calculatedCalories, setCalculatedCalories] = useState<number>(initialCalories);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Calculate calories when quantity changes
  useEffect(() => {
    const quantityNum = parseFloat(quantity);
    
    if (!isNaN(quantityNum) && caloriesPer100g > 0) {
      const calculated = (quantityNum * caloriesPer100g) / 100;
      setCalculatedCalories(parseFloat(calculated.toFixed(2)));
    } else {
      setCalculatedCalories(0);
    }
  }, [quantity, caloriesPer100g]);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string or valid numbers (including decimals)
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setQuantity(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const quantityNum = parseFloat(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      toast.error('Cantidad inválida', {
        description: 'Por favor ingresa una cantidad mayor a 0',
      });
      return;
    }

    setIsSaving(true);
    try {
      await onUpdate(meal.id, quantityNum, calculatedCalories);
      toast.success('Meal actualizado', {
        description: `${meal.name}: ${quantityNum}g - ${calculatedCalories.toFixed(1)} kcal`,
      });
      onClose();
    } catch (error) {
      console.error('Error al actualizar meal:', error);
      toast.error('Error al actualizar', {
        description: 'No se pudo actualizar el alimento. Intenta nuevamente.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full my-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 sm:px-6 py-3 sm:py-4 rounded-t-lg">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0 pr-2">
              <h2 className="text-lg sm:text-xl font-bold text-white truncate">Editar Consumo</h2>
              <p className="text-blue-100 text-xs sm:text-sm mt-1 truncate">{meal.name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-100 transition-colors flex-shrink-0"
              aria-label="Cerrar"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-4 sm:px-6 py-4 sm:py-6">
          {/* Info Cards */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-6">
            <div className="bg-gray-50 rounded-lg p-2 sm:p-3">
              <p className="text-xs text-gray-600 mb-1">Calorías/100g</p>
              <p className="text-base sm:text-lg font-bold text-gray-900">{caloriesPer100g}</p>
              <p className="text-xs text-gray-500">kcal</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2 sm:p-3">
              <p className="text-xs text-gray-600 mb-1">Fecha</p>
              <p className="text-base sm:text-lg font-bold text-gray-900">
                {(() => {
                  const [year, month, day] = meal.meal_date.split('T')[0].split('-');
                  const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                  return date.toLocaleDateString('es-PE', { month: 'short', day: 'numeric' });
                })()}
              </p>
            </div>
          </div>

          {/* Quantity Input */}
          <div className="mb-4 sm:mb-6">
            <label htmlFor="quantity-input" className="block text-sm font-semibold text-gray-700 mb-2">
              Cantidad Consumida
            </label>
            <div className="relative">
              <input
                id="quantity-input"
                type="text"
                inputMode="decimal"
                value={quantity}
                onChange={handleQuantityChange}
                placeholder="Ingresa la cantidad"
                className="w-full px-3 sm:px-4 py-2 sm:py-3 pr-10 sm:pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base sm:text-lg font-medium"
                disabled={isSaving}
              />
              <span className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm sm:text-base">
                {meal.unit}
              </span>
            </div>
          </div>

          {/* Calculated Calories Display */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex items-baseline justify-between text-white">
              <div>
                <p className="text-xs sm:text-sm opacity-90 mb-1">Calorías Totales</p>
                <p className="text-3xl sm:text-4xl font-bold">{calculatedCalories.toFixed(1)}</p>
                <p className="text-xs sm:text-sm opacity-90 mt-1">kcal</p>
              </div>
              {quantity && parseFloat(quantity) > 0 && (
                <div className="text-right text-[10px] sm:text-xs opacity-75 hidden sm:block">
                  <p>Fórmula:</p>
                  <p>({quantity}{meal.unit} / 100) × {caloriesPer100g}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-full sm:flex-1 px-3 sm:px-4 py-2 sm:py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base font-medium disabled:opacity-50 order-2 sm:order-1"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving || !quantity || parseFloat(quantity) <= 0}
              className="w-full sm:flex-1 px-3 sm:px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base font-medium disabled:bg-gray-400 disabled:cursor-not-allowed order-1 sm:order-2"
            >
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
