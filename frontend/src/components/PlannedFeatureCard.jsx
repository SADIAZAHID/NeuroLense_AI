import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import StatusBadge from './StatusBadge'

const ACCENT_STYLES = {
  lilac: {
    iconBox: 'border-violet-200 bg-violet-50 text-lilac',
    dot: 'bg-lilac',
  },
  periwinkle: {
    iconBox: 'border-indigo-200 bg-indigo-50 text-periwinkle',
    dot: 'bg-periwinkle',
  },
  blush: {
    iconBox: 'border-pink-200 bg-pink-50 text-blush',
    dot: 'bg-blush',
  },
  mint: {
    iconBox: 'border-emerald-200 bg-emerald-50 text-mint',
    dot: 'bg-mint',
  },
}

/**
 * Honest placeholder view for modules scheduled in Phases 2-7.
 * Never fabricates AI outputs, detections, or fake camera/microphone prompts.
 */
export default function PlannedFeatureCard({
  icon: Icon,
  title,
  phase,
  summary,
  capabilities = [],
  endpoint,
  privacyNote,
  accent = 'lilac',
  children,
}) {
  const accentStyle = ACCENT_STYLES[accent] || ACCENT_STYLES.lilac

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="neurolens-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${accentStyle.iconBox}`}
            >
              {Icon ? <Icon className="h-6 w-6" /> : null}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold text-ink">{title}</h2>
                <StatusBadge status="planned" label={`Planned — Phase ${phase}`} />
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-inkMuted">{summary}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-borderSoft bg-canvas p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              Planned Capabilities
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-ink">
              {capabilities.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentStyle.dot}`} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-borderSoft bg-canvas p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              Integration Contract
            </h3>
            <p className="mt-3 text-sm text-ink">
              Target backend endpoint:{' '}
              <code className="rounded-md border border-borderSoft bg-surfaceSoft px-1.5 py-0.5 text-xs font-medium text-lilac">
                {endpoint}
              </code>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-inkMuted">
              This feature is intentionally unimplemented in Phase 1 so no simulated or hardcoded
              AI outputs are displayed. It will be wired to a real backend service once Phase{' '}
              {phase} is approved.
            </p>
            {privacyNote ? (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-ink">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-periwinkle" />
                <span>{privacyNote}</span>
              </div>
            ) : null}
          </div>
        </div>

        {children ? <div className="mt-5">{children}</div> : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-borderSoft pt-5">
          <span className="text-xs text-inkMuted">
            Currently running Phase 1 foundation (React + FastAPI + health check).
          </span>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-borderSoft bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:border-lilac/40 hover:bg-surfaceSoft hover:text-lilac"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
