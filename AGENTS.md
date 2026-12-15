# Ops Beacon --- Agent Guide

## 1. Project Overview

Ops Beacon is a unified deployment, infrastructure, and monitoring
platform. It is intended to act as a central control room for software
teams to connect codebases and infrastructure, understand their
technology stack, monitor deployments and system health, investigate
incidents, and take controlled operational actions.

The platform should work across projects with very different technology
stacks. One repository may use only Docker; another may use AWS, EC2,
S3, Kubernetes, Grafana, MongoDB, and several other services. Do not
assume every repository uses the same technologies or integrations.

## 2. Product Goals

Build toward these capabilities:

-   Connect users' GitHub accounts and repositories.
-   Scan repositories to identify languages, frameworks, dependencies,
    package managers, and infrastructure-related configuration.
-   Present detected technologies and integrations in a compact,
    understandable repository overview.
-   Track builds and deployments, including success and failure states.
-   Provide relevant logs, errors, performance information, database
    metrics, and cloud-cost visibility where integrations support them.
-   Help users investigate incidents with an AI copilot.
-   Support carefully controlled operational actions, such as restarting
    services or rolling back deployments, only with appropriate
    authorization and human approval.

These are product goals, not a claim that every capability is already
implemented.

## 3. Current Stack and Architecture

The repository is a monorepo with separate `client/` and `server/`
directories.

Current technologies:

-   Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, Radix UI,
    and Motion.
-   Backend: Node.js, Express 5, and TypeScript.
-   Database: PostgreSQL through Prisma 7 and `@prisma/adapter-pg`.
-   GitHub integration: GitHub App authentication with Octokit.
-   Hosting: AWS EC2 may be used for future backend deployment, but no
    EC2 server is currently connected or configured as a remote backend.

The main folder layout is:

-   `client/app/`: Next.js App Router pages and landing-page data.
-   `client/components/`: landing page and reusable UI components.
-   `client/lib/`: client-side utilities, including the stack scanner.
-   `server/src/`: Express application source.
-   `server/src/routes/`: route definitions for auth, GitHub, and health.
-   `server/src/services/`: application services such as authentication.
-   `server/src/integrations/`: provider-specific integration code.
-   `server/src/modules/`: planned feature modules; many directories may
    be placeholders rather than implemented features.
-   `server/prisma/`: Prisma schema, migrations, and migration lock.
-   `server/prisma7.config.ts`: Prisma 7 CLI configuration.

### Backend details known so far

-   Backend development server uses `tsx watch src/server.ts` via
    `npm run dev` in `server/package.json`.
-   Backend port is `8000` by default and can be overridden with `PORT`.
-   Frontend origin defaults to `http://localhost:3000` through
    `CLIENT_URL`.
-   TypeScript relative ESM imports have used `.js` extensions in source
    imports to satisfy NodeNext resolution.
-   `npm run build` runs `tsc`; `npm start` expects
    `dist/server.js` from the build.
-   `npm test` runs the repository scanner tests with `tsx --test`.

### Browser authentication

-   Password login and Google/GitHub OAuth issue the access token in the
    backend's HttpOnly `opsbeacon_access_token` cookie. The browser
    frontend must not read or store access tokens in `sessionStorage` or
    `localStorage`, or add bearer-token headers.
-   `client/lib/api.ts` sends API requests with credentials so the
    browser includes the cookie. The backend authentication middleware
    validates that cookie and also supports bearer tokens for other
    clients.
-   The OAuth provider redirect URIs must point to the backend routes:
    `/api/auth/google/callback` and `/api/auth/github/callback`. The
    backend handles the callback and redirects successful sign-ins to
    `CLIENT_URL/repositories`.
-   Local callback URIs use the backend origin, for example
    `http://localhost:8000/api/auth/google/callback` and
    `http://localhost:8000/api/auth/github/callback`. Production provider
    settings and server environment values must use matching deployed
    backend URLs; do not assume they are configured or verified.

## 4. Existing GitHub Integration

The project has a GitHub App named **Ops Beacon**. Its live installation
state must be verified from runtime configuration and database records;
do not claim it is connected or deployed without a live check.

The implemented flow:

1.  The GitHub App authenticates using its App ID and private key.
2.  An installation ID identifies the installation of the app on a
    GitHub account.
3.  Octokit obtains installation authentication and calls the GitHub
    API.
4.  The backend fetches repositories accessible to the installation.
5.  An Express route exposes the repository data to the frontend.

Known backend files and responsibilities:

-   `src/config/env.ts`: reads and validates environment configuration.
-   `src/integrations/github/github.client.ts`: creates and caches an
    authenticated Octokit client.
-   `src/integrations/github/github.service.ts`: fetches repositories
    accessible to the configured installation.
