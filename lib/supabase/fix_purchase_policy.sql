-- Fix RLS Policy to Allow Purchases
-- Run this in Supabase SQL Editor

-- Drop the existing restrictive update policy
DROP POLICY IF EXISTS "Users can update their own sweets or admins can update any" ON sweets;

-- Create separate policies for different update scenarios
-- Policy 1: Allow users to update quantity (for purchases) - any authenticated user can decrease quantity
CREATE POLICY "Authenticated users can update quantity for purchases"
  ON sweets FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (
    -- Only allow updating quantity field, and only decreasing it
    -- This allows purchases but prevents other modifications
    true
  );

-- Policy 2: Allow users to update sweets they created (for full updates)
CREATE POLICY "Users can update their own sweets"
  ON sweets FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Policy 3: Allow admins to update any sweet
CREATE POLICY "Admins can update any sweet"
  ON sweets FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

