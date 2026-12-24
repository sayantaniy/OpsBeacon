# Ops Beacon

## Frontend API Integration

Use the backend URL as the API base URL. Locally, the frontend and backend default to `http://localhost:8000`. Set `NEXT_PUBLIC_API_URL` in the frontend if the backend uses another URL. Authenticated endpoints require `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Purpose | Success response |
|---|---|---|---|
| `GET` | `/` | Check that the backend is running. | HTTP `200`; `{ "message": "Ops Beacon API is running!" }` |
| `GET` | `/api/health` | Check backend health. | HTTP `200`; `{ "success": true, "status": "ok", "service": "backend" }` |
| `POST` | `/api/auth/register` | Register with a name, email, and password. | HTTP `201`; `{ "service": true, "message": "Registration successfull.Please Login to continue." }` |
| `POST` | `/api/auth/login` | Log in with email and password. | HTTP `200`; `{ "success": true, "data": { "accessToken": "..." } }` |
| `GET` | `/api/auth/me` | Get the authenticated user's profile. | HTTP `200`; `{ "success": true, "data": { "user": {} } }` |
| `POST` | `/api/auth/logout` | Revoke the user's current access-token version. | HTTP `200`; `{ "success": true, "message": "Logged out on all devices." }` |
| `GET` | `/api/github/install` | Start a user-authorized GitHub App installation. | HTTP `200`; `{ "success": true, "data": { "url": "https://github.com/..." } }` |
| `GET` | `/api/github/callback` | Complete the GitHub App setup callback. | Redirects to `/repositories` after validating one-time state. |
| `GET` | `/api/github/repositories` | List repositories accessible to the signed-in user's GitHub installations. | HTTP `200`; `{ "success": true, "data": { "installations": [], "repositories": [] } }` |
| `POST` | `/api/github/repositories/:repositoryId/scans` | Scan a repository and save detected stack metadata. | HTTP `201`; `{ "success": true, "data": { "repository": {}, "scan": {} } }` |
| `GET` | `/api/github/repositories/:repositoryId/scans` | Get scan history for a repository owned by the signed-in user. | HTTP `200`; `{ "success": true, "data": [] }` |

### Register

Send `POST /api/auth/register` with:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "a-strong-password"
}
```

The name must be 2–80 characters, the email must be valid, and the password must be 8–72 characters. Invalid input returns HTTP `400`; an already registered email returns HTTP `409`.

### Log in

Send `POST /api/auth/login` with:

```json
{
  "email": "user@example.com",
  "password": "a-strong-password"
}
```

On success, the response contains an access token. The frontend can send it on requests as `Authorization: Bearer <accessToken>` when an endpoint requires authentication. The authentication middleware exists, but **no current API route uses it yet**; the GitHub repositories endpoint currently does not require a user access token.

The frontend origin allowed by CORS is configured with `CLIENT_URL` (defaults to `http://localhost:3000`). Do not put database credentials, JWT secrets, or GitHub private keys in frontend code.

## Project Documentation 
**Project:** Ops Beacon – Unified Deployment & Monitoring Platform  
**Phase:** 1 – GitHub App Integration and Backend Setup  
**Backend:** Node.js, Express.js, TypeScript  
**Integration:** GitHub REST API using Octokit  
**Status:** Initial implementation completed; end-to-end API verification pending.

---

# 1. Project Overview

Ops Beacon is a unified deployment and monitoring platform designed to bring application repositories, deployment pipelines, infrastructure, and monitoring information into a centralized dashboard.

The platform aims to help developers:

- Connect their GitHub repositories.
- Identify technologies and configurations used in their projects.
- Monitor deployment pipelines and workflow executions.
- Monitor infrastructure and containerized applications.
- Investigate deployment failures and application errors.
- Use AI to understand incidents and suggest possible solutions.
- Approve sensitive operations before changes are made.

The long-term objective is to provide developers with a centralized control room for their application infrastructure.

## 1.1 Planned Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js |
| Backend | Node.js, Express.js |
| Language | TypeScript |
| GitHub integration | GitHub Apps, Octokit |
| Database | PostgreSQL |
| ORM | Prisma |
| Container integration | Docker (planned) |
| Cloud integration | AWS (planned) |
| AI analysis | Planned |
| Version control | Git and GitHub |

---

# 2. Backend Architecture

The backend follows a modular architecture to keep integrations, business logic, API routes, and application configuration separate.

