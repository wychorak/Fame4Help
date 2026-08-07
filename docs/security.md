# Security model

This document describes controls present in the prototype and the work required before production. It is not a certification or a completed penetration test.

## Implemented controls

- Passwords use Argon2 with a server-side pepper.
- Access tokens expire after 15 minutes; refresh tokens expire after 30 days, are stored as hashes and rotate on refresh.
- Environment validation rejects missing or short API secrets before the service starts.
- Helmet, a CORS allowlist, DTO allowlisting and request throttling protect the HTTP API.
- WebSocket clients authenticate with an access token; conversation joins and message operations verify membership.
- Prisma parameterizes database queries.
- Upload URLs are short-lived, scoped to a server-generated object key and limited to approved image MIME types and 10 MB.
- Direct client reads and writes to Firestore are denied by repository rules.
- Admin routes require both a valid JWT and an admin role; actions are written to `AdminLog`.
- Account deletion revokes sessions, removes OAuth/recovery identifiers, clears profile and push-token data and rejects owned uploads.

## Secrets and client configuration

Real secrets belong in the deployment platform or EAS secret store, never in Git. `EXPO_PUBLIC_*` values and Firebase mobile configuration are public client identifiers; restrict the Firebase API key to the intended APIs and Apple bundle ID, enforce App Check after testing, and monitor quotas. Service-account JSON, private keys, certificates, provisioning profiles and infrastructure state are ignored by Git and Docker.

## Production blockers

- Replace the admin token-entry prototype with a managed admin session, MFA and restricted network access.
- Verify email delivery and account-recovery flows without returning tokens to clients.
- Add image decoding, malware scanning and object-storage deletion/lifecycle jobs.
- Enforce App Check in Firebase Console and route any required telemetry through an authenticated boundary.
- Add structured audit retention, PII-redacted logs, alerting, backups and restore drills.
- Review rate limits per endpoint and add distributed enforcement for horizontally scaled deployments.
- Perform threat modeling, dependency review, SAST/secret scanning and an independent security assessment.

Report a vulnerability privately through the repository owner's GitHub contact. Do not include credentials or personal data in a public issue.
