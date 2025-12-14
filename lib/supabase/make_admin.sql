-- Make Yourself Admin
-- Run this in Supabase SQL Editor

-- Step 1: Find your user ID by email
-- Replace 'your-email@example.com' with your actual email
SELECT 
    u.id as user_id,
    u.email,
    ur.role as current_role
FROM auth.users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
WHERE u.email = 'your-email@example.com';

-- Step 2: After you see your user_id, update your role to admin
-- Replace 'your-user-id-here' with the UUID from Step 1
UPDATE user_roles 
SET role = 'admin' 
WHERE user_id = 'your-user-id-here';

-- If the user_roles row doesn't exist yet, insert it:
-- INSERT INTO user_roles (user_id, role)
-- VALUES ('your-user-id-here', 'admin')
-- ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- Step 3: Verify the change
SELECT 
    u.email,
    ur.role
FROM auth.users u
JOIN user_roles ur ON u.id = ur.user_id
WHERE u.email = 'your-email@example.com';