This makes it easier to introduce additional integrations without making the main Express application difficult to maintain.

## 2.1 Current Backend Structure

```text
server/
│
├── src/
│   │
│   ├── config/
│   │   └── env.ts
│   │
│   ├── integrations/
│   │   └── github/
│   │       ├── github.client.ts
│   │       └── github.service.ts
│   │
│   ├── routes/
│   │   └── github.routes.ts
│   │
│   ├── shared/
│   │   └── http-error.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── pvtkey.pem
├── .gitignore
├── package.json
└── tsconfig.json
```

Other existing directories, such as `jobs`, `middleware`, `modules`, `queues`, and `utils`, are retained for future development.

## 2.2 Responsibilities of Each Module

| File | Responsibility |
|---|---|
| `config/env.ts` | Loads and validates environment variables. |
| `integrations/github/github.client.ts` | Creates the authenticated GitHub API client. |
| `integrations/github/github.service.ts` | Fetches repository information from GitHub. |
| `routes/github.routes.ts` | Defines GitHub-related HTTP endpoints. |
| `shared/http-error.ts` | Provides centralized Express error handling. |
| `app.ts` | Configures Express middleware and registers routes. |
| `server.ts` | Starts the backend HTTP server. |

---

# 3. GitHub App Configuration

## 3.1 GitHub App Creation

A GitHub App named **Ops Beacon** was created through GitHub Developer Settings.

The GitHub App acts as the authentication and authorization bridge between the Ops Beacon backend and GitHub.

Instead of asking users to provide their personal GitHub credentials, the platform uses GitHub App authentication.

## 3.2 Configured Permissions

The following read permissions were configured:

- **Actions:** Read access to GitHub Actions information.
- **Contents / Code:** Read access to repository contents.
- **Metadata:** Read access to repository metadata.

These permissions allow the application to retrieve repository information and inspect authorized project files.

The application was subscribed to the following webhook events:

- Push
- Workflow Run

Event subscriptions are configured, but webhook delivery is not implemented yet because a webhook receiver and publicly reachable webhook URL have not been configured.

## 3.3 GitHub App Installation

Ops Beacon was installed on the developer's GitHub account.

The installation currently uses the selected repository access configuration.

An installation is the association between a GitHub App and an account or organization where it has been installed.

Each installation has its own Installation ID.

Each signed-in Ops Beacon user starts installation through the authenticated backend. The backend validates the GitHub App installation callback, consumes a short-lived one-time state, and stores the installation-to-user association. Repository listing and scanning are scoped to installations linked to that user.

---

# 4. GitHub App Authentication

## 4.1 Private Key Generation

A private key in `.pem` format was generated from the GitHub App's settings.

The key is stored locally inside the backend directory.

**Filename:** `pvtkey.pem`

The private key is used by the backend to authenticate as the Ops Beacon GitHub App.

It is not intended to be exposed to the frontend or committed to the source repository.

## 4.2 Authentication Flow

The authentication process works as follows:

1. The backend loads the GitHub App ID.
2. It reads the private key from the configured file path.
3. It identifies the installation linked to the signed-in Ops Beacon user.
4. Octokit's GitHub App authentication strategy obtains a temporary installation access token.
5. The authenticated client uses this token to make authorized GitHub API requests.

Installation access tokens are temporary and are managed by the authentication library.

## 4.3 Required Environment Variables

The backend uses a `.env` file to store configuration separately from source code.

Example:

```env
NODE_ENV=development
PORT=8000
CLIENT_URL=http://localhost:3000

GITHUB_APP_ID=your_app_id
GITHUB_APP_SLUG=your_app_slug
GITHUB_PRIVATE_KEY_PATH=./pvtkey.pem
```

Actual credentials must never be included in documentation, frontend code, or committed source files.

Configure the GitHub App **Setup URL** to `http://localhost:8000/api/github/callback` during local development. Use the deployed backend callback URL in the GitHub App settings for production. The user-facing installation flow requires `GITHUB_APP_SLUG`; do not configure a global `GITHUB_INSTALLATION_ID`.

For Google sign-in, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and register `http://localhost:8000/api/auth/google/callback` as the authorized redirect URI. Set `GOOGLE_REDIRECT_URI` to that same backend URL.

