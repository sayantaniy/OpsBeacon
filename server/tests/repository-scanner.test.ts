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
