import type { Telegraf } from "telegraf";
import { WELCOME } from "./constants.js";
import {
  findServiceSnapshots,
  getServiceSnapshots,
  type ServiceSnapshot,
} from "./monitoring.js";

function formatSnapshot(snapshot: ServiceSnapshot): string {
  const indicator = {
    healthy: "HEALTHY",
    degraded: "DEGRADED",
    down: "DOWN",
    unknown: "UNKNOWN",
  }[snapshot.status];
  const provider = snapshot.provider ? ` (${snapshot.provider})` : "";
  const lines = [`${indicator} — ${snapshot.service}${provider}`];

  if (snapshot.summary) {
    lines.push(snapshot.summary);
  }

  if (snapshot.metrics && Object.keys(snapshot.metrics).length > 0) {
    lines.push(
      ...Object.entries(snapshot.metrics).map(
        ([name, value]) => `${name}: ${value}`,
      ),
    );
  }

  if (snapshot.observedAt) {
    lines.push(`Updated: ${new Date(snapshot.observedAt).toLocaleString()}`);
  }

  return lines.join("\n");
}

function formatStatus(query: string): string {
  const snapshots = findServiceSnapshots(query);

  if (snapshots.length === 0) {
    const knownServices = getServiceSnapshots()
      .map((snapshot) => snapshot.service)
      .join(", ");
    return knownServices
      ? `I don't have a matching service snapshot. Available services: ${knownServices}.`
      : "No service telemetry has been reported yet. Connect a service and publish its latest status before asking for a performance report.";
  }

  const healthyCount = snapshots.filter(
    (snapshot) => snapshot.status === "healthy",
  ).length;
  const title =
    snapshots.length > 1
      ? `Latest status: ${healthyCount}/${snapshots.length} services healthy`
      : "Latest service status";

  return `${title}\n\n${snapshots.map(formatSnapshot).join("\n\n")}`;
}

export function registerHandlers(bot: Telegraf, ownerId: string): void {
  bot.use(async (ctx, next) => {
    if (ctx.chat?.type !== "private") {
      return;
    }

    if (String(ctx.from?.id) !== ownerId) {
      await ctx.reply("This OpsBeacon bot is private.");
      return;
    }

    await next();
  });

  bot.command("start", async (ctx) => {
    await ctx.reply(WELCOME);
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      [
        "Available commands:",
        "/status — overall status of reported services",
        "/status <service> — status for a provider or service, e.g. /status AWS",
        "/help — show this help",
        "",
        "You can also ask a plain-language question, such as “How is the database performing?”",
      ].join("\n"),
    );
  });

  bot.command("status", async (ctx) => {
    const query = ctx.message.text.replace(/^\/status(?:@\w+)?/i, "").trim();
    await ctx.reply(formatStatus(query));
  });

  bot.on("text", async (ctx) => {
    const text = ctx.message.text.trim();

    if (/^(?:start|hi|hello|hey)[!.?]*$/i.test(text)) {
      await ctx.reply(WELCOME);
      return;
    }

    if (text.startsWith("/")) {
      return;
    }

    await ctx.reply(formatStatus(text));
  });
}
