import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchHealthStatus } from '../services/api'

const HealthContext = createContext(null)

export function HealthProvider({ children }) {
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastChecked, setLastChecked] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchHealthStatus()
      setHealth(data)
      setLastChecked(new Date())
    } catch (err) {
      setHealth(null)
      const message =
        err.response?.data?.detail ||
        (err.code === 'ECONNABORTED'
          ? 'Health check timed out while contacting FastAPI backend.'
          : 'Unable to reach FastAPI backend at /api/health. Confirm the server is running.')
      setError(message)
      setLastChecked(new Date())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <HealthContext.Provider value={{ health, loading, error, lastChecked, refresh }}>
      {children}
    </HealthContext.Provider>
  )
}

export function useHealth() {
  const context = useContext(HealthContext)
  if (!context) {
    throw new Error('useHealth must be used inside a HealthProvider')
  }
  return context
}
