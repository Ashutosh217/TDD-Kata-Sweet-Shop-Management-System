import { NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'
import { isAdmin, verifyAuth } from '@/lib/utils/auth'

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const auth = await verifyAuth(request)
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isUserAdmin = await isAdmin(auth.userId)
    if (!isUserAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { role } = await request.json()

    if (role !== 'admin' && role !== 'user') {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    const supabaseAdmin = createSupabaseAdmin()
    const { error } = await supabaseAdmin.from('user_roles').upsert({
      user_id: params.id,
      role,
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, role })
  } catch (error: any) {
    console.error('Error updating role', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
