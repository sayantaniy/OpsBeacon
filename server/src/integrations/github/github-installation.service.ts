import { createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";
import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../config/db.js";
import { getGitHubAppClient } from "./github.client.js";

const INSTALL_STATE_TTL_MS = 10 * 60 * 1000;

function hashState(state: string): string {
  return createHash("sha256").update(state).digest("hex");
}

export async function createGitHubInstallUrl(userId: number): Promise<string> {
  if (!/^[a-zA-Z0-9-]+$/.test(env.github.appSlug)) {
    throw new AppError(503, "GitHub App installation is not configured.");
  }

  const state = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INSTALL_STATE_TTL_MS);
  const stateHash = hashState(state);

  await prisma.$transaction([
    prisma.gitHubInstallState.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    }),
    prisma.gitHubInstallState.create({
      data: { stateHash, userId, expiresAt },
    }),
  ]);

  const installUrl = new URL(
    `https://github.com/apps/${encodeURIComponent(env.github.appSlug)}/installations/new`,
  );
  installUrl.searchParams.set("state", state);
  return installUrl.toString();
}

export async function completeGitHubInstallation(input: {
  installationId: string;
  setupAction: string;
  state: string;
}): Promise<void> {
  if (!/^\d{1,20}$/.test(input.installationId)) {
    throw new AppError(400, "Invalid GitHub installation ID.");
  }

  const installationId = Number(input.installationId);
  if (!Number.isSafeInteger(installationId) || installationId <= 0) {
    throw new AppError(400, "Invalid GitHub installation ID.");
  }

  if (input.setupAction !== "install" && input.setupAction !== "update") {
    throw new AppError(400, "GitHub installation was not completed.");
  }

  let stateRecord = null;
  if (!input.state) {
    throw new AppError(400, "GitHub installation state is invalid or expired.");
  }

  const stateHash = hashState(input.state);
  stateRecord = await prisma.gitHubInstallState.findUnique({
    where: { stateHash },
  });
  if (!stateRecord || stateRecord.expiresAt <= new Date()) {
    throw new AppError(400, "GitHub installation state is invalid or expired.");
  }

  let installationResponse;
  try {
    installationResponse = await getGitHubAppClient().rest.apps.getInstallation({
      installation_id: installationId,
    });
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 404) {
      throw new AppError(400, "The GitHub installation could not be found.");
    }
    throw new AppError(502, "GitHub could not verify the installation.");
  }
  const installation = installationResponse.data;
  if (String(installation.app_id) !== env.github.appId) {
    throw new AppError(403, "This installation does not belong to the configured GitHub App.");
  }

  const account = installation.account;
  const accountLogin = account
    ? "login" in account
      ? account.login
      : account.slug
    : undefined;
  const accountType = account && "type" in account ? account.type : "Organization";
  if (!accountLogin) {
    throw new AppError(400, "GitHub did not return an installation account.");
  }

  if (!stateRecord) {
    await prisma.gitHubInstallation.update({
      where: { installationId: input.installationId },
      data: {
        accountLogin,
        accountType: accountType ?? null,
      },
    });
    return;
  }

  await prisma.$transaction(async (transaction) => {
    const stateHash = hashState(input.state);
    const consumedState = await transaction.gitHubInstallState.deleteMany({
      where: {
        stateHash,
        userId: stateRecord.userId,
        expiresAt: { gt: new Date() },
      },
    });
    if (consumedState.count !== 1) {
      throw new AppError(400, "GitHub installation state has already been used.");
    }

    const existingInstallation = await transaction.gitHubInstallation.findUnique({
      where: { installationId: input.installationId },
      select: { userId: true },
    });
    if (existingInstallation && existingInstallation.userId !== stateRecord.userId) {
      throw new AppError(409, "This GitHub installation is already linked to another account.");
    }

    if (existingInstallation) {
      await transaction.gitHubInstallation.update({
        where: { installationId: input.installationId },
        data: {
          accountLogin,
          accountType: accountType ?? null,
        },
      });
    } else {
      await transaction.gitHubInstallation.create({
        data: {
          installationId: input.installationId,
          userId: stateRecord.userId,
          accountLogin,
          accountType: accountType ?? null,
        },
      });
    }
  });
}
