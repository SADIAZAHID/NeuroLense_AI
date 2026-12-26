import { NavLink } from 'react-router-dom'
import { Sparkles, X } from 'lucide-react'
import { NAV_ITEMS } from '../constants/navigation'

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {open ? (
        <div
          className="fixed inset-0 z-30 bg-ink/25 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-borderSoft bg-[#F7F3FD] shadow-card transition-transform duration-200 lg:static lg:translate-x-0 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-borderSoft px-5">
          <div className="flex items-center gap-3">
            <div className="neurolens-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-lilacGlow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-ink">NeuroLens AI</div>
              <div className="text-[11px] font-medium text-lilac">Multimodal Assistant</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-inkMuted hover:bg-surfaceSoft hover:text-ink lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ path, label, icon: Icon, implemented, phase }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-surfaceSoft text-lilac shadow-sm ring-1 ring-lilac/15'
                    : 'text-inkMuted hover:bg-surfaceSoft/70 hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-lilac' : 'text-inkMuted group-hover:text-periwinkle'
                      }`}
                    />
                    <span>{label}</span>
                  </span>
                  {!implemented ? (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-white text-lilac'
                          : 'bg-canvas text-inkMuted group-hover:bg-white group-hover:text-lilac'
                      }`}
                    >
                      P{phase}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-borderSoft p-4">
          <div className="rounded-xl border border-borderSoft bg-canvas p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">Build Stage</span>
              <span className="rounded-full bg-surfaceSoft px-2 py-0.5 text-[10px] font-semibold text-lilac">
                Phase 1
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-inkMuted">
              See More. Understand More. Do More.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
