import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/client'
import { sweetSearchSchema } from '@/lib/validations/sweet'

// GET /api/sweets/search - Search for sweets by name, category, or price range
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse and validate search parameters
    const searchParamsObj: any = {}
    if (searchParams.get('name')) searchParamsObj.name = searchParams.get('name')
    if (searchParams.get('category')) searchParamsObj.category = searchParams.get('category')
    if (searchParams.get('minPrice')) searchParamsObj.minPrice = parseFloat(searchParams.get('minPrice')!)
    if (searchParams.get('maxPrice')) searchParamsObj.maxPrice = parseFloat(searchParams.get('maxPrice')!)

    const validatedParams = sweetSearchSchema.parse(searchParamsObj)

    const supabase = createSupabaseServer()

    // Build query
    let query = supabase.from('sweets').select('*').order('created_at', { ascending: false })

    // Apply filters
    if (validatedParams.name) {
      query = query.ilike('name', `%${validatedParams.name}%`)
    }
    if (validatedParams.category) {
      query = query.eq('category', validatedParams.category)
    }
    if (validatedParams.minPrice) {
      query = query.gte('price', validatedParams.minPrice)
    }
    if (validatedParams.maxPrice) {
      query = query.lte('price', validatedParams.maxPrice)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ sweets: data || [] }, { status: 200 })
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

