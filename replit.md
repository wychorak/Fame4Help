# Fame4Help

A premium mobile marketplace connecting emerging brands with influencers and content creators.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, TailwindCSS v4, Framer Motion, Wouter routing, date-fns
- **Backend**: Express.js, Supabase (PostgreSQL), Express Sessions
- **Auth**: Email/password with bcryptjs, express-session with connect-pg-simple
- **Database**: Supabase PostgreSQL via @supabase/supabase-js client

## Database
Supabase PostgreSQL. Tables: users, campaigns, applications, messages, favorites.
Session store uses Replit's built-in PostgreSQL (DATABASE_URL).

## Environment Variables
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anon/public key
- `SUPABASE_PUBLISHABLE_KEY` - Supabase publishable key
- `SUPABASE_SECRET_KEY` - Supabase secret key
- `DATABASE_URL` - Replit PostgreSQL (used for session store only)

## Project Structure
- `client/src/pages/` - All page components (Splash, RoleSelection, Auth, Home, Profile, CreateOffer, Messages, Chat, Search, Settings, Support, CreateProfile, CampaignDetail, Terms, Privacy)
- `client/src/components/` - Shared components (MobileLayout, BottomNav, UI components)
- `client/src/hooks/` - Custom hooks (useAuth, use-toast, use-mobile)
- `client/src/lib/` - API client, query client, utils
- `server/supabase.ts` - Supabase client initialization
- `server/storage.ts` - SupabaseStorage class implementing IStorage interface
- `server/routes.ts` - Express API routes with snake_case to camelCase conversion
- `shared/schema.ts` - Drizzle schema definitions and Zod validation

## Key Features
- Role-based auth (influencer vs brand)
- Campaign/offer creation and browsing
- Application system with message (auto-sends message to brand when applying)
- Auto-notification on accept/reject: system message sent to influencer in chat
- Campaign detail page (/campaign/:id) with applicants list, filtering by status, sorting
- Posted campaigns section on user profiles ("Ogłoszenia" tab)
- Real-time messaging with date separators, system message styling, options menu
- User search
- Favorites
- Profile viewing (/profile/:id) for viewing other users' profiles
- BottomNav role-awareness: brands see "Dodaj", influencers see "Wsparcie"
- Support/Donate page with Stripe payment link (custom amount)
- Terms of Service (/terms) and Privacy Policy (/privacy) pages in Polish
- Legal links in Settings and Auth registration form

## Design
- Primary color: #8ACE00 (lime green)
- iOS-inspired mobile UI with MobileLayout wrapper
- Inter font family
- Soft shadows, 16-24px border radius
- HTML lang="pl", theme-color meta tag

## Stripe Donation
- Payment link: https://buy.stripe.com/4gM9AVc7E4Yvfd42WZ5os00
- Opens in new tab, user can enter any amount