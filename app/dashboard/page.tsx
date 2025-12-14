'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  FiShoppingBag,
  FiPackage,
  FiDollarSign,
  FiTrendingUp,
  FiSearch,
  FiFilter,
  FiPlus,
  FiLogOut,
  FiSettings,
  FiX,
} from 'react-icons/fi'
import { createSupabaseClient } from '@/lib/supabase/client'
import SweetsList from '@/components/sweets/SweetsList'
import SweetForm from '@/components/sweets/SweetForm'
import { Sweet } from '@/lib/supabase/database.types'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [sweets, setSweets] = useState<Sweet[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const router = useRouter()

  useEffect(() => {
    const supabase = createSupabaseClient()

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/')
        return
      }

      setUser(session.user)

      // Check if user is admin
      checkAdminStatus(session.user.id)
      fetchSweets()
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/')
      }
    })

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  const checkAdminStatus = async (userId: string) => {
    try {
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        setIsAdmin(false)
        return
      }

      const response = await fetch('/api/user/role', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      
      if (!response.ok) {
        setIsAdmin(false)
        return
      }

      const data = await response.json()
      setIsAdmin(data?.role === 'admin')
    } catch (error) {
      console.error('Error checking admin status:', error)
      setIsAdmin(false)
    }
  }

  const fetchSweets = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('name', searchTerm)
      if (selectedCategory) params.append('category', selectedCategory)

      const response = await fetch(`/api/sweets?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch sweets: ${response.statusText}`)
      }
      
      const data = await response.json()
      setSweets(data?.sweets || [])
    } catch (error) {
      console.error('Error fetching sweets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSweets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedCategory])

  const handleLogout = async () => {
    const supabase = createSupabaseClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleSweetAdded = () => {
    setShowAddForm(false)
    fetchSweets()
  }

  const handleSweetUpdated = () => {
    fetchSweets()
  }

  const handleSweetDeleted = () => {
    fetchSweets()
  }

  const categories = Array.from(new Set(sweets.map((s) => s.category)))

  // Calculate statistics
  const stats = useMemo(() => {
    const totalItems = sweets.length
    const totalStock = sweets.reduce((sum, s) => sum + s.quantity, 0)
    const totalValue = sweets.reduce((sum, s) => sum + s.price * s.quantity, 0)
    const lowStock = sweets.filter((s) => s.quantity < 10 && s.quantity > 0).length
    const outOfStock = sweets.filter((s) => s.quantity === 0).length

    return { totalItems, totalStock, totalValue, lowStock, outOfStock }
  }, [sweets])

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-0 top-8 mx-auto h-40 max-w-3xl bg-gradient-to-r from-[#ff7bd8]/15 via-[#7ce7ff]/20 to-[#f8e16c]/15 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="pill">
                <span className="h-2 w-2 rounded-full bg-[#ff7bd8]" />
                Dashboard
              </span>
              {isAdmin && (
                <span className="badge-soft">
                  <FiSettings className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold glow-title">
                Sweet Shop Dashboard
              </h1>
              <p className="text-[var(--muted)] mt-1 text-sm md:text-base">
                Welcome back, {user?.email}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            {isAdmin && (
              <Link href="/admin">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="primary-button px-5 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                >
                  <FiSettings className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin Panel</span>
                </motion.button>
              </Link>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="ghost-button px-5 py-3 rounded-xl font-semibold flex items-center gap-2"
            >
              <FiLogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </motion.button>
          </div>
        </motion.header>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
        >
          <div className="glass-card rounded-2xl p-4 md:p-5 shine-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center">
                <FiShoppingBag className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-[var(--muted)]">Total Items</p>
            </div>
            <p className="text-2xl md:text-3xl font-bold">{stats.totalItems}</p>
          </div>

          <div className="glass-card rounded-2xl p-4 md:p-5 shine-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <FiPackage className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-[var(--muted)]">Total Stock</p>
            </div>
            <p className="text-2xl md:text-3xl font-bold">{stats.totalStock}</p>
          </div>

          <div className="glass-card rounded-2xl p-4 md:p-5 shine-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                <FiDollarSign className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-[var(--muted)]">Total Value</p>
            </div>
            <p className="text-2xl md:text-3xl font-bold">${stats.totalValue.toFixed(0)}</p>
          </div>

          <div className="glass-card rounded-2xl p-4 md:p-5 shine-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center">
                <FiTrendingUp className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-[var(--muted)]">Low Stock</p>
            </div>
            <p className="text-2xl md:text-3xl font-bold text-yellow-400">{stats.lowStock}</p>
          </div>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 glass-card rounded-2xl p-4 md:p-5 shine-border"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2">
                <FiSearch className="w-4 h-4" />
                Search Sweets
              </label>
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
                <input
                  type="text"
                  placeholder="Search by name or flavor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 input-field"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:w-64">
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2">
                <FiFilter className="w-4 h-4" />
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 input-field"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {isAdmin && (
              <div className="md:w-auto flex items-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddForm(!showAddForm)}
                  className={`w-full md:w-auto px-6 h-12 rounded-xl font-semibold flex items-center gap-2 ${
                    showAddForm ? 'ghost-button' : 'primary-button'
                  }`}
                >
                  {showAddForm ? (
                    <>
                      <FiX className="w-4 h-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <FiPlus className="w-4 h-4" />
                      Add Sweet
                    </>
                  )}
                </motion.button>
              </div>
            )}
          </div>

          {(searchTerm || selectedCategory) && (
            <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
              <span>Showing results for:</span>
              {searchTerm && (
                <span className="px-3 py-1 bg-white/10 rounded-full">&ldquo;{searchTerm}&rdquo;</span>
              )}
              {selectedCategory && (
                <span className="px-3 py-1 bg-white/10 rounded-full">{selectedCategory}</span>
              )}
            </div>
          )}
        </motion.div>

        {/* Add Sweet Form */}
        <AnimatePresence>
          {showAddForm && isAdmin && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-strong rounded-2xl p-6 shine-border">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-[var(--muted)]">Create New Product</p>
                    <h2 className="text-2xl font-bold">Add Sweet to Inventory</h2>
                  </div>
                  <span className="badge-soft">
                    <FiPackage className="w-3 h-3" />
                    Instant Update
                  </span>
                </div>
                <SweetForm onSuccess={handleSweetAdded} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sweets List */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 glass-card rounded-2xl"
          >
            <LoadingSpinner size="lg" className="mb-4" />
            <p className="text-lg text-[var(--muted)]">Loading your sweet inventory...</p>
          </motion.div>
        ) : sweets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 glass-card rounded-2xl"
          >
            <div className="text-6xl mb-4">🍬</div>
            <h3 className="text-2xl font-bold mb-2">No Sweets Found</h3>
            <p className="text-[var(--muted)] mb-6">
              {searchTerm || selectedCategory
                ? 'Try adjusting your filters'
                : 'Start by adding your first sweet to the inventory'}
            </p>
            {isAdmin && !searchTerm && !selectedCategory && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddForm(true)}
                className="primary-button px-6 py-3 rounded-xl font-semibold"
              >
                <FiPlus className="w-4 h-4 inline mr-2" />
                Add Your First Sweet
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <SweetsList
              sweets={sweets}
              isAdmin={isAdmin}
              onUpdate={handleSweetUpdated}
              onDelete={handleSweetDeleted}
            />
          </motion.div>
        )}
      </div>
    </main>
  )
}
