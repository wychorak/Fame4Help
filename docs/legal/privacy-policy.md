# Fame4Help privacy notice — pre-launch draft

> This draft documents the prototype's intended data flows. It must be completed with the operator's legal identity, jurisdiction-specific disclosures and counsel review before publication or production use.

## Data categories

- account and authentication data: email, password hash, OAuth identifiers, sessions and login metadata
- profile and marketplace data: username, biography, images, social links, campaigns, applications and saved items
- communication and safety data: authored messages, reports, blocks, moderation records and support requests
- device and operations data: push token, app/build version, crash diagnostics, security signals and limited product events
- transaction data: payment provider identifiers, amount, currency and status when payments are enabled

## Purposes and legal basis

The intended purposes are providing the marketplace, authenticating users, delivering requested communications, preventing abuse, operating support and meeting legal obligations. The production operator must document and publish the applicable GDPR legal basis for each purpose; consent must be separate and withdrawable where relied upon.

## Service providers and transfers

The planned stack may use hosting, PostgreSQL/Redis, Firebase/Google Cloud, object storage, email delivery, Apple/Google sign-in and Stripe. Before launch, list the selected processors, execute required agreements, document international-transfer safeguards and ensure production regions match the published notice.

## Retention and deletion

Account deletion revokes active sessions and removes authentication, OAuth, recovery, profile, social-link and push-token identifiers from the application database. Messages, campaign records, reports, payment records and audit evidence may require limited retention for other users' conversations, fraud prevention or legal duties. Exact periods, storage-object deletion jobs and backup-expiry timelines are production blockers and must be published before launch.

## User rights

The prototype includes authenticated export and deletion endpoints. A production process must also support access, correction, restriction, objection, portability and complaint handling, verify the requester and respond within applicable deadlines. Exports are intentionally limited to the requester's records and messages they authored.

## Security

The API uses hashed credentials, rotating sessions, validation, rate limiting and restricted direct database access. No system is risk-free; production requires monitoring, incident response, backups, key rotation and independent testing.

## Contact

Prototype contact: fame4helpsupport@gmail.com. Replace this with the controller's full legal identity, postal address and privacy contact before launch.
