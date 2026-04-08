// API Configuration File
// Base URL and configuration for all API endpoints

export const BASE_URL = 'https://ledgerhisabapi.zerlak.com/api/v1/';

export const API_ENDPOINTS = {
  // Customer Endpoints
  CUSTOMERS: {
    SEARCH: '/customers/search',
    CREATE: '/customers/create',
    GET_BY_ID: (id) => `/customers/${id}`,
    UPDATE: (id) => `/customers/${id}`,
    DELETE: (id) => `/customers/${id}`,
    DELETE_BY_ID: (id) => `/customers/deleteById/${id}`
  },
  
  // Challan Endpoints
  CHALLANS: {
    GET_ALL: '/challans',
    CREATE: '/challans/create',
    GET_BY_ID: (id) => `/challans/${id}`,
    UPDATE: (id) => `/challans/${id}`,
    DELETE: (id) => `/challans/${id}`,
    DELETE_BY_ID: (id) => `/challans/deleteChallanById/${id}`,
    DOWNLOAD: (id) => `/challans/download/${id}`,
    FILTER: '/challans/filter'
  },
  
  // Goods/Cylinder Endpoints
  GOODS: {
    GET_ALL: '/goods',
    CREATE: '/goods/create',
    UPDATE: (id) => `/goods/${id}`,
    DELETE: (id) => `/goods/${id}`,
    SEARCH: '/goods/search'
  },
  
  // Cylinder Master Endpoints
  CYLINDERS: {
    GET_ALL: '/cylinders',
    CREATE: '/cylinders/create',
    UPDATE: (id) => `/cylinders/${id}`,
    DELETE: (id) => `/cylinders/${id}`,
    SEARCH: '/cylinders/search'
  },
  
  // Passbook Endpoints
  PASSBOOK: {
    GET_ALL: '/passbook',
    CREATE: '/passbook/create',
    UPDATE: (id) => `/passbook/${id}`,
    DELETE: (id) => `/passbook/${id}`,
    FILTER: '/passbook/filter'
  },
  
  // Profile Endpoints
  PROFILE: {
    GET: '/profile',
    UPDATE: '/profile/update',
    CHANGE_PASSWORD: '/profile/change-password'
  },
  
  // Settings Endpoints
  SETTINGS: {
    GET: '/settings',
    UPDATE: '/settings/update'
  }
};

// Helper function to build full URLs
export const buildApiUrl = (endpoint) => {
  return `${BASE_URL}${endpoint}`;
};

// Default headers for API requests
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

// Auth header helper
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    ...DEFAULT_HEADERS,
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

export default { BASE_URL, API_ENDPOINTS, buildApiUrl, getAuthHeaders };
