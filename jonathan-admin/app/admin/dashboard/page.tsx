'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { FanCardOrder } from '@/types'
import { Users, CreditCard, Clock, DollarSign } from 'lucide-react'

interface Stats {
  totalUsers: number
  totalFanCards: number
  pendingOrders: number
  totalRevenue: number
  recentOrders: FanCardOrder[]
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalFanCards: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [usersSnap, cardsSnap, pendingSnap, recentSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'fanCardOrders')),
          getDocs(query(collection(db, 'fanCardOrders'), where('status', '==', 'pending'))),
          getDocs(
            query(collection(db, 'fanCardOrders'), orderBy('createdAt', 'desc'), limit(5))
          ),
        ])

        const allCards = cardsSnap.docs.map((d) => d.data() as FanCardOrder)
        const revenue = allCards
          .filter((c) => c.status === 'approved')
          .reduce((sum, c) => sum + (c.amountPaid || 0), 0)

        setStats({
          totalUsers: usersSnap.size,
          totalFanCards: cardsSnap.size,
          pendingOrders: pendingSnap.size,
          totalRevenue: revenue,
          recentOrders: recentSnap.docs.map((d) => ({ id: d.id, ...d.data() } as FanCardOrder)),
        })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const STAT_CARDS = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-950',
    },
    {
      label: 'Fan Cards Sold',
      value: stats.totalFanCards,
      icon: CreditCard,
      color: 'text-gold',
      bg: 'bg-yellow-950',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'text-orange-400',
      bg: 'bg-orange-950',
    },
    {
      label: 'Total Revenue (USD)',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-400',
      bg: 'bg-green-950',
    },
  ]

  const statusColor: Record<string, string> = {
    pending: 'text-orange-400 bg-orange-950',
    approved: 'text-green-400 bg-green-950',
    rejected: 'text-red-400 bg-red-950',
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] text-gold uppercase mb-1">Overview</p>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-obsidian-200 border border-obsidian-400 rounded-xl p-5 animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="bg-obsidian-200 border border-obsidian-400 rounded-xl p-5"
              style={{ boxShadow: '0 2px 20px rgba(0,0,0,0.3)' }}
            >
              <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
                <Icon size={18} className={color} />
              </div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-zinc-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Recent orders */}
      <div className="bg-obsidian-200 border border-obsidian-400 rounded-xl">
        <div className="px-6 py-4 border-b border-obsidian-400">
          <h2 className="text-sm font-semibold text-white">Recent Fan Card Orders</h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 bg-obsidian-300 rounded animate-pulse" />
            ))}
          </div>
        ) : stats.recentOrders.length === 0 ? (
          <div className="p-10 text-center text-zinc-600 text-sm">No orders yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-xs border-b border-obsidian-300">
                  <th className="text-left px-6 py-3 font-medium">Name</th>
                  <th className="text-left px-6 py-3 font-medium">Email</th>
                  <th className="text-left px-6 py-3 font-medium">Amount</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                  <th className="text-left px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-obsidian-300 last:border-0 hover:bg-obsidian-300 transition-colors"
                  >
                    <td className="px-6 py-3 text-white">{order.cardName}</td>
                    <td className="px-6 py-3 text-zinc-400">{order.userEmail}</td>
                    <td className="px-6 py-3 text-zinc-300">
                      ${order.amountPaid?.toFixed(2)} {order.currency}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-zinc-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
