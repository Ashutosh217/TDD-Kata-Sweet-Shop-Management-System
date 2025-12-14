'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiShoppingCart, FiPackage, FiEdit2, FiTrash2, FiTrendingUp } from 'react-icons/fi'
import { Sweet } from '@/lib/supabase/database.types'
import { createSupabaseClient } from '@/lib/supabase/client'

interface SweetCardProps {
  sweet: Sweet
  isAdmin: boolean
  onEdit: () => void
  onUpdate: () => void
  onDelete: () => void
  onAddToCart?: (sweet: Sweet, quantity: number) => void
}

export default function SweetCard({ sweet, isAdmin, onEdit, onUpdate, onDelete, onAddToCart }: SweetCardProps) {
  const [purchasing, setPurchasing] = useState(false)
  const [purchaseQuantity, setPurchaseQuantity] = useState(1)
  const [restocking, setRestocking] = useState(false)
  const [restockQuantity, setRestockQuantity] = useState(10)
  const [showRestock, setShowRestock] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [isHovered, setIsHovered] = useState(false)

  const pushToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3200)
  }

  const handlePurchase = async () => {
    if (purchaseQuantity <= 0 || purchaseQuantity > sweet.quantity) {
      return
    }

    setPurchasing(true)
    try {
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        pushToast('Please login to purchase.', 'error')
        return
      }

      const response = await fetch(`/api/sweets/${sweet.id}/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ quantity: Number(purchaseQuantity) }),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMsg = data.error || data.details?.[0]?.message || 'Purchase failed'
        throw new Error(errorMsg)
      }

      pushToast('Purchase successful!', 'success')
      onUpdate()
      setPurchaseQuantity(1)
    } catch (error: any) {
      pushToast(error.message || 'Purchase failed', 'error')
    } finally {
      setPurchasing(false)
    }
  }

  const handleRestock = async () => {
    if (restockQuantity <= 0) {
      return
    }

    setRestocking(true)
    try {
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        pushToast('Please login to restock.', 'error')
        return
      }

      const response = await fetch(`/api/sweets/${sweet.id}/restock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ quantity: restockQuantity }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Restock failed')
      }

      pushToast('Restock successful!', 'success')
      onUpdate()
      setRestockQuantity(10)
      setShowRestock(false)
    } catch (error: any) {
      pushToast(error.message || 'Restock failed', 'error')
    } finally {
      setRestocking(false)
    }
  }

  const handleDelete = async () => {
    try {
      setDeleting(true)
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        setDeleting(false)
        return
      }

      const response = await fetch(`/api/sweets/${sweet.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Delete failed')
      }

      pushToast('Sweet deleted.', 'success')
      onDelete()
    } catch (error: any) {
      pushToast(error.message || 'Delete failed', 'error')
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const isOutOfStock = sweet.quantity === 0

  // Generate a sweet-themed gradient based on category
  const getCategoryGradient = (category: string) => {
    const gradients: Record<string, string> = {
      Chocolate: 'from-amber-600 to-yellow-700',
      Candy: 'from-pink-500 to-rose-500',
      Gummy: 'from-green-400 to-emerald-500',
      Lollipop: 'from-purple-500 to-pink-500',
      Cake: 'from-orange-400 to-pink-400',
      Cookie: 'from-yellow-600 to-orange-500',
    }
    return gradients[category] || 'from-indigo-500 to-purple-500'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative glass-card rounded-2xl overflow-hidden shine-border soft-shadow group"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`absolute left-4 right-4 top-4 px-4 py-3 rounded-xl text-sm font-semibold z-10 ${
              toast.type === 'success'
                ? 'bg-emerald-400/15 border border-emerald-400/40 text-emerald-50'
                : toast.type === 'error'
                  ? 'bg-rose-400/15 border border-rose-400/40 text-rose-50'
                  : 'bg-white/10 border border-white/20 text-white'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sweet Image / Placeholder */}
      <div className={`relative h-48 bg-gradient-to-br ${getCategoryGradient(sweet.category)} overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: isHovered ? 1.1 : 1 }}
            transition={{ duration: 0.3 }}
            className="text-6xl"
          >
            {sweet.category === 'Chocolate' && '🍫'}
            {sweet.category === 'Candy' && '🍬'}
            {sweet.category === 'Gummy' && '🍡'}
            {sweet.category === 'Lollipop' && '🍭'}
            {sweet.category === 'Cake' && '🍰'}
            {sweet.category === 'Cookie' && '🍪'}
            {!['Chocolate', 'Candy', 'Gummy', 'Lollipop', 'Cake', 'Cookie'].includes(sweet.category) && '🍰'}
          </motion.div>
        </div>

        {/* Stock Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md ${
              isOutOfStock
                ? 'bg-rose-500/40 text-rose-100 border border-rose-400/50'
                : sweet.quantity < 10
                ? 'bg-yellow-500/40 text-yellow-100 border border-yellow-400/50'
                : 'bg-emerald-500/40 text-emerald-100 border border-emerald-400/50'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : `${sweet.quantity} in stock`}
          </span>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="absolute top-3 right-3 flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onEdit}
              className="p-2 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 transition-colors"
            >
              <FiEdit2 className="w-4 h-4 text-white" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 rounded-lg bg-rose-500/40 backdrop-blur-md border border-rose-400/50 hover:bg-rose-500/60 transition-colors"
            >
              <FiTrash2 className="w-4 h-4 text-white" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5">
        <div className="mb-4">
          <h3 className="text-xl font-bold mb-1 glow-title">{sweet.name}</h3>
          <span className="text-sm text-[var(--muted)] flex items-center gap-1">
            <FiPackage className="w-3 h-3" />
            {sweet.category}
          </span>
        </div>

        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Price</p>
            <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#ffb86b] to-[#ff7bd8]">
              ${sweet.price.toFixed(2)}
            </p>
          </div>
          {!isOutOfStock && (
            <div className="flex items-center gap-1 text-sm text-emerald-400">
              <FiTrendingUp className="w-4 h-4" />
              <span>Available</span>
            </div>
          )}
        </div>

        {/* Purchase Section */}
        {!isOutOfStock && (
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <input
                type="number"
                min="1"
                max={sweet.quantity}
                value={purchaseQuantity}
                onChange={(e) => setPurchaseQuantity(parseInt(e.target.value) || 1)}
                className="w-20 px-3 py-2.5 input-field text-sm"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePurchase}
                disabled={purchasing || purchaseQuantity <= 0 || purchaseQuantity > sweet.quantity}
                className="flex-1 h-11 primary-button rounded-xl text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <FiShoppingCart className="w-4 h-4" />
                {purchasing ? 'Buying...' : 'Buy Now'}
              </motion.button>
            </div>
          </div>
        )}

        {/* Admin Restock Section */}
        {isAdmin && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <AnimatePresence>
              {!showRestock ? (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowRestock(true)}
                  className="w-full h-10 ghost-button rounded-xl text-sm flex items-center justify-center gap-2"
                >
                  <FiPackage className="w-4 h-4" />
                  Restock Inventory
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      min="1"
                      value={restockQuantity}
                      onChange={(e) => setRestockQuantity(parseInt(e.target.value) || 1)}
                      className="w-20 px-3 py-2 input-field text-sm"
                      placeholder="Qty"
                    />
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleRestock}
                      disabled={restocking || restockQuantity <= 0}
                      className="flex-1 h-10 primary-button rounded-xl text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {restocking ? 'Adding...' : `Add ${restockQuantity}`}
                    </motion.button>
                    <button
                      onClick={() => {
                        setShowRestock(false)
                        setRestockQuantity(10)
                      }}
                      className="px-3 py-2 text-sm text-[var(--muted)] hover:text-white transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md z-20"
            />
            <div className="absolute inset-0 flex items-center justify-center px-4 z-30">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass-strong rounded-2xl p-6 max-w-sm w-full space-y-4"
              >
                <div>
                  <h3 className="text-xl font-bold mb-1">Delete {sweet.name}?</h3>
                  <p className="text-sm text-[var(--muted)]">
                    This will permanently remove this sweet from your inventory. This action cannot
                    be undone.
                  </p>
                </div>
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex-1 h-11 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    {deleting ? 'Deleting...' : 'Delete'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={deleting}
                    className="flex-1 h-11 ghost-button rounded-xl"
                  >
                    Cancel
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
