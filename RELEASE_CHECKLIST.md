# Fame4Help Release Checklist

## 1) Environment and secrets

- [ ] Set production secrets in hosting (never commit real values to repo):
  - [ ] `SESSION_SECRET` (strong random value)
  - [ ] `APP_URL`
  - [ ] `CLIENT_ORIGIN` (or `CLIENT_ORIGINS`)
  - [ ] `SUPPORT_EMAIL`
  - [ ] `FIREBASE_PROJECT_ID`
  - [ ] `FIREBASE_CLIENT_EMAIL`
  - [ ] `FIREBASE_PRIVATE_KEY` (escaped `\n` in env)
  - [ ] `FIREBASE_STORAGE_BUCKET`
  - [ ] `STRIPE_SECRET_KEY`
  - [ ] `STRIPE_PUBLISHABLE_KEY`
  - [ ] `STRIPE_WEBHOOK_SECRET`
  - [ ] `VITE_REVENUECAT_API_KEY_IOS`
  - [ ] Optional: `VITE_REVENUECAT_PREMIUM_PRODUCT_ID`, `STRIPE_CHECKOUT_LOGO_URL`

## 2) Firebase

- [ ] Generate Service Account key:
  - Firebase Console -> Project settings -> Service accounts -> Generate new private key
- [ ] Confirm Storage bucket name:
  - Firebase Console -> Storage -> Bucket details
- [ ] Deploy Firestore rules and indexes:
  - `npm run firebase:rules:deploy`
- [ ] Verify server can upload avatar/portfolio files to bucket

## 3) Stripe

- [ ] Create/confirm product and pricing policy (or keep dynamic checkout as now)
- [ ] Configure webhook endpoint:
  - `POST https://<your-domain>/api/stripe/webhook`
  - Event: `checkout.session.completed`
- [ ] Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`
- [ ] Test end-to-end flow:
  - create checkout -> finish payment -> campaign premium flag updates

## 4) RevenueCat (iOS)

- [ ] Verify iOS SDK key in `VITE_REVENUECAT_API_KEY_IOS`
- [ ] Confirm product id mapping (`premiumpost` or `VITE_REVENUECAT_PREMIUM_PRODUCT_ID`)
- [ ] Test purchase and restore purchases on TestFlight build

## 5) Email delivery (SMTP)

- [ ] Configure SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`)
- [ ] Set `EMAIL_FROM`
- [ ] Verify:
  - [ ] Password reset email
  - [ ] Email verification email

## 6) Codemagic / iOS release

- [ ] Confirm `app_store_connect` integration in Codemagic
- [ ] Confirm signing assets/profiles for `com.fame4help.app`
- [ ] Build and publish to TestFlight (`submit_to_testflight: true`)
- [ ] Switch `submit_to_app_store: true` when ready for review
- [ ] Sanity-check build number increment step works

## 7) Pre-release smoke test

- [ ] Auth:
  - [ ] Register
  - [ ] Login/logout
  - [ ] Forgot/reset password
  - [ ] Email verification
- [ ] Core app:
  - [ ] Create profile
  - [ ] Create/edit campaign
  - [ ] Apply to campaign
  - [ ] Accept/reject application
  - [ ] Messaging and message requests
  - [ ] Block/report flow
- [ ] Premium:
  - [ ] Stripe premium activation
  - [ ] RevenueCat premium behavior in app
- [ ] Uploads:
  - [ ] Avatar and portfolio image upload limits/format validation

## 8) Final technical checks

- [ ] `npm run check`
- [ ] `npm run build`
- [ ] Start production server with production env and check boot logs
