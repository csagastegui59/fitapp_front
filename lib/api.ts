/**
 * API utility functions for making authenticated requests
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';

/**
 * Handle unauthorized responses (401) by clearing session and redirecting to login
 */
function handleUnauthorized() {
  if (typeof window === 'undefined') return;
  
  // Clear all auth data
  localStorage.removeItem('fitapp_user');
  localStorage.removeItem('fitapp_access_token');
  localStorage.removeItem('fitapp_refresh_token');
  
  // Redirect to login page
  window.location.href = '/';
}

/**
 * Check response status and handle unauthorized errors
 */
async function handleResponse(response: Response) {
  if (response.status === 401) {
    handleUnauthorized();
    throw new Error('Session expired. Please login again.');
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response;
}

export const api = {
  /**
   * Get the stored access token
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('fitapp_access_token');
  },

  /**
   * Get the stored refresh token
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('fitapp_refresh_token');
  },

  /**
   * Make an authenticated GET request
   */
  async get(endpoint: string) {
    const token = this.getAccessToken();
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    await handleResponse(response);
    return response.json();
  },

  /**
   * Make an authenticated POST request
   */
  async post(endpoint: string, data: any) {
    const token = this.getAccessToken();
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
    });

    await handleResponse(response);
    return response.json();
  },

  /**
   * Make an authenticated PUT request
   */
  async put(endpoint: string, data: any) {
    const token = this.getAccessToken();
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
    });

    await handleResponse(response);
    return response.json();
  },

  /**
   * Make an authenticated PATCH request
   */
  async patch(endpoint: string, data: any) {
    const token = this.getAccessToken();
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
    });

    await handleResponse(response);
    return response.json();
  },

  /**
   * Make an authenticated DELETE request
   */
  async delete(endpoint: string) {
    const token = this.getAccessToken();
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    await handleResponse(response);
    
    // DELETE typically returns 200 OK with no content
    const text = await response.text();
    return text ? JSON.parse(text) : undefined;
  },
};

export default api;
