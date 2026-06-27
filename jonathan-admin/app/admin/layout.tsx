'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Settings,
  Phone,
  LogOut,
  Crown,
} from 'lucide-react'

const NAV = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Fan Cards', href: '/admin/fan-cards', icon: CreditCard },
  { label: 'Card Settings', href: '/admin/fan-settings', icon: Settings },
  { label: 'Support Numbers', href: '/admin/support-numbers', icon: Phone },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.push('/login')
    }
  }, [user, isAdmin, loading, router])

  if (loading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Crown className="w-8 h-8 text-gold animate-pulse" />
          <p className="text-zinc-500 text-sm">Verifying access…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-obsidian flex">
      {/* Sidebar */}
      <aside
        className="w-60 shrink-0 flex flex-col border-r border-obsidian-300 bg-obsidian-100"
        style={{ boxShadow: '1px 0 20px rgba(0,0,0,0.5)' }}
      >
        {/* Brand */}
        <div className="px-6 py-7 border-b border-obsidian-300">
          <p className="text-[10px] tracking-[0.25em] text-gold uppercase mb-1">Admin Panel</p>
          <p className="font-display text-white text-lg leading-tight tracking-wide">Jonathan</p>
          <p className="font-display text-gold text-lg leading-tight tracking-widest">Roumie</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-gold text-obsidian'
                    : 'text-zinc-400 hover:text-white hover:bg-obsidian-300'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* User + Logout */}
        <div className="px-3 pb-6 border-t border-obsidian-300 pt-4">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-zinc-500 truncate">{user.email}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:text-red-400 hover:bg-obsidian-300 transition-all duration-150"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
