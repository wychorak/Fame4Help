# Fame4Help Launch Gap Report

Last reviewed: 2026-05-26.

## Fixed In Current Work

- API stores mobile push tokens through `PATCH /v1/settings/me`.
- API creates in-app notification records and attempts FCM delivery for:
  - new campaign applications,
  - accepted/rejected applications,
  - new private messages.
- Mobile syncs the push token to the backend after authenticated startup.
- Home campaign filters now call the API with category and sort params.
- Applicant sorting/status filters now call the API instead of acting as static UI.
- Production auth no longer pre-fills demo credentials.
- Mobile forgot-password flow now calls the real API endpoint.
- API exposes notification inbox endpoints for stored notifications.
- Mobile has a Notifications screen connected from the home bell icon.

## Remaining Before Official App Store Launch

- Configure production secrets outside Git:
  - Firebase service account in Railway,
  - APNs `.p8` in Firebase Console,
  - S3/R2 credentials and CDN URL,
  - Stripe keys only after final iOS payment policy decision.
- Add real email delivery for support, password reset and email verification.
- Add a production domain for API/admin and replace staging Railway/Vercel URLs.
- Complete Google OAuth client IDs in EAS and API env.
- Decide whether Instagram Login ships in v1; hide it until Meta OAuth is configured.
- Add full upload UI for profile photos, campaign images, message images and achievement images.
- Add richer profile onboarding for all required fields: names, platform links, rates, achievements, max 9 photos and profile theme.
- Add campaign owner analytics screen using `/campaigns/:id/stats`.
- Add admin user moderation screens beyond reports: users, shadow ban, suspension, admin notes and audit logs.
- Verify TestFlight on a physical iPhone:
  - register/login,
  - Apple Sign-In,
  - Google Sign-In,
  - create campaign,
  - apply,
  - filter applicants,
  - accept applicant and open private chat,
  - report/block/mute/support,
  - account export/delete,
  - push permission and test notification.

## Product Risk Notes

- Current mobile preview still keeps small local fallback data for developer preview, gated by preview mode. Production should keep `EXPO_PUBLIC_ENABLE_PREVIEW_MODE=false`.
- Stripe donation UX must stay App Store compliant. Do not expose external digital-feature payment flows inside iOS until policy is finalized.
- Firestore should remain mobile infrastructure only. Marketplace data should stay in NestJS/PostgreSQL.
