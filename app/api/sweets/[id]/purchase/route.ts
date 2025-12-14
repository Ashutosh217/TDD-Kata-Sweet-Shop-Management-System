import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/client'
import { verifyAuth } from '@/lib/utils/auth'
import { z } from 'zod'

const purchaseSchema = z.object({
  quantity: z.number().int().positive('Quantity must be positive'),
})

// POST /api/sweets/:id/purchase - Purchase a sweet (decrease quantity)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params in Next.js 14+
    const { id } = await params
    
    // Verify authentication
    const auth = await verifyAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate and parse quantity
    let quantity: number
    if (typeof body.quantity === 'string') {
      quantity = parseInt(body.quantity, 10)
    } else if (typeof body.quantity === 'number') {
      quantity = body.quantity
    } else {
      return NextResponse.json(
        { error: 'Invalid quantity format. Must be a number.' },
        { status: 400 }
      )
    }

    // Validate with Zod
    const validation = purchaseSchema.safeParse({ quantity })
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.errors },
        { status: 400 }
      )
    }
    
    quantity = validation.data.quantity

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

    // Check if enough quantity available
    if (sweet.quantity < quantity) {
      return NextResponse.json(
        { error: 'Insufficient quantity available' },
        { status: 400 }
      )
    }

    // Update quantity
    const newQuantity = sweet.quantity - quantity
    
    if (newQuantity < 0) {
      return NextResponse.json(
        { error: `Cannot purchase ${quantity} items. Only ${sweet.quantity} available.` },
        { status: 400 }
      )
    }

    // First verify the sweet exists and get full details
    const { data: existingSweet, error: checkError } = await supabase
      .from('sweets')
      .select('id, quantity, name')
      .eq('id', id)
      .maybeSingle()

    if (checkError) {
      console.error('Error checking sweet:', checkError)
      return NextResponse.json(
        { error: 'Failed to verify sweet', details: checkError.message },
        { status: 500 }
      )
    }

    if (!existingSweet) {
      return NextResponse.json(
        { error: 'Sweet not found' },
        { status: 404 }
      )
    }

    // Now try to update
    const { data, error } = await supabase
      .from('sweets')
      .update({ quantity: newQuantity })
      .eq('id', id)
      .select()
      .maybeSingle()

    if (error) {
      console.error('Supabase update error:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', JSON.stringify(error, null, 2))
      console.error('User ID:', auth.userId)
      console.error('Sweet ID:', id)
      console.error('Current quantity:', sweet.quantity)
      console.error('Purchase quantity:', quantity)
      console.error('New quantity:', newQuantity)
      
      // Check if it's an RLS policy error
      if (error.code === '42501' || error.message?.includes('policy') || error.message?.includes('permission') || error.message?.includes('row-level security')) {
        return NextResponse.json(
          { 
            error: 'Permission denied. RLS policy is blocking the update. Please run fix_purchase_policy.sql in Supabase.',
            details: error.message,
            code: error.code
          },
          { status: 403 }
        )
      }
      
      return NextResponse.json(
        { 
          error: error.message || 'Failed to update sweet quantity', 
          details: error,
          code: error.code
        },
        { status: 400 }
      )
    }

    if (!data) {
      // Sweet exists but update returned no data - likely RLS issue
      return NextResponse.json(
        { 
          error: 'Update failed - no data returned. This is likely an RLS policy issue. Please run fix_purchase_policy.sql in Supabase SQL Editor.',
          sweetId: id,
          attemptedQuantity: newQuantity
        },
        { status: 403 }
      )
    }

    return NextResponse.json(
      {
        message: 'Purchase successful',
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

