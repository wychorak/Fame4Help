# Fame4Help Architecture

## System Overview

Fame4Help is a creator-brand marketplace composed of three apps and two shared packages:

- Expo iOS app for creators and campaign owners.
- NestJS API for auth, marketplace, messaging, moderation, support, uploads, payments, and notifications.
- Next.js admin dashboard for reports, moderation flags, user status changes, and audit logs.
- Prisma/PostgreSQL database package.
- Shared TypeScript contract for roles, ranks, categories, and validation constants.

## Data Flow

1. Mobile app authenticates with the NestJS API using email/password or OAuth.
2. API issues a short-lived JWT and rotating refresh token.
3. Marketplace data is read through REST endpoints.
4. Realtime messaging uses Socket.IO with authenticated sessions.
5. Push notifications are sent through Firebase mobile infrastructure.
6. Admin dashboard reviews reports and moderation flags through protected admin endpoints.
7. Seed data creates demo brand/creator accounts and published campaigns for local product review.

## Firebase Scope

Firebase is not the source of truth for user accounts. It is used for:

- FCM/APNS push delivery.
- Crashlytics.
- Analytics.
- Remote Config.
- App Check signals.

Private service account credentials must be stored only as secrets in backend hosting and CI.

## Scaling Notes

- PostgreSQL remains the transactional source of truth.
- Redis supports rate limiting, queues, cache, and Socket.IO horizontal scaling.
- S3-compatible storage stores all user media.
- PostgreSQL full-text search is the v1 search implementation.
- OpenSearch can be added later by streaming campaign/profile indexing jobs from the API worker.

## Demo Accounts

- Brand: `brand@fame4help.com` / `Fame4HelpDemo123!`
- Creator: `creator@fame4help.com` / `Fame4HelpDemo123!`
