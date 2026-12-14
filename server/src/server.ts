import "dotenv/config";
import app from "./app.js";
import { env } from "./config/env.js";
import { initTelegramBot } from "./telegram/index.js";

const unusedVariable = "test";

console.log("ESLint testing");

async function startServer() {
  const server = app.listen(env.port, () => {
    console.log(`Backend running on http://localhost:${env.port}`);
  });

  let stopTelegramBot: (() => void) | undefined;
  let isShuttingDown = false;

  const shutdown = () => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;
    stopTelegramBot?.();
    server.close((error) => {
      if (error) {
        console.error("Backend server failed to stop cleanly:", error);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  try {
    stopTelegramBot = await initTelegramBot();
    if (isShuttingDown) {
      stopTelegramBot?.();
    }
  } catch (error) {
    console.error("Telegram bot failed to start:", error);
  }
}

void startServer();
