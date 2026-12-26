import { Menu, RefreshCw } from 'lucide-react'
import { useHealth } from '../context/HealthContext'
import StatusBadge from './StatusBadge'

export default function Header({ title, subtitle, onMenuClick }) {
  const { health, loading, error, refresh } = useHealth()

  const apiBadge = loading
    ? { status: 'loading', label: 'Checking API...' }
    : error
      ? { status: 'unavailable', label: 'API Offline' }
      : health?.status === 'ok'
        ? { status: 'ok', label: 'API & DB Connected' }
        : { status: 'degraded', label: 'API Online (DB Pending)' }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-borderSoft bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-borderSoft bg-surface p-2 text-inkMuted transition hover:bg-surfaceSoft hover:text-lilac lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold text-ink sm:text-lg">{title}</h1>
          {subtitle ? <p className="hidden text-xs text-inkMuted sm:block">{subtitle}</p> : null}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <StatusBadge status={apiBadge.status} label={apiBadge.label} />
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          title="Refresh backend health status"
          className="inline-flex items-center gap-1.5 rounded-xl border border-borderSoft bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-lilac/35 hover:bg-surfaceSoft hover:text-lilac disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
    </header>
  )
}
