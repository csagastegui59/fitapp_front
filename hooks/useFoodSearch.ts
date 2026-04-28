import { useState, useEffect, useCallback, useRef } from 'react';

interface Food {
  food_id: string;
  food_name: string;
  food_type: string;
  food_description: string;
  food_url: string;
  brand_name?: string;
}

interface FoodSearchResponse {
  foods: Food[];
  page_number: string;
  max_results: string;
  total_results: string;
}

interface UseFoodSearchOptions {
  searchExpression: string;
}

/**
 * Custom hook for food search with infinite scroll
 * 
 * State Management (Requirement 8):
 * - foods: Array of accumulated food items (Generic type only)
 * - isLoading: Loading state for UI feedback
 * - error: Error message if request fails
 * - hasMore: Whether more results are available
 * - currentPage: Internal page tracking (separate from UI)
 * 
 * UX Features (Requirement 9):
 * - Prevents duplicate requests with isFetchingRef
 * - Handles single object vs array from API (handled in API route)
 * - Shows foods immediately as they are fetched
 * - Resets state on search expression change
 * 
 * @param searchExpression - Search term (debounced from user input)
 */
export function useFoodSearch({ 
  searchExpression
}: UseFoodSearchOptions) {
  // State: Accumulated food items
  const [foods, setFoods] = useState<Food[]>([]);
  
  // State: Loading indicator
  const [isLoading, setIsLoading] = useState(false);
  
  // State: Error message
  const [error, setError] = useState<string | null>(null);
  
  // State: Whether more results are available
  const [hasMore, setHasMore] = useState(true);
  
  // State: Current page number (internal tracking)
  const [currentPage, setCurrentPage] = useState(0);
  
  // Ref: Prevent duplicate requests (Requirement 9)
  const isFetchingRef = useRef(false);

  // Reset state when search expression changes (Requirement 4)
  useEffect(() => {
    setFoods([]);
    setCurrentPage(0);
    setHasMore(true);
    setError(null);
    isFetchingRef.current = false;
  }, [searchExpression]);

  // Fetch foods from API
  const fetchFoods = useCallback(async (pageNumber: number) => {
    // Prevent duplicate requests (Requirement 9)
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        search_expression: searchExpression,
        page_number: pageNumber.toString(),
      });

      const response = await fetch(`/api/foods?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch foods');
      }

      const data: FoodSearchResponse = await response.json();
      
      // Get filtered foods from this page
      const newFoods = data.foods || [];
      
      // Immediately add to foods list (no batch accumulation)
      if (newFoods.length > 0) {
        setFoods(prev => [...prev, ...newFoods]);
      }

      // Update page tracking
      setCurrentPage(pageNumber + 1);

      // Check if there are more results to fetch from API
      // Note: API returns 20 items per page (unfiltered), but we only show Generic
      const totalApiResults = parseInt(data.total_results) || 0;
      const hasMoreResults = totalApiResults > (pageNumber + 1) * 20;
      setHasMore(hasMoreResults);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setHasMore(false);
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [searchExpression]);

  // Initial load
  useEffect(() => {
    if (searchExpression) {
      fetchFoods(0);
    }
  }, [searchExpression]); // Only trigger on searchExpression change

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore && !isFetchingRef.current) {
      fetchFoods(currentPage);
    }
  }, [isLoading, hasMore, currentPage, fetchFoods]);

  return {
    foods,
    isLoading,
    error,
    hasMore,
    loadMore,
  };
}
