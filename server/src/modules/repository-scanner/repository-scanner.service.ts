import type { Octokit } from "@octokit/rest";
import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/db.js";
import { AppError } from "../../errors/AppError.js";
import { getGitHubClient } from "../../integrations/github/github.client.js";
import { getInstallationRepositories } from "../../integrations/github/github.service.js";
import {
  scanRepositoryFiles,
  type RepositoryScanResult,
  type ScanManifest,
} from "./scanner.js";

const MAX_TREE_FILES = 10_000;
const MAX_MANIFESTS = 30;
const MAX_MANIFEST_SIZE_BYTES = 64 * 1024;
const SCANNER_VERSION = "1.0.0";

const SCANNABLE_MANIFESTS = new Set([
  "package.json",
  "requirements.txt",
  "requirements-dev.txt",
  "pyproject.toml",
  "go.mod",
  "cargo.toml",
  "pom.xml",
  "composer.json",
  "gemfile",
  "readme",
  "readme.md",
  "readme.txt",
  "readme.rst",
]);

function parseInstallationId(value: string): number {
  const installationId = Number(value);
  if (!Number.isSafeInteger(installationId) || installationId <= 0) {
    throw new AppError(500, "Stored GitHub installation ID is invalid.");
  }
  return installationId;
}

function isDependencyManifest(path: string): boolean {
  return SCANNABLE_MANIFESTS.has(path.split("/").at(-1)?.toLowerCase() ?? "");
}

