import { NextRequest, NextResponse } from 'next/server';
import { createOAuthClient, buildSignedUrl } from '@/lib/oauth';
import { 
  FATSECRET_API_URL, 
  FoodSearchResponse, 
  FatSecretFood 
} from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    // Get search parameters from the request
    const searchParams = request.nextUrl.searchParams;
    const searchExpression = searchParams.get('search_expression');
    const pageNumber = searchParams.get('page_number') || '0';

    // Validate required parameters
    if (!searchExpression) {
      return NextResponse.json(
        { error: 'search_expression is required' },
        { status: 400 }
      );
    }

    // Get FatSecret API credentials from environment variables
    const consumerKey = process.env.FATSECRET_CONSUMER_KEY;
    const consumerSecret = process.env.FATSECRET_CONSUMER_SECRET;

    if (!consumerKey || !consumerSecret) {
      console.error('Missing FatSecret API credentials');
      return NextResponse.json(
        { error: 'API credentials not configured' },
        { status: 500 }
      );
    }

    // Create OAuth client
    const oauth = createOAuthClient({
      consumerKey,
      consumerSecret,
    });

    // Build API parameters
    const apiParams = {
      method: 'foods.search',
      search_expression: searchExpression,
      page_number: pageNumber,
      max_results: '20',
      format: 'json',
      region: 'PE',
      language: 'es',
    };

    // Build signed URL
    const signedUrl = buildSignedUrl(oauth, FATSECRET_API_URL, apiParams);

    // Make request to FatSecret API
    const response = await fetch(signedUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('FatSecret API error:', response.statusText);
      return NextResponse.json(
        { error: 'Failed to fetch data from FatSecret API' },
        { status: response.status }
      );
    }

    const data: FoodSearchResponse = await response.json();

    // Filter results to only include Generic food type
    let foods: FatSecretFood[] = [];
    
    if (data.foods && data.foods.food) {
      // Handle both single object and array responses
      const foodArray = Array.isArray(data.foods.food) 
        ? data.foods.food 
        : [data.foods.food];
      
      foods = foodArray
    }

    // Return filtered results
    return NextResponse.json({
      foods,
      page_number: data.foods?.page_number || pageNumber,
      max_results: data.foods?.max_results || '20',
      total_results: data.foods?.total_results || '0',
    });

  } catch (error) {
    console.error('Error in /api/foods:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
