'use client'

import { useEffect, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { FanCardSettings } from '@/types'
import { Save, DollarSign, Wallet, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'

const DEFAULT_SETTINGS: FanCardSettings = {
  priceUSD: 25,
  btcAddress: '',
  ethAddress: '',
  usdtAddress: '',
  usdtNetwork: 'TRC20',
  enableCrypto: true,
  enableTraditional: false,
  traditionalInstructions: '',
}

export default function FanSettingsPage() {
  const [settings, setSettings] = useState<FanCardSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDoc(doc(db, 'siteConfig', 'fanCardSettings'))
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...snap.data() } as FanCardSettings)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await setDoc(doc(db, 'siteConfig', 'fanCardSettings'), settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  const update = (key: keyof FanCardSettings, value: string | number | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-64">
        <Loader2 size={20} className="text-gold animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs tracking-[0.2em] text-gold uppercase mb-1">Configuration</p>
        <h1 className="text-2xl font-semibold text-white">Fan Card Settings</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Control pricing, wallet addresses, and payment methods shown to fans.
        </p>
      </div>

      <div className="space-y-6">

        {/* Pricing */}
        <Section title="Pricing" icon={<DollarSign size={16} className="text-gold" />}>
          <label className="block">
            <span className="text-xs text-zinc-400 uppercase tracking-wider mb-2 block">
              Fan Card Price (USD)
            </span>
            <div className="relative w-48">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">$</span>
              <input
                type="number"
                min={1}
                step={0.01}
                value={settings.priceUSD}
                onChange={(e) => update('priceUSD', parseFloat(e.target.value) || 0)}
                className="w-full pl-7 pr-4 py-2.5 bg-obsidian-300 border border-obsidian-500 rounded-lg text-white text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <p className="text-xs text-zinc-600 mt-1.5">
              This price is displayed to fans at checkout.
            </p>
          </label>
        </Section>

        {/* Payment Methods */}
        <Section title="Payment Methods" icon={<ToggleRight size={16} className="text-gold" />}>
          <div className="space-y-3">
            <Toggle
              label="Crypto Payments"
              description="Accept BTC, ETH, and USDT payments"
              value={settings.enableCrypto}
              onChange={(v) => update('enableCrypto', v)}
            />
            <Toggle
              label="Traditional / Bank Payments"
              description="Show manual bank transfer instructions"
              value={settings.enableTraditional}
              onChange={(v) => update('enableTraditional', v)}
            />
          </div>
        </Section>

        {/* Crypto Wallets */}
        {settings.enableCrypto && (
          <Section title="Crypto Wallet Addresses" icon={<Wallet size={16} className="text-gold" />}>
            <div className="space-y-4">
              <WalletField
                label="Bitcoin (BTC)"
                placeholder="bc1q... or 1... or 3..."
                value={settings.btcAddress}
                onChange={(v) => update('btcAddress', v)}
              />
              <WalletField
                label="Ethereum (ETH)"
                placeholder="0x..."
                value={settings.ethAddress}
                onChange={(v) => update('ethAddress', v)}
              />
              <div>
                <WalletField
                  label="USDT"
                  placeholder="Wallet address"
                  value={settings.usdtAddress}
                  onChange={(v) => update('usdtAddress', v)}
                />
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-zinc-500">Network:</span>
                  {(['TRC20', 'ERC20'] as const).map((net) => (
                    <button
                      key={net}
                      onClick={() => update('usdtNetwork', net)}
                      className={`text-xs px-3 py-1 rounded-full border transition-all ${
                        settings.usdtNetwork === net
                          ? 'border-gold text-gold bg-gold/10'
                          : 'border-obsidian-500 text-zinc-500 hover:border-zinc-500'
                      }`}
                    >
                      {net}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Section>
        )}

        {/* Traditional instructions */}
        {settings.enableTraditional && (
          <Section title="Bank Transfer Instructions" icon={<DollarSign size={16} className="text-gold" />}>
            <label className="block">
              <span className="text-xs text-zinc-400 uppercase tracking-wider mb-2 block">
                Instructions shown to fans
              </span>
              <textarea
                rows={5}
                value={settings.traditionalInstructions}
                onChange={(e) => update('traditionalInstructions', e.target.value)}
                placeholder="E.g. Bank: First Bank Nigeria&#10;Account Name: Jonathan Roumie World&#10;Account No: 0123456789&#10;After payment, send proof to support@jonathanroumie.site"
                className="w-full px-4 py-3 bg-obsidian-300 border border-obsidian-500 rounded-lg text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-gold transition-colors resize-none"
              />
            </label>
          </Section>
        )}

        {/* Save */}
        <div className="flex items-center gap-4 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gold hover:bg-gold-light text-obsidian text-sm font-semibold rounded-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
          {saved && (
            <span className="text-sm text-green-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
              Settings saved
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Sub-components ─── */

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="bg-obsidian-200 border border-obsidian-400 rounded-xl p-6">
      <div className="flex items-center gap-2 mb-5">
        {icon}
        <h2 className="text-sm font-semibold text-white">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div
      className="flex items-center justify-between p-4 bg-obsidian-300 rounded-lg cursor-pointer select-none"
      onClick={() => onChange(!value)}
    >
      <div>
        <p className="text-sm text-white font-medium">{label}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{description}</p>
      </div>
      {value ? (
        <ToggleRight size={24} className="text-gold shrink-0" />
      ) : (
        <ToggleLeft size={24} className="text-zinc-600 shrink-0" />
      )}
    </div>
  )
}

function WalletField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="block">
      <span className="text-xs text-zinc-400 mb-1.5 block">{label}</span>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-obsidian-300 border border-obsidian-500 rounded-lg text-white text-sm font-mono placeholder-zinc-600 focus:outline-none focus:border-gold transition-colors"
      />
    </label>
  )
}
