import { Activity, AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react'

const VARIANTS = {
  ready: {
    classes: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    iconClass: 'text-emerald-700',
    icon: CheckCircle2,
    defaultLabel: 'Ready',
  },
  ok: {
    classes: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    iconClass: 'text-emerald-700',
    icon: CheckCircle2,
    defaultLabel: 'Connected',
  },
  connected: {
    classes: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    iconClass: 'text-emerald-700',
    icon: CheckCircle2,
    defaultLabel: 'Connected',
  },
  degraded: {
    classes: 'border-amber-300 bg-amber-100 text-amber-900',
    iconClass: 'text-amber-700',
    icon: AlertTriangle,
    defaultLabel: 'Degraded',
  },
  unavailable: {
    classes: 'border-rose-300 bg-rose-100 text-rose-900',
    iconClass: 'text-rose-700',
    icon: AlertTriangle,
    defaultLabel: 'Unavailable',
  },
  unconfigured: {
    classes: 'border-amber-300 bg-amber-100 text-amber-900',
    iconClass: 'text-amber-700',
    icon: AlertTriangle,
    defaultLabel: 'Unconfigured',
  },
  planned: {
    classes: 'border-violet-300 bg-violet-100 text-violet-900',
    iconClass: 'text-violet-700',
    icon: Clock,
    defaultLabel: 'Planned',
  },
  loading: {
    classes: 'border-violet-300 bg-violet-100 text-violet-900',
    iconClass: 'text-violet-700',
    icon: Loader2,
    defaultLabel: 'Checking...',
  },
}

export default function StatusBadge({ status = 'planned', label }) {
  const variant = VARIANTS[status] || {
    classes: 'border-slate-300 bg-slate-100 text-slate-800',
    iconClass: 'text-slate-600',
    icon: Activity,
    defaultLabel: status,
  }
  const Icon = variant.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variant.classes}`}
    >
      <Icon className={`h-3.5 w-3.5 ${variant.iconClass} ${status === 'loading' ? 'animate-spin' : ''}`} />
      {label || variant.defaultLabel}
    </span>
  )
}
