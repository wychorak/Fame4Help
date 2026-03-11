# Fame4Help

A premium mobile marketplace connecting emerging brands with influencers and content creators.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, TailwindCSS v4, Framer Motion, Wouter routing, date-fns
- **Backend**: Express.js, Supabase (PostgreSQL), Express Sessions
- **Auth**: Email/password with bcryptjs, express-session with connect-pg-simple
- **Database**: Supabase PostgreSQL via @supabase/supabase-js client

## Database
Supabase PostgreSQL. Tables: users, campaigns, applications, messages, favorites.
Session store and blocks table use Replit's built-in PostgreSQL (DATABASE_URL).
Blocks table is auto-created on startup.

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
- Chat restricted to campaign owner + accepted applicant only; shows campaign context banner
- Messages table includes campaign_id for context tracking
- Conversations list shows campaign name alongside user info
- Real-time messaging with date separators, system message styling, options menu (report/block)
- User blocking: deletes entire conversation, blocks messaging in both directions, filtered from conversations list
- Professional filter panel on Home: category, compensation type, follower range, sorting with active filter badges
- User search
- Favorites
- Profile viewing (/profile/:id) for viewing other users' profiles
- Clickable avatars/names throughout the app link to user profiles
- BottomNav: rendered in MobileLayout (outside scroll container), shown on /home, /search, /create, /messages, /profile pages
- Support/Donate page with thanks message and Stripe payment link (custom amount)
- Terms of Service (/terms) and Privacy Policy (/privacy) pages in Polish
- Legal links in Settings and Auth registration form
- Portfolio: image-only (no descriptions), max 3, displayed in dynamic single-row grid
- File upload security: JPEG/PNG/WebP/GIF only, max 5MB, validated on both client and server (multer fileFilter + MIME check)

## Design
- Primary color: #8ACE00 (lime green)
- iOS-inspired mobile UI with MobileLayout wrapper
- Inter font family
- Soft shadows, 16-24px border radius
- HTML lang="pl", theme-color meta tag
- Profile: compact avatar (w-32 h-32, border-4), inline platforms/rate display
- Profile tabs: Portfolio, Ogłoszenia, Polubione (own profile only)
- Follower count ranges on creator profiles (selected during profile creation)
- Campaigns can set minimum follower requirement; creators below the minimum are blocked from applying

## Stripe Donation
- Payment link: https://buy.stripe.com/4gM9AVc7E4Yvfd42WZ5os00
- Opens in new tab, user can enter any amount