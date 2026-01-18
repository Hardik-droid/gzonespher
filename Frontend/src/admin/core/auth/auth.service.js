/**
 * Authentication service - connects to backend API
 */
import api from '@/admin/core/api/client.js';

const AUTH_TOKEN_KEY = 'gzs_admin_token';
const AUTH_USER_KEY = 'gzs_admin';

/**
 * Store auth token
 */
const setAuthToken = (token, user) => {
  sessionStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(token));
  sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

/**
 * Get auth token
 */
const getAuthToken = () => {
  try {
    return JSON.parse(sessionStorage.getItem(AUTH_TOKEN_KEY) || 'null');
  } catch {
    return null;
  }
};

/**
 * Get current user
 */
const getCurrentUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem(AUTH_USER_KEY) || 'null');
  } catch {
    return null;
  }
};

/**
 * Clear auth data
 */
const clearAuth = () => {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_USER_KEY);
};

export const AuthService = {
  /**
   * Login with email and password
   */
  async login({ email, password }) {
    try {
      // Call backend login endpoint
      const response = await api.post('/api/admin/auth/login', {
        email,
        password,
      });

      // Backend returns 'token' field, not 'access_token'
      const token = response.token || response.access_token;
      
      if (token) {
        const user = {
          email: response.email || email,
          role: response.role || 'admin',
        };
        
        setAuthToken(
          { access_token: token },
          user
        );
        
        return user;
      }

      throw new Error('Invalid response from server');
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed. Please check your credentials.');
    }
  },

  /**
   * Get current user info
   */
  me() {
    const user = getCurrentUser();
    
    // If user exists but no token, clear it
    if (user && !getAuthToken()) {
      clearAuth();
      return null;
    }
    
    return user;
  },

  /**
   * Logout
   */
  logout() {
    clearAuth();
  },

  /**
   * Get current auth token (for manual API calls if needed)
   */
  getToken() {
    const token = getAuthToken();
    return token?.access_token || null;
  },
};

export default AuthService;
