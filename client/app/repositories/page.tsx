"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, ApiRequestError } from "../../lib/api";

interface ProjectProfile {
  projectName: string | null;
  description: string | null;
  intendedUse: string;
  projectKind: string;
  runtime: string[];
  entryPoints: string[];
  scripts: string[];
  directDependencies: string[];
  devDependencies: string[];
  keywords: string[];
  readmeSummary: string | null;
}

interface ScanResult {
  technologies: {
    id: string;
    name: string;
    category: string;
    status: "detected";
    evidence: string[];
  }[];
  packageManagers: string[];
  projectProfile?: ProjectProfile;
  filesConsidered: number;
  manifestFilesRead: string[];
  manifestFilesSkipped: number;
  unreadableManifests: string[];
}

interface SavedScan {
  id: string;
  scannedAt: string;
  result: ScanResult;
}

interface Repository {
  id: string;
  fullName: string;
  htmlUrl: string;
  isPrivate: boolean;
  defaultBranch: string;
  language: string | null;
  latestScan: SavedScan | null;
}

interface RepositoryListResponse {
  success: boolean;
  data: {
    installations: {
      installationId: string;
      accountLogin: string;
      accountType: string | null;
    }[];
    repositories: Repository[];
  };
}

interface ScanResponse {
  success: boolean;
  data: {
    repository: {
      id: string;
      fullName: string;
      defaultBranch: string;
    };
    scan: SavedScan;
  };
}

interface InstallResponse {
  success: boolean;
  data: { url: string };
}