function parseUpdatedAt(updatedAt: string | null): Date | null {
  if (!updatedAt) return null;
  const date = new Date(updatedAt);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toJsonResult(analysis: RepositoryScanResult): Prisma.InputJsonObject {
  return {
    technologies: analysis.technologies.map((technology) => ({
      id: technology.id,
      name: technology.name,
      category: technology.category,
      status: technology.status,
      evidence: technology.evidence,
    })),
    packageManagers: analysis.packageManagers,
    projectProfile: {
      projectName: analysis.projectProfile.projectName,
      description: analysis.projectProfile.description,
      intendedUse: analysis.projectProfile.intendedUse,
      projectKind: analysis.projectProfile.projectKind,
      runtime: analysis.projectProfile.runtime,
      entryPoints: analysis.projectProfile.entryPoints,
      scripts: analysis.projectProfile.scripts,
      directDependencies: analysis.projectProfile.directDependencies,
      devDependencies: analysis.projectProfile.devDependencies,
      keywords: analysis.projectProfile.keywords,
      readmeSummary: analysis.projectProfile.readmeSummary,
    },
    filesConsidered: analysis.filesConsidered,
    manifestFilesRead: analysis.manifestFilesRead,
    manifestFilesSkipped: analysis.manifestFilesSkipped,
    unreadableManifests: analysis.unreadableManifests,
  };
}

async function fetchManifest(
  octokit: Octokit,
  owner: string,
  repo: string,
  entry: { path: string; sha: string; size: number },
): Promise<ScanManifest> {
  const blob = await octokit.rest.git.getBlob({
    owner,
    repo,
    file_sha: entry.sha,
  });
  if (blob.data.encoding !== "base64") {
    throw new AppError(502, `GitHub returned an unsupported encoding for ${entry.path}.`);
  }
  return {
    path: entry.path,
    content: Buffer.from(blob.data.content, "base64").toString("utf8"),
  };
}

export async function listRepositoriesForUser(userId: number) {
  const installations = await prisma.gitHubInstallation.findMany({
    where: { userId },
    orderBy: { accountLogin: "asc" },
  });

  const repositoryRecords = [];
  for (const installation of installations) {
    const installationId = parseInstallationId(installation.installationId);
    const { repositories } = await getInstallationRepositories(installationId);

    const savedRepositories = await Promise.all(
      repositories.map((repository) =>
        prisma.repository.upsert({
          where: {
            installationId_githubRepositoryId: {
              installationId: installation.installationId,
              githubRepositoryId: String(repository.id),
            },
          },
          create: {
            githubRepositoryId: String(repository.id),
            installationId: installation.installationId,
            userId,
            name: repository.name,
            ownerLogin: repository.owner_login,
            fullName: repository.full_name,
            htmlUrl: repository.html_url,
            isPrivate: repository.private,
            defaultBranch: repository.default_branch,
            language: repository.language,
            githubUpdatedAt: parseUpdatedAt(repository.updated_at),
          },
          update: {
            name: repository.name,
            ownerLogin: repository.owner_login,
            fullName: repository.full_name,
            htmlUrl: repository.html_url,
            isPrivate: repository.private,
            defaultBranch: repository.default_branch,
            language: repository.language,
            githubUpdatedAt: parseUpdatedAt(repository.updated_at),
          },
          include: {
            scans: {
              orderBy: { scannedAt: "desc" },
              take: 1,
            },
          },
        }),
      ),
    );

    for (let index = 0; index < repositories.length; index += 1) {
      repositoryRecords.push({
        repository: repositories[index]!,
        savedRepository: savedRepositories[index]!,
      });
    }
  }

  return {
    installations: installations.map(({ installationId, accountLogin, accountType }) => ({
      installationId,
      accountLogin,
      accountType,
    })),
    repositories: repositoryRecords.map(({ repository, savedRepository }) => ({
      id: savedRepository.id,
      githubRepositoryId: String(repository.id),
      installationId: savedRepository.installationId,
      name: repository.name,
      fullName: repository.full_name,
      htmlUrl: repository.html_url,
      isPrivate: repository.private,
      defaultBranch: repository.default_branch,
      language: repository.language,
      latestScan: savedRepository.scans[0] ?? null,
    })),
  };
}

async function findRepositoryForUser(repositoryId: string, userId: number) {
  const repository = await prisma.repository.findFirst({
    where: {
      id: repositoryId,
      userId,
      installation: { userId },
    },
    include: { installation: true },
  });
  if (!repository) {
    throw new AppError(404, "Repository not found.");
  }
  return repository;
}

export async function scanRepositoryForUser(repositoryId: string, userId: number) {
  const repository = await findRepositoryForUser(repositoryId, userId);
  const octokit = getGitHubClient(parseInstallationId(repository.installationId));
  const currentRepository = await octokit.rest.repos.get({
    owner: repository.ownerLogin,
    repo: repository.name,
  });

  if (String(currentRepository.data.id) !== repository.githubRepositoryId) {
    throw new AppError(403, "The repository is no longer available to this installation.");
  }
  if (!currentRepository.data.default_branch) {
    throw new AppError(422, "This repository has no default branch to scan.");
  }

  const branch = await octokit.rest.repos.getBranch({
    owner: repository.ownerLogin,
    repo: repository.name,
    branch: currentRepository.data.default_branch,
  });
  const tree = await octokit.rest.git.getTree({
    owner: repository.ownerLogin,
    repo: repository.name,
    tree_sha: branch.data.commit.commit.tree.sha,
    recursive: "1",
  });
  if (tree.data.truncated || tree.data.tree.length > MAX_TREE_FILES) {
    throw new AppError(
      422,
      `This repository exceeds the scanner limit of ${MAX_TREE_FILES} files.`,
    );
  }

  const files = tree.data.tree.filter(
    (entry): entry is typeof entry & { path: string; sha: string; size: number } =>
      entry.type === "blob" &&
      typeof entry.path === "string" &&
      typeof entry.sha === "string" &&
      typeof entry.size === "number",
  );
  const manifestEntries = files.filter((entry) => isDependencyManifest(entry.path));
  const eligibleManifests = manifestEntries
    .filter((entry) => entry.size <= MAX_MANIFEST_SIZE_BYTES)
    .slice(0, MAX_MANIFESTS);
  const skippedManifests = manifestEntries.length - eligibleManifests.length;
  const manifests = await Promise.all(
    eligibleManifests.map((entry) =>
      fetchManifest(octokit, repository.ownerLogin, repository.name, entry),
    ),
  );

  const analysis = scanRepositoryFiles(
    files.map((entry) => entry.path),
    manifests,
    skippedManifests,
  );

  const updatedRepository = await prisma.repository.update({
    where: { id: repository.id },
    data: {
      defaultBranch: currentRepository.data.default_branch,
      language: currentRepository.data.language,
      githubUpdatedAt: parseUpdatedAt(currentRepository.data.updated_at),
    },
  });
  const scan = await prisma.repositoryScan.create({
    data: {
      repositoryId: updatedRepository.id,
      scannerVersion: SCANNER_VERSION,
      result: toJsonResult(analysis),
    },
  });

  return {
    repository: {
      id: updatedRepository.id,
      fullName: updatedRepository.fullName,
      defaultBranch: updatedRepository.defaultBranch,
    },
    scan,
  };
}

export async function getRepositoryScansForUser(
  repositoryId: string,
  userId: number,
) {
  await findRepositoryForUser(repositoryId, userId);
  return prisma.repositoryScan.findMany({
    where: { repositoryId },
    orderBy: { scannedAt: "desc" },
  });
}
