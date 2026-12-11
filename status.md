# Ops Beacon Status

Last updated: 2026-12-11

## Implemented

- Next.js landing page and sign-in/sign-up UI.
- Express 5 backend with health, authentication, and GitHub routes.
- Email/password registration and login with JWTs.
- Google OAuth start and callback flow.
- PostgreSQL with Prisma 7, `@prisma/adapter-pg`, a `User` model, and an initial migration.
- GitHub App client and repository listing for one configured installation.
- Basic client-side repository stack discovery for Docker, AWS/Terraform, PostgreSQL, MongoDB, GitHub Actions, Sentry, and Datadog.

## Partially Implemented

- Authentication: core routes work, but multi-user ownership and refresh-token/session flows are incomplete.
- GitHub integration: repository discovery works for a single installation ID; webhooks and user-specific installations are not implemented.
- Repository scanning: only a client-side signature scanner exists; it is not backed by repository contents or persisted scan results.
- Dashboard: UI concepts and landing-page components exist, but repository and integration detail views are not connected to live data.

## Not Implemented Yet

- Repository, integration, deployment, incident, log, and monitoring database models.
- GitHub webhook receiver and signature verification.
- Deployment and build event tracking.
- Logs, metrics, monitoring, cloud-cost visibility, and incident correlation.
- AI incident copilot.
- Approved operational actions such as restart or rollback.
- Production AWS EC2 deployment.

## Intended Sequence

1. Stabilize authentication and add tenant/installation ownership.
2. Complete and persist the repository scanner.
3. Extend Prisma models and migrations for repositories and integrations.
4. Add repository dashboard and integration detail views.
5. Add webhooks and deployment event tracking.
6. Add logs, monitoring, incidents, and cloud-cost data.
7. Add the AI copilot.
8. Add approval-gated operational actions and audit trails.

## Infrastructure Note

An AWS EC2 instance named `opsbeaconbackend` may be used later, but the backend is not currently deployed or connected to it. No remote deployment or runtime health should be claimed until the server is configured and verified.