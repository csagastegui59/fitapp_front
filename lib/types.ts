export const FATSECRET_API_URL = 'https://platform.fatsecret.com/rest/server.api';

export interface FoodSearchParams {
  search_expression: string;
  page_number: number;
  max_results?: number;
  region?: string;
  language?: string;
}

export interface FatSecretFood {
  food_id: string;
  food_name: string;
  food_type: string;
  food_description: string;
  food_url: string;
  brand_name?: string;
}

export interface FoodSearchResponse {
  foods: {
    food: FatSecretFood[];
    max_results: string;
    page_number: string;
    total_results: string;
  };
}
