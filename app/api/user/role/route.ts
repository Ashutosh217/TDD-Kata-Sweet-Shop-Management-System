import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth, getUserRole } from '@/lib/utils/auth'

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    try {
      const role = await getUserRole(auth.userId)
      return NextResponse.json({ role: role || 'user' }, { status: 200 })
    } catch (roleError: any) {
      // If there's an error getting role, default to 'user'
      console.error('Error getting user role:', roleError)
      return NextResponse.json({ role: 'user' }, { status: 200 })
    }
  } catch (error: any) {
    console.error('Error in /api/user/role:', error)
    return NextResponse.json(
      { error: 'Internal server error', role: 'user' },
      { status: 500 }
    )
  }
}