For GitHub sign-in, set `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET` from a GitHub OAuth App. Set `GITHUB_OAUTH_REDIRECT_URI` and the OAuth App's authorization callback URL to `http://localhost:8000/api/auth/github/callback` for local development. The backend validates the OAuth response, sets an HttpOnly access-token cookie, then redirects the browser to the frontend repositories page. In production, register the corresponding deployed backend callback URLs with Google and GitHub.

The frontend does not read or store access tokens. API requests send credentials so the browser includes the backend's HttpOnly cookie.

After changing Prisma schema, create a migration against a development database or Neon development branch:

```bash
npx prisma migrate dev --name add_repository_scans
npx prisma generate
```

Apply committed migrations to production with `npx prisma migrate deploy`. Do not run `migrate dev` against production.

**Migration reconciliation required before deploying the merged branch:** the repository-scanner migration adds `isEmailVerified`, and the Google-auth migration also adds it. The scanner migration is already applied on the development Neon branch. Preserve applied migration files and reconcile this overlap for each database before applying the pending Google-auth migrations.

---

# 5. Backend Dependencies

The following packages are used by the backend.

| Package | Purpose |
|---|---|
| `express` | Backend HTTP framework. |
| `cors` | Controls cross-origin requests. |
| `helmet` | Adds security-related HTTP headers. |
| `dotenv` | Loads environment variables. |
| `@octokit/rest` | GitHub REST API client. |
| `@octokit/auth-app` | GitHub App authentication. |
| `typescript` | TypeScript development and compilation. |
| `tsx` | Runs TypeScript during development and supports watch mode. |

GitHub integration dependencies were installed using:

```bash
npm install @octokit/rest @octokit/auth-app
```

The other packages are part of the backend's Express setup.

---

# 6. Environment Configuration Module

**File:** `src/config/env.ts`

A centralized environment configuration module was introduced.

Its responsibilities include:

- Loading environment variables.
- Checking that required GitHub credentials exist.
- Reading the GitHub App slug for user installation links.
- Resolving the private key path.
- Providing a centralized configuration object for the application.

This avoids repeatedly accessing `process.env` throughout the backend.

It also allows configuration errors to be detected early during application startup.

---

# 7. GitHub Integration Client

**File:** `src/integrations/github/github.client.ts`

The GitHub client module is responsible for establishing authenticated communication with GitHub.

It uses:

- `Octokit`
- `createAppAuth`
- GitHub App ID
- User-linked installation ID
- Private key

A reusable client is created and cached.

The objective is to keep authentication logic separate from repository operations.

This also makes the client reusable for future GitHub integrations such as:

- Workflow monitoring.
- Repository scanning.
- Commit information retrieval.
- Pull request information.
- Webhook-related processing.

---

# 8. GitHub Repository Service

**File:** `src/integrations/github/github.service.ts`

The repository service contains the logic for retrieving repositories accessible to a specific user's linked GitHub App installation.

It uses the GitHub REST API endpoint:

```http
GET /installation/repositories
```

Octokit's pagination functionality is used to retrieve repositories across multiple pages.

## 8.1 Repository Information Retrieved

The service extracts the following fields:

| Field | Description |
|---|---|
| `id` | Unique repository ID. |
| `name` | Repository name. |
| `full_name` | Owner and repository name. |
| `private` | Whether the repository is private. |
| `html_url` | Repository URL. |
| `default_branch` | Default branch name. |
| `language` | Primary language reported by GitHub. |
| `updated_at` | Last repository update time. |

The service returns repositories scoped to the signed-in user's linked installations and stores repository metadata for later scan history.

---

# 9. GitHub API Routes

**File:** `src/routes/github.routes.ts`

A dedicated GitHub router was introduced to expose GitHub integration functionality through the backend.

## 9.1 Repository Endpoint

**Method:** GET

**Endpoint:**

```http
/api/github/repositories
```

**Local development URL:**

```text
http://localhost:8000/api/github/repositories
```

Repository listing, installation, and scan routes require an Ops Beacon access token. The installation callback uses a one-time state value linked to the user who started the flow. Scan requests check repository ownership and current GitHub installation access before reading repository metadata.

## 9.2 Expected Response Structure

The following is an illustrative response:

