import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Camera,
  Database,
  Eye,
  FileText,
  History,
  MessageSquare,
  Mic,
  RefreshCw,
  Server,
} from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { useHealth } from '../context/HealthContext'

const QUICK_ACTIONS = [
  {
    to: '/vision-studio',
    title: 'Vision Studio',
    desc: 'Webcam & uploaded image object detection via YOLO.',
    icon: Camera,
    phase: 2,
    implemented: true,
    iconBg: 'border-indigo-200 bg-indigo-50 text-periwinkle',
  },
  {
    to: '/image-intelligence',
    title: 'Image Intelligence',
    desc: 'Scene descriptions and visual Q&A with context.',
    icon: Eye,
    phase: 3,
    iconBg: 'border-violet-200 bg-violet-50 text-lilac',
  },
  {
    to: '/chat',
    title: 'AI Chat',
    desc: 'Context-aware conversations with image attachments.',
    icon: MessageSquare,
    phase: 4,
    iconBg: 'border-violet-200 bg-surfaceSoft text-lilac',
  },
  {
    to: '/voice',
    title: 'Voice Assistant',
    desc: 'Whisper speech-to-text and spoken responses.',
    icon: Mic,
    phase: 5,
    iconBg: 'border-pink-200 bg-pink-50 text-blush',
  },
  {
    to: '/documents',
    title: 'Document Lab',
    desc: 'PDF extraction, PaddleOCR, summaries, and Q&A.',
    icon: FileText,
    phase: 6,
    iconBg: 'border-emerald-200 bg-emerald-50 text-mint',
  },
  {
    to: '/history',
    title: 'History',
    desc: 'Browse and manage persisted analyses and chats.',
    icon: History,
    phase: 7,
    iconBg: 'border-indigo-200 bg-indigo-50 text-periwinkle',
  },
]

const SERVICE_LABELS = {
  api: 'FastAPI Core API',
  vision_detection: 'Vision Detection (YOLO)',
  visual_intelligence: 'Visual Intelligence (VQA)',
  ai_chat: 'AI Chat Service',
  speech: 'Speech Recognition (Whisper)',
  documents_ocr: 'Document Lab & OCR',
  history_auth: 'History & Authentication',
}

