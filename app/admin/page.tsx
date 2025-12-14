'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers,
  FiShield,
  FiArrowLeft,
  FiSearch,
  FiUserCheck,
  FiUserX,
  FiClock,
  FiCalendar,
} from 'react-icons/fi'
import { createSupabaseClient } from '@/lib/supabase/client'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

type AdminUser = {
  id: string
  email: string | null
  role: 'admin' | 'user'
  created_at?: string
  last_sign_in_at?: string
}

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    let active = true

    const bootstrap = async () => {
      const supabase = createSupabaseClient()
      const { data } = await supabase.auth.getSession()

      const session = data.session
      if (!session) {
        router.push('/')
        return
      }

      const accessToken = session.access_token
      setToken(accessToken)

      const roleResponse = await fetch('/api/user/role', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!roleResponse.ok) {
        router.push('/')
        return
      }

      const roleData = await roleResponse.json()
      if (roleData.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      if (!active) return
      fetchUsers(accessToken)
    }

    bootstrap()

    return () => {
      active = false
    }
  }, [router])

  const fetchUsers = async (accessToken: string) => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load users')
      }
      setUsers(data.users || [])
    } catch (error) {
      console.error('Error fetching users', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId: string, role: 'admin' | 'user') => {
    if (!token) return
    setUpdatingId(userId)
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update role')
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: data.role } : u))
      )
    } catch (error) {
      console.error('Error updating role', error)
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase().trim()
    if (!term) return users
    return users.filter((u) => {
      const email = u.email || ''
      return email.toLowerCase().includes(term) || u.id.toLowerCase().includes(term)
    })
  }, [users, search])

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -left-16 top-16 h-64 w-64 rounded-full bg-gradient-to-br from-[#7ce7ff]/25 to-[#ff7bd8]/25 blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-gradient-to-tr from-[#f8e16c]/30 to-[#ffb86b]/25 blur-3xl"
        />
      </div>

      <div className="max-w-6xl mx-auto relative space-y-6">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div className="space-y-2">
            <span className="pill w-fit">
              <FiShield className="w-4 h-4" />
              Admin Control Panel
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold glow-title">
              User Management
            </h1>
            <p className="text-[var(--muted)] text-sm md:text-base">
              Manage user roles and permissions across your sweet shop
            </p>
          </div>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/dashboard')}
              className="ghost-button px-5 py-3 rounded-xl font-semibold flex items-center gap-2"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Dashboard</span>
            </motion.button>
          </div>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-4 md:p-5 shine-border"
        >
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
            <div className="flex-1">
              <label className="text-sm font-semibold mb-2 flex items-center gap-2">
                <FiSearch className="w-4 h-4" />
                Search Users
              </label>
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by email or user ID..."
                  className="w-full pl-12 pr-4 py-3 input-field"
                />
              </div>
            </div>
            <div className="lg:w-auto">
              <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                <FiUsers className="w-4 h-4" />
                Overview
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="glass-card rounded-xl p-4 text-center min-w-[120px]">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                      <FiShield className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <p className="text-xs text-[var(--muted)]">Admins</p>
                  <p className="text-2xl font-bold text-[#ffb86b]">
                    {users.filter((u) => u.role === 'admin').length}
                  </p>
                </div>
                <div className="glass-card rounded-xl p-4 text-center min-w-[120px]">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                      <FiUsers className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <p className="text-xs text-[var(--muted)]">Users</p>
                  <p className="text-2xl font-bold text-[#7ce7ff]">
                    {users.filter((u) => u.role === 'user').length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-strong rounded-2xl p-4 md:p-6 shine-border soft-shadow"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <LoadingSpinner size="lg" className="mb-4" />
              <p className="text-lg text-[var(--muted)]">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-2xl font-bold mb-2">No Users Found</h3>
              <p className="text-[var(--muted)]">
                {search ? 'Try a different search term' : 'No users available'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filteredUsers.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 glass-card rounded-xl p-5 hover:bg-white/10 transition-colors"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${
                            user.role === 'admin'
                              ? 'from-yellow-500 to-orange-500'
                              : 'from-cyan-500 to-blue-500'
                          }`}
                        >
                          {user.role === 'admin' ? (
                            <FiShield className="w-6 h-6 text-white" />
                          ) : (
                            <FiUsers className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-lg mb-1">{user.email || 'No email'}</p>
                          <p className="text-xs text-[var(--muted)] font-mono break-all">
                            ID: {user.id.slice(0, 20)}...
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                        {user.created_at && (
                          <span className="flex items-center gap-1">
                            <FiCalendar className="w-3 h-3" />
                            Joined {new Date(user.created_at).toLocaleDateString()}
                          </span>
                        )}
                        {user.last_sign_in_at && (
                          <span className="flex items-center gap-1">
                            <FiClock className="w-3 h-3" />
                            Active {new Date(user.last_sign_in_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-bold backdrop-blur-md border ${
                          user.role === 'admin'
                            ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-100'
                            : 'bg-cyan-500/20 border-cyan-500/40 text-cyan-100'
                        }`}
                      >
                        {user.role === 'admin' ? '⭐ Admin' : '👤 User'}
                      </span>

                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: user.role !== 'admin' ? 1.05 : 1 }}
                          whileTap={{ scale: user.role !== 'admin' ? 0.95 : 1 }}
                          onClick={() => handleRoleChange(user.id, 'admin')}
                          disabled={updatingId === user.id || user.role === 'admin'}
                          className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
                            user.role === 'admin'
                              ? 'ghost-button opacity-50 cursor-not-allowed'
                              : 'primary-button'
                          }`}
                        >
                          <FiUserCheck className="w-4 h-4" />
                          {updatingId === user.id && user.role !== 'admin'
                            ? 'Promoting...'
                            : 'Make Admin'}
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: user.role !== 'user' ? 1.05 : 1 }}
                          whileTap={{ scale: user.role !== 'user' ? 0.95 : 1 }}
                          onClick={() => handleRoleChange(user.id, 'user')}
                          disabled={updatingId === user.id || user.role === 'user'}
                          className="flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm ghost-button disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          <FiUserX className="w-4 h-4" />
                          {updatingId === user.id && user.role !== 'user'
                            ? 'Revoking...'
                            : 'Revoke'}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  )
}
