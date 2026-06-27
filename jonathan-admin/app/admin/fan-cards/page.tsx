'use client'

import { useEffect, useState } from 'react'
import {
  collection, getDocs, doc, updateDoc, query, orderBy, where
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { FanCardOrder } from '@/types'
import { CheckCircle, XCircle, RefreshCw, Filter } from 'lucide-react'

type FilterType = 'all' | 'pending' | 'approved' | 'rejected'

const statusColor: Record<string, string> = {
  pending: 'text-orange-400 bg-orange-950',
  approved: 'text-green-400 bg-green-950',
  rejected: 'text-red-400 bg-red-950',
}

export default function FanCardsPage() {
  const [orders, setOrders] = useState<FanCardOrder[]>([])
  const [filter, setFilter] = useState<FilterType>('all')
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const q =
        filter === 'all'
          ? query(collection(db, 'fanCardOrders'), orderBy('createdAt', 'desc'))
          : query(
              collection(db, 'fanCardOrders'),
              where('status', '==', filter),
              orderBy('createdAt', 'desc')
            )
      const snap = await getDocs(q)
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() } as FanCardOrder)))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [filter]) // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    setActionId(id)
    try {
      await updateDoc(doc(db, 'fanCardOrders', id), { status })
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      )
    } finally {
      setActionId(null)
    }
  }

  const FILTERS: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] text-gold uppercase mb-1">Orders</p>
          <h1 className="text-2xl font-semibold text-white">Fan Card Orders</h1>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-6 bg-obsidian-200 border border-obsidian-400 rounded-lg p-1 w-fit">
        <Filter size={13} className="text-zinc-500 ml-2 mr-1" />
        {FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
              filter === value
                ? 'bg-gold text-obsidian'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-obsidian-200 border border-obsidian-400 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-obsidian-300 rounded animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-zinc-600 text-sm">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-xs border-b border-obsidian-300">
                  <th className="text-left px-6 py-3 font-medium">Card Name</th>
                  <th className="text-left px-6 py-3 font-medium">Card #</th>
                  <th className="text-left px-6 py-3 font-medium">User</th>
                  <th className="text-left px-6 py-3 font-medium">Payment</th>
                  <th className="text-left px-6 py-3 font-medium">Amount</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                  <th className="text-left px-6 py-3 font-medium">Date</th>
                  <th className="text-left px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-obsidian-300 last:border-0 hover:bg-obsidian-300 transition-colors"
                  >
                    <td className="px-6 py-3 text-white font-medium">{order.cardName}</td>
                    <td className="px-6 py-3 text-gold font-mono text-xs">{order.cardNumber}</td>
                    <td className="px-6 py-3">
                      <div>
                        <p className="text-white text-xs">{order.userName}</p>
                        <p className="text-zinc-500 text-xs">{order.userEmail}</p>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-zinc-400 capitalize">
                      {order.paymentMethod}
                      {order.cryptoCurrency && (
                        <span className="ml-1 text-xs text-gold">({order.cryptoCurrency})</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-zinc-300">
                      ${order.amountPaid?.toFixed(2)}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-zinc-500 text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      {order.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateStatus(order.id, 'approved')}
                            disabled={actionId === order.id}
                            title="Approve"
                            className="p-1.5 rounded-lg text-green-400 hover:bg-green-950 transition-colors disabled:opacity-40"
                          >
                            <CheckCircle size={15} />
                          </button>
                          <button
                            onClick={() => updateStatus(order.id, 'rejected')}
                            disabled={actionId === order.id}
                            title="Reject"
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-950 transition-colors disabled:opacity-40"
                          >
                            <XCircle size={15} />
                          </button>
                        </div>
                      )}
                      {order.status !== 'pending' && (
                        <button
                          onClick={() => updateStatus(order.id, 'pending')}
                          disabled={actionId === order.id}
                          className="text-xs text-zinc-500 hover:text-white transition-colors disabled:opacity-40"
                        >
                          Reset
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-zinc-600 mt-3">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
    </div>
  )
}
