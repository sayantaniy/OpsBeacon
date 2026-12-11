import {Telegraf} from "telegraf";
import chalk from "chalk";
import { WELCOME } from "./constants.js";
import { registerHandlers } from "./handlers.js";

export async function initTelegramBot() {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const ownerId = process.env.TELEGRAM_OWNER_ID?.trim();

    const bot = new Telegraf(botToken!);
    registerHandlers(bot);
    await bot.telegram.sendMessage(ownerId!, WELCOME , {
        parse_mode: "Markdown",
    });

    bot.launch();
    console.log(chalk.greenBright("Telegram bot started successfully! Press Ctrl+C to stop."));

    await new Promise<void>((resolve) => {
        const shutdown=()=>{
            bot.stop("SIGINT");
            console.log(chalk.yellowBright("Telegram bot stopped."));
            resolve();
        };
        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);
    })
}