import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/client'
import { verifyAuth, isAdmin } from '@/lib/utils/auth'
import { sweetUpdateSchema } from '@/lib/validations/sweet'

// GET /api/sweets/:id - Get a specific sweet
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createSupabaseServer()

    const { data, error } = await supabase
      .from('sweets')
      .select('*')
      .eq('id', id)
      .maybeSingle() // Use maybeSingle to handle case where sweet doesn't exist

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Sweet not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ sweet: data }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/sweets/:id - Update a sweet
export async function PUT(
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

    const body = await request.json()
    const validatedData = sweetUpdateSchema.parse(body)

    const supabase = createSupabaseServer()

    // Check if sweet exists and user has permission
    const { data: existingSweet, error: fetchError } = await supabase
      .from('sweets')
      .select('created_by')
      .eq('id', id)
      .maybeSingle()

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      )
    }

    if (!existingSweet) {
      return NextResponse.json(
        { error: 'Sweet not found' },
        { status: 404 }
      )
    }

    // Check if user is admin or created the sweet
    const userIsAdmin = await isAdmin(auth.userId)
    if (!userIsAdmin && existingSweet.created_by !== auth.userId) {
      return NextResponse.json(
        { error: 'Forbidden: You can only update your own sweets' },
        { status: 403 }
      )
    }

    const { data, error } = await supabase
      .from('sweets')
      .update(validatedData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({ sweet: data }, { status: 200 })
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

// DELETE /api/sweets/:id - Delete a sweet (Admin only)
export async function DELETE(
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

    const supabase = createSupabaseServer()

    const { error } = await supabase
      .from('sweets')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { message: 'Sweet deleted successfully' },
      { status: 200 }
    )
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

