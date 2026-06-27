'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, doc, updateDoc, deleteDoc, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { AdminUser } from '@/types'
import { Search, Ban, Trash2, CheckCircle, RefreshCw } from 'lucide-react'

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [filtered, setFiltered] = useState<AdminUser[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')))
      const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() } as AdminUser))
      setUsers(list)
      setFiltered(list)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(
      users.filter(
        (u) =>
          u.email?.toLowerCase().includes(q) ||
          u.displayName?.toLowerCase().includes(q)
      )
    )
  }, [search, users])

  const toggleBan = async (user: AdminUser) => {
    setActionId(user.uid)
    try {
      await updateDoc(doc(db, 'users', user.uid), { banned: !user.banned })
      setUsers((prev) =>
        prev.map((u) => (u.uid === user.uid ? { ...u, banned: !u.banned } : u))
      )
    } finally {
      setActionId(null)
    }
  }

  const deleteUser = async (uid: string) => {
    if (!confirm('Delete this user permanently? This cannot be undone.')) return
    setActionId(uid)
    try {
      await deleteDoc(doc(db, 'users', uid))
      setUsers((prev) => prev.filter((u) => u.uid !== uid))
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] text-gold uppercase mb-1">Manage</p>
          <h1 className="text-2xl font-semibold text-white">Users</h1>
        </div>
        <button
          onClick={fetchUsers}
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm pl-9 pr-4 py-2.5 bg-obsidian-200 border border-obsidian-400 rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-gold transition-colors"
        />
      </div>

      {/* Table */}
      <div className="bg-obsidian-200 border border-obsidian-400 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-obsidian-300 rounded animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-zinc-600 text-sm">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-xs border-b border-obsidian-300">
                  <th className="text-left px-6 py-3 font-medium">Name</th>
                  <th className="text-left px-6 py-3 font-medium">Email</th>
                  <th className="text-left px-6 py-3 font-medium">Fan Cards</th>
                  <th className="text-left px-6 py-3 font-medium">Joined</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                  <th className="text-left px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr
                    key={user.uid}
                    className="border-b border-obsidian-300 last:border-0 hover:bg-obsidian-300 transition-colors"
                  >
                    <td className="px-6 py-3 text-white">
                      {user.displayName || <span className="text-zinc-500">—</span>}
                    </td>
                    <td className="px-6 py-3 text-zinc-400">{user.email}</td>
                    <td className="px-6 py-3 text-zinc-400">{user.fanCardCount ?? 0}</td>
                    <td className="px-6 py-3 text-zinc-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          user.banned
                            ? 'text-red-400 bg-red-950'
                            : 'text-green-400 bg-green-950'
                        }`}
                      >
                        {user.banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleBan(user)}
                          disabled={actionId === user.uid}
                          title={user.banned ? 'Unban user' : 'Ban user'}
                          className={`p-1.5 rounded-lg transition-colors ${
                            user.banned
                              ? 'text-green-400 hover:bg-green-950'
                              : 'text-orange-400 hover:bg-orange-950'
                          } disabled:opacity-40`}
                        >
                          {user.banned ? <CheckCircle size={15} /> : <Ban size={15} />}
                        </button>
                        <button
                          onClick={() => deleteUser(user.uid)}
                          disabled={actionId === user.uid}
                          title="Delete user"
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-950 transition-colors disabled:opacity-40"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-zinc-600 mt-3">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</p>
    </div>
  )
}
