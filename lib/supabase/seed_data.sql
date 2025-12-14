-- Seed Data for Sweet Shop Management System
-- Run this in Supabase SQL Editor after running migrations.sql

-- Insert sample sweets
INSERT INTO sweets (name, category, price, quantity) VALUES
('Chocolate Bar', 'Chocolate', 2.99, 50),
('Gummy Bears', 'Candy', 1.99, 100),
('Lollipop', 'Candy', 0.99, 200),
('Caramel Toffee', 'Toffee', 3.49, 75),
('Jelly Beans', 'Candy', 2.49, 150),
('Dark Chocolate', 'Chocolate', 4.99, 30),
('Marshmallows', 'Candy', 2.99, 80),
('Peppermint Candy', 'Candy', 1.49, 120),
('Fudge', 'Fudge', 5.99, 25),
('Licorice', 'Candy', 2.99, 60),
('Rock Candy', 'Candy', 1.99, 90),
('Truffles', 'Chocolate', 6.99, 20),
('Cotton Candy', 'Candy', 3.99, 40),
('Honeycomb', 'Toffee', 4.49, 35),
('Peanut Brittle', 'Toffee', 3.99, 45),
('Sour Patch Kids', 'Candy', 2.79, 110),
('Milk Chocolate', 'Chocolate', 3.99, 55),
('Strawberry Bonbons', 'Candy', 2.29, 85),
('Almond Toffee', 'Toffee', 4.99, 30),
('Chocolate Chip Cookies', 'Bakery', 3.49, 65)
ON CONFLICT DO NOTHING;

-- Note: To make yourself admin, run the following query after finding your user ID:
-- UPDATE user_roles SET role = 'admin' WHERE user_id = 'your-user-id-here';
--
-- To find your user ID:
-- 1. Go to Authentication -> Users in Supabase dashboard
-- 2. Find your email
-- 3. Copy the UUID from the 'id' column
-- OR run: SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

