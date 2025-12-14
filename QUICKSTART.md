# Sweet Shop Management System - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Supabase account (free tier works)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Set Up Database**

   Run these SQL scripts in your Supabase SQL editor in order:

   a. **Main Schema & RLS Policies**
   ```bash
   # Copy content from:
   lib/supabase/migrations.sql
   ```

   b. **Fix RLS Policies** (if you encounter recursion errors)
   ```bash
   # Copy content from:
   lib/supabase/fix_rls_policies.sql
   ```

   c. **Ensure User Roles** (creates missing user roles)
   ```bash
   # Copy content from:
   lib/supabase/ensure_user_role.sql
   ```

   d. **Seed Data** (optional - adds sample sweets)
   ```bash
   # Copy content from:
   lib/supabase/seed_data.sql
   ```

4. **Disable Email Confirmation** (for development)
   - Go to Supabase Dashboard → Authentication → Settings
   - Disable "Enable email confirmations"
   - Or follow instructions in: `DISABLE_EMAIL_CONFIRMATION.md`

5. **Run Development Server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

---

## 👤 Creating Your First Admin User

### Option 1: Using SQL
1. Register a user through the app
2. Run this SQL (replace with your email):
   ```sql
   UPDATE user_roles
   SET role = 'admin'
   WHERE user_id = (
     SELECT id FROM auth.users WHERE email = 'your@email.com'
   );
   ```

### Option 2: Using make_admin.sql
```bash
# Copy content from lib/supabase/make_admin.sql
# Replace 'your@email.com' with your email
# Run in Supabase SQL editor
```

---

## 📋 Features Overview

### 🏠 Landing Page (`/`)
- **Beautiful Hero Section** with animations
- **Feature Showcase** with 4 key features
- **Login/Register Forms** with smooth transitions
- **Animated Backgrounds** that pulse

### 📊 Dashboard (`/dashboard`)
- **Statistics Cards**:
  - Total Items
  - Total Stock
  - Total Value
  - Low Stock Alerts
- **Search & Filter** sweets by name and category
- **Add Sweets** (admin only)
- **Purchase Sweets** with quantity selection
- **Empty States** with helpful CTAs

### 🍬 Sweet Cards
- **Category-based visuals** with emoji icons
- **Stock badges** (color-coded: green/yellow/red)
- **Purchase flow** with quantity input
- **Admin controls**:
  - Edit sweet
  - Delete sweet (with confirmation)
  - Restock inventory
- **Hover animations** and effects

### 👥 Admin Panel (`/admin`)
- **User Management** with search
- **Role Assignment**:
  - Promote users to admin
  - Revoke admin privileges
- **User Statistics**:
  - Admin count
  - User count
- **User Details**:
  - Email
  - User ID
  - Join date
  - Last active

---

## 🎨 Design Features

### Animations
- **Page Entrance**: Staggered fade-in animations
- **Hover Effects**: Cards lift, buttons scale
- **Loading States**: Smooth spinners
- **Transitions**: Smooth expand/collapse

### Responsive Design
- **Mobile**: Single column, touch-optimized
- **Tablet**: 2-column grid
- **Desktop**: Multi-column layouts

### Accessibility
- Keyboard navigation
- Focus indicators
- Screen reader friendly
- ARIA labels

---

## 🔧 Common Tasks

### Adding a Sweet
1. Login as admin
2. Go to Dashboard
3. Click "Add Sweet"
4. Fill in:
   - Name
   - Category
   - Price
   - Initial Quantity
5. Click "Create Sweet"

### Purchasing a Sweet
1. Login as any user
2. Browse sweets on Dashboard
3. Select quantity
4. Click "Buy Now"
5. Stock automatically updates

### Managing Users (Admin)
1. Login as admin
2. Click "Admin Panel"
3. Search for user
4. Click "Make Admin" or "Revoke"

### Restocking Inventory (Admin)
1. Login as admin
2. Find sweet card
3. Click "Restock Inventory"
4. Enter quantity to add
5. Click "Add Stock"

---

## 🐛 Troubleshooting

### "Cannot coerce to single JSON object"
**Solution**: Run `lib/supabase/ensure_user_role.sql`

### "Infinite recursion in RLS policy"
**Solution**: Run `lib/supabase/fix_rls_policies.sql`

### Email confirmation required
**Solution**: Disable in Supabase settings or see `DISABLE_EMAIL_CONFIRMATION.md`

### User not showing as admin
**Solution**: Check user_roles table, run make_admin.sql

### Build errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

---

## 📁 Project Structure

```
AshuBottom/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Landing page
│   ├── dashboard/         # Dashboard page
│   ├── admin/             # Admin panel
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── auth/             # Auth forms
│   └── sweets/           # Sweet components
├── lib/                   # Utilities
│   ├── supabase/         # Supabase config & SQL
│   ├── utils/            # Helper functions
│   └── validations/      # Zod schemas
├── hooks/                 # Custom React hooks
└── public/               # Static assets
```

---

## 🎯 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Custom CSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Animations**: Framer Motion
- **Icons**: React Icons
- **Validation**: Zod

---

## 📚 Documentation

- [Frontend Upgrades](./FRONTEND_UPGRADES.md) - Detailed upgrade summary
- [Fix RLS Error](./FIX_RLS_ERROR.md) - RLS policy fixes
- [Fix User Role](./FIX_USER_ROLE.md) - User role issues
- [Admin Setup](./ADMIN_SETUP.md) - Admin user setup
- [Disable Email Confirmation](./DISABLE_EMAIL_CONFIRMATION.md)

---

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project to Vercel
3. Add environment variables
4. Deploy

### Other Platforms
- Netlify
- Railway
- Render
- Any Node.js hosting

---

## 🎉 You're All Set!

Your Sweet Shop Management System is ready to use. Enjoy the beautiful, professional interface!

For questions or issues, check the troubleshooting section or review the documentation files.

**Happy sweet managing! 🍬🍭🍰**
