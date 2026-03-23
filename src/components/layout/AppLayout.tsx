import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  Clock3,
  LayoutDashboard,
  ListChecks,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { PropsWithChildren, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Appointments', href: '/appointments', icon: CalendarDays },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Sequences', href: '/sequences', icon: ListChecks },
  { label: 'Waitlist', href: '/waitlist', icon: Clock3 },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function AppLayout({ children }: PropsWithChildren) {
  const [isMobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const initials = useMemo(() => {
    const text = user?.email ?? 'SU'
    return text.slice(0, 2).toUpperCase()
  }, [user?.email])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className='flex min-h-screen bg-slate-50 dark:bg-slate-950'>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className='mb-6 flex items-center justify-between'>
          <h1 className='text-xl font-bold'>ShowUp</h1>
          <button className='md:hidden' onClick={() => setMobileOpen(false)}>
            <X className='h-5 w-5' />
          </button>
        </div>
        <nav className='space-y-1'>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className='h-4 w-4' />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      <main className='flex-1 p-4 md:p-8'>
        <div className='mb-6 flex items-center justify-between'>
          <button className='rounded-md border p-2 md:hidden' onClick={() => setMobileOpen((s) => !s)}>
            <Menu className='h-4 w-4' />
          </button>

          <div className='ml-auto flex items-center gap-2'>
            <Button onClick={toggleTheme} className='bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200'>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Button>

            <div className='relative'>
              <button
                className='flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900'
                onClick={() => setMenuOpen((open) => !open)}
              >
                <Avatar fallback={initials} />
                <ChevronDown className='h-4 w-4' />
              </button>
              {menuOpen && (
                <div className='absolute right-0 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900'>
                  <p className='mb-2 border-b border-slate-200 px-2 pb-2 text-xs text-slate-500 dark:border-slate-700'>
                    {user?.email ?? 'Signed in'}
                  </p>
                  <button className='w-full rounded px-2 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800' onClick={handleSignOut}>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {children}
      </main>
    </div>
  )
}
