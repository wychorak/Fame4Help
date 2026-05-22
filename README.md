# Fame4Help

Fame4Help is an iOS-first creator marketplace that connects public figures with brands, startups, creators, and people who need promotion.

## Stack

- Mobile: Expo React Native, TypeScript, React Navigation, Zustand, TanStack Query, Reanimated, NativeWind.
- API: NestJS, Prisma, PostgreSQL, Redis, Socket.IO.
- Admin: Next.js App Router.
- Mobile infra: Firebase Push Notifications, Crashlytics, Analytics, Remote Config, App Check.
- Payments: Stripe with App Store compliance review before enabling iOS in-app flows.

## Apps

- `apps/mobile` - iOS-first Expo app.
- `apps/api` - NestJS API and realtime gateway.
- `apps/admin` - moderation and operations dashboard.
- `packages/database` - Prisma schema and database client.
- `packages/shared` - shared enums, rank rules, categories, and validation constants.

## Local Setup

```bash
npm install
docker compose up -d
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev:api
npm run dev:admin
npm run dev:mobile
```

Copy `.env.example` to `.env` and fill secrets before using OAuth, Firebase Admin, S3, Stripe, or email sending.

For Google sign-in, configure OAuth client IDs in both layers:

- API: `GOOGLE_OAUTH_CLIENT_IDS` accepts comma-separated Web/iOS client IDs and is used to verify Google ID tokens.
- Mobile: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` are read by `apps/mobile/app.config.js`.

Demo seed accounts:

- Brand: `brand@fame4help.com` / `Fame4HelpDemo123!`
- Creator: `creator@fame4help.com` / `Fame4HelpDemo123!`

For quick Expo web previews without Docker/PostgreSQL, run the in-memory preview API in one terminal and Expo in another:

```bash
npm run dev:preview-api
npm run dev:mobile -- --web --port 8082
```

The preview API exposes the same demo accounts and a small working campaign/applicant/message dataset. It is only for local product preview; production auth and marketplace data remain in the NestJS API with PostgreSQL.

API healthcheck:

```bash
curl http://localhost:3000/v1/health
```

## Firebase

The iOS bundle identifier is `com.fame4help.com`. Place `GoogleService-Info.plist` in `apps/mobile/GoogleService-Info.plist` locally or inject it through EAS secrets. Do not commit Firebase service account private keys.

The mobile app reads Firebase client config from `GoogleService-Info.plist` through `apps/mobile/app.config.js`, then initializes Firestore in `apps/mobile/src/services/firebase.ts`. Firestore is used only for mobile infrastructure data such as app installations and lightweight client events. Marketplace data stays in NestJS + PostgreSQL.

Deploy Firestore rules with:

```bash
firebase deploy --only firestore:rules
```

Before production, enable App Check enforcement for Firestore in Firebase Console. Without App Check enforcement, client-side Firestore writes are not strong enough for sensitive data.

## App Store Readiness

Fame4Help includes the required UGC safety surfaces in the product architecture: report, block, content moderation, support contact, account deletion, legal pages, and admin review queues.

Before TestFlight or App Review, run:

```bash
npm run launch:check
npm run lint
npm run typecheck
npm run test
npm audit --audit-level=high
```

See `docs/app-store-launch-checklist.md` and `docs/deployment.md` for the staging, Firebase/APNS, EAS and App Store handoff checklist.