```json
{
  "success": true,
  "data": {
    "installations": [
      {
        "installationId": "123456",
        "accountLogin": "example-org",
        "accountType": "Organization"
      }
    ],
    "repositories": [
      {
        "id": "cuid",
        "githubRepositoryId": "123456",
        "installationId": "123456",
        "name": "example-project",
        "fullName": "example-org/example-project",
        "isPrivate": true,
        "htmlUrl": "https://github.com/example-org/example-project",
        "defaultBranch": "main",
        "language": "TypeScript",
        "latestScan": null
      }
    ]
  }
}
```

Actual values depend on the repositories authorized for the signed-in user's GitHub App installation.

---

# 10. Express Application Configuration

**File:** `src/app.ts`

The main Express application was configured to provide a centralized entry point for backend middleware and routes.

The application includes:

### Helmet

Adds security-related HTTP headers.

### CORS

Allows requests from the configured frontend origin.

The default development frontend origin is:

```text
http://localhost:3000
```

### Express JSON Middleware

Allows the backend to parse incoming JSON request bodies.

### Root Endpoint

```http
GET /
```

Returns a message confirming that the Ops Beacon API is running.

### Health Check

```http
GET /api/health
```

Returns backend health information.

Expected response:

```json
{
  "success": true,
  "status": "ok",
  "service": "backend"
}
```

### GitHub Router Registration

The GitHub router is registered using:

```typescript
app.use("/api/github", githubRoutes);
```

This makes the GitHub routes available under the `/api/github` prefix.

### Centralized Error Handling

The shared error handler is registered after the routes to handle errors passed through Express middleware.

---

# 11. TypeScript and ES Module Configuration

The backend uses TypeScript with Node.js ESM-compatible module resolution.

During development, TypeScript reported error TS2835 because relative imports require explicit file extensions under `Node16` or `NodeNext` module resolution.

The relative imports were updated to use `.js` extensions.

For example:

```typescript
import { env } from "./config/env.js";
import githubRoutes from "./routes/github.routes.js";
import { errorHandler } from "./shared/http-error.js";
```

Although the source files have `.ts` extensions, `.js` is used in the import paths so the compiled JavaScript can be resolved correctly by Node.js.

This convention should be followed consistently across the backend.

---

# 12. Git Ignore and Credential Security

Sensitive configuration files must not be uploaded to the Git repository.

The root `.gitignore` includes:

```gitignore
.env
.env.*
!.env.example
*.pem
```

This excludes environment files and private key files from normal Git tracking.

Important security practices:

- Never commit the GitHub private key.
- Never expose private keys in frontend code.
- Never hardcode credentials in application source files.
- Use environment variables for configuration.
- Limit GitHub App permissions to what the integration actually needs.
- Prefer selected repository access over granting access to every repository.
- Do not expose the current repository endpoint publicly without user authentication and installation ownership checks.

Adding a file to `.gitignore` does not remove it if it has already been committed.

---

# 13. Current Request Flow

The GitHub repository integration follows this architecture:

```text
           Frontend
               |
               |
               v
       Express Application
             app.ts
               |
               v
       GitHub API Router
       github.routes.ts
               |
               v
       GitHub Repository Service
       github.service.ts
               |
               v
       GitHub Client
       github.client.ts
               |
               v
       GitHub App Authentication
               |
               v
        GitHub REST API
               |
               v
       Authorized Repositories
               |
               v
       JSON Response to Frontend
```

This separation allows authentication, repository operations, and HTTP request handling to evolve independently.

---

# 14. Development and Testing

The backend development script currently uses:

```bash
npm run dev
```

The command runs:

```bash
tsx watch src/server.ts
```

The application defaults to local port `8000`.

## 14.1 Health Check Test

```text
http://localhost:8000/api/health
```

This checks whether the Express application is responding.

## 14.2 GitHub Repository Test

```text
http://localhost:8000/api/github/repositories
```

This checks whether the backend can authenticate as the GitHub App and retrieve repository information.

## 14.3 Configuration Issue Encountered

During the initial startup attempt, the backend returned:

```text
Missing required environment variable: GITHUB_APP_ID
```

## 14.4 Local Redis for BullMQ Repository Scans

BullMQ and Redis are planned for background repository scans, but are not
implemented yet. The current scan endpoint still performs the scan during the
HTTP request, so Redis is not currently required to run the application.

When BullMQ support is added, each developer can run Redis locally without
Dockerizing the frontend or backend:

1. Install and start Docker Desktop.
2. From the repository root, start a local Redis container:

   ```powershell
   docker run --name opsbeacon-redis -p 127.0.0.1:6379:6379 -d redis:7-alpine
   ```

   Run this once. On later development sessions, start the existing container
   with `docker start opsbeacon-redis`. Stop it with
   `docker stop opsbeacon-redis`.
