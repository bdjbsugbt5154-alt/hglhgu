'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  LayoutDashboard,
  ListTodo,
  Timer,
  CalendarDays,
  TrendingUp,
  LogOut,
} from 'lucide-react'

const links = [
  { href: '/', label: 'الرئيسية', icon: LayoutDashboard },
  { href: '/tasks', label: 'المهام', icon: ListTodo },
  { href: '/timer', label: 'المؤقت', icon: Timer },
  { href: '/planner', label: 'الجدول', icon: CalendarDays },
  { href: '/progress', label: 'التقدم', icon: TrendingUp },
]

export function SidebarNav({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const signOut = async () => {
    await authClient.signOut()
    router.push('/sign-in')
    router.refresh()
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-l border-sidebar-border bg-sidebar min-h-svh sticky top-0 max-h-svh">
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <BookOpen className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-sidebar-foreground leading-tight">
              مذاكرتي
            </p>
            <p className="text-xs text-muted-foreground">ثانوية عامة — رياضة</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 px-3" aria-label="التنقل الرئيسي">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )}
              >
                <Icon className="size-4.5" aria-hidden="true" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-sidebar-border px-3 py-4">
          <p className="px-3 pb-2 text-xs text-muted-foreground truncate">
            {userName}
          </p>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-sidebar-border bg-sidebar md:hidden"
        aria-label="التنقل الرئيسي"
      >
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium',
                active ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
