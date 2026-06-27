'use client'

import { useState, useEffect } from 'react'
import { signInWithRedirect, GoogleAuthProvider, getRedirectResult } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { isAdminEmail } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { user, isAdmin } = useAuth()

  // Handle redirect result on mount
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          if (!isAdminEmail(result.user.email)) {
            auth.signOut()
            setError('Access denied. This email is not authorised as an admin.')
          } else {
            router.push('/admin/dashboard')
          }
        }
      })
      .catch(() => {
        setError('Sign-in failed. Please try again.')
      })
  }, [router])

  // Already logged in as admin
  useEffect(() => {
    if (user && isAdmin) {
      router.push('/admin/dashboard')
    }
  }, [user, isAdmin, router])

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError('')
    const provider = new GoogleAuthProvider()
    await signInWithRedirect(auth, provider)
  }

  return (
    <main className="min-h-screen bg-obsidian flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo / Header */}
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] text-gold uppercase mb-2">Official Admin Panel</p>
          <h1 className="font-display text-4xl text-white tracking-wide">JONATHAN</h1>
          <h2 className="font-display text-4xl text-gold tracking-widest">ROUMIE</h2>
          <div className="mt-4 mx-auto w-16 h-px bg-gold opacity-50" />
        </div>

        {/* Card */}
        <div
          className="bg-obsidian-200 border border-obsidian-400 rounded-lg p-8"
          style={{ boxShadow: '0 0 40px rgba(201,168,76,0.08)' }}
        >
          <h3 className="text-white text-lg font-semibold mb-1">Admin Access</h3>
          <p className="text-sm text-zinc-500 mb-8">
            Sign in with your authorised Google account to continue.
          </p>

          {error && (
            <div className="mb-6 p-3 rounded bg-red-950 border border-red-800 text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-obsidian-300 hover:bg-obsidian-400 border border-obsidian-500 text-white rounded-lg py-3 px-4 text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ outline: loading ? 'none' : undefined }}
          >
            {/* Google icon */}
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {loading ? 'Redirecting...' : 'Continue with Google'}
          </button>

          <p className="mt-6 text-center text-xs text-zinc-600">
            Only authorised admin accounts can access this panel.
          </p>
        </div>

        <p className="text-center text-xs text-zinc-700 mt-6">
          © 2026 Jonathan Roumie World
        </p>
      </div>
    </main>
  )
}
