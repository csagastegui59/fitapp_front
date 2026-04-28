'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { MealTable } from '@/components/MealTable';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Meal {
  id: string;
  name: string;
  quantity: number | string;
  unit: string;
  calories_per_100g: number | string;
  calories: number | string;
  meal_date: string;
  created_at: string;
}

interface PaginatedResponse {
  data: Meal[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  
  const [meals, setMeals] = useState<Meal[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Date filter states
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  // Fetch meals
  const fetchMeals = async (page: number = 1, start?: string, end?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Build query params
      let url = `/meals?page=${page}&limit=15`;
      if (start && end) {
        url += `&start_date=${start}&end_date=${end}`;
      }
      
      const response: PaginatedResponse = await api.get(url);
      
      setMeals(response.data);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (error) {
      console.error('Error fetching meals:', error);
      setError('Error al cargar los registros. Verifica tu conexión.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMeals(currentPage);
    }
  }, [user]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchMeals(page, startDate, endDate);
  };

  const handleMealUpdated = () => {
    fetchMeals(currentPage, startDate, endDate);
  };

  const handleMealDeleted = () => {
    // If we deleted the last item on a page that's not the first page, go back one page
    if (meals.length === 1 && currentPage > 1) {
      fetchMeals(currentPage - 1, startDate, endDate);
    } else {
      fetchMeals(currentPage, startDate, endDate);
    }
  };

  // Validate and apply date filter
  const handleApplyFilter = () => {
    // Validation: both dates must be filled or both empty
    if ((startDate && !endDate) || (!startDate && endDate)) {
      toast.error('Error de validación', {
        description: 'Debes seleccionar ambas fechas (inicio y fin)',
      });
      return;
    }

    // Validation: start date must not be after end date
    if (startDate && endDate && startDate > endDate) {
      toast.error('Error de validación', {
        description: 'La fecha de inicio no puede ser mayor a la fecha fin',
      });
      return;
    }

    // Apply filter (reset to page 1)
    setCurrentPage(1);
    fetchMeals(1, startDate, endDate);
    
    if (startDate && endDate) {
      toast.success('Filtro aplicado', {
        description: `Mostrando registros del ${formatDateDisplay(startDate)} al ${formatDateDisplay(endDate)}`,
      });
    }
  };

  // Clear date filter
  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
    fetchMeals(1);
    toast.success('Filtro limpiado', {
      description: 'Mostrando todos los registros',
    });
  };

  const formatDateDisplay = (dateString: string) => {
    const [year, month, day] = dateString.split('T')[0].split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-blue-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Mi Diario de Alimentos</h1>
          <p className="text-sm sm:text-base text-gray-600">
            Historial completo de tus consumos registrados
          </p>
        </div>

        {/* Date Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">Filtrar por fecha</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Start Date */}
              <div>
                <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha inicio
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>

              {/* End Date */}
              <div>
                <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha fin
                </label>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-2 sm:col-span-2 lg:col-span-2 items-end">
                <button
                  onClick={handleApplyFilter}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors text-sm"
                >
                  Aplicar filtro
                </button>
                <button
                  onClick={handleClearFilter}
                  disabled={!startDate && !endDate}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Limpiar
                </button>
              </div>
            </div>

            {/* Info Text */}
            {startDate && endDate && (
              <div className="flex items-start gap-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  Mostrando registros del <strong>{formatDateDisplay(startDate)}</strong> al{' '}
                  <strong>{formatDateDisplay(endDate)}</strong>. Total de registros: <strong>{total}</strong>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
            <div className="flex">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="ml-2 sm:ml-3 text-xs sm:text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-lg shadow-sm p-8 sm:p-12 text-center">
            <div className="animate-spin h-10 w-10 sm:h-12 sm:w-12 border-4 border-gray-200 border-t-blue-500 rounded-full mx-auto mb-4"></div>
            <p className="text-sm sm:text-base text-gray-600">Cargando registros...</p>
          </div>
        )}

        {/* Meals Table */}
        {!isLoading && !error && (
          <MealTable
            meals={meals}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            onMealUpdated={handleMealUpdated}
            onMealDeleted={handleMealDeleted}
          />
        )}
      </main>
    </div>
  );
}
