# Fame4Help

> Full-stack marketplace prototype · 2026 · not yet production-ready

Fame4Help is an iOS-first marketplace where creators can discover promotional campaigns, apply to collaborate and continue accepted partnerships in private conversations.

## Product highlights

- separate onboarding and profiles for creators and campaign owners
- campaign publishing, discovery, applications and applicant ranking
- authenticated realtime messaging and notification flows
- reporting, blocking, moderation, support, data export and account deletion
- mobile app, API, operations dashboard and shared packages in one monorepo

## Architecture

| Area | Technology |
| --- | --- |
| Mobile | Expo, React Native, TypeScript, Zustand, TanStack Query |
| API | NestJS, Prisma, PostgreSQL, Redis, Socket.IO |
| Admin | Next.js App Router |
| Infrastructure | Firebase, S3-compatible storage, Stripe integration |

```text
apps/mobile      Expo client
apps/api         NestJS REST API and realtime gateway
apps/admin       Moderation dashboard prototype
packages/database  Prisma schema and migrations
packages/shared    Shared validation and domain logic
```

## Security and privacy

- Argon2 password hashing with a server-side pepper; short-lived access tokens and hashed, rotating refresh tokens
- startup validation for production secrets, CORS allowlisting, Helmet, DTO allowlisting and API throttling
- authenticated WebSocket connections with per-conversation membership checks
- direct Firestore access denied by default; production Firebase requires App Check and restricted client API keys
- account deletion revokes sessions and removes authentication, profile, social-link and push-token identifiers
- user export is limited to the requesting user's records and messages they authored
- credentials, service-account files, signing keys and infrastructure state are excluded from Git and Docker contexts

The privacy policy is a pre-launch draft, not a claim of legal compliance. Production launch still requires counsel review, retention schedules, object-storage deletion, processor agreements, incident procedures and verified App Store privacy labels. See [`docs/security.md`](docs/security.md) and [`docs/legal/privacy-policy.md`](docs/legal/privacy-policy.md).

## Local development

```bash
npm ci
docker compose up -d
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev:api
npm run dev:admin
npm run dev:mobile
```

Copy `.env.example` to `.env` and replace every placeholder. Never place real credentials in Expo `EXPO_PUBLIC_*` variables because those values are embedded in the client bundle.

## Verification

```bash
npm run db:generate
npm run typecheck
npm test
npm audit --audit-level=high
npm run launch:check
```

The readiness check is expected to fail without private production configuration. The admin dashboard and payments are integration prototypes; production deployment requires managed authentication, storage malware scanning, webhook monitoring and infrastructure hardening.
