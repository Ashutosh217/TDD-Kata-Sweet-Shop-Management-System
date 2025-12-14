import { createSupabaseServer, createSupabaseAdmin } from '@/lib/supabase/client'
import { UserRole } from '@/lib/supabase/database.types'

/**
 * Get the current user's role
 */
export async function getUserRole(userId: string): Promise<'admin' | 'user' | null> {
  const supabase = createSupabaseServer()
  
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle() // Use maybeSingle() instead of single() to handle no rows

  if (error || !data) {
    return null
  }

  return data.role as 'admin' | 'user'
}

/**
 * Check if user is admin
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const role = await getUserRole(userId)
  return role === 'admin'
}

/**
 * Verify authentication token and get user
 */
export async function verifyAuth(request: Request): Promise<{ userId: string; email: string } | null> {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.split('Bearer ')[1]
  const supabase = createSupabaseServer()
  
  const { data: { user }, error } = await supabase.auth.getUser(token)

  if (error || !user) {
    return null
  }

  return {
    userId: user.id,
    email: user.email || '',
  }
}

