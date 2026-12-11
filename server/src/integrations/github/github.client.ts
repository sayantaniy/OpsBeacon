
import { readFileSync } from "node:fs";
import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";
import { env } from "../../config/env.js";

let privateKey: string | undefined;
let appOctokit: Octokit | undefined;
const installationClients = new Map<number, Octokit>();

function getPrivateKey(): string {
  if (!privateKey) {
    privateKey = readFileSync(env.github.privateKeyPath, "utf8");
  }

  return privateKey;
}

export function getGitHubAppClient(): Octokit {
  if (!appOctokit) {
    appOctokit = new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: env.github.appId,
        privateKey: getPrivateKey(),
      },
    });
  }

  return appOctokit;
}

export function getGitHubClient(installationId: number): Octokit {
  const cachedClient = installationClients.get(installationId);
  if (cachedClient) {
    return cachedClient;
  }

  const client = new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: env.github.appId,
      privateKey: getPrivateKey(),
      installationId,
    },
  });

  installationClients.set(installationId, client);
  return client;
}
