# Ops Beacon Status

Last updated: 2026-12-12

## Implemented

- Next.js landing page, sign-in/sign-up UI, OAuth callback pages, and repository scanner UI.
- Express 5 backend with health, authentication, GitHub App, repository, scan, and Telegram modules.
- Email/password registration and login with bcrypt password hashes and JWT access tokens.
- Google OAuth handlers with state, nonce, ID-token verification, verified-email checks, and user linking.
- GitHub OAuth handlers with state, code exchange, primary-email lookup, and user linking.
- Logout with token-version invalidation and `/api/auth/me` for the current authenticated user.
- PostgreSQL with Prisma 7 and `@prisma/adapter-pg`.
- User-linked GitHub App installations and database-backed, short-lived installation state.
- Authenticated repository listing and repository scan APIs.
- Repository metadata persistence and per-repository scan history.
- Rule-based scanner for languages, frameworks, dependencies, package managers, Docker, Compose, Kubernetes, Helm, Terraform, CI, cloud SDKs, databases, and observability configuration.
- Project profile extraction from `package.json` and README content: project kind, purpose, runtime, scripts, entry points, dependencies, keywords, and README summary.
- Telegram bot startup, private-owner command handling, in-memory service snapshots, and alert publication.

## Partially Implemented

- OAuth callbacks: backend callbacks set HttpOnly access-token cookies and can redirect to `/repositories`, while the frontend callback pages also contain JSON access-token handling. Callback URLs and response style should remain consistent in each environment.
- Authentication: refresh-token and session rotation flows are not implemented.
- Repository scanning: detector and manifest coverage are limited, with repository tree and manifest limits enforced.
- Telegram monitoring: alerts exist in memory, but there is no external telemetry collector or database-backed alert history.
- Dashboard: repository and scan views exist, but broader deployment and integration views are not built.
- Prisma migration history: migration overlap and deployment order must be reconciled, especially duplicate `isEmailVerified` changes across migration files.

## Not Implemented Yet

- GitHub webhook receiver and signature verification.
- Deployment and build event tracking.
- Logs, metrics, monitoring, cloud-cost visibility, and incident correlation.
- AI incident copilot.
- Approved operational actions such as restart or rollback.
- Production AWS EC2 deployment.

## Intended Sequence

1. Reconcile and verify Google/GitHub OAuth callback behavior.
2. Reconcile Prisma migration history and verify fresh/existing database migration paths.
3. Stabilize and expand repository detail and scan-result views.
4. Expand scanner manifest and framework coverage.
5. Add GitHub webhooks and deployment event tracking.
6. Add logs, metrics, monitoring, and cloud-cost data.
7. Add incident correlation and the AI incident copilot.
8. Add approval-gated operational actions and audit trails.

## Infrastructure Note

An AWS EC2 instance named `opsbeaconbackend` may be used later, but the backend is not currently deployed or connected to it. No remote deployment or runtime health should be claimed until the server is configured and verified.