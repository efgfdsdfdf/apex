/**
 * Environment Variable Loader for Vanilla JavaScript
 * This file loads environment variables from the .env file
 * and makes them available globally for use in HTML pages
 */

// Try to load from import.meta.env (Vite) first, then fall back to window globals
async function loadEnv() {
  try {
    // For Vite projects, environment variables are available as import.meta.env
    // For vanilla JS, we need to fetch them from the server
    const response = await fetch('/api/env');
    if (response.ok) {
      const env = await response.json();
      window.ENV = env;
      return env;
    }
  } catch (err) {
    console.warn('Could not load environment from server:', err);
  }

  // Fallback: Set default values or prompt user
  window.ENV = {
    VITE_SUPABASE_URL: localStorage.getItem('SUPABASE_URL') || '',
    VITE_SUPABASE_ANON_KEY: localStorage.getItem('SUPABASE_ANON_KEY') || '',
    VITE_API_BASE_URL: window.location.origin + '/api',
  };

  return window.ENV;
}

// Load environment on script load
loadEnv();
