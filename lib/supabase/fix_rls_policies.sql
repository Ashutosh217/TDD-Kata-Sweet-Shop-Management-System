-- Fix Infinite Recursion in RLS Policies
-- Run this in Supabase SQL Editor to fix the user_roles policy issue

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;

-- Create a simpler policy that doesn't cause recursion
-- Allow users to view their own role, and allow all authenticated users to view roles
-- (We'll handle admin checks server-side in the API)
CREATE POLICY "Users can view roles"
  ON user_roles FOR SELECT
  USING (auth.role() = 'authenticated');

-- Also drop and recreate the sweets policies to avoid recursion
-- Drop existing policies
DROP POLICY IF EXISTS "Users can update their own sweets or admins can update any" ON sweets;
DROP POLICY IF EXISTS "Only admins can delete sweets" ON sweets;

-- Create a function to check if user is admin (with SECURITY DEFINER to bypass RLS)
CREATE OR REPLACE FUNCTION public.is_admin(user_id_param UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = user_id_param
    AND user_roles.role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Recreate sweets policies using the function
CREATE POLICY "Users can update their own sweets or admins can update any"
  ON sweets FOR UPDATE
  USING (
    created_by = auth.uid() OR
    public.is_admin(auth.uid())
  );

CREATE POLICY "Only admins can delete sweets"
  ON sweets FOR DELETE
  USING (public.is_admin(auth.uid()));

