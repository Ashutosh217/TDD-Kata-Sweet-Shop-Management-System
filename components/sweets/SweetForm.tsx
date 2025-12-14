'use client'

import { useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'

interface SweetFormProps {
  initialData?: {
    name?: string
    category?: string
    price?: number
    quantity?: number
  }
  sweetId?: string
  onSuccess: () => void
}

export default function SweetForm({ initialData, sweetId, onSuccess }: SweetFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    category: initialData?.category || '',
    price: initialData?.price?.toString() || '',
    quantity: initialData?.quantity?.toString() || '0',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const supabase = createSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        throw new Error('Not authenticated')
      }

      const payload = {
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
      }

      const url = sweetId ? `/api/sweets/${sweetId}` : '/api/sweets'
      const method = sweetId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Operation failed')
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block mb-2 text-sm">
          Name *
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full px-4 py-2 neon-input rounded"
        />
      </div>

      <div>
        <label htmlFor="category" className="block mb-2 text-sm">
          Category *
        </label>
        <input
          id="category"
          type="text"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          required
          className="w-full px-4 py-2 neon-input rounded"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="block mb-2 text-sm">
            Price *
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            required
            className="w-full px-4 py-2 neon-input rounded"
          />
        </div>

        <div>
          <label htmlFor="quantity" className="block mb-2 text-sm">
            Quantity *
          </label>
          <input
            id="quantity"
            type="number"
            min="0"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
            required
            className="w-full px-4 py-2 neon-input rounded"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 neon-button rounded font-semibold disabled:opacity-50"
      >
        {loading ? 'Saving...' : sweetId ? 'Update Sweet' : 'Add Sweet'}
      </button>
    </form>
  )
}

