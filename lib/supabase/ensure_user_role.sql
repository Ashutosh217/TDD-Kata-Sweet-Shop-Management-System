-- Ensure all existing users have a role in user_roles table
-- Run this if you're getting "Cannot coerce to single JSON object" errors

-- Insert missing user_roles for existing users
INSERT INTO user_roles (user_id, role)
SELECT 
    u.id,
    'user' -- Default role
FROM auth.users u
WHERE NOT EXISTS (
    SELECT 1 
    FROM user_roles ur 
    WHERE ur.user_id = u.id
)
ON CONFLICT (user_id) DO NOTHING;

-- Verify all users have roles
SELECT 
    u.id,
    u.email,
    COALESCE(ur.role, 'NO ROLE') as role
FROM auth.users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
ORDER BY u.created_at DESC;

