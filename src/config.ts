/**
 * Application configuration
 * Controls whether to use mock data (localStorage) or real backend API
 */

// Demo mode uses localStorage, Production mode uses real backend API
export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