export default function Dashboard() {
  const { health, loading, error, lastChecked, refresh } = useHealth()

  const serviceEntries = health?.services ? Object.entries(health.services) : []

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Hero Banner */}
      <section className="neurolens-card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-lilac-light/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-blush/15 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-lilac-light/40 bg-surfaceSoft px-3 py-1 text-xs font-semibold text-lilac">
              <Activity className="h-3.5 w-3.5" />
              Phase 2 Active — YOLO Vision Studio Ready
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Welcome to NeuroLens AI
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-inkMuted sm:text-base">
              See More. Understand More. Do More. A CPU-first multimodal AI assistant unifying
              computer vision, visual Q&A, chat, speech, OCR, and document intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="neurolens-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lilacGlow transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Re-check Health
            </button>
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-xl border border-borderSoft bg-surface px-4 py-2.5 text-sm font-medium text-ink transition hover:border-lilac/35 hover:bg-surfaceSoft hover:text-lilac"
            >
              System Settings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Error alert when backend is unreachable */}
      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-statusDanger-bg p-4 text-statusDanger-text sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-statusDanger" />
            <div>
              <h3 className="text-sm font-semibold text-ink">Backend Connection Error</h3>
              <p className="mt-0.5 text-xs text-statusDanger-text">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="shrink-0 rounded-xl border border-rose-200 bg-surface px-3 py-1.5 text-xs font-medium text-statusDanger-text hover:bg-rose-50"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Top live status KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="neurolens-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm font-medium text-inkMuted">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-mint">
                <Server className="h-4 w-4" />
              </span>
              Backend API
            </div>
            {loading ? (
              <StatusBadge status="loading" />
            ) : error ? (
              <StatusBadge status="unavailable" label="Offline" />
            ) : (
              <StatusBadge status="ready" label="Online" />
            )}
          </div>
          <div className="mt-4 text-2xl font-bold text-ink">
            {loading ? '...' : error ? 'Unreachable' : `v${health?.version}`}
          </div>
          <p className="mt-1 text-xs text-inkMuted">
            {error
              ? 'Start FastAPI with uvicorn on port 8000.'
              : `Environment: ${health?.environment || 'unknown'}`}
          </p>
        </div>

        <div className="neurolens-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm font-medium text-inkMuted">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-periwinkle">
                <Database className="h-4 w-4" />
              </span>
              PostgreSQL Database
            </div>
            {loading ? (
              <StatusBadge status="loading" />
            ) : (
              <StatusBadge status={health?.database?.status || 'unavailable'} />
            )}
          </div>
          <div className="mt-4 text-2xl font-bold text-ink">
            {loading
              ? '...'
              : health?.database?.status === 'connected'
                ? 'Connected'
                : 'Not Connected'}
          </div>
          <p className="mt-1 truncate text-xs text-inkMuted" title={health?.database?.detail || ''}>
            {loading
              ? 'Testing SELECT 1...'
              : health?.database?.detail || 'Configure DATABASE_URL in backend/.env.'}
          </p>
        </div>

        <div className="neurolens-card p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm font-medium text-inkMuted">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surfaceSoft text-lilac">
                <Activity className="h-4 w-4" />
              </span>
              Last Health Check
            </div>
            <StatusBadge status="ready" label="Live Probe" />
          </div>
          <div className="mt-4 text-2xl font-bold text-ink">
            {lastChecked ? lastChecked.toLocaleTimeString() : '—'}
          </div>
          <p className="mt-1 text-xs text-inkMuted">
            Source:{' '}
            <code className="rounded bg-surfaceSoft px-1.5 py-0.5 text-[11px] font-medium text-lilac">
              GET /api/health
            </code>
          </p>
        </div>
      </section>

      {/* Quick actions grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-ink">Workspace Modules</h3>
            <p className="text-xs text-inkMuted">
              Modules unlock incrementally by phase. No mock AI responses are shown.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map(({ to, title, desc, icon: Icon, phase, implemented, iconBg }) => (
            <Link key={to} to={to} className="nl-card nl-card-hover group flex flex-col p-5">
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <StatusBadge
                  status={implemented ? 'ready' : 'planned'}
                  label={implemented ? 'Active' : `Phase ${phase}`}
                />
              </div>
              <h4 className="mt-4 text-sm font-semibold text-ink transition-colors group-hover:text-lilac">
                {title}
              </h4>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-inkMuted">{desc}</p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-lilac">
                {implemented ? 'Open studio' : 'View plan'}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Service status table & empty recent activity */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="neurolens-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-borderSoft pb-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">Service Readiness Matrix</h3>
              <p className="text-xs text-inkMuted">Reported live by FastAPI backend</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 py-6">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-10 animate-pulse rounded-xl bg-surfaceSoft" />
              ))}
            </div>
          ) : serviceEntries.length === 0 ? (
            <div className="py-10 text-center text-sm text-inkMuted">
              Service status unavailable until the backend health endpoint responds.
            </div>
          ) : (
            <div className="mt-2 divide-y divide-borderSoft/70">
              {serviceEntries.map(([key, svc]) => (
                <div
                  key={key}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="text-sm font-medium text-ink">
                      {SERVICE_LABELS[key] || key}
                    </div>
                    <div className="text-xs text-inkMuted">
                      {svc.provider ? `${svc.provider} • ` : ''}
                      {svc.note}
                    </div>
                  </div>
                  <StatusBadge
                    status={svc.status}
                    label={svc.status === 'ready' ? 'Ready' : `Phase ${svc.phase}`}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="neurolens-card flex flex-col p-5">
          <div className="border-b border-borderSoft pb-3">
            <h3 className="text-sm font-semibold text-ink">Recent Activity</h3>
            <p className="text-xs text-inkMuted">Persisted analyses & conversations</p>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-borderSoft bg-surfaceSoft text-periwinkle">
              <History className="h-5 w-5" />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-ink">No activity yet</h4>
            <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-inkMuted">
              Real analyses and chat sessions will appear here once Phases 2–7 are implemented and
              connected to PostgreSQL.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
