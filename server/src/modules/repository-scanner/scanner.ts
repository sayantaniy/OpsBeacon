export type TechnologyCategory =
  | "language"
  | "framework"
  | "container"
  | "orchestration"
  | "infrastructure"
  | "cloud"
  | "database"
  | "observability"
  | "ci";

export interface DetectedTechnology {
  id: string;
  name: string;
  category: TechnologyCategory;
  status: "detected";
  evidence: string[];
}

export interface RepositoryScanResult {
  technologies: DetectedTechnology[];
  packageManagers: string[];
  filesConsidered: number;
  manifestFilesRead: string[];
  manifestFilesSkipped: number;
  unreadableManifests: string[];
}

export interface ScanManifest {
  path: string;
  content: string;
}

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  c: "C",
  cc: "C++",
  cpp: "C++",
  cs: "C#",
  css: "CSS",
  go: "Go",
  h: "C",
  hpp: "C++",
  java: "Java",
  js: "JavaScript",
  jsx: "JavaScript",
  kt: "Kotlin",
  php: "PHP",
  py: "Python",
  rb: "Ruby",
  rs: "Rust",
  scss: "SCSS",
  swift: "Swift",
  ts: "TypeScript",
  tsx: "TypeScript",
};

const FRAMEWORKS: Record<string, [string, TechnologyCategory]> = {
  "@angular/core": ["Angular", "framework"],
  "@nestjs/core": ["NestJS", "framework"],
  "@sveltejs/kit": ["SvelteKit", "framework"],
  django: ["Django", "framework"],
  express: ["Express", "framework"],
  fastapi: ["FastAPI", "framework"],
  flask: ["Flask", "framework"],
  next: ["Next.js", "framework"],
  nuxt: ["Nuxt", "framework"],
  react: ["React", "framework"],
  vue: ["Vue", "framework"],
};

const TECHNOLOGIES: Record<string, [string, TechnologyCategory]> = {
  "@aws-sdk/client-s3": ["AWS SDK", "cloud"],
  "@google-cloud/storage": ["Google Cloud SDK", "cloud"],
  "@prisma/client": ["Prisma", "database"],
  "@sentry/node": ["Sentry", "observability"],
  "@sentry/nextjs": ["Sentry", "observability"],
  boto3: ["AWS SDK", "cloud"],
  datadog: ["Datadog", "observability"],
  mongoose: ["MongoDB", "database"],
  mongodb: ["MongoDB", "database"],
  mysql: ["MySQL", "database"],
  mysql2: ["MySQL", "database"],
  pg: ["PostgreSQL", "database"],
  prisma: ["Prisma", "database"],
  psycopg: ["PostgreSQL", "database"],
  psycopg2: ["PostgreSQL", "database"],
  sentry: ["Sentry", "observability"],
  sqlalchemy: ["SQLAlchemy", "database"],
};

function normalizedPath(path: string): string {
  return path.replaceAll("\\", "/").toLowerCase();
}

