# GitHub Integration Notes

## Structure

| Component                        | Responsibility                                                          |
| -------------------------------- | ----------------------------------------------------------------------- |
| `github.client.ts`               | Creates cached GitHub App and installation-specific Octokit clients.    |
| `github.service.ts`              | Fetches repositories accessible to a GitHub App installation.           |
| `github-installation.service.ts` | Creates installation state and records installation ownership securely. |
| `github.routes.ts`               | Exposes install, callback, repository, and scan endpoints.              |
| Repository scanner               | Reads authorized repository trees and selected manifests.               |
| Frontend repository page         | Lists installations and repositories and displays saved scan results.   |

## Authentication

The integration uses a GitHub App rather than a personal access token.

Environment configuration includes:

- `GITHUB_APP_ID`
- `GITHUB_APP_SLUG`
- `GITHUB_PRIVATE_KEY_PATH`

Per-user installation IDs are not configured globally. GitHub returns them during installation callbacks and the backend stores them with the initiating Ops Beacon user.

## Installation Flow

1. An authenticated frontend calls `GET /api/github/install`.
2. The backend creates random 10-minute installation state and stores its SHA-256 hash with the user ID.
3. The backend returns `https://github.com/apps/<slug>/installations/new` with the state.
4. GitHub returns `installation_id`, `setup_action`, and state to `/api/github/callback`.
5. The backend validates state expiry and one-time use.
6. The backend verifies the installation through the GitHub App and app ID.
7. The backend creates or updates the installation record for that user.

Local Setup URL:

```text
http://localhost:8000/api/github/callback
```

## Repository Listing

`GET /api/github/repositories` requires an Ops Beacon access token and ownership checks.

For every installation owned by the user, the backend:

- Creates an installation-authenticated Octokit client.
- Paginates accessible repositories.
- Upserts repository metadata by installation and GitHub repository ID.
- Includes the latest saved scan result.

## Repository Scanning

`POST /api/github/repositories/:repositoryId/scans`:

- Verifies repository and installation ownership.
- Re-fetches repository metadata.
- Reads the default branch tree.
- Inspects up to 10,000 file paths.
- Reads up to 30 selected manifests.
- Saves the resulting JSON and scanner version in PostgreSQL.

## Security

- Keep the GitHub private key on the backend only.
- Use least-privilege read permissions.
- Never trust a user-supplied installation ID without state and ownership checks.
- Prevent an Ops Beacon user from linking an installation owned by another user.
- Detected evidence does not prove a service is connected, deployed, healthy, or operational.
- Do not claim webhook or deployment tracking works until a receiver and signature verification are implemented.
