import type { Telegraf } from "telegraf";

export function registerHandlers(bot:Telegraf) {
    bot.command("start", async (ctx) => {
        await ctx.replyWithMarkdown(
            "👋 *Welcome to OpsBeacon!* \n\nYour ops are now beac-on. 🚨\nMay your deploys be smooth and your alerts less dramatic than the group chat. 😄"
        );
    });
}