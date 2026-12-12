import "dotenv/config";
import { resolve } from "node:path";

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5001),
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  jwtAccessSecret: requiredEnv("JWT_ACCESS_SECRET"),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",

  google: {
    clientId: requiredEnv("GOOGLE_CLIENT_ID"),
    clientSecret: requiredEnv("GOOGLE_CLIENT_SECRET"),
    redirectUri: requiredEnv("GOOGLE_REDIRECT_URI"),
  },

  github: {
    appId: requiredEnv("GITHUB_APP_ID"),
    installationId: Number(
      requiredEnv("GITHUB_INSTALLATION_ID"),
    ),
    privateKeyPath: resolve(
      process.cwd(),
      requiredEnv("GITHUB_PRIVATE_KEY_PATH"),
    ),
  },
  githubOAuth: {
    clientId: process.env.GITHUB_OAUTH_CLIENT_ID?.trim(),
    redirectUri: process.env.GITHUB_OAUTH_REDIRECT_URI?.trim(),
    clientSecret: process.env.GITHUB_OAUTH_CLIENT_SECRET?.trim(),
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN?.trim(),
    ownerId: process.env.TELEGRAM_OWNER_ID?.trim(),
  },
};

if (!Number.isSafeInteger(env.port) || env.port <= 0) {
  throw new Error("PORT must be a valid positive integer.");
}

if (
  !Number.isSafeInteger(env.github.installationId) ||
  env.github.installationId <= 0
) {
  throw new Error("GITHUB_INSTALLATION_ID must be a positive integer.");
}

if (Boolean(env.telegram.botToken) !== Boolean(env.telegram.ownerId)) {
  throw new Error(
    "TELEGRAM_BOT_TOKEN and TELEGRAM_OWNER_ID must be configured together.",
  );
}

if (env.telegram.ownerId && !/^\d+$/.test(env.telegram.ownerId)) {
  throw new Error("TELEGRAM_OWNER_ID must be a numeric Telegram user ID.");
}
