import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../config/jwt.js";
import { prisma } from "../config/db.js";

export async function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith("Bearer ")) {
            throw new AppError(401, "Unauthorized");
        }

        const token = authHeader.slice("Bearer ".length).trim();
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