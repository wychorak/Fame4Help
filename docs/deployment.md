# Deployment Plan

## Local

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

Healthcheck:

```bash
curl http://localhost:3000/v1/health
```

## Staging

- API: deploy `apps/api/Dockerfile` to a managed container host.
- Admin: deploy `apps/admin/Dockerfile` or a native Next.js host with `NEXT_PUBLIC_API_URL`.
- Database: managed PostgreSQL with daily backups and restore testing.
- Redis: managed Redis for rate limits, queues and WebSocket scaling.
- Storage: S3/R2 bucket with private uploads, CDN delivery and lifecycle rules.
- Firebase: iOS app configured with `com.fame4help.com`.
- Stripe: test mode only unless the iOS payment policy is approved.
- Admin: protected deployment reachable only by admin users.

Local staging smoke test:

```bash
docker compose -f docker-compose.staging.yml up --build
```

Before first staging boot, run migrations against the staging database:

```bash
DATABASE_URL=postgresql://... npm run db:migrate
DATABASE_URL=postgresql://... npm run db:seed
```

Required staging secrets:

- `DATABASE_URL`
- `REDIS_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `PASSWORD_PEPPER`
- `CORS_ORIGINS`
- `PUBLIC_WEB_URL`
- `PUBLIC_API_URL`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `S3_REGION`
- `S3_BUCKET`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_PUBLIC_BASE_URL`
- `SUPPORT_EMAIL`

Run the local readiness checker:

```bash
npm run launch:check
```

## EAS And Apple

EAS uses three environments: `development`, `preview`, and `production`. Store build-time values in EAS, not in Git:

```bash
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://staging-api.fame4help.com/v1 --visibility plaintext
eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://api.fame4help.com/v1 --visibility plaintext
eas env:create --environment production --name EAS_PROJECT_ID --value <project-id> --visibility plaintext
```

Create builds:

```bash
cd apps/mobile
eas build --platform ios --profile staging
eas build --platform ios --profile production
eas submit --platform ios --profile production
```

Apple/Firebase setup:

- Apple Developer: create APNs Auth Key (`.p8`) and record Key ID + Team ID.
- Firebase Console: upload APNs Auth Key under Cloud Messaging for iOS app `com.fame4help.com`.
- Firebase Console: enable App Check for the iOS app using DeviceCheck or App Attest.
- Firebase Console: enforce App Check for Firestore after TestFlight verification.
- Firebase CLI: deploy Firestore rules with `npm run firebase:rules`.

## Production

- Separate production Firebase project or production app inside the same Firebase project.
- APNS key uploaded to Firebase/EAS.
- Sentry or equivalent crash/error monitoring.
- WAF/DDOS protection at CDN or hosting layer.
- Log drains with PII filtering.
- Database backups and restore drills.
- App Store metadata, privacy labels, support URL, legal URL, and test account ready.

## GitHub

After implementation is validated:

1. Create GitHub repository.
2. Add remote.
3. Commit generated monorepo.
4. Push the initial branch.
5. Enable CI checks and branch protection.
