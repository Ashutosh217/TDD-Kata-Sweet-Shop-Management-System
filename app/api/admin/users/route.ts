import { NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'
import { isAdmin, verifyAuth } from '@/lib/utils/auth'

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request)
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isUserAdmin = await isAdmin(auth.userId)
    if (!isUserAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const supabaseAdmin = createSupabaseAdmin()

    const { data: roleRows, error: roleError } = await supabaseAdmin
      .from('user_roles')
      .select('user_id, role')

    if (roleError) {
      return NextResponse.json({ error: roleError.message }, { status: 500 })
    }

    const { data: usersData, error: usersError } = await supabaseAdmin.auth.admin.listUsers({
      perPage: 200,
    })

    if (usersError) {
      return NextResponse.json({ error: usersError.message }, { status: 500 })
    }

    const roleMap = new Map((roleRows || []).map((row) => [row.user_id, row.role]))

    const users = (usersData?.users || []).map((user) => ({
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      last_sign_in_at: (user as any).last_sign_in_at,
      role: (roleMap.get(user.id) as 'admin' | 'user' | undefined) || 'user',
    }))

    return NextResponse.json({ users })
  } catch (error: any) {
    console.error('Error listing users', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
