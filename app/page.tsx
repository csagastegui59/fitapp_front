'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useFoodSearch } from '@/hooks/useFoodSearch';
import { Navbar } from '@/components/Navbar';
import { SearchInput } from '@/components/SearchInput';
import { FoodList } from '@/components/FoodList';
import { CalorieCalculator } from '@/components/CalorieCalculator';
import { Login } from '@/components/Login';
import { Signup } from '@/components/Signup';

interface SelectedFood {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
}

/**
 * Main page component - FitApp
 * 
 * State Management (Requirement 8):
 * - searchExpression: Current search query (debounced)
 * - selectedFood: Currently selected food for calorie calculation
 * - foods, isLoading, hasMore, currentPage: Managed by useFoodSearch hook
 * - grams input: Managed inside CalorieCalculator component
 */
export default function Home() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-blue-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // Show auth screens if not logged in
  if (!user) {
    if (authMode === 'login') {
      return <Login onToggleMode={() => setAuthMode('signup')} />;
    }
    return <Signup onToggleMode={() => setAuthMode('login')} />;
  }

  // User is authenticated - show main app
  return <AuthenticatedApp user={user} logout={logout} />;
}

function AuthenticatedApp({ user, logout }: { user: { email: string, name: string }, logout: () => void }) {
  // Search query state - triggers new search when changed
  const [searchExpression, setSearchExpression] = useState('a');
  
  // Selected food state - opens calculator modal when set
  const [selectedFood, setSelectedFood] = useState<SelectedFood | null>(null);
  
  // Custom hook manages: foods list, loading state, pagination, error handling
  // Implements infinite scroll - shows foods immediately as they're fetched
  const { foods, isLoading, error, hasMore, loadMore } = useFoodSearch({
    searchExpression,
  });

  // Handle food selection - opens calorie calculator modal
  const handleFoodSelect = (food: SelectedFood) => {
    setSelectedFood(food);
  };

  // Handle closing calculator modal
  const handleCloseCalculator = () => {
    setSelectedFood(null);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Buscar Alimentos</h1>
            <p className="text-gray-600">Encuentra alimentos y agrega a tu diario</p>
          </div>

          {/* Search Input */}
        <div className="mb-8 bg-white rounded-lg shadow-sm p-6">
          <SearchInput 
            onSearchChange={setSearchExpression} 
            initialValue="a"
          />
        </div>

        {/* Results Info */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Mostrando <span className="font-semibold">{foods.length}</span> alimentos
            {searchExpression && (
              <span> para &quot;<span className="font-semibold">{searchExpression}</span>&quot;</span>
            )}
          </p>
          {isLoading && foods.length === 0 && (
            <span className="text-sm text-blue-600">Cargando resultados iniciales...</span>
          )}
        </div>

        {/* Food List with Infinite Scroll */}
        <FoodList
          foods={foods}
          isLoading={isLoading}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onFoodSelect={handleFoodSelect}
          error={error}
        />

        {/* Calorie Calculator Modal */}
        {selectedFood && (
          <CalorieCalculator
            selectedFood={selectedFood}
            onClose={handleCloseCalculator}
          />
        )}
        </div>
      </main>
    </>
  );
}
