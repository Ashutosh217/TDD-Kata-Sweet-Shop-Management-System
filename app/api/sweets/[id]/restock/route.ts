import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/client'
import { verifyAuth, isAdmin } from '@/lib/utils/auth'
import { z } from 'zod'

const restockSchema = z.object({
  quantity: z.number().int().positive('Quantity must be positive'),
})

// POST /api/sweets/:id/restock - Restock a sweet (increase quantity) - Admin only
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Verify authentication
    const auth = await verifyAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const userIsAdmin = await isAdmin(auth.userId)
    if (!userIsAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { quantity } = restockSchema.parse(body)

    const supabase = createSupabaseServer()

    // Get current sweet
    const { data: sweet, error: fetchError } = await supabase
      .from('sweets')
      .select('quantity')
      .eq('id', id)
      .maybeSingle()

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      )
    }

    if (!sweet) {
      return NextResponse.json(
        { error: 'Sweet not found' },
        { status: 404 }
      )
    }

    // Update quantity
    const newQuantity = sweet.quantity + quantity
    const { data, error } = await supabase
      .from('sweets')
      .update({ quantity: newQuantity })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        message: 'Restock successful',
        sweet: data,
      },
      { status: 200 }
    )
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