function packageNamesFromManifest(manifest: ScanManifest): string[] {
  const path = normalizedPath(manifest.path);
  if (path.endsWith("/package.json") || path === "package.json") {
    try {
      const parsed: unknown = JSON.parse(manifest.content);
      if (typeof parsed !== "object" || parsed === null) return [];
      const packageJson = parsed as Record<string, unknown>;
      return ["dependencies", "devDependencies", "peerDependencies"].flatMap(
        (section) => {
          const dependencies = packageJson[section];
          return typeof dependencies === "object" && dependencies !== null
            ? Object.keys(dependencies)
            : [];
        },
      );
    } catch (error) {
      if (error instanceof SyntaxError) return [];
      throw error;
    }
  }

  if (
    path.endsWith("/requirements.txt") ||
    path === "requirements.txt"
  ) {
    return manifest.content
      .split(/\r?\n/)
      .map((line) => line.split("#", 1)[0]?.trim() ?? "")
      .filter((line) => line.length > 0 && !line.startsWith("-"))
      .map((line) => line.match(/^([A-Za-z0-9_.-]+)/)?.[1] ?? "")
      .filter(Boolean)
      .map((name) => name.toLowerCase().replaceAll("_", "-"));
  }

  if (path.endsWith("/pyproject.toml") || path === "pyproject.toml") {
    const dependencyNames = new Set<string>();
    const projectDependencies = manifest.content.match(
      /^\s*dependencies\s*=\s*\[([\s\S]*?)\]/m,
    )?.[1];
    if (projectDependencies) {
      for (const match of projectDependencies.matchAll(
        /["']([A-Za-z0-9_.-]+)(?:\[[^\]]+\])?(?:[<>=!~;@]|["'])/g,
      )) {
        if (match[1]) dependencyNames.add(match[1]);
      }
    }

    let inPoetryDependencies = false;
    for (const line of manifest.content.split(/\r?\n/)) {
      const section = line.match(/^\s*\[([^\]]+)\]\s*$/)?.[1];
      if (section) {
        inPoetryDependencies = section === "tool.poetry.dependencies";
        continue;
      }
      if (inPoetryDependencies) {
        const name = line.match(/^\s*["']?([A-Za-z0-9_.-]+)["']?\s*=/)?.[1];
        if (name && name !== "python") dependencyNames.add(name);
      }
    }
    return [...dependencyNames].map((name) => name.toLowerCase().replaceAll("_", "-"));
  }

  return [];
}

function inferPackageManagers(paths: string[]): string[] {
  const normalized = paths.map(normalizedPath);
  const managers = new Set<string>();

  for (const path of normalized) {
    const file = path.split("/").at(-1);
    if (file === "package-lock.json" || file === "npm-shrinkwrap.json") managers.add("npm");
    if (file === "yarn.lock") managers.add("Yarn");
    if (file === "pnpm-lock.yaml") managers.add("pnpm");
    if (file === "bun.lock" || file === "bun.lockb") managers.add("Bun");
    if (file === "requirements.txt") managers.add("pip");
    if (file === "poetry.lock") managers.add("Poetry");
    if (file === "uv.lock") managers.add("uv");
    if (file === "cargo.lock") managers.add("Cargo");
    if (file === "go.sum") managers.add("Go modules");
    if (file === "composer.lock") managers.add("Composer");
    if (file === "gemfile.lock") managers.add("Bundler");
    if (file === "pom.xml") managers.add("Maven");
    if (file === "gradlew" || file === "build.gradle" || file === "build.gradle.kts") {
      managers.add("Gradle");
    }
  }

  return [...managers].sort();
}

export function scanRepositoryFiles(
  paths: string[],
  manifests: ScanManifest[],
  manifestFilesSkipped = 0,
): RepositoryScanResult {
  const detections = new Map<string, DetectedTechnology>();
  const unreadableManifests: string[] = [];

  const addDetection = (
    id: string,
    name: string,
    category: TechnologyCategory,
    evidence: string,
  ) => {
    const existing = detections.get(id);
    if (existing) {
      if (!existing.evidence.includes(evidence)) existing.evidence.push(evidence);
      return;
    }
    detections.set(id, {
      id,
      name,
      category,
      status: "detected",
      evidence: [evidence],
    });
  };

  for (const path of paths) {
    const normalized = normalizedPath(path);
    const basename = normalized.split("/").at(-1) ?? "";
    const extension = basename.includes(".")
      ? basename.split(".").at(-1) ?? ""
      : "";
    const language = LANGUAGE_BY_EXTENSION[extension];
    if (language) {
      addDetection(`language:${language.toLowerCase()}`, language, "language", path);
    }
    if (basename === "dockerfile" || basename.startsWith("dockerfile.")) {
      addDetection("docker", "Docker", "container", path);
    }
    if (basename === "docker-compose.yml" || basename === "docker-compose.yaml" ||
        basename === "compose.yml" || basename === "compose.yaml") {
      addDetection("docker-compose", "Docker Compose", "container", path);
    }
    if (
      normalized.startsWith(".github/workflows/") ||
      normalized.includes("/.github/workflows/")
    ) {
      addDetection("github-actions", "GitHub Actions", "ci", path);
    }
    if (extension === "tf") {
      addDetection("terraform", "Terraform", "infrastructure", path);
    }
    if (
      normalized.startsWith("k8s/") ||
      normalized.startsWith("kubernetes/") ||
      normalized.includes("/k8s/") ||
      normalized.includes("/kubernetes/")
    ) {
      addDetection("kubernetes", "Kubernetes", "orchestration", path);
    }
    if (basename === "chart.yaml") {
      addDetection("helm", "Helm", "orchestration", path);
    }
    if (
      basename === "prometheus.yml" ||
      basename === "prometheus.yaml" ||
      basename === "prometheus.config.yml"
    ) {
      addDetection("prometheus", "Prometheus", "observability", path);
    }
    if (basename.includes("datadog")) {
      addDetection("datadog", "Datadog", "observability", path);
    }
    if (basename.includes("sentry")) {
      addDetection("sentry", "Sentry", "observability", path);
    }
  }

  const manifestFilesRead: string[] = [];
  for (const manifest of manifests) {
    manifestFilesRead.push(manifest.path);
    const packageNames = packageNamesFromManifest(manifest);
    if (
      (manifest.path.endsWith("package.json") ||
        manifest.path.endsWith("pyproject.toml")) &&
      packageNames.length === 0 &&
      manifest.content.trim().length > 0
    ) {
      if (manifest.path.endsWith("package.json")) {
        try {
          JSON.parse(manifest.content);
        } catch (error) {
          if (error instanceof SyntaxError) unreadableManifests.push(manifest.path);
          else throw error;
        }
      }
    }

    for (const packageName of packageNames) {
      const normalizedName = packageName.toLowerCase();
      const framework = FRAMEWORKS[normalizedName];
      if (framework) {
        const [name, category] = framework;
        addDetection(`framework:${normalizedName}`, name, category, manifest.path);
      }
      const technology = TECHNOLOGIES[normalizedName];
      if (technology) {
        const [name, category] = technology;
        addDetection(`${category}:${normalizedName}`, name, category, manifest.path);
      }
    }
  }

  const technologies = [...detections.values()].sort(
    (left, right) =>
      left.category.localeCompare(right.category) || left.name.localeCompare(right.name),
  );

  return {
    technologies,
    packageManagers: inferPackageManagers(paths),
    filesConsidered: paths.length,
    manifestFilesRead,
    manifestFilesSkipped,
    unreadableManifests,
  };
}
