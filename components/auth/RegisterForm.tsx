'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/lib/supabase/client'

export default function RegisterForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      // If email is confirmed, sign in automatically
      // Otherwise, show message that user needs to confirm email
      if (data.emailConfirmed) {
        const supabase = createSupabaseClient()
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (signInError) {
          throw new Error(signInError.message)
        }

        router.push('/dashboard')
      } else {
        setError('Registration successful! Please check your email to confirm your account before logging in.')
        // Clear form after showing message
        setTimeout(() => {
          setEmail('')
          setPassword('')
          setName('')
        }, 3000)
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 border border-red-400/40 bg-red-500/15 rounded-lg text-red-100 text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block mb-2 text-sm font-semibold">
          Name (Optional)
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 input-field"
          placeholder="Your Name"
        />
      </div>

      <div>
        <label htmlFor="email" className="block mb-2 text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-4 py-3 input-field"
          placeholder="your@email.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block mb-2 text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full px-4 py-3 input-field"
          placeholder="••••••••"
        />
        <p className="text-xs text-[var(--muted)] mt-1">Must be at least 6 characters</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-12 primary-button font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Registering...' : 'Register'}
      </button>
    </form>
  )
}
