import { Activity, AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react'

const VARIANTS = {
  ready: {
    classes: 'border-emerald-200 bg-statusSuccess-bg text-statusSuccess-text',
    iconClass: 'text-statusSuccess',
    icon: CheckCircle2,
    defaultLabel: 'Ready',
  },
  ok: {
    classes: 'border-emerald-200 bg-statusSuccess-bg text-statusSuccess-text',
    iconClass: 'text-statusSuccess',
    icon: CheckCircle2,
    defaultLabel: 'Connected',
  },
  connected: {
    classes: 'border-emerald-200 bg-statusSuccess-bg text-statusSuccess-text',
    iconClass: 'text-statusSuccess',
    icon: CheckCircle2,
    defaultLabel: 'Connected',
  },
  degraded: {
    classes: 'border-amber-200 bg-statusWarning-bg text-statusWarning-text',
    iconClass: 'text-statusWarning',
    icon: AlertTriangle,
    defaultLabel: 'Degraded',
  },
  unavailable: {
    classes: 'border-rose-200 bg-statusDanger-bg text-statusDanger-text',
    iconClass: 'text-statusDanger',
    icon: AlertTriangle,
    defaultLabel: 'Unavailable',
  },
  unconfigured: {
    classes: 'border-amber-200 bg-statusWarning-bg text-statusWarning-text',
    iconClass: 'text-statusWarning',
    icon: AlertTriangle,
    defaultLabel: 'Unconfigured',
  },
  planned: {
    classes: 'border-borderSoft bg-surfaceSoft text-lilac',
    iconClass: 'text-periwinkle',
    icon: Clock,
    defaultLabel: 'Planned',
  },
  loading: {
    classes: 'border-lilac-light/40 bg-surfaceSoft text-lilac',
    iconClass: 'text-lilac',
    icon: Loader2,
    defaultLabel: 'Checking...',
  },
}

export default function StatusBadge({ status = 'planned', label }) {
  const variant = VARIANTS[status] || {
    classes: 'border-borderSoft bg-surfaceSoft text-inkMuted',
    iconClass: 'text-inkMuted',
    icon: Activity,
    defaultLabel: status,
  }
  const Icon = variant.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${variant.classes}`}
    >
      <Icon className={`h-3.5 w-3.5 ${variant.iconClass} ${status === 'loading' ? 'animate-spin' : ''}`} />
      {label || variant.defaultLabel}
    </span>
  )
}
