'use client'

import { useState } from 'react'
import { Sweet } from '@/lib/supabase/database.types'
import SweetCard from './SweetCard'
import EditSweetModal from './EditSweetModal'

interface SweetsListProps {
  sweets: Sweet[]
  isAdmin: boolean
  onUpdate: () => void
  onDelete: () => void
}

export default function SweetsList({ sweets, isAdmin, onUpdate, onDelete }: SweetsListProps) {
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null)

  if (sweets.length === 0) {
    return (
      <div className="text-center py-12 glass-card rounded-2xl">
        <p className="text-lg text-[var(--muted)]">No sweets found</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sweets.map((sweet) => (
          <SweetCard
            key={sweet.id}
            sweet={sweet}
            isAdmin={isAdmin}
            onEdit={() => setEditingSweet(sweet)}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </div>

      {editingSweet && (
        <EditSweetModal
          sweet={editingSweet}
          onClose={() => setEditingSweet(null)}
          onSuccess={() => {
            setEditingSweet(null)
            onUpdate()
          }}
        />
      )}
    </>
  )
}
