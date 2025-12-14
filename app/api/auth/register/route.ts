import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer, createSupabaseAdmin } from '@/lib/supabase/client'
import { registerSchema } from '@/lib/validations/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = registerSchema.parse(body)

    const supabase = createSupabaseServer()

    const { data, error } = await supabase.auth.signUp({
      email: validatedData.email,
      password: validatedData.password,
      options: {
        data: {
          name: validatedData.name || '',
        },
        // Disable email confirmation redirect if email confirmation is disabled
        // emailRedirectTo: `${request.headers.get('origin') || 'http://localhost:3000'}/dashboard`,
      },
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    // Auto-confirm email for development (if service role key is available)
    // In production, remove this and let users confirm via email
    if (data.user && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY !== 'your_service_role_key_here') {
      try {
        const adminSupabase = createSupabaseAdmin()
        await adminSupabase.auth.admin.updateUserById(data.user.id, {
          email_confirm: true,
        })
      } catch (adminError) {
        // If admin update fails, user will need to confirm email manually
        console.warn('Could not auto-confirm email. User will need to confirm via email link.')
      }
    }

    return NextResponse.json(
      {
        message: 'User registered successfully',
        user: {
          id: data.user?.id,
          email: data.user?.email,
        },
        emailConfirmed: data.user?.email_confirmed_at !== null,
      },
      { status: 201 }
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

