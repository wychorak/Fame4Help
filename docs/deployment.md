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

- API: managed Node host with environment secrets.
- Database: managed PostgreSQL with daily backups.
- Redis: managed Redis.
- Storage: S3 bucket with private uploads and CDN delivery.
- Firebase: iOS app configured with `com.fame4help.com`.
- Stripe: test mode.
- Admin: protected Next.js deployment.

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
