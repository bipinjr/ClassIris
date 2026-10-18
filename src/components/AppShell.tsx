import { NavLink, Outlet } from 'react-router-dom'
import { BookOpen, Camera, LayoutGrid, SlidersHorizontal, Users, CalendarCheck } from 'lucide-react'
import { useSession } from '@/lib/session'
import { cn } from 'cn'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/take', label: 'Take attendance', icon: Camera },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/sessions', label: 'Sessions', icon: CalendarCheck },
  { to: '/calibration', label: 'Calibration', icon: SlidersHorizontal },
  { to: '/research', label: 'Research', icon: BookOpen },
]

function Mark() {
  // Iris mark: concentric rings, the "focus" of a lens.
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".35" />
      <circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  )
}

export function AppShell() {
  const { error, session, isAdmin } = useSession()

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex sticky top-0 h-dvh flex-col gap-8 border-r bg-card/60 px-4 py-6 backdrop-blur">
        <div className="flex items-center gap-2.5 px-2 text-primary">
          <Mark />
          <span className="text-lg font-semibold tracking-tight text-foreground [font-stretch:92%]">ClassIris</span>
        </div>
        <nav aria-label="Main" className="grid gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              viewTransition
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground',
                  isActive && 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              <Icon className="size-4.5" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-3 text-xs text-muted-foreground">
          {error ? (
            <p role="alert" className="text-destructive">Not connected: {error}</p>
          ) : session ? (
            <p>
              {session.user.email}
              {!isAdmin && <span className="block text-destructive">Not an admin yet</span>}
            </p>
          ) : (
            <p>Connecting…</p>
          )}
        </div>
      </aside>

      {/* Page — the only region that animates on navigation */}
      <main className="min-w-0 pb-24 md:pb-0 [view-transition-name:page]">
        <Outlet />
      </main>

      {/* Mobile tab bar */}
      <nav
        aria-label="Main"
        className="md:hidden fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t bg-card/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            viewTransition
            className={({ isActive }) =>
              cn('flex flex-col items-center gap-1 py-2.5 text-[0.68rem] font-medium text-muted-foreground', isActive && 'text-primary')
            }
          >
            <Icon className="size-5" strokeWidth={1.75} />
            <span className="truncate max-w-full px-1">{label === 'Take attendance' ? 'Take' : label === 'Calibration' ? 'Tune' : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