-   `src/routes/github.routes.ts`: exposes the repository endpoint.
-   `src/app.ts`: configures Express middleware and mounts API routes.
-   `src/shared/http-error.ts`: handles API errors.

The repository endpoint discussed was:

-   `GET /api/github/repositories`

Verify the current code before relying on these paths or endpoint
details.

### GitHub credentials and multi-user design

-   The App ID identifies the GitHub App.
-   The installation ID identifies a particular installation of that
    app.
-   The private key is a server-side credential used to authenticate the
    app.
-   Different GitHub account installations have different installation
    IDs.
-   Never expose the private key to the browser or commit it to source
    control.
-   Installation IDs are associated with the authenticated Ops Beacon
    user and stored in PostgreSQL.
-   Repository and installation access must always enforce user ownership.
-   Do not treat a single developer's installation ID as a universal
    production installation ID.

GitHub webhook event subscriptions alone do not deliver events to the
application. A reachable webhook URL, receiver, and signature
verification are needed before relying on webhooks.

## 5. Repository Scanning and Technology Discovery

The repository includes an initial rule-based repository scanner.

It inspects repository contents and configuration to detect
evidence of technologies, such as:

-   Programming languages and frameworks.
-   Package managers and dependency manifests.
-   Dockerfiles and Compose configuration.
-   Kubernetes manifests and Helm configuration.
-   Cloud and infrastructure configuration.
-   Database clients and configuration references.
-   Monitoring and observability configuration.

Important distinction:

**Detected does not mean connected or operational.**

For example, finding an AWS SDK dependency does not prove that the
application has a working AWS connection. Keep separate concepts and
statuses, such as:

-   `Detected`: evidence exists in the repository.
-   `Connected`: the user has authorized and configured the integration.
-   `Not configured`: the technology may be relevant, but no connection
    is configured.
-   `Unavailable` or `Error`: a configured integration could not be
    reached.

Do not claim that a resource is deployed, healthy, or connected based
only on a dependency name or configuration file.

## 6. Dashboard and Information Architecture

Avoid a fixed table column for every possible technology. Different
repositories can use very different combinations of services, and a wide
table will not scale.

Recommended direction:

1.  **Repository overview:** show repository name, main stack,
    integration count, and overall health.
2.  **Repository details:** show technologies and integrations grouped
    by category.
3.  **Integration details:** show the relevant connection state,
    deployments, logs, metrics, and history.

Potential categories include:

-   Cloud providers: AWS, Azure, GCP.
-   Compute: EC2, ECS, and other compute services.
-   Storage: S3, EBS, and other storage services.
-   Containers and orchestration: Docker, Kubernetes.
-   Databases: PostgreSQL, MongoDB.
-   Monitoring: Grafana, Prometheus.

Treat these as examples, not a fixed exhaustive taxonomy. Design
categories and technology records so new integrations can be added
without changing the repository table schema.

## 7. Database Direction

PostgreSQL is the primary database, and Prisma 7 is the active ORM and
migration tool.

The current Prisma setup is:

-   `server/prisma/schema.prisma` defines the PostgreSQL datasource and
    the Prisma client.
-   The generated Prisma client is configured under
    `server/src/generated/prisma/`.
-   `server/prisma7.config.ts` points the Prisma CLI at the schema,
    migrations, and `DATABASE_URL`.
-   `server/src/config/db.ts` creates a `PrismaClient` using
    `@prisma/adapter-pg` and PostgreSQL's `DATABASE_URL`.
-   `server/prisma/migrations/` contains the existing migration history,
    including the initial `User` model migration.

Prisma implementation rules:

-   Keep `schema.prisma`, migrations, generated client usage, and
    application code synchronized.
-   Use Prisma migrations for database schema changes; do not edit a
    previously applied migration to represent a new change.
-   Require `DATABASE_URL` for database-backed commands and runtime
    features, but do not assume a local or remote PostgreSQL instance is
    already configured.
-   Keep a single shared Prisma client instance in `server/src/config/db.ts`
    rather than creating separate clients in feature modules.
-   When extending the `User` model or adding repositories,
    integrations, deployments, incidents, or logs, keep provider-specific
    and unstructured data in appropriate JSON fields rather than adding
    fixed technology columns.
-   Verify that Prisma schema fields and application service code match
    before using new fields or models.

It is a good fit for core relational records such as:

-   Users and organizations.
-   Connected integrations and their ownership.
-   Repositories.
-   Deployments and deployment events.
-   Scan results.
-   Monitoring records and incident history.

PostgreSQL JSON/JSONB can support flexible structured data, such as scanner
output and integration-specific metadata, while keeping core entities
relational.

