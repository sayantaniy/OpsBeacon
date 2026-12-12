import { Telegraf } from "telegraf";
import { env } from "../config/env.js";
import { registerHandlers } from "./handlers.js";
import { setAlertPublisher, type ServiceAlert } from "./monitoring.js";

function formatAlert(alert: ServiceAlert): string {
  const provider = alert.provider ? ` (${alert.provider})` : "";
  const heading =
    alert.status === "healthy"
      ? "RECOVERED"
      : alert.status === "down"
        ? "SERVICE DOWN"
        : "SERVICE DEGRADED";
  const lines = [`${heading}: ${alert.service}${provider}`];

  if (alert.summary) {
    lines.push(alert.summary);
  }

  lines.push(`Updated: ${new Date(alert.observedAt).toLocaleString()}`);
  return lines.join("\n");
}

export async function initTelegramBot(): Promise<(() => void) | undefined> {
  const { botToken, ownerId } = env.telegram;
  if (!botToken || !ownerId) {
    return undefined;
  }

  const bot = new Telegraf(botToken);
  registerHandlers(bot, ownerId);
  bot.catch((error) => {
    console.error("Telegram update failed:", error);
  });

  setAlertPublisher(async (alert) => {
    await bot.telegram.sendMessage(ownerId, formatAlert(alert));
  });

  try {
    await bot.launch();
  } catch (error) {
    setAlertPublisher(undefined);
    throw error;
  }

  console.log("Telegram bot started.");

  return () => {
    setAlertPublisher(undefined);
    bot.stop();
    console.log("Telegram bot stopped.");
  };
}
