import axios from 'axios'

// Use Vite proxy (/api -> http://127.0.0.1:8000) in dev when VITE_API_BASE_URL is unset,
// or call the configured backend base URL directly.
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL
const baseURL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, '') : ''

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
})

/**
 * Call GET /api/health to verify live backend and database status.
 */
export async function fetchHealthStatus() {
  const response = await apiClient.get('/api/health')
  return response.data
}

export const API_TARGET_LABEL = baseURL || 'Vite proxy (/api -> http://127.0.0.1:8000)'
