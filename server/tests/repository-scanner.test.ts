import assert from "node:assert/strict";
import test from "node:test";
import { scanRepositoryFiles } from "../src/modules/repository-scanner/scanner.js";

test("detects languages, package managers, frameworks, and databases from evidence", () => {
  const result = scanRepositoryFiles(
    [
      "src/index.ts",
      "package-lock.json",
      "package.json",
      "Dockerfile",
      ".github/workflows/ci.yml",
    ],
    [
      {
        path: "package.json",
        content: JSON.stringify({
          dependencies: { express: "^5", pg: "^8" },
        }),
      },
    ],
  );

  assert.deepEqual(result.packageManagers, ["npm"]);
  assert.equal(result.filesConsidered, 5);
  assert.deepEqual(
    result.technologies.map(({ name }) => name).sort(),
    ["Docker", "Express", "GitHub Actions", "PostgreSQL", "TypeScript"].sort(),
  );
  assert.ok(result.technologies.every(({ status }) => status === "detected"));
  assert.deepEqual(result.technologies.find(({ name }) => name === "Express")?.evidence, [
    "package.json",
  ]);
});

test("builds a project profile from package metadata and README purpose", () => {
  const result = scanRepositoryFiles(
    ["src/index.ts", "package.json", "README.md"],
    [
      {
        path: "package.json",
        content: JSON.stringify({
          name: "ops-dashboard",
          description: "A dashboard for monitoring deployments and infrastructure.",
          engines: { node: ">=20" },
          scripts: { dev: "next dev", build: "next build" },
          dependencies: { next: "16", react: "19", pg: "8", prisma: "7" },
          devDependencies: { typescript: "5" },
          keywords: ["deployment", "monitoring"],
        }),
      },
      {
        path: "README.md",
        content: "# Ops Dashboard\n\nA unified control room for software teams.",
      },
    ],
  );

  assert.equal(result.projectProfile.projectName, "ops-dashboard");
  assert.equal(result.projectProfile.projectKind, "Full-stack or web application");
  assert.deepEqual(result.projectProfile.runtime, ["Node.js >=20"]);
  assert.deepEqual(result.projectProfile.scripts, ["build", "dev"]);
  assert.deepEqual(result.projectProfile.directDependencies, ["next", "pg", "prisma", "react"]);
  assert.equal(result.projectProfile.intendedUse, "A dashboard for monitoring deployments and infrastructure.");
});

test("does not mistake commented Python requirements for dependencies", () => {
  const result = scanRepositoryFiles(
    ["requirements.txt"],
    [{ path: "requirements.txt", content: "# django\nflask==3.0\n" }],
  );

  assert.deepEqual(
    result.technologies.map(({ name }) => name),
    ["Flask"],
  );
});

test("reports malformed package manifests and does not invent fallback detections", () => {
  const invalidManifest = scanRepositoryFiles(
    ["package.json"],
    [{ path: "package.json", content: '{"dependencies":' }],
  );
  const emptyRepository = scanRepositoryFiles([], []);

  assert.deepEqual(invalidManifest.unreadableManifests, ["package.json"]);
  assert.deepEqual(invalidManifest.technologies, []);
  assert.deepEqual(emptyRepository.technologies, []);
});