3. Verify Redis is responding:

   ```powershell
   docker exec opsbeacon-redis redis-cli ping
   ```

   The expected response is `PONG`.
4. Set this in the local backend environment file (`server/.env`):

   ```env
   REDIS_URL=redis://127.0.0.1:6379
   ```

   Keep `.env` files and real credentials out of Git. Each developer must
   configure their own environment and database connection.
5. Start the backend and frontend using their normal development commands.
   Once the BullMQ worker is implemented, start it in a separate terminal as
   well; its development script will be documented when it exists.

`127.0.0.1` is the loopback address, also called `localhost`. It means “this
same computer,” not your public or local-network IP address. The port mapping
above lets applications running directly on your computer connect to the
Redis container. If the backend is later run inside Docker, it must connect
over a shared Docker network using the Redis service/container name instead.

## Telegram Operations Bot

The backend can run a private Telegram bot when both `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_OWNER_ID` are set. Create a bot with BotFather, start a private chat
with it, then set the token and your numeric Telegram user ID in the backend
environment. Leave both unset to run without the bot.

The bot supports `/status`, `/status <provider-or-service>`, `/help`, and
plain-language status questions. Monitoring integrations can publish normalized
snapshots through `publishServiceSnapshot` in
`server/src/telegram/monitoring.ts`; transitions to degraded/down send a Telegram
alert, and recovery sends a recovery notice.

This is the Telegram channel and reporting hook only: service integrations must
still collect and publish telemetry. Until then, the bot reports that no
telemetry has been received. Snapshots are currently held in process memory and
are cleared when the backend restarts.

This indicated that the required environment variable was not available to the configuration module.

The `.env` configuration was subsequently checked and corrected.

**Verification status:** The integration code has been implemented, but a successful repository response has not yet been confirmed in this documentation.

---

# 15. Git Commit

The implementation was prepared for version control with the following commit:

```bash
git add . && git commit -m "feat(github): add GitHub App repository integration" -m "Configure GitHub App environment variables, add authenticated Octokit client, fetch installation repositories with pagination, expose GitHub repository API route, and add centralized error handling."
```

Commit type: `feat`

Scope: `github`

Description: Add GitHub App repository integration.

---

# 16. Current Implementation Status

| Feature | Status |
|---|---|
| Ops Beacon GitHub App creation | Completed |
| GitHub App permissions configuration | Completed |
| Push and Workflow Run event subscriptions | Completed |
| GitHub App installation | Completed |
| Private key generation | Completed |
| Local environment configuration | Implemented |
| Octokit dependencies | Installed |
| Centralized environment configuration | Implemented |
| GitHub authentication client | Implemented |
| Repository-fetching service | Implemented |
| Repository API route | Implemented |
| Centralized error middleware | Implemented |
| Express route registration | Implemented |
| Backend startup | Needs final verification |
| GitHub repository API response | Needs final verification |
| Webhook receiver | Not implemented |
| Frontend GitHub integration | Initial scanner UI implemented |
| Multi-user installation management | Implemented for user-linked GitHub App installations |

---

# 17. Upcoming Development Roadmap

The following phases build on the GitHub integration foundation.

## Phase 2 – Repository Scanner (initial implementation)

The initial scanner is an authenticated, read-only GitHub App flow. It inspects authorized repositories and identifies:

- Programming languages inferred from file extensions.
- Selected JavaScript and Python frameworks and database/observability packages from dependency manifests.
- Package manager lockfiles.
- Docker, Docker Compose, GitHub Actions, Terraform, Kubernetes, Helm, and selected observability configuration by file path.

Repository records and scan history are stored with user ownership in PostgreSQL. The scanner reads the repository tree and selected dependency manifests through GitHub APIs; it does not clone the repository or persist source or manifest contents. A detection is evidence only and does not indicate that a service is connected, deployed, or healthy.

The rule-based detector is an initial implementation; broader language and manifest coverage can be added incrementally.

## Phase 3 – GitHub Webhook Integration

Implement a publicly reachable webhook endpoint to receive:

- Push events.
- Workflow run events.

Use webhook signature verification to authenticate incoming GitHub events.

These events will allow Ops Beacon to update repository and workflow information without repeatedly polling GitHub.

