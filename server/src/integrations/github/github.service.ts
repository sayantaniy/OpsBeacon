
import { getGitHubClient } from "./github.client.js";

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  owner_login: string;
  private: boolean;
  html_url: string;
  default_branch: string;
  language: string | null;
  updated_at: string | null;
}

export async function getInstallationRepositories(
  installationId: number,
): Promise<{
  total_count: number;
  repositories: GitHubRepository[];
}> {
  const octokit = getGitHubClient(installationId);

  const repositories = await octokit.paginate(
    octokit.rest.apps.listReposAccessibleToInstallation,
    {
      per_page: 100,
    },
  );

  return {
    total_count: repositories.length,
    repositories: repositories.map((repo) => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner_login: repo.owner.login,
      private: repo.private,
      html_url: repo.html_url,
      default_branch: repo.default_branch,
      language: repo.language,
      updated_at: repo.updated_at,
    })),
  };
}
