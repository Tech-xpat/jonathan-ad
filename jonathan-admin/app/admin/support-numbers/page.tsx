'use client'

import { useEffect, useState } from 'react'
import {
  collection, getDocs, addDoc, doc, updateDoc, deleteDoc,
  orderBy, query, serverTimestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { SupportNumber } from '@/types'
import { Plus, Trash2, Phone, MessageCircle, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'

const EMPTY_FORM = { label: '', number: '', type: 'whatsapp' as const }

export default function SupportNumbersPage() {
  const [numbers, setNumbers] = useState<SupportNumber[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [adding, setAdding] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')

  const fetchNumbers = async () => {
    setLoading(true)
    try {
      const snap = await getDocs(
        query(collection(db, 'supportNumbers'), orderBy('createdAt', 'desc'))
      )
      setNumbers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SupportNumber)))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNumbers() }, [])

  const handleAdd = async () => {
    setFormError('')
    if (!form.label.trim()) { setFormError('Label is required.'); return }
    if (!form.number.trim()) { setFormError('Phone number is required.'); return }

    setAdding(true)
    try {
      const ref = await addDoc(collection(db, 'supportNumbers'), {
        ...form,
        active: true,
        createdAt: new Date().toISOString(),
      })
      setNumbers((prev) => [
        { id: ref.id, ...form, active: true, createdAt: new Date().toISOString() },
        ...prev,
      ])
      setForm(EMPTY_FORM)
      setShowForm(false)
    } finally {
      setAdding(false)
    }
  }

  const toggleActive = async (number: SupportNumber) => {
    setActionId(number.id)
    try {
      await updateDoc(doc(db, 'supportNumbers', number.id), { active: !number.active })
      setNumbers((prev) =>
        prev.map((n) => (n.id === number.id ? { ...n, active: !n.active } : n))
      )
    } finally {
      setActionId(null)
    }
  }

  const deleteNumber = async (id: string) => {
    if (!confirm('Remove this support number?')) return
    setActionId(id)
    try {
      await deleteDoc(doc(db, 'supportNumbers', id))
      setNumbers((prev) => prev.filter((n) => n.id !== id))
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] text-gold uppercase mb-1">Contact</p>
          <h1 className="text-2xl font-semibold text-white">Support Numbers</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage the WhatsApp and phone numbers displayed to fans on the site.
          </p>
        </div>
        <button
          onClick={() => { setShowForm((v) => !v); setFormError('') }}
          className="flex items-center gap-2 px-4 py-2 bg-gold hover:bg-gold-light text-obsidian text-sm font-semibold rounded-lg transition-all"
        >
          <Plus size={15} />
          Add Number
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-obsidian-200 border border-gold/30 rounded-xl p-6 mb-6">
          <h2 className="text-sm font-semibold text-white mb-4">New Support Number</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-zinc-400 uppercase tracking-wider mb-1.5 block">
                Label
              </label>
              <input
                type="text"
                placeholder='e.g. "WhatsApp Support" or "General Enquiries"'
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                className="w-full px-4 py-2.5 bg-obsidian-300 border border-obsidian-500 rounded-lg text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 uppercase tracking-wider mb-1.5 block">
                Phone Number (with country code)
              </label>
              <input
                type="tel"
                placeholder="+2348012345678"
                value={form.number}
                onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
                className="w-full px-4 py-2.5 bg-obsidian-300 border border-obsidian-500 rounded-lg text-white text-sm font-mono placeholder-zinc-600 focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 uppercase tracking-wider mb-1.5 block">
                Type
              </label>
              <div className="flex gap-2">
                {(['whatsapp', 'phone'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setForm((f) => ({ ...f, type: t }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all capitalize ${
                      form.type === t
                        ? 'border-gold text-gold bg-gold/10'
                        : 'border-obsidian-500 text-zinc-500 hover:border-zinc-500'
                    }`}
                  >
                    {t === 'whatsapp' ? <MessageCircle size={14} /> : <Phone size={14} />}
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {formError && (
              <p className="text-red-400 text-sm">{formError}</p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                onClick={handleAdd}
                disabled={adding}
                className="flex items-center gap-2 px-5 py-2 bg-gold hover:bg-gold-light text-obsidian text-sm font-semibold rounded-lg transition-all disabled:opacity-60"
              >
                {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {adding ? 'Adding…' : 'Add Number'}
              </button>
              <button
                onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setFormError('') }}
                className="px-5 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-obsidian-200 border border-obsidian-400 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : numbers.length === 0 ? (
        <div className="bg-obsidian-200 border border-obsidian-400 rounded-xl p-12 text-center">
          <Phone size={24} className="text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-500 text-sm">No support numbers yet.</p>
          <p className="text-zinc-600 text-xs mt-1">Click "Add Number" to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {numbers.map((n) => (
            <div
              key={n.id}
              className={`flex items-center justify-between bg-obsidian-200 border rounded-xl px-5 py-4 transition-all ${
                n.active ? 'border-obsidian-400' : 'border-obsidian-300 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    n.type === 'whatsapp' ? 'bg-green-950 text-green-400' : 'bg-blue-950 text-blue-400'
                  }`}
                >
                  {n.type === 'whatsapp' ? <MessageCircle size={16} /> : <Phone size={16} />}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{n.label}</p>
                  <p className="text-zinc-400 text-xs font-mono mt-0.5">{n.number}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    n.active ? 'text-green-400 bg-green-950' : 'text-zinc-500 bg-obsidian-400'
                  }`}
                >
                  {n.active ? 'Shown' : 'Hidden'}
                </span>
                <button
                  onClick={() => toggleActive(n)}
                  disabled={actionId === n.id}
                  title={n.active ? 'Hide from site' : 'Show on site'}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-gold transition-colors disabled:opacity-40"
                >
                  {n.active ? <ToggleRight size={18} className="text-gold" /> : <ToggleLeft size={18} />}
                </button>
                <button
                  onClick={() => deleteNumber(n.id)}
                  disabled={actionId === n.id}
                  title="Delete"
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950 transition-colors disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {numbers.length > 0 && (
        <p className="text-xs text-zinc-600 mt-3">
          {numbers.filter((n) => n.active).length} of {numbers.length} numbers shown on site
        </p>
      )}
    </div>
  )
}