export default function RepositoriesPage() {
  const router = useRouter();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [installations, setInstallations] = useState<
    RepositoryListResponse["data"]["installations"]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [scanningRepositoryId, setScanningRepositoryId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadRepositories = useCallback(
    async (token?: string) => {
      setError("");
      try {
        const response = await apiRequest<RepositoryListResponse>(
          "/api/github/repositories",
          token ? { accessToken: token } : {},
        );
        setInstallations(response.data.installations);
        setRepositories(response.data.repositories);
      } catch (requestError) {
        if (requestError instanceof ApiRequestError && requestError.statusCode === 401) {
          sessionStorage.removeItem("opsbeacon.accessToken");
          router.replace("/sign-in");
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load your repositories.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    const token = sessionStorage.getItem("opsbeacon.accessToken");
    const timer = window.setTimeout(() => {
      void loadRepositories(token ?? undefined);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRepositories, router]);

  async function connectGitHub() {
    const token = sessionStorage.getItem("opsbeacon.accessToken");
    setError("");
    setIsConnecting(true);
    try {
      const response = await apiRequest<InstallResponse>("/api/github/install", {
        ...(token ? { accessToken: token } : {}),
      });
      window.location.assign(response.data.url);
    } catch (requestError) {
      if (requestError instanceof ApiRequestError && requestError.statusCode === 401) {
        sessionStorage.removeItem("opsbeacon.accessToken");
        router.replace("/sign-in");
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to start GitHub installation.",
      );
      setIsConnecting(false);
    }
  }

  async function scanRepository(repositoryId: string) {
    const token = sessionStorage.getItem("opsbeacon.accessToken");
    setError("");
    setScanningRepositoryId(repositoryId);
    try {
      const response = await apiRequest<ScanResponse>(
        `/api/github/repositories/${encodeURIComponent(repositoryId)}/scans`,
        {
          method: "POST",
          ...(token ? { accessToken: token } : {}),
        },
      );
      setRepositories((current) =>
        current.map((repository) =>
          repository.id === repositoryId
            ? { ...repository, latestScan: response.data.scan }
            : repository,
        ),
      );
    } catch (requestError) {
      if (requestError instanceof ApiRequestError && requestError.statusCode === 401) {
        sessionStorage.removeItem("opsbeacon.accessToken");
        router.replace("/sign-in");
        return;
      }
      setError(requestError instanceof Error ? requestError.message : "Repository scan failed.");
    } finally {
      setScanningRepositoryId(null);
    }
  }

  async function signOut() {
    const token = sessionStorage.getItem("opsbeacon.accessToken");

    try {
      await apiRequest("/api/auth/logout", {
        method: "POST",
        ...(token ? { accessToken: token } : {}),
      });
      sessionStorage.removeItem("opsbeacon.accessToken");
      router.replace("/sign-in");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign out.");
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F7F6] px-4 py-10 text-[#091316] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="font-mono text-xs font-black uppercase tracking-widest text-[#0D9488]"
            >
              Ops Beacon
            </Link>
            <h1 className="mt-2 text-3xl font-black uppercase tracking-tight sm:text-4xl">
              Repository scanner
            </h1>
          </div>
          <button
            className="rounded-full border-2 border-[#091316] px-4 py-2 text-sm font-bold"
            onClick={() => void signOut()}
            type="button"
          >
            Sign out
          </button>
        </header>

        <section className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#091316] bg-white p-6 shadow-[6px_6px_0px_#091316]">
          <div>
            <h2 className="text-xl font-black">Connect GitHub</h2>
            <p className="mt-1 max-w-2xl text-sm text-neutral-700">
              Install the Ops Beacon GitHub App on an account or organization to see repositories
              you have authorized.
            </p>
            {installations.length > 0 && (
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[#0D9488]">
                Connected:{" "}
                {installations.map((installation) => installation.accountLogin).join(", ")}
              </p>
            )}
          </div>
          <button
            className="rounded-full border-2 border-[#091316] bg-[#00D084] px-5 py-3 text-sm font-black uppercase disabled:opacity-60"
            disabled={isConnecting}
            onClick={() => void connectGitHub()}
            type="button"
          >
            {isConnecting ? "Opening GitHub…" : "Add GitHub installation"}
          </button>
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-800"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="py-12 text-center font-semibold">Loading your authorized repositories…</p>
        ) : installations.length === 0 ? (
          <section className="rounded-3xl border-2 border-dashed border-[#091316]/40 bg-white/70 p-10 text-center">
            <h2 className="text-xl font-black">No GitHub installation linked yet</h2>
            <p className="mt-2 text-sm text-neutral-700">
              Connect an installation above. Ops Beacon will only list repositories made available
              to that installation.
            </p>
          </section>
        ) : repositories.length === 0 ? (
          <section className="rounded-3xl border-2 border-dashed border-[#091316]/40 bg-white/70 p-10 text-center">
            <h2 className="text-xl font-black">No repositories available</h2>
            <p className="mt-2 text-sm text-neutral-700">
              Check the repository access selected for your GitHub App installation.
            </p>
          </section>
        ) : (
          <section className="space-y-5">
            {repositories.map((repository) => (
              <RepositoryCard
                key={`${repository.id}`}
                isScanning={scanningRepositoryId === repository.id}
                onScan={() => void scanRepository(repository.id)}
                repository={repository}
              />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function RepositoryCard({
  repository,
  isScanning,
  onScan,
}: {
  repository: Repository;
  isScanning: boolean;
  onScan: () => void;
}) {
  const result = repository.latestScan?.result;

  return (
    <article className="rounded-3xl border-2 border-[#091316] bg-white p-6 shadow-[6px_6px_0px_#091316]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <a
            className="text-lg font-black underline decoration-[#00D084] decoration-2 underline-offset-4"
            href={repository.htmlUrl}
            rel="noreferrer"
            target="_blank"
          >
            {repository.fullName}
          </a>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-neutral-600">
            {repository.isPrivate ? "Private" : "Public"} · Default branch:{" "}
            {repository.defaultBranch}
            {repository.language ? ` · ${repository.language}` : ""}
          </p>
        </div>
        <button
          className="rounded-full border-2 border-[#091316] bg-[#00D084] px-5 py-2.5 text-sm font-black uppercase disabled:opacity-60"
          disabled={isScanning}
          onClick={onScan}
          type="button"
        >
          {isScanning ? "Scanning…" : result ? "Scan again" : "Scan repository"}
        </button>
      </div>

      {result ? (
        <div className="mt-6 border-t border-[#091316]/15 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-black uppercase tracking-wide">Detected stack</h3>
            <time className="text-xs text-neutral-600">
              Last scanned {new Date(repository.latestScan?.scannedAt ?? "").toLocaleString()}
            </time>
          </div>
          <p className="mt-1 text-xs text-neutral-600">
            {result.filesConsidered} file paths inspected
            {result.packageManagers.length > 0
              ? ` · Package managers: ${result.packageManagers.join(", ")}`
              : ""}
          </p>
          {result.manifestFilesSkipped > 0 && (
            <p className="mt-2 text-xs text-amber-800">
              {result.manifestFilesSkipped} dependency manifest(s) were skipped because of scanner
              size limits.
            </p>
          )}
          {result.unreadableManifests.length > 0 && (
            <p className="mt-2 text-xs text-amber-800">
              Some manifests could not be parsed: {result.unreadableManifests.join(", ")}
            </p>
          )}
          {result.projectProfile && (
            <div className="mt-5 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
              <section className="rounded-2xl border border-[#091316]/20 bg-white p-4">
                <p className="text-xs font-black uppercase tracking-wide text-[#0D9488]">
                  Project profile
                </p>
                <h4 className="mt-2 text-lg font-black">
                  {result.projectProfile.projectName ?? repository.fullName}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                  {result.projectProfile.intendedUse}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#091316] px-3 py-1 text-xs font-bold text-white">
                    {result.projectProfile.projectKind}
                  </span>
                  {result.projectProfile.runtime.map((runtime) => (
                    <span
                      key={runtime}
                      className="rounded-full border border-[#091316]/20 px-3 py-1 text-xs font-bold"
                    >
                      {runtime}
                    </span>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[#091316]/20 bg-[#F4F7F6] p-4">
                <p className="text-xs font-black uppercase tracking-wide text-[#0D9488]">
                  Commands and entry points
                </p>
                {result.projectProfile.scripts.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.projectProfile.scripts.map((script) => (
                      <code
                        key={script}
                        className="rounded-md border border-[#091316]/15 bg-white px-2 py-1 text-xs font-bold"
                      >
                        {script}
                      </code>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-neutral-600">No package scripts detected.</p>
                )}
                {result.projectProfile.entryPoints.length > 0 && (
                  <p className="mt-3 break-all text-xs text-neutral-600">
                    Entry points: {result.projectProfile.entryPoints.join(", ")}
                  </p>
                )}
              </section>

              {result.projectProfile.directDependencies.length > 0 && (
                <section className="rounded-2xl border border-[#091316]/20 bg-[#F4F7F6] p-4 lg:col-span-2">
                  <p className="text-xs font-black uppercase tracking-wide text-[#0D9488]">
                    Direct dependencies
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.projectProfile.directDependencies.slice(0, 24).map((dependency) => (
                      <span
                        key={dependency}
                        className="rounded-full border border-[#091316]/20 bg-white px-3 py-1 text-xs font-semibold"
                      >
                        {dependency}
                      </span>
                    ))}
                  </div>
                  {result.projectProfile.directDependencies.length > 24 && (
                    <p className="mt-2 text-xs text-neutral-600">
                      +{result.projectProfile.directDependencies.length - 24} more
                    </p>
                  )}
                </section>
              )}
            </div>
          )}

          {result.technologies.length > 0 ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.technologies.map((technology) => (
                <li
                  key={technology.id}
                  className="rounded-2xl border border-[#091316]/20 bg-[#F4F7F6] p-3"
                >
                  <p className="font-bold">{technology.name}</p>
                  <p className="text-xs uppercase text-neutral-600">
                    Detected · {technology.category}
                  </p>
                  <p className="mt-2 break-all text-xs text-neutral-600">
                    Evidence: {technology.evidence.join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-neutral-700">
              No supported technologies were detected from the repository paths and manifests.
            </p>
          )}
          <p className="mt-4 text-xs text-neutral-500">
            Detected means repository evidence only; it does not mean a service is connected or
            healthy.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-neutral-600">
          Scans repository file paths and selected dependency manifests. Source files and manifest
          contents are not saved.
        </p>
      )}
    </article>
  );
}
