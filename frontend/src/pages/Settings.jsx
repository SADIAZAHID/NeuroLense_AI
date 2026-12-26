import { Database, RefreshCw, Server, Shield } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { useHealth } from '../context/HealthContext'
import { API_TARGET_LABEL } from '../services/api'

export default function Settings() {
  const { health, loading, error, refresh } = useHealth()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="neurolens-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderSoft pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surfaceSoft text-lilac">
              <Server className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink">Connection & Environment Status</h2>
              <p className="text-xs text-inkMuted">
                Read-only diagnostics from the FastAPI backend. Secrets never leave the server.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-borderSoft bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-lilac/35 hover:bg-surfaceSoft hover:text-lilac disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-borderSoft bg-canvas p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              API Target
            </dt>
            <dd className="mt-1.5 break-all text-sm font-medium text-ink">{API_TARGET_LABEL}</dd>
          </div>
          <div className="rounded-xl border border-borderSoft bg-canvas p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              Backend Status
            </dt>
            <dd className="mt-1.5">
              {loading ? (
                <StatusBadge status="loading" />
              ) : error ? (
                <StatusBadge status="unavailable" label="Offline" />
              ) : (
                <StatusBadge status={health?.status || 'ok'} />
              )}
            </dd>
          </div>
          <div className="rounded-xl border border-borderSoft bg-canvas p-4 sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              AI / Vision Provider (Server Env)
            </dt>
            <dd className="mt-2 flex flex-wrap items-center gap-3">
              {loading ? (
                <StatusBadge status="loading" />
              ) : health?.services?.visual_intelligence?.provider &&
                health.services.visual_intelligence.provider !== 'Not configured' ? (
                <>
                  <StatusBadge
                    status="ready"
                    label={`Configured: ${health.services.visual_intelligence.provider}`}
                  />
                  <span className="text-xs text-inkMuted">
                    Key stored safely in backend environment (Phase 3/4 endpoints not yet active).
                  </span>
                </>
              ) : (
                <StatusBadge status="unconfigured" label="Not configured" />
              )}
            </dd>
          </div>
          <div className="rounded-xl border border-borderSoft bg-canvas p-4 sm:col-span-2">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-inkMuted">
              <Database className="h-3.5 w-3.5 text-periwinkle" />
              Database Status
            </dt>
            <dd className="mt-2 flex flex-wrap items-center gap-3">
              {loading ? (
                <StatusBadge status="loading" />
              ) : (
                <StatusBadge status={health?.database?.status || 'unavailable'} />
              )}
              <span className="text-xs font-medium text-ink">
                {health?.database?.dialect || 'postgresql+psycopg2'}
              </span>
            </dd>
            {health?.database?.detail ? (
              <p className="mt-2 text-xs text-inkMuted">{health.database.detail}</p>
            ) : null}
          </div>
        </dl>
      </div>

      <div className="neurolens-card p-6">
        <div className="flex items-center gap-3 border-b border-borderSoft pb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-periwinkle">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink">Security & Provider Configuration</h2>
            <p className="text-xs text-inkMuted">
              API keys and database credentials are configured exclusively via backend environment
              variables.
            </p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm text-ink">
          <li>
            • Copy{' '}
            <code className="rounded border border-borderSoft bg-surfaceSoft px-1.5 py-0.5 text-xs font-medium text-lilac">
              .env.example
            </code>{' '}
            to{' '}
            <code className="rounded border border-borderSoft bg-surfaceSoft px-1.5 py-0.5 text-xs font-medium text-lilac">
              backend/.env
            </code>{' '}
            to configure PostgreSQL and optional AI providers.
          </li>
          <li>
            • Never place API keys or secrets inside{' '}
            <code className="rounded border border-borderSoft bg-surfaceSoft px-1.5 py-0.5 text-xs font-medium text-lilac">
              frontend/.env
            </code>{' '}
            variables prefixed with{' '}
            <code className="rounded border border-borderSoft bg-surfaceSoft px-1.5 py-0.5 text-xs font-medium text-lilac">
              VITE_
            </code>
            .
          </li>
          <li>
            • Optional cloud vision/chat keys (Gemini, OpenAI, or local Ollama) are not required for
            the core application to start.
          </li>
        </ul>
      </div>
    </div>
  )
}