Do not introduce MongoDB as a second database by default. Add another
datastore only when there is a demonstrated requirement and a clear
reason PostgreSQL is insufficient.

The exact schema, migrations, hosting arrangement, and retention policy
have not yet been finalized. Inspect the repository before creating or
changing them.

## 8. Security Requirements

Security is a core product principle.

-   Use least-privilege permissions for every integration.
-   Prefer read-only access by default.
-   Keep secrets and private keys on the backend.
-   Never send private keys, access tokens, or secret environment values
    to the frontend.
-   Keep browser authentication tokens in HttpOnly cookies; do not
    expose them to frontend JavaScript or browser-readable storage.
-   Never commit `.env` files, `.pem` files, SSH private keys, or
    credentials.
-   Validate and authorize every request that accesses a user's
    repositories or infrastructure.
-   Enforce tenant and ownership boundaries; never trust a user-supplied
    repository or installation ID without authorization checks.
-   Verify webhook signatures before processing events.
-   Require explicit human approval for sensitive actions such as
    restart, rollback, or infrastructure changes.
-   Avoid storing source code or logs unnecessarily. Minimize collected
    data and define retention deliberately.
-   Do not log secrets, tokens, private keys, or sensitive environment
    values.
-   Do not expose internal service ports directly to the public internet
    unless there is a documented need and suitable controls.

## 9. AWS and Deployment Context

An AWS EC2 instance named `opsbeaconbackend` has been created for
possible future backend deployment work. It is not yet confirmed as a
configured remote server, and the backend is not currently connected to
it. Do not describe the backend as deployed, running remotely, or
accessible through EC2 unless live deployment configuration is verified.

Any future EC2 deployment should verify the instance region, size,
operating system, security rules, public or private address, IAM roles,
and public access method before making deployment claims.

Deployment guidance:

-   Do not open SSH to `0.0.0.0/0`.
-   Use a narrowly scoped SSH source or the appropriate EC2 Instance
    Connect configuration.
-   Keep the EC2 SSH key separate from the GitHub App private key.
-   The auto-assigned public IPv4 address may change after stop/start;
    use a stable address or DNS plan if needed.
-   Prefer a reverse proxy such as Nginx for public HTTP/HTTPS access.
-   Do not expose development ports such as `3000` or `5000` publicly
    without a deliberate security design.
-   A `t3.micro` has limited memory. Reassess capacity before colocating
    the frontend, backend, database, and monitoring workloads on it.

## 10. Development Workflow for Agents

Before making changes:

1.  Inspect the repository structure and relevant source files.
2.  Read the applicable `package.json`, TypeScript configuration,
    environment example files, and existing documentation.
3.  Identify what is already implemented versus what is only planned.
4.  Follow the existing architecture and coding conventions.
5.  Make the smallest coherent change that solves the task.
6.  Avoid adding dependencies unless they provide clear value.
7.  Do not introduce a new service, database, queue, or infrastructure
    component without explaining why it is needed.
8.  Run relevant tests, linting, type checks, or build commands when
    available.
9.  Report exactly what changed, what checks were run, and what remains
    unverified.

Never invent package scripts. Inspect `package.json` before suggesting
or running commands.

## 11. Implementation Priorities

A sensible sequence, subject to the actual repository state:

1.  Verify that Google/GitHub provider callback URLs match the backend
    routes in each environment.
2.  Reconcile Prisma migration history and verify fresh/existing database
    migration paths.
3.  Stabilize and expand repository detail and scan result views.
4.  Expand scanner manifest and framework coverage.
5.  Add GitHub webhooks and deployment event tracking.
6.  Add logs, metrics, monitoring, and cloud-cost visibility.
7.  Add incident correlation and the AI incident copilot.
8.  Add approved operational actions with audit trails and safeguards.

Do not build all integrations at once. Establish a clean integration
interface and add providers incrementally.

## 12. Working Principles

-   Explain technical decisions in clear, practical language.
-   Prefer maintainable, modular JavaScript/TypeScript solutions.
-   Keep provider-specific logic behind integration modules or adapters.
-   Model integrations dynamically; do not hardcode a fixed set of
    technology columns.
-   Separate repository discovery, user authorization, provider
    connectivity, and runtime health.
-   Treat external API responses, repository contents, logs, and webhook
    payloads as untrusted input.
-   Do not claim a feature is complete unless the code and relevant
    checks support that claim.
-   When requirements are ambiguous, ask one focused clarification
    rather than making a high-impact assumption.

------------------------------------------------------------------------

## Project Status Caveat

This guide consolidates the project direction and implementation details
discussed so far. It is not a live audit of the codebase. Confirm file
paths, scripts, deployed infrastructure, and feature status in the
repository before making changes. Items marked planned or recommended
should not be represented as implemented.
