import { Router } from "express";
import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import {
  completeGitHubInstallation,
  createGitHubInstallUrl,
} from "../integrations/github/github-installation.service.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  getRepositoryScansForUser,
  listRepositoriesForUser,
  scanRepositoryForUser,
} from "../modules/repository-scanner/repository-scanner.service.js";

const router = Router();

function getUserId(req: Parameters<typeof authenticate>[0]): number {
  const userId = Number(req.user?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError(401, "Unauthorized");
  }
  return userId;
}

function getQueryString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function getRepositoryId(value: string | string[] | undefined): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 100) {
    throw new AppError(400, "Invalid repository ID.");
  }
  return value;
}

router.get("/install", authenticate, async (req, res, next) => {
  try {
    const url = await createGitHubInstallUrl(getUserId(req));
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
});

router.get("/callback", async (req, res, next) => {
  try {
    await completeGitHubInstallation({
      installationId: getQueryString(req.query.installation_id),
      setupAction: getQueryString(req.query.setup_action),
      state: getQueryString(req.query.state),
    });

    const redirectUrl = new URL("/repositories", env.clientUrl);
    redirectUrl.searchParams.set("github", "connected");
    res.redirect(redirectUrl.toString());
  } catch (error) {
    next(error);
  }
});

router.get("/repositories", authenticate, async (req, res, next) => {
  try {
    const data = await listRepositoriesForUser(getUserId(req));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/repositories/:repositoryId/scans",
  authenticate,
  async (req, res, next) => {
    try {
      const repositoryId = getRepositoryId(req.params.repositoryId);
      const data = await scanRepositoryForUser(repositoryId, getUserId(req));
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/repositories/:repositoryId/scans",
  authenticate,
  async (req, res, next) => {
    try {
      const repositoryId = getRepositoryId(req.params.repositoryId);
      const data = await getRepositoryScansForUser(repositoryId, getUserId(req));
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
