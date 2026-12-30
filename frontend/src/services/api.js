import axios from 'axios'

// Use Vite proxy (/api -> http://127.0.0.1:8000) in dev when VITE_API_BASE_URL is unset,
// or call the configured backend base URL directly.
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL
const baseURL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, '') : ''

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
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

/**
 * Call GET /api/vision/status to inspect YOLO dependency/model readiness.
 */
export async function fetchVisionStatus() {
  const response = await apiClient.get('/api/vision/status')
  return response.data
}

/**
 * Upload an image or webcam frame to POST /api/vision/detect.
 * Uses a generous timeout because the first CPU run may download/load yolov8n.pt.
 */
export async function detectObjects(
  file,
  { confidence = 0.25, includeAnnotated = true, signal } = {}
) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('confidence', String(confidence))
  formData.append('include_annotated', String(includeAnnotated))

  const response = await apiClient.post('/api/vision/detect', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 120000,
    signal,
  })
  return response.data
}

export const API_TARGET_LABEL = baseURL || 'Vite proxy (/api -> http://127.0.0.1:8000)'
