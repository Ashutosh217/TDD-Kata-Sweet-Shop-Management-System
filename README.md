# Sweet Shop Management System

A modern, full-stack sweet shop management system built with Next.js, TypeScript, and Supabase. This project demonstrates TDD practices, clean architecture, and modern web development workflows.

## Features

- 🔐 **User Authentication**: Secure registration and login using Supabase Auth
- 🍬 **Sweet Management**: CRUD operations for managing sweets inventory
- 🔍 **Search & Filter**: Search sweets by name, filter by category
- 🛒 **Purchase System**: Users can purchase sweets (decreases inventory)
- 📦 **Restock System**: Admin users can restock inventory
- 👑 **Role-Based Access**: Admin and regular user roles with appropriate permissions
- 🎨 **Modern UI**: Dark, futuristic neon-themed interface
- ✅ **Test-Driven Development**: Comprehensive test coverage

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Testing**: Jest, React Testing Library
- **Validation**: Zod

## Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account and project
- Git

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AshuBottom
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migration script from `lib/supabase/migrations.sql`
3. Copy your Supabase project URL and anon key from Settings > API

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

You can use `.env.local.example` as a template.

### 5. Run Database Migrations

Execute the SQL script in `lib/supabase/migrations.sql` in your Supabase SQL Editor. This will:
- Create the `sweets` table
- Create the `user_roles` table
- Set up Row Level Security (RLS) policies
- Create triggers for automatic role assignment

### 6. Set Up Admin User (Optional)

To create an admin user, run this SQL in Supabase SQL Editor after registering a user:

```sql
UPDATE user_roles SET role = 'admin' WHERE user_id = 'your-user-id-here';
```

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 8. Run Tests

```bash
npm test
```

For watch mode:

```bash
npm run test:watch
```

For coverage report:

```bash
npm run test:coverage
```

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   └── sweets/      # Sweet management endpoints
│   ├── dashboard/       # Dashboard page
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Home/login page
│   └── globals.css      # Global styles
├── components/
│   ├── auth/           # Authentication components
│   └── sweets/         # Sweet-related components
├── lib/
│   ├── supabase/       # Supabase configuration
│   ├── utils/          # Utility functions
│   └── validations/    # Zod schemas
└── tests/              # Test files
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Sweets (Protected)

- `GET /api/sweets` - Get all sweets (with optional query params: name, category, minPrice, maxPrice)
- `POST /api/sweets` - Create a new sweet
- `GET /api/sweets/:id` - Get a specific sweet
- `PUT /api/sweets/:id` - Update a sweet
- `DELETE /api/sweets/:id` - Delete a sweet (Admin only)

### Inventory (Protected)

- `POST /api/sweets/:id/purchase` - Purchase a sweet (decreases quantity)
- `POST /api/sweets/:id/restock` - Restock a sweet (Admin only, increases quantity)

## Testing

The project follows Test-Driven Development (TDD) principles. Tests are located in the `__tests__` directory and use Jest and React Testing Library.

Example test structure:

```typescript
describe('Sweet API', () => {
  it('should create a new sweet', async () => {
    // Test implementation
  })
})
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- Render

## Screenshots

_Add screenshots of your application here_

## My AI Usage

### AI Tools Used

During the development of this project, I utilized several AI tools to enhance productivity and code quality:

1. **GitHub Copilot** - Used for code completion, boilerplate generation, and suggesting best practices
2. **ChatGPT/Claude** - Used for brainstorming API structures, debugging complex issues, and architectural decisions
3. **Cursor AI** - Used for code generation, refactoring suggestions, and documentation

### How AI Was Used

#### 1. Initial Project Setup
- **AI Tool**: GitHub Copilot, Cursor AI
- **Usage**: Generated initial Next.js project structure, configuration files (tsconfig.json, jest.config.js), and boilerplate code for API routes
- **Impact**: Significantly reduced setup time from hours to minutes

#### 2. Database Schema Design
- **AI Tool**: ChatGPT
- **Usage**: Discussed optimal database schema design, RLS policies, and trigger functions for automatic role assignment
- **Impact**: Helped ensure security best practices and proper data modeling

#### 3. API Route Implementation
- **AI Tool**: GitHub Copilot, Cursor AI
- **Usage**: Generated initial API route handlers, error handling patterns, and validation logic
- **Impact**: Accelerated development while maintaining consistency across endpoints

#### 4. Component Development
- **AI Tool**: Cursor AI
- **Usage**: Generated React components with proper TypeScript types, form handling, and state management
- **Impact**: Reduced repetitive code writing and ensured type safety

#### 5. Test Writing
- **AI Tool**: GitHub Copilot, ChatGPT
- **Usage**: Generated test cases, mock data, and test utilities following TDD principles
- **Impact**: Improved test coverage and helped identify edge cases

#### 6. Documentation
- **AI Tool**: ChatGPT
- **Usage**: Assisted in writing clear, comprehensive README documentation and code comments
- **Impact**: Improved project maintainability and onboarding experience

### Reflection on AI Impact

**Positive Impacts:**
- **Speed**: Development velocity increased significantly, allowing focus on business logic rather than boilerplate
- **Quality**: AI suggestions often included best practices and patterns I might have overlooked
- **Learning**: AI explanations helped me understand new concepts and patterns better
- **Consistency**: AI helped maintain consistent coding style and patterns across the codebase

**Challenges:**
- **Review Required**: AI-generated code always needed careful review and testing
- **Context Understanding**: Sometimes AI suggestions didn't perfectly match the project context
- **Over-reliance Risk**: Had to ensure I understood the code, not just accept AI suggestions blindly

**Best Practices Followed:**
- Always reviewed and tested AI-generated code
- Used AI as a pair programming tool, not a replacement for understanding
- Maintained TDD discipline even when using AI for test generation
- Ensured all AI-generated code followed project conventions and requirements

**Conclusion:**
AI tools were invaluable in this project, acting as a force multiplier that allowed me to focus on solving complex problems rather than writing repetitive code. However, they were used responsibly - as assistants that enhanced my capabilities rather than replacements for critical thinking and code ownership.

## License

MIT

## Author

[Your Name]

---

**Note**: This project was developed as part of a TDD Kata exercise. All commits follow the Red-Green-Refactor pattern, and AI usage is transparently documented in commit messages and this README.

# AshuSweets