## Phase 4 – Deployment Monitoring

Integrate deployment-related services and monitoring information.

Planned integrations:

- GitHub Actions.
- Docker.
- AWS.

The objective is to track deployment activity and infrastructure status from a centralized dashboard.

## Phase 5 – Database and Persistence

PostgreSQL and Prisma are in place. Current scanner persistence includes users, user-linked GitHub App installations, repository metadata scoped to the owning user and installation, and repository scan history.

Sensitive credentials should be handled using secure storage and appropriate encryption rather than being stored as ordinary database fields.

## Phase 6 – AI-Powered Incident Analysis

Introduce an AI analysis layer capable of:

- Interpreting deployment failures.
- Summarizing build logs.
- Identifying likely configuration problems.
- Explaining infrastructure errors.
- Suggesting possible fixes.

AI-generated recommendations will remain separate from execution.

Sensitive actions must require explicit human approval.

## Phase 7 – Multi-User Authentication and Authorization

Implement:

- User authentication.
- GitHub installation ownership mapping.
- Repository-level authorization.
- Secure credential management.
- Role-based access control where needed.

Each user must only be able to access installations and resources they are authorized to manage.

---

# 18. Security and Design Principles

Ops Beacon will follow these principles throughout development:

1. **Least privilege:** Request only the permissions required by each integration.
2. **Read-only by default:** Begin with read-only integrations wherever possible.
3. **Secure credentials:** Keep secrets out of source control and frontend code.
4. **Human approval:** Require approval before executing sensitive operations.
5. **Minimal data storage:** Store only information required for the platform's functionality.
6. **Modular architecture:** Keep integrations and business logic separate.
7. **AI safety:** Treat repository files and logs as untrusted input and never allow them to override system security rules.
8. **Explicit authorization:** Associate each user's connected resources with their authenticated account.

---

# 19. Summary

The first development milestone establishes the GitHub integration foundation of Ops Beacon.

A GitHub App was created and configured, a private key was generated, and the backend was structured into separate modules for configuration, GitHub authentication, repository retrieval, API routing, and error handling.

The backend is designed to retrieve repository metadata through the GitHub REST API and expose it through a dedicated Express endpoint.

This foundation will support the next major feature: a repository scanner that understands project technologies, dependencies, and deployment configurations.

The longer-term objective is to evolve Ops Beacon into a unified platform for repository analysis, deployment monitoring, infrastructure visibility, and AI-assisted incident investigation.

..................................................................................................
Note for self:(MKS)
For OpsBeacon, since it isn’t deployed yet:

One backend server: later, Nginx or Caddy in front of Express is a reasonable setup; you don’t need a load balancer yet.
Multiple servers or containers: use a load balancer, such as an AWS ALB, to distribute traffic.
Prometheus metrics: keep /metrics reachable only over a private network or restrict it at the proxy.
One future detail: when Express is behind a proxy, configure trust proxy for the actual trusted proxy. Don’t blindly trust forwarded IP headers, or rate limiting may identify clients incorrectly. No need to set any of this up until you’re preparing deployment.


Best first use: move repository scans to BullMQ. The scan route currently waits while it calls GitHub for repository details, the tree, and manifests, then stores the result in Postgres (repository-scanner.service.ts, github.routes.ts). That’s a natural background job: the API queues a scan and returns a job ID; a worker processes it, persists the scan, and the client can poll for status. It also gives you retries and concurrency limits for GitHub API work.

Redis caching could help with GitHub repository refreshes. GET /repositories currently fetches repositories from GitHub and upserts them on every request (repository-scanner.service.ts). A short-lived, per-user or per-installation cache could reduce repeated GitHub calls. Longer term, keeping Postgres as the source of truth and refreshing it via a queued sync job may be cleaner than relying heavily on cache.

Other good BullMQ candidates:

GitHub webhook processing, once a verified webhook receiver is implemented.
Periodic repository refreshes or other scheduled sync work.
I wouldn’t cache auth/ownership checks or treat cached integration data as proof that an integration is still connected. Also, the backend currently has neither Redis nor BullMQ configured (package.json); introducing them means adding Redis configuration and a worker lifecycle alongside the server (server.ts). The existing session store uses Postgres, so there’s no need to move sessions to Redis just to get started.

My recommendation: start with BullMQ for repository scans, then add caching only where GitHub refresh traffic shows it’s useful.

.................................................notes for me rn.......................