# Fame4Help App Store Launch Checklist

## Blockers Before Submission

- Provision production API, PostgreSQL, Redis and admin dashboard.
- Set `EXPO_PUBLIC_API_URL` to the production API `/v1` URL for EAS production builds.
- Set `EAS_PROJECT_ID` and confirm Apple Developer Team, Bundle ID and provisioning profiles.
- Configure Apple Sign-In identifiers:
  - `APPLE_AUTH_AUDIENCES`
  - `APPLE_BUNDLE_ID=com.fame4help.com`
  - `APPLE_SERVICE_ID` if web/service login is used.
- Configure Google and Instagram OAuth, or hide unfinished providers from production.
- Configure Firebase APNS/FCM, Crashlytics, Analytics, Remote Config and App Check enforcement.
- Upload APNs Auth Key in Firebase Cloud Messaging for `com.fame4help.com`.
- Add DeviceCheck/App Attest key in Firebase App Check and verify TestFlight builds before enforcement.
- Deploy Firestore rules and verify App Check enforcement in Firebase Console.
- Configure S3/R2 credentials, bucket policy, CDN URL and upload lifecycle rules.
- Configure SMTP/support email delivery and confirm support routing to `fame4helpsupport@gmail.com`.
- Decide iOS donation/payment policy before enabling Stripe UI in the iOS app.

## App Review Notes

- Provide a working reviewer account for both account types:
  - Public Figure
  - Need a Creator
- Explain the core flow: users post campaign requirements, qualified creators apply, accepted applicants continue in private messages.
- State where users can report content, block users, contact support, export data and delete accounts.
- Include production Privacy Policy and Terms URLs in App Store Connect.
- Fill App Privacy nutrition labels for account, profile, campaign, message, support, analytics, crash and push data.

## QA Before TestFlight External Review

- Register with email/password.
- Sign in with Apple on a physical iPhone.
- Create a campaign with requirements, budget and categories.
- Apply to a campaign as a creator.
- Filter applicants by reach, rank, platform and category.
- Accept an applicant and verify a conversation opens.
- Send message, read message, mute conversation, block conversation.
- Report profile, campaign and message.
- Review report in admin dashboard and remove content.
- Export account data.
- Delete account from the app and confirm login/session invalidation.
- Verify push notification permission prompt and test notification delivery.
- Verify no local preview/demo entry points appear in production builds.

## Operational Readiness

- Enable daily database backups and restore testing.
- Enable API rate limiting and production CORS allowlist.
- Configure error reporting, uptime monitoring and audit log retention.
- Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm audit --audit-level=high`.
- Run `npm run launch:check` against the intended production `.env`.
- Run an EAS production build and install it on a physical iPhone before submission.
