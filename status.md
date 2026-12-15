# Ops Beacon Status

Last updated: 2026-12-15

This status reflects the checked-in source code. It does not confirm that
provider credentials, databases, GitHub installations, CI runs, or deployed
infrastructure are currently configured or healthy.

## Implemented in Code

- Next.js landing page, email/password sign-up and sign-in pages, and a
  repository page that lists authorized repositories and saved scan results.
- Express API with registration, login, Google/GitHub OAuth, logout, current-user,
  health, GitHub installation, repository, scan, and Prometheus metrics routes.
- Email/password authentication using bcrypt and JWTs. Password login sets the
  access token in an HttpOnly cookie; the browser frontend sends cookies and does
  not read or store access tokens.
- Google OAuth state and nonce checks, ID-token verification, verified-email
  checks, and user linking/creation.
- GitHub OAuth state validation, authorization-code exchange, verified primary
  email lookup, and user linking/creation.
- GitHub App installation flow with short-lived, hashed one-time state associated
  with the initiating user. The backend verifies the installation belongs to the
  configured App and prevents linking another user's installation.
- Repository listing scoped to a user's GitHub App installations. Repository
  metadata is upserted, and repository ownership is checked before scanning or
  reading scan history.
- Rule-based GitHub repository scanning. It reads a capped repository tree and
  selected manifests through the GitHub API; it does not clone the repository or
  persist source or manifest contents. Results and scan history are stored in
  PostgreSQL.
- Project-profile extraction from available `package.json` and README metadata.
- Prisma models for users, GitHub installations and installation state,
  repositories, and repository scans.
- `/health` response and `/metrics` endpoint for default Node.js process metrics.
- CI workflow configuration for frontend lint/build and backend lint/tests/build.

## Demonstrations, Not Live Product Features

- The landing-page integration preview uses sample paths and local-only
  authorization toggles; it is not connected to a user's repository or provider
  accounts. `client/lib/stackScanner.ts` powers this preview, not the backend's
  live repository scan endpoint.
- The dashboard showcase displays hardcoded metrics and incident evidence. Its
  approve/reject buttons only change local UI state; they do not execute an
  operational action or call an API.
- The Three.js hero is interactive visual artwork, not an infrastructure
  topology view.

## Partially Implemented or Requires Verification

- OAuth routes are implemented, but Google/GitHub provider-console callback
  URLs and deployed environment values have not been live-verified. They must
  match the backend callback routes:
  `http://localhost:8000/api/auth/google/callback` and
  `http://localhost:8000/api/auth/github/callback` locally.
- The server requires JWT, Google OAuth, and GitHub App environment values;
  database-backed operations require `DATABASE_URL`. GitHub OAuth App and
  Telegram values are optional until those features are used. No live
  credentials or provider connections are verified by this status.
- Repository detection is rule-based and has bounded coverage: up to 10,000
  tree entries, 30 selected manifests, and 64 KiB per manifest. Technology
  detections are repository evidence only; they do not establish that a service
  is connected, deployed, or healthy.
- Basic process metrics are exposed, but there are no collectors for cloud,
  database, deployment, or application telemetry. The Prometheus config still
  contains a placeholder target.
- The optional private Telegram bot supports status/help commands and can send
  alert transitions. Snapshots are kept in process memory, and no integration
  currently publishes live service telemetry to it.
- Authentication has no refresh-token or session-rotation flow. The backend
  middleware still accepts bearer tokens for non-browser clients; the frontend
  uses the HttpOnly-cookie flow.
- Prisma migration history needs reconciliation before applying migrations to a
  database: both the repository-scanner and Google-auth migrations add
  `isEmailVerified`, and the latter does not guard against the column already
  existing. Database-specific migration state must be checked before deployment.
- The README contains older API, architecture, and authentication instructions
  that conflict with current cookie authentication and protected routes; those
  sections need reconciliation.

## Not Implemented

- GitHub webhook receiver and signature verification; event subscriptions alone
  do not deliver events to this application.
- Workflow/deployment event tracking, deployment history, and rollback APIs.
- Live cloud, container, database, log, monitoring, or cloud-cost integrations.
- Incident correlation service or backend AI copilot.
- Approval-gated operational actions and their audit trail.
- Organization/team accounts and role-based access control.
- Production AWS EC2 deployment.

## Codebase Scaffolding and Test Coverage

- `server/src/config/redis.ts`, `server/src/middlewares/validate.middleware.ts`,
  and `server/Dockerfile` are empty. The logger configuration is commented out;
  `server/src/middlewares/notfound.ts` is not mounted in the Express app.
- `client/components/Navbar.tsx` is a placeholder; the landing page uses
  `client/components/SiteHeader.tsx`.
- Automated backend tests currently cover the repository scanner only; there
  are no auth, OAuth, GitHub API, Telegram, or route integration tests.
- The available backend test suite was run during this update: 4 scanner tests
  passed.
- `/metrics` is mounted without application authentication; restrict access at
  the network or proxy layer if it is exposed in a deployed environment.

## Intended Next Steps

1. Reconcile the stale README API/authentication instructions.
2. Verify OAuth provider callback URLs and runtime environment values.
3. Reconcile migration history against each target database before deployment.
4. Expand scanner manifest and framework coverage and add focused tests.
5. Add webhook delivery handling and deployment event tracking.
6. Add telemetry integrations and durable monitoring/incident history.
7. Implement the incident copilot separately from demo content.
8. Add approval-gated operational actions and audit trails only after the
   authorization and approval model is defined.

## Infrastructure Note

An AWS EC2 instance named `opsbeaconbackend` may be used later, but the backend
is not currently verified as deployed or connected to it. Do not claim remote
deployment or runtime health without a live configuration check.