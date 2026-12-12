import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import {
    ACCESS_TOKEN_COOKIE_NAME,
    readAccessTokenCookie,
    verifyAccessToken,
} from "../config/jwt.js";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";

const clientOrigin = new URL(env.clientUrl).origin;
const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export async function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader?.startsWith("Bearer ")
            ? authHeader.slice("Bearer ".length).trim()
            : undefined;
        const cookieToken = readAccessTokenCookie(req.headers.cookie);
        const token = bearerToken || cookieToken;

        if (!token) {
            throw new AppError(401, "Unauthorized");
        }

        if (
            !bearerToken &&
            cookieToken &&
            !safeMethods.has(req.method) &&
            req.get("origin") !== clientOrigin
        ) {
            throw new AppError(403, "Invalid request origin.");
        }

        const payload = verifyAccessToken(token);
        const userId = Number(payload.userId);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            throw new AppError(401, "Invalid or expired Access Token");
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { tokenVersion: true },
        });

        if (!user || user.tokenVersion !== payload.tokenVersion) {
            throw new AppError(401, "Invalid or expired Access Token");
        }

        req.user = payload;
        next();
    } catch (error) {
        next(error);
    }
}