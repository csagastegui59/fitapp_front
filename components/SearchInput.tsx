'use client';

import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchInputProps {
  onSearchChange: (value: string) => void;
  initialValue?: string;
}

export function SearchInput({ onSearchChange, initialValue = 'a' }: SearchInputProps) {
  const [inputValue, setInputValue] = useState(initialValue);
  const debouncedValue = useDebounce(inputValue, 3000);

  // Trigger search when debounced value changes
  useEffect(() => {
    if (debouncedValue) {
      onSearchChange(debouncedValue);
    }
  }, [debouncedValue, onSearchChange]);

  return (
    <div className="w-full">
      <label htmlFor="food-search" className="block text-sm font-medium text-gray-700 mb-2">
        Buscar alimentos
      </label>
      <div className="relative">
        <input
          id="food-search"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Escribe para buscar..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
        />
        {inputValue !== debouncedValue && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-blue-500 rounded-full"></div>
              <span>Esperando...</span>
            </div>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-500">
        La búsqueda se activará 3 segundos después de dejar de escribir
      </p>
    </div>
  );
}
