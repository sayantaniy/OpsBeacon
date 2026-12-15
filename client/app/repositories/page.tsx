"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Moon, Radar, Sun } from "lucide-react";
import { apiRequest, ApiRequestError } from "../../lib/api";

type DashboardTheme = "light" | "dark";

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
  const [dashboardTheme, setDashboardTheme] = useState<DashboardTheme>("light");

  useEffect(() => {
    try {
      if (window.localStorage.getItem("opsbeacon-dashboard-theme") === "dark") {
        const timer = window.setTimeout(() => setDashboardTheme("dark"), 0);
        return () => window.clearTimeout(timer);
      }
    } catch (storageError) {
      console.warn("Unable to load the dashboard theme preference.", storageError);
    }
  }, []);

  function toggleDashboardTheme() {
    const nextTheme = dashboardTheme === "light" ? "dark" : "light";
    setDashboardTheme(nextTheme);
    try {
      window.localStorage.setItem("opsbeacon-dashboard-theme", nextTheme);
    } catch (storageError) {
      console.warn("Unable to save the dashboard theme preference.", storageError);
    }
  }

  const loadRepositories = useCallback(
    async () => {
      setError("");
      try {
        const response = await apiRequest<RepositoryListResponse>(
          "/api/github/repositories",
        );
        setInstallations(response.data.installations);
        setRepositories(response.data.repositories);
      } catch (requestError) {
        if (requestError instanceof ApiRequestError && requestError.statusCode === 401) {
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
    const timer = window.setTimeout(() => {
      void loadRepositories();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRepositories, router]);

  async function connectGitHub() {
    setError("");
    setIsConnecting(true);
    try {
      const response = await apiRequest<InstallResponse>("/api/github/install");
      window.location.assign(response.data.url);
    } catch (requestError) {
      if (requestError instanceof ApiRequestError && requestError.statusCode === 401) {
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
    setError("");
    setScanningRepositoryId(repositoryId);
    try {
      const response = await apiRequest<ScanResponse>(
        `/api/github/repositories/${encodeURIComponent(repositoryId)}/scans`,
        {
          method: "POST",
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
        router.replace("/sign-in");
        return;
      }
      setError(requestError instanceof Error ? requestError.message : "Repository scan failed.");
    } finally {
      setScanningRepositoryId(null);
    }
  }

  async function signOut() {
    try {
      await apiRequest("/api/auth/logout", {
        method: "POST",
      });
      router.replace("/sign-in");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign out.");
    }
  }

  return (
    <main
      className="dashboard-page min-h-screen bg-[#FFFFEB] px-4 py-8 text-[#1A1A1A] transition-colors duration-300 sm:px-8 sm:py-12"
      data-dashboard-theme={dashboardTheme}
    >
      <div className="mx-auto max-w-[1280px]">
        <header className="dashboard-header mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-[#1A1A1A]/10 pb-7">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold tracking-[-0.05em]"
            >
              <span className="grid size-8 place-items-center rounded-full bg-[#1A1A1A] text-[#F0D7FF]">
                <Radar aria-hidden="true" className="size-4" />
              </span>
              opsbeacon
            </Link>
            <h1 className="mt-5 font-editorial text-5xl leading-none tracking-[-0.04em] sm:text-6xl">
              Your repositories
            </h1>
            <p className="dashboard-muted mt-2 text-sm text-[#1A1A1A]/60">
              Discover the technologies in repositories you authorize.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              aria-label={`Switch to ${dashboardTheme === "light" ? "dark" : "light"} mode`}
              aria-pressed={dashboardTheme === "dark"}
              className="dashboard-control inline-flex items-center gap-2 rounded-lg border border-[#1A1A1A]/20 px-3.5 py-2.5 text-sm font-medium transition hover:bg-[#1A1A1A]/5"
              onClick={toggleDashboardTheme}
              type="button"
            >
              {dashboardTheme === "light" ? (
                <Moon aria-hidden="true" className="size-4" />
              ) : (
                <Sun aria-hidden="true" className="size-4" />
              )}
              <span>{dashboardTheme === "light" ? "Dark mode" : "Light mode"}</span>
            </button>
            <button
              className="dashboard-control rounded-lg border border-[#1A1A1A]/20 px-4 py-2.5 text-sm font-medium transition hover:bg-[#1A1A1A]/5"
              onClick={() => void signOut()}
              type="button"
            >
              Sign out
            </button>
          </div>
        </header>

        <section className="dashboard-connect-panel mb-8 flex flex-wrap items-center justify-between gap-5 rounded-[26px] border border-[#1A1A1A]/10 bg-[#F0D7FF]/65 p-6 sm:p-7">
          <div>
            <p className="dashboard-accent-text text-xs font-semibold uppercase tracking-[0.16em] text-[#034F46]">
              Connect a source
            </p>
            <h2 className="mt-2 font-editorial text-3xl tracking-[-0.03em] sm:text-4xl">
              Bring in GitHub repositories
            </h2>
            <p className="dashboard-muted mt-2 max-w-2xl text-sm leading-6 text-[#1A1A1A]/65">
              Install the Ops Beacon GitHub App on an account or organization to see repositories
              you have authorized.
            </p>
            {installations.length > 0 && (
              <p className="dashboard-accent-text mt-3 text-xs font-medium text-[#034F46]">
                Connected accounts:{" "}
                {installations.map((installation) => installation.accountLogin).join(", ")}
              </p>
            )}
          </div>
          <button
            className="rounded-lg border border-[#1A1A1A] bg-[#FFFFEB] px-5 py-3.5 text-sm font-semibold text-[#1A1A1A] transition hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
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
            className="dashboard-error mb-6 rounded-2xl border border-red-900/10 bg-red-50 p-4 text-sm font-medium text-red-800"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="dashboard-loading rounded-[26px] border border-[#1A1A1A]/10 bg-white/70 py-16 text-center text-sm text-[#1A1A1A]/60">
            Loading your authorized repositories…
          </p>
        ) : installations.length === 0 ? (
          <section className="dashboard-empty-panel rounded-[26px] border border-dashed border-[#1A1A1A]/20 bg-white/60 px-6 py-14 text-center sm:px-10">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#F0D7FF] text-[#034F46]">
              <ArrowUpRight aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-5 font-editorial text-3xl tracking-[-0.03em] sm:text-4xl">
              Start with a GitHub installation
            </h2>
            <p className="dashboard-muted mx-auto mt-2 max-w-xl text-sm leading-6 text-[#1A1A1A]/60">
              Connect an installation above. Ops Beacon will only list repositories made available
              to that installation.
            </p>
          </section>
        ) : repositories.length === 0 ? (
          <section className="dashboard-empty-panel rounded-[26px] border border-dashed border-[#1A1A1A]/20 bg-white/60 px-6 py-14 text-center sm:px-10">
            <h2 className="font-editorial text-3xl tracking-[-0.03em] sm:text-4xl">
              No repositories available
            </h2>
            <p className="dashboard-muted mx-auto mt-2 max-w-xl text-sm leading-6 text-[#1A1A1A]/60">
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
    <article className="dashboard-card rounded-[26px] border border-[#1A1A1A]/10 bg-white/75 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <a
            className="dashboard-repository-link text-lg font-semibold underline decoration-[#F0D7FF] decoration-4 underline-offset-4 transition hover:decoration-[#034F46]"
            href={repository.htmlUrl}
            rel="noreferrer"
            target="_blank"
          >
            {repository.fullName}
          </a>
          <p className="dashboard-muted mt-2 text-xs text-[#1A1A1A]/55">
            {repository.isPrivate ? "Private" : "Public"} · Default branch:{" "}
            {repository.defaultBranch}
            {repository.language ? ` · ${repository.language}` : ""}
          </p>
        </div>
        <button
          className="rounded-lg border border-[#1A1A1A] bg-[#F0D7FF] px-4 py-2.5 text-sm font-semibold text-[#1A1A1A] transition hover:bg-[#e8c5ff] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isScanning}
          onClick={onScan}
          type="button"
        >
          {isScanning ? "Scanning…" : result ? "Scan again" : "Scan repository"}
        </button>
      </div>

      {result ? (
        <div className="dashboard-header mt-6 border-t border-[#1A1A1A]/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-editorial text-3xl tracking-[-0.03em]">Detected stack</h3>
            <time className="dashboard-muted text-xs text-[#1A1A1A]/55">
              Last scanned {new Date(repository.latestScan?.scannedAt ?? "").toLocaleString()}
            </time>
          </div>
          <p className="dashboard-muted mt-1 text-xs text-[#1A1A1A]/55">
            {result.filesConsidered} file paths inspected
            {result.packageManagers.length > 0
              ? ` · Package managers: ${result.packageManagers.join(", ")}`
              : ""}
          </p>
          {result.manifestFilesSkipped > 0 && (
            <p className="dashboard-warning mt-2 text-xs text-amber-800">
              {result.manifestFilesSkipped} dependency manifest(s) were skipped because of scanner
              size limits.
            </p>
          )}
          {result.unreadableManifests.length > 0 && (
            <p className="dashboard-warning mt-2 text-xs text-amber-800">
              Some manifests could not be parsed: {result.unreadableManifests.join(", ")}
            </p>
          )}
          {result.projectProfile && (
            <div className="mt-5 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
              <section className="dashboard-subpanel rounded-2xl border border-[#1A1A1A]/10 bg-[#FFFFEB] p-4 sm:p-5">
                <p className="dashboard-accent-text text-xs font-semibold uppercase tracking-[0.14em] text-[#034F46]">
                  Project profile
                </p>
                <h4 className="mt-2 font-editorial text-2xl">
                  {result.projectProfile.projectName ?? repository.fullName}
                </h4>
                <p className="dashboard-muted mt-2 text-sm leading-relaxed text-[#1A1A1A]/65">
                  {result.projectProfile.intendedUse}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#034F46] px-3 py-1 text-xs font-medium text-[#FFFFEB]">
                    {result.projectProfile.projectKind}
                  </span>
                  {result.projectProfile.runtime.map((runtime) => (
                    <span
                      key={runtime}
                      className="dashboard-chip rounded-full border border-[#1A1A1A]/15 px-3 py-1 text-xs font-medium"
                    >
                      {runtime}
                    </span>
                  ))}
                </div>
              </section>

              <section className="dashboard-subpanel rounded-2xl border border-[#1A1A1A]/10 bg-[#E4E4D0]/50 p-4 sm:p-5">
                <p className="dashboard-accent-text text-xs font-semibold uppercase tracking-[0.14em] text-[#034F46]">
                  Commands and entry points
                </p>
                {result.projectProfile.scripts.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.projectProfile.scripts.map((script) => (
                      <code
                        key={script}
                        className="dashboard-chip rounded-md border border-[#1A1A1A]/10 bg-white px-2 py-1 text-xs font-medium"
                      >
                        {script}
                      </code>
                    ))}
                  </div>
                ) : (
                  <p className="dashboard-muted mt-3 text-xs text-[#1A1A1A]/55">
                    No package scripts detected.
                  </p>
                )}
                {result.projectProfile.entryPoints.length > 0 && (
                  <p className="dashboard-muted mt-3 break-all text-xs text-[#1A1A1A]/55">
                    Entry points: {result.projectProfile.entryPoints.join(", ")}
                  </p>
                )}
              </section>

              {result.projectProfile.directDependencies.length > 0 && (
                <section className="dashboard-subpanel rounded-2xl border border-[#1A1A1A]/10 bg-[#E4E4D0]/50 p-4 sm:p-5 lg:col-span-2">
                  <p className="dashboard-accent-text text-xs font-semibold uppercase tracking-[0.14em] text-[#034F46]">
                    Direct dependencies
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.projectProfile.directDependencies.slice(0, 24).map((dependency) => (
                      <span
                        key={dependency}
                        className="dashboard-chip rounded-full border border-[#1A1A1A]/10 bg-white px-3 py-1 text-xs font-medium"
                      >
                        {dependency}
                      </span>
                    ))}
                  </div>
                  {result.projectProfile.directDependencies.length > 24 && (
                    <p className="dashboard-muted mt-2 text-xs text-[#1A1A1A]/55">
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
                  className="dashboard-subpanel rounded-2xl border border-[#1A1A1A]/10 bg-[#E4E4D0]/35 p-4"
                >
                  <p className="font-semibold">{technology.name}</p>
                  <p className="dashboard-muted mt-1 text-[11px] uppercase tracking-wide text-[#1A1A1A]/55">
                    Detected · {technology.category}
                  </p>
                  <p className="dashboard-muted mt-2 break-all text-xs leading-5 text-[#1A1A1A]/60">
                    Evidence: {technology.evidence.join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dashboard-muted mt-4 text-sm text-[#1A1A1A]/65">
              No supported technologies were detected from the repository paths and manifests.
            </p>
          )}
          <p className="dashboard-muted mt-4 text-xs leading-5 text-[#1A1A1A]/50">
            Detected means repository evidence only; it does not mean a service is connected or
            healthy.
          </p>
        </div>
      ) : (
        <p className="dashboard-muted mt-4 text-sm leading-6 text-[#1A1A1A]/60">
          Scans repository file paths and selected dependency manifests. Source files and manifest
          contents are not saved.
        </p>
      )}
    </article>
  );
}
