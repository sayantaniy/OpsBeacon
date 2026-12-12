# Ops Beacon Status

Last updated: 2026-12-12

## Implemented

- Next.js landing page, sign-in/sign-up UI, and initial repository scanner page.
- Express 5 backend with health, authentication, and GitHub routes.
- Email/password registration and login with JWTs.
- Google OAuth start and callback flow.
- PostgreSQL with Prisma 7, `@prisma/adapter-pg`, user-linked GitHub installations, repositories, scan history, and migration files.
- GitHub App installation callback with short-lived, one-time state and per-user installation ownership.
- Authenticated GitHub repository listing and read-only scan APIs.
- Rule-based scanner for source-language file extensions, selected dependency manifests, package managers, containers, infrastructure paths, CI, and observability.
- Google sign-in state/nonce verification, current-user endpoint, logout token-version invalidation, and user-linked Google identity.

## Partially Implemented

- Authentication: core routes and user-scoped GitHub ownership work, but refresh-token/session flows are incomplete.
- GitHub integration: user-specific installations are supported; production callback configuration and an end-to-end live installation still need verification.
- Repository scanning: the initial detector has limited manifest/framework coverage.
- Prisma migration history: the scanner migration is applied on the development Neon branch, but the merged Google-auth migration also adds `isEmailVerified`. Preserve applied migrations and reconcile this overlap before deploying pending migrations.
- Dashboard: the repository scanner page uses live API data; broader repository and integration views are not implemented.

## Not Implemented Yet

- GitHub webhook receiver and signature verification.
- Deployment and build event tracking.
- Logs, metrics, monitoring, cloud-cost visibility, and incident correlation.
- AI incident copilot.
- Approved operational actions such as restart or rollback.
- Production AWS EC2 deployment.

## Intended Sequence

1. Apply and verify the scanner migration on a development database branch.
2. Verify GitHub App installation and scan flow end to end.
3. Expand detector coverage and add repository detail views.
4. Add webhooks and deployment event tracking.
5. Add logs, monitoring, incidents, and cloud-cost data.
6. Add the AI copilot.
7. Add approval-gated operational actions and audit trails.

## Infrastructure Note

An AWS EC2 instance named `opsbeaconbackend` may be used later, but the backend is not currently deployed or connected to it. No remote deployment or runtime health should be claimed until the server is configured and verified.