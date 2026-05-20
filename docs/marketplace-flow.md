# Fame4Help Marketplace Flow

## Core Loop

1. Campaign owner publishes an offer with requirements:
   - categories,
   - deliverables,
   - budget or barter,
   - minimum follower reach,
   - preferred rank,
   - required platforms.

2. Creators browse and open campaign details.

3. A creator applies with:
   - pitch,
   - proposed rate,
   - proposed deliverables.

4. The campaign owner reviews applicants using:
   - reach,
   - rank,
   - platform,
   - category,
   - proposed rate,
   - application status.

5. The campaign owner accepts or rejects applicants.

6. Accepting an applicant creates a private conversation for negotiation and collaboration details.

## Campaign Statistics

Each campaign should expose:

- views,
- applications,
- saves,
- private conversations,
- apply rate.

Future statistics should include profile clicks, applicant source, conversion by category, and completion rate.

## Next Product Milestones

- Replace demo mobile auth with real backend auth.
- Connect applicant accept/reject buttons to `PATCH /campaigns/applications/:id/status`.
- Replace static conversation screen with REST + Socket.IO messages.
- Add campaign owner-only permissions for applicant review.
- Add a dedicated owner dashboard for active campaigns.
