# Arcane Arc Program

## Overview

Arcane Arc is a personal transformation platform designed around seasonal self-improvement, starting with a "Winter Arc" program. The platform enables users to embark on an 8-week guided journey of personal growth through goal setting, daily reflection, weekly challenges, and community engagement. The application features a public-facing website for program information and user acquisition, an authenticated user dashboard for tracking progress and journaling, and an admin panel for content management and user oversight.

## Project Setup (Replit Environment)

This project has been configured to run in the Replit environment with:
- PostgreSQL database (Neon-backed, pre-provisioned)
- Node.js runtime with TypeScript
- Vite dev server configured to accept all hosts (required for Replit proxy)
- Express backend serving both API and frontend on port 5000

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React with TypeScript as the primary frontend framework
- Vite as the build tool and development server (configured for Replit with `allowedHosts: true`)
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query for server state management and data fetching

**UI Component System:**
- Shadcn UI components built on Radix UI primitives for accessibility
- Tailwind CSS for styling with custom design tokens
- Component path aliases configured via TypeScript (`@/components`, `@/lib`, etc.)
- Design system based on "New York" style variant with custom color scheme

**Design Philosophy:**
- Reference-based design drawing from Notion (dashboards), Linear (progress visualization), Headspace/Calm (wellness aesthetics), and Duolingo (gamification)
- Typography system using Inter for UI/functional elements and Playfair Display for emotional impact (heroes, quotes)
- Progressive disclosure pattern to reveal complexity gradually
- Celebration-focused UX to make achievements feel rewarding

**State Management:**
- Local authentication state stored in localStorage (JWT token + user object)
- Server state managed through TanStack Query with query invalidation patterns
- Form state handled by React Hook Form with Zod validation

**Routing Structure:**
- Flat routing architecture using wouter (fixed October 29, 2025)
- All routes explicitly defined at the top level in App.tsx
- DashboardLayout component wraps protected routes with sidebar
- No nested routing to prevent 404 redirect issues
- Public routes: `/`, `/about`, `/program`, `/login`, `/signup`
- User dashboard routes: `/dashboard`, `/dashboard/journal`, `/dashboard/challenges`, etc.
- Admin routes: `/admin`, `/admin/users`, `/admin/messages`, etc.

**Layout Patterns:**
- Public pages: Header/Footer layout with max-width containers
- Dashboard & Admin: DashboardLayout wrapper with sidebar, header, and theme toggle
- Responsive breakpoints following Tailwind's mobile-first approach
- All protected routes wrapped in ProtectedRoute component for authentication

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript running in ESM module mode
- Custom middleware for JSON parsing, request logging, and authentication
- RESTful API design with `/api` prefix for all endpoints
- Development mode: Vite dev middleware integrated
- Production mode: Serves static files from dist/public

**Authentication & Authorization:**
- JWT-based authentication using jsonwebtoken library
- BCrypt for password hashing
- Token-based middleware (`authenticateToken`) for protected routes
- Role-based access control with admin privilege checking (`requireAdmin`)
- Tokens stored client-side and sent via Authorization header

**API Structure:**
- Public routes: `/api/auth/login`, `/api/auth/signup`
- User routes: Dashboard data, journals, challenges, resources, profile
- Admin routes: User management, challenge creation, announcements, resources, analytics
- All routes return JSON responses with consistent error handling

**Request/Response Flow:**
- Request logging middleware tracks method, path, status, duration, and response body
- JSON body verification with rawBody preservation for webhook support
- Error responses standardized with status codes and descriptive messages

### Data Storage

**Database:**
- PostgreSQL via Neon serverless (WebSocket-based connection)
- Drizzle ORM for type-safe database operations and migrations
- Connection pooling through `@neondatabase/serverless`
- Environment variable: `DATABASE_URL` (pre-configured in Replit)

**Schema Design:**
- **Users:** Authentication, role (user/admin), progress tracking (currentWeek, streak, totalJournals)
- **Weeks:** 8-week program structure with theme, description, icon, and color
- **Challenges:** Weekly/daily challenges linked to specific weeks, created by admins
- **UserChallenges:** Junction table tracking user completion status
- **Journals:** Daily reflection entries with achievement, challenge, gratitude, and mood
- **Resources:** Learning materials categorized by topic and type (video/article/pdf)
- **Announcements:** Admin posts visible to all users
- **Achievements:** Gamification system with unlock criteria
- **UserAchievements:** User achievement tracking with unlock timestamps
- **UserProgress:** Weekly goal and progress tracking
- **Tasks:** Admin-created assignments with weekly associations and due dates
- **TaskSubmissions:** User submissions with star ratings (1-5) and admin feedback
- **UserTasks:** Individual task assignments
- **Messages:** Admin-to-user and group messaging

**Data Access Layer:**
- Storage abstraction layer (`server/storage.ts`) provides interface for all database operations
- Drizzle queries with type inference and relation loading
- Aggregate queries for analytics (user stats, activity metrics)

## Test Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`
- Access: Full admin panel with user management, messaging, task rating, and content management

**Test User Accounts:**
- Username: `testuser1` / Password: `user123`
  - Profile: John Doe, Week 1, 3-day streak, 5 journal entries
  - Has sample task assignments and welcome message

- Username: `testuser2` / Password: `user123`
  - Profile: Jane Smith, Week 2, 7-day streak, 10 journal entries
  - Has sample task assignments and welcome message

## Development Commands

- `npm run dev` - Start development server (Vite + Express on port 5000)
- `npm run build` - Build for production (Vite + esbuild)
- `npm start` - Start production server
- `npm run check` - TypeScript type checking
- `npm run db:push` - Push database schema changes

## Recent Updates (October 29, 2025)

### Critical Routing Fix
- **Issue**: Users were seeing 404 page after signup/login instead of being redirected to dashboard
- **Root Cause**: Nested routing with `nest` prop in wouter was causing route matching conflicts
- **Solution**: Restructured to flat routing architecture with all routes explicitly defined
- **Result**: Signup and login now correctly redirect to `/dashboard` and `/admin` respectively

### Production Deployment Optimization
- Updated `vercel.json` configuration for full-stack Node.js deployment
- Created comprehensive deployment guide (`vercel.txt`) with step-by-step instructions
- Documented all environment variables and database setup procedures
- Verified production build process (`npm run build`) produces correct artifacts
- Noted WebSocket limitations on Vercel serverless platform

### Build & Deployment Configuration
- Development: Express serves Vite dev middleware on port 5000
- Production build outputs:
  - Frontend: `dist/public/` (static assets, HTML, CSS, JS)
  - Backend: `dist/index.js` (bundled Express server)
- Build command: `npm run build` (Vite + esbuild)
- Start command: `npm start` (runs dist/index.js)
- Database migrations managed via Drizzle Kit
- Seeding script available at `server/seed.ts`

### Testing & Quality Assurance
- Created comprehensive testing checklist (`TESTING_CHECKLIST.md`)
- Verified all authentication flows work correctly
- Tested production build completes without errors
- Confirmed routing structure eliminates 404 redirect issues
