import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { SidebarNav } from '@/components/sidebar-nav'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  return (
    <div className="min-h-svh bg-background md:flex">
      <SidebarNav userName={session.user.name} />
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8">
        {children}
      </main>
    </div>
  )
}
