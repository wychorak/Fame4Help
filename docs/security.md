# Security Architecture

## Auth

- Passwords are hashed with Argon2 plus a server-side pepper.
- Access tokens expire quickly.
- Refresh tokens rotate and are stored as hashes.
- Device sessions support logout and suspicious login detection.
- OAuth providers are linked to internal Fame4Help users, not used as the only source of identity.

## API Protection

- Helmet security headers.
- CORS allowlist.
- Global validation pipe with whitelist and transform.
- Rate limits by IP and user.
- Prisma parameterized queries to prevent SQL injection.
- WebSocket namespace requires authenticated identity before production launch.
- Firebase App Check is used as an additional mobile integrity signal.

## Uploads

- Only approved image MIME types are accepted.
- Max upload size is 10 MB in v1.
- S3 keys are generated server-side.
- Uploaded media starts in a pending/scanned state so moderation and malware scanning can be added before public exposure.

## UGC Safety

- Users can report profiles, campaigns, messages, and users.
- Users can block and mute conversations.
- Admins can shadow ban, suspend, remove content, restore content, and leave admin notes.
- Every admin action is logged in `AdminLog`.

## App Store Safety

The app must ship with working report, block, support, moderation, and account deletion flows before App Store submission.
