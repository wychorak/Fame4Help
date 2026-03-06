# Fame4Help

A premium mobile marketplace connecting emerging brands with influencers and content creators.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, TailwindCSS v4, Framer Motion, Wouter routing
- **Backend**: Express.js, PostgreSQL, Drizzle ORM, Express Sessions
- **Auth**: Email/password with bcryptjs, express-session with connect-pg-simple

## Database
PostgreSQL with Drizzle ORM. Tables: users, campaigns, applications, messages, favorites.

## Project Structure
- `client/src/pages/` - All page components (Splash, RoleSelection, Auth, Home, Profile, CreateOffer, Messages, Chat, Search, Settings, Support, CreateProfile)
- `client/src/components/` - Shared components (MobileLayout, BottomNav, UI components)
- `client/src/hooks/` - Custom hooks (useAuth, use-toast, use-mobile)
- `client/src/lib/` - API client, query client, utils
- `server/` - Express server, routes, storage, db connection
- `shared/schema.ts` - Drizzle schema definitions and Zod validation

## Key Features
- Role-based auth (influencer vs brand)
- Campaign/offer creation and browsing
- Application system
- Real-time messaging
- User search
- Favorites

## Design
- Primary color: #8ACE00 (lime green)
- iOS-inspired mobile UI with MobileLayout wrapper
- Inter font family
- Soft shadows, 16-24px border radius