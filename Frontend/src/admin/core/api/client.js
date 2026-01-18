/**
 * API Client for backend communication
 */

// API Base URL - can be set via environment variable
// Remove trailing slashes and /api/v1 if present to avoid double prefixes
let baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
baseUrl = baseUrl.replace(/\/+$/, ''); // Remove trailing slashes
// If base URL ends with /api/v1, remove it (endpoints already include /api/admin)
if (baseUrl.endsWith('/api/v1')) {
  baseUrl = baseUrl.replace('/api/v1', '');
}
const API_BASE_URL = baseUrl;

/**
 * Get auth token from session storage
 */
const getAuthToken = () => {
  try {
    const auth = sessionStorage.getItem('gzs_admin_token');
    return auth ? JSON.parse(auth) : null;
  } catch {
    return null;
  }
};

/**
 * Make API request with authentication
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add auth token if available
  if (token && token.access_token) {
    headers['Authorization'] = `Bearer ${token.access_token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    
    // Handle 204 No Content responses (common for DELETE requests)
    if (response.status === 204) {
      return null; // No content to parse
    }
    
    // Handle empty responses
    const contentLength = response.headers.get('content-length');
    if (contentLength === '0') {
      return null;
    }
    
    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    let data;
    
    // Check if response has content before trying to parse
    const text = await response.text();
    
    // If response is empty, return null
    if (!text || text.trim() === '') {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`);
      }
      return null;
    }
    
    // Try to parse as JSON
    if (contentType && contentType.includes('application/json')) {
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        // If JSON parsing fails but response is OK, return the text
        if (response.ok) {
          return { message: text };
        }
        throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
      }
    } else {
      // Not JSON, try to parse anyway or return as text
      try {
        data = JSON.parse(text);
      } catch {
        // If not JSON and response is OK, return text as message
        if (response.ok) {
          return { message: text };
        }
        data = { message: text || 'Unknown error' };
      }
    }

    if (!response.ok) {
      // Handle validation errors
      if (response.status === 422 && data.error?.details) {
        const errorMessages = data.error.details.map(err => 
          `${err.field}: ${err.message}`
        ).join(', ');
        throw new Error(errorMessages || data.error?.message || 'Validation error');
      }
      
      // Handle other errors
      throw new Error(
        data.error?.message || 
        data.message || 
        data.detail ||
        `Request failed: ${response.status} ${response.statusText}`
      );
    }

    return data;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error: Could not connect to server. Make sure the backend is running on http://localhost:8000');
    }
    // Handle other fetch errors (CORS, timeout, etc.)
    if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
      throw new Error('Network error: Could not connect to server. Make sure the backend is running on http://localhost:8000');
    }
    throw error;
  }
}

export const api = {
  /**
   * GET request
   */
  get(endpoint, params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        searchParams.append(key, value);
      }
    });
    const queryString = searchParams.toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return apiRequest(url, { method: 'GET' });
  },

  /**
   * POST request
   */
  post(endpoint, data) {
    return apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * PUT request
   */
  put(endpoint, data) {
    return apiRequest(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * DELETE request
   */
  delete(endpoint) {
    return apiRequest(endpoint, { method: 'DELETE' });
  },
};

export default api;
