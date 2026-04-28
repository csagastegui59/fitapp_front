'use client';

import { useEffect, useRef } from 'react';
import { FoodCard } from './FoodCard';

interface Food {
  food_id: string;
  food_name: string;
  food_type: string;
  food_description: string;
  food_url: string;
  brand_name?: string;
}

interface FoodListProps {
  foods: Food[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onFoodSelect: (food: Food) => void;
  error: string | null;
}

export function FoodList({ foods, isLoading, hasMore, onLoadMore, onFoodSelect, error }: FoodListProps) {
  const observerTarget = useRef<HTMLDivElement>(null);

  // Set up Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Only load more if: user scrolled to bottom, there are more items, and not currently loading
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, onLoadMore]);

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <div className="flex items-start">
          <svg className="w-6 h-6 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-semibold">Error al cargar alimentos</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Empty state (no results and not loading)
  if (foods.length === 0 && !isLoading) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center text-gray-500">
        <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <p className="text-lg font-medium">No se encontraron alimentos</p>
        <p className="text-sm mt-2">Intenta con otro término de búsqueda</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Food cards grid */}
      <div className="grid gap-4">
        {foods.map((food) => (
          <FoodCard 
            key={food.food_id} 
            food={food} 
            onClick={() => onFoodSelect(food)}
          />
        ))}
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin h-8 w-8 border-4 border-gray-200 border-t-blue-500 rounded-full"></div>
            <span className="text-gray-600 font-medium">Cargando más alimentos...</span>
          </div>
        </div>
      )}

      {/* Intersection observer target - invisible trigger for infinite scroll */}
      {hasMore && !isLoading && (
        <div ref={observerTarget} className="h-10" aria-hidden="true" />
      )}

      {/* End of results message */}
      {!hasMore && foods.length > 0 && (
        <div className="text-center py-8 border-t border-gray-200">
          <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-500 font-medium">Has llegado al final</p>
          <p className="text-sm text-gray-400 mt-1">No hay más resultados para mostrar</p>
        </div>
      )}
    </div>
  );
}
