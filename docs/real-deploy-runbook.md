# Fame4Help Real Deploy Runbook

This runbook is the launch path for the current project, not a generic wishlist.

## 1. Current Decisions

- Mobile builds: Expo EAS.
- Firebase project: `fame4help`.
- Firebase project number: `220425841262`.
- iOS bundle id: `com.fame4help.com`.
- Firebase iOS app id: `1:220425841262:ios:cf2522c2d2f77c1b81547f`.
- First launch hosting: Railway for API, admin, PostgreSQL and Redis.
- Storage: S3-compatible bucket, preferably Cloudflare R2 for launch costs.
- Auth source of truth: NestJS API, not Firebase Auth.

## 2. Already Done Locally

- `GoogleService-Info.plist` is present in `apps/mobile`.
- Firestore rules are present in `firebase/firestore.rules`.
- Firestore rules were deployed to Firebase project `fame4help`.
- Railway service config files are present for API and Admin.
- EAS build profiles exist in `apps/mobile/eas.json`.

## 3. EAS Setup

Run from `apps/mobile` after logging into Expo:

```bash
npx eas-cli init
npx eas-cli project:info
```

After EAS creates the project, set `EAS_PROJECT_ID` in local `.env` and in EAS environments:

```bash
npx eas-cli env:create --environment preview --name EAS_PROJECT_ID --value <eas-project-id> --visibility plaintext
npx eas-cli env:create --environment production --name EAS_PROJECT_ID --value <eas-project-id> --visibility plaintext
```

Set the mobile API URLs after Railway creates domains:

```bash
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://<staging-api-domain>/v1 --visibility plaintext
npx eas-cli env:create --environment production --name EXPO_PUBLIC_API_URL --value https://<production-api-domain>/v1 --visibility plaintext
```

Firebase public mobile values can be set in EAS too. These are not private secrets:

```bash
npx eas-cli env:create --environment production --name EXPO_PUBLIC_FIREBASE_API_KEY --value <firebase-api-key> --visibility plaintext
npx eas-cli env:create --environment production --name EXPO_PUBLIC_FIREBASE_APP_ID --value 1:220425841262:ios:cf2522c2d2f77c1b81547f --visibility plaintext
npx eas-cli env:create --environment production --name EXPO_PUBLIC_FIREBASE_PROJECT_ID --value fame4help --visibility plaintext
npx eas-cli env:create --environment production --name EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID --value 220425841262 --visibility plaintext
npx eas-cli env:create --environment production --name EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET --value fame4help.firebasestorage.app --visibility plaintext
```

## 4. Railway Setup

Create one Railway project named `fame4help-staging` first.

Services:

- PostgreSQL.
- Redis.
- API from the GitHub repo using `apps/api/railway.json`.
- Admin from the GitHub repo using `apps/admin/railway.json`.

Required API variables:

```bash
APP_ENV=staging
NODE_ENV=production
API_PORT=3000
DATABASE_URL=<railway-postgres-url>
REDIS_URL=<railway-redis-url>
JWT_ACCESS_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<strong-random-secret>
PASSWORD_PEPPER=<strong-random-pepper>
CORS_ORIGINS=<admin-url>,<mobile-origin-if-needed>
PUBLIC_WEB_URL=<admin-or-marketing-url>
PUBLIC_API_URL=https://<api-domain>
SUPPORT_EMAIL=fame4helpsupport@gmail.com
APPLE_AUTH_AUDIENCES=com.fame4help.com
APPLE_BUNDLE_ID=com.fame4help.com
FIREBASE_PROJECT_ID=fame4help
FIREBASE_CLIENT_EMAIL=<firebase-service-account-email>
FIREBASE_PRIVATE_KEY=<firebase-service-account-private-key>
S3_REGION=auto
S3_BUCKET=<r2-or-s3-bucket>
S3_ACCESS_KEY_ID=<r2-or-s3-access-key>
S3_SECRET_ACCESS_KEY=<r2-or-s3-secret-key>
S3_PUBLIC_BASE_URL=https://<cdn-domain>
```

Required Admin variables:

```bash
APP_ENV=staging
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://<api-domain>/v1
```

Do not paste Firebase service account JSON or storage secrets into chat. Add them directly in Railway variables or a secure CI secret store.

## 5. Firebase APNs

This part needs Apple Developer access and cannot be generated safely from this repo.

1. Open Apple Developer Console.
2. Create an APNs Auth Key.
3. Download the `.p8` file once and store it securely.
4. Copy Key ID and Team ID.
5. Open Firebase Console project `fame4help`.
6. Go to Project Settings -> Cloud Messaging.
7. Under Apple app `com.fame4help.com`, upload the `.p8` APNs key.
8. Save Key ID and Team ID.

Never commit the `.p8` file.

## 6. Firebase App Check

For iOS launch:

1. Enable App Check for iOS app `com.fame4help.com`.
2. Prefer App Attest for modern iOS devices, with DeviceCheck fallback if needed.
3. Keep App Check in monitor mode for internal TestFlight.
4. Verify Firestore reads/writes still work from a real TestFlight build.
5. Enforce App Check for Firestore only after the verified TestFlight build passes.

Do not enforce before TestFlight, because Expo Go/dev builds can fail integrity checks.

## 7. First Staging Verification

```bash
npm run lint
npm run typecheck
npm run test
npm audit --audit-level=high
npm run launch:check
```

Then:

```bash
cd apps/mobile
npx eas-cli build --platform ios --profile staging
```

Install the build on a physical iPhone and verify:

- register/login,
- Apple Sign-In,
- create campaign,
- apply to campaign,
- applicant filters,
- private messages,
- report/block/mute/support,
- account export/delete,
- push permission and test notification.
