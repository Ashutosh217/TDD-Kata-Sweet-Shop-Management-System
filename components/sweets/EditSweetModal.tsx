'use client'

import { Sweet } from '@/lib/supabase/database.types'
import SweetForm from './SweetForm'

interface EditSweetModalProps {
  sweet: Sweet
  onClose: () => void
  onSuccess: () => void
}

export default function EditSweetModal({ sweet, onClose, onSuccess }: EditSweetModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="neon-border rounded-lg p-6 bg-black w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Edit Sweet</h2>
          <button
            onClick={onClose}
            className="text-2xl opacity-60 hover:opacity-100"
          >
            ×
          </button>
        </div>
        <SweetForm
          initialData={{
            name: sweet.name,
            category: sweet.category,
            price: sweet.price,
            quantity: sweet.quantity,
          }}
          sweetId={sweet.id}
          onSuccess={() => {
            onSuccess()
            onClose()
          }}
        />
      </div>
    </div>
  )
}

