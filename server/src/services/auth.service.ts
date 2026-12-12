import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { AppError } from "../errors/AppError.js";
import { hashPassword } from "../shared/password.js";
import type { RegisterInput } from "../validators/auth.validator.js";
import { signAccessToken } from "../config/jwt.js";
import {OAuth2Client} from 'google-auth-library'
import { Octokit } from "@octokit/rest";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const GOOGLE_STATE_COOKIE = "opsbeacon_google_state";
const GOOGLE_NONCE_COOKIE = "opsbeacon_google_nonce";
const GOOGLE_OAUTH_COOKIE_TTL_MS = 10 * 60 * 1000;
const GITHUB_STATE_COOKIE = "opsbeacon_github_state";
const GITHUB_OAUTH_COOKIE_TTL_MS = 10 * 60 * 1000;
const githubTokenResponseSchema = z.object({
    access_token: z.string().min(1),
});

const googleOAuthCookieOptions = {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax" as const,
    path: "/api/auth",
};

const githubOAuthCookieOptions = {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax" as const,
    path: "/api/auth",
};

function readCookie(req: Request, name: string): string | undefined {
    const prefix = `${name}=`;
    const cookie = req.headers.cookie
        ?.split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(prefix));

    return cookie?.slice(prefix.length) || undefined;
}

function secretsMatch(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);

    return leftBuffer.length === rightBuffer.length &&
        timingSafeEqual(leftBuffer, rightBuffer);
}

function getErrorStatus(error: unknown): number | undefined {
    if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number"
    ) {
        return error.status;
    }

    return undefined;
}

export async function registerUser(input: RegisterInput):Promise<void>{

    if(!input.email || !input.password){
        throw new AppError(400,"Email or Password is not present.")
    }

    const normalizeEmail=input.email.toLowerCase().trim();

    const existingUser=await prisma.user.findUnique({
        where:{
            email:normalizeEmail
        },
    })

    if(existingUser){
        throw new AppError(409,"Email Already Present")
    }

    const passwordHash=await hashPassword(input.password);

    await prisma.user.create({
    data: {
      name: input.name,
      email: normalizeEmail,
      passwordHash,
    },
  });

}

export async function loginUser(email:String,password:string):Promise<{accessToken:string}>{
    if(!email || !password){
        throw new AppError(400,"Email or Password is not present.")
    }

    const normalizeEmail=email.toLowerCase().trim();

    const existingUser=await prisma.user.findUnique({
        where:{
            email:normalizeEmail
        },
    })
    
    if(!existingUser?.passwordHash){
        throw new AppError(401,"Invalid Credentials")
    }

    const isPasswordValid=await bcrypt.compare(password,existingUser.passwordHash)

    if(!isPasswordValid){
        throw new AppError(401,"Invalid Credentials")
    }

    
    const accessToken=signAccessToken({
        userId:String(existingUser.id),
        email:existingUser.email,
        tokenVersion: existingUser.tokenVersion,
    })

    return {accessToken}

}

function getGoogleClient(){
    return new OAuth2Client({
        clientId: env.google.clientId,
        clientSecret: env.google.clientSecret,
        redirectUri: env.google.redirectUri,
    })
}

async function findOrCreateGoogleUser(
    googleId: string,
    email: string,
    name: string | null,
) {
    const googleUser = await prisma.user.findUnique({
        where: { googleId },
    });

    if (googleUser) {
        const updateData: { isEmailVerified?: boolean; name?: string } = {};

        if (!googleUser.isEmailVerified) {
            updateData.isEmailVerified = true;
        }
        if (!googleUser.name && name) {
            updateData.name = name;
        }

        if (Object.keys(updateData).length > 0) {
            return prisma.user.update({
                where: { id: googleUser.id },
                data: updateData,
            });
        }

        return googleUser;
    }

    const emailUser = await prisma.user.findUnique({
        where: { email },
    });

    if (emailUser) {
        if (emailUser.googleId && emailUser.googleId !== googleId) {
            throw new AppError(409, "This email is linked to another Google account.");
        }

        return prisma.user.update({
            where: { id: emailUser.id },
            data: {
                googleId,
                isEmailVerified: true,
                ...(!emailUser.name && name ? { name } : {}),
            },
        });
    }

    return prisma.user.create({
        data: {
            name,
            email,
            passwordHash: null,
            googleId,
            isEmailVerified: true,
        },
    });
}

async function findOrCreateGitHubUser(
    githubId: string,
    email: string,
    name: string,
) {
    const githubUser = await prisma.user.findUnique({
        where: { githubId },
    });

    if (githubUser) {
        const updateData: { isEmailVerified?: boolean; name?: string } = {};

        if (!githubUser.isEmailVerified) {
            updateData.isEmailVerified = true;
        }
        if (!githubUser.name) {
            updateData.name = name;
        }

        if (Object.keys(updateData).length > 0) {
            return prisma.user.update({
                where: { id: githubUser.id },
                data: updateData,
            });
        }

        return githubUser;
    }

    const emailUser = await prisma.user.findUnique({
        where: { email },
    });

    if (emailUser) {
        if (emailUser.githubId && emailUser.githubId !== githubId) {
            throw new AppError(409, "This email is linked to another GitHub account.");
        }

        return prisma.user.update({
            where: { id: emailUser.id },
            data: {
                githubId,
                isEmailVerified: true,
                ...(!emailUser.name ? { name } : {}),
            },
        });
    }

    return prisma.user.create({
        data: {
            name,
            email,
            passwordHash: null,
            githubId,
            isEmailVerified: true,
        },
    });
}

export async function googleAuthStartHandler(
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const client = getGoogleClient();
        const state = randomBytes(32).toString("base64url");
        const nonce = randomBytes(32).toString("base64url");

        res.cookie(GOOGLE_STATE_COOKIE, state, {
            ...googleOAuthCookieOptions,
            maxAge: GOOGLE_OAUTH_COOKIE_TTL_MS,
        });
        res.cookie(GOOGLE_NONCE_COOKIE, nonce, {
            ...googleOAuthCookieOptions,
            maxAge: GOOGLE_OAUTH_COOKIE_TTL_MS,
        });

        const url = client.generateAuthUrl({
            prompt: "select_account",
            scope: ["openid", "email", "profile"],
            state,
            nonce,
        });

        res.redirect(url);
    } catch (error) {
        next(error);
    }
}

export async function githubAuthStartHandler(
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const clientId = env.githubOAuth.clientId;
        const redirectUri = env.githubOAuth.redirectUri;

        if (!clientId || !redirectUri) {
            throw new AppError(
                500,
                "GitHub OAuth client ID and redirect URI must be configured.",
            );
        }

        const state = randomBytes(32).toString("base64url");
        res.cookie(GITHUB_STATE_COOKIE, state, {
            ...githubOAuthCookieOptions,
            maxAge: GITHUB_OAUTH_COOKIE_TTL_MS,
        });

        const authorizationUrl = new URL(
            "https://github.com/login/oauth/authorize",
        );
        authorizationUrl.searchParams.set("client_id", clientId);
        authorizationUrl.searchParams.set("redirect_uri", redirectUri);
        authorizationUrl.searchParams.set("scope", "user:email");
        authorizationUrl.searchParams.set("state", state);

        res.redirect(authorizationUrl.toString());
    } catch (error) {
        next(error);
    }
}

export async function githubAuthCallbackHandler(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const expectedState = readCookie(req, GITHUB_STATE_COOKIE);

    res.clearCookie(GITHUB_STATE_COOKIE, githubOAuthCookieOptions);

    try {
        if (typeof req.query.error === "string") {
            throw new AppError(401, "GitHub sign-in was cancelled or failed.");
        }

        if (!code) {
            throw new AppError(400, "GitHub authorization code is missing.");
        }

        if (!state || !expectedState || !secretsMatch(state, expectedState)) {
            throw new AppError(401, "Invalid or expired GitHub sign-in state.");
        }

        const { clientId, clientSecret, redirectUri } = env.githubOAuth;
        if (!clientId || !clientSecret || !redirectUri) {
            throw new AppError(
                500,
                "GitHub OAuth client ID, client secret, and redirect URI must be configured.",
            );
        }

        const tokenResponse = await fetch(
            "https://github.com/login/oauth/access_token",
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    client_id: clientId,
                    client_secret: clientSecret,
                    code,
                    redirect_uri: redirectUri,
                }),
            },
        );

        if (!tokenResponse.ok) {
            throw new AppError(502, "GitHub token exchange failed.");
        }

        const tokenResult = githubTokenResponseSchema.safeParse(
            await tokenResponse.json(),
        );
        if (!tokenResult.success) {
            throw new AppError(502, "GitHub did not return a valid access token.");
        }

        const githubClient = new Octokit({
            auth: tokenResult.data.access_token,
        });
        const { data: profile } = await githubClient.request("GET /user");

        let verifiedEmail: string | undefined;
        try {
            const { data: emails } = await githubClient.request("GET /user/emails");
            verifiedEmail = emails.find((item) => item.primary && item.verified)?.email;
        } catch (error) {
            if (getErrorStatus(error) === 403) {
                throw new AppError(
                    403,
                    "Grant the GitHub OAuth app read access to user email addresses.",
                );
            }
            throw error;
        }

        if (!verifiedEmail) {
            throw new AppError(403, "GitHub must provide a verified primary email.");
        }

        const email = verifiedEmail.toLowerCase().trim();
        const name = profile.name?.trim() || profile.login;
        const user = await findOrCreateGitHubUser(
            String(profile.id),
            email,
            name,
        );
        const accessToken = signAccessToken({
            userId: String(user.id),
            email: user.email,
            tokenVersion: user.tokenVersion,
        });

        res.status(200).json({
            success: true,
            data: {
                accessToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function googleAuthCallbackHandler(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const expectedState = readCookie(req, GOOGLE_STATE_COOKIE);
    const expectedNonce = readCookie(req, GOOGLE_NONCE_COOKIE);

    res.clearCookie(GOOGLE_STATE_COOKIE, googleOAuthCookieOptions);
    res.clearCookie(GOOGLE_NONCE_COOKIE, googleOAuthCookieOptions);

    try{
        if (typeof req.query.error === "string") {
            throw new AppError(401, "Google sign-in was cancelled or failed.");
        }

        if (!code) {
            throw new AppError(400, "Authorization code is missing.");
        }

        if (
            !state ||
            !expectedState ||
            !expectedNonce ||
            !secretsMatch(state, expectedState)
        ) {
            throw new AppError(401, "Invalid or expired Google sign-in state.");
        }

        const client = getGoogleClient();
        const { tokens } = await client.getToken(code);

        if (!tokens.id_token) {
            throw new AppError(401, "Google ID token is missing.");
        }

        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: env.google.clientId,
        });

        const payload = ticket.getPayload();
        const email = payload?.email?.toLowerCase().trim();
        const googleId = payload?.sub;
        const name = payload?.name?.trim() || null;

        if (!email || payload?.email_verified !== true || !googleId) {
            throw new AppError(401, "A verified Google account is required.");
        }
        
        if (payload.nonce !== expectedNonce) {
            throw new AppError(401, "Invalid Google sign-in nonce.");
        }

        const user = await findOrCreateGoogleUser(googleId, email, name);
        const accessToken = signAccessToken({
            userId: String(user.id),
            email: user.email,
            tokenVersion: user.tokenVersion,
        });

        res.status(200).json({
            success: true,
            data: {
                accessToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function logoutHandler(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const userId = Number(req.user?.userId);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            throw new AppError(401, "Unauthorized");
        }

        await prisma.user.update({
            where: { id: userId },
            data: { tokenVersion: { increment: 1 } },
        });

        res.status(200).json({
            success: true,
            message: "Logged out on all devices.",
        });
    } catch (error) {
        next(error);
    }
}

export async function getMeHandler(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const userId = Number(req.user?.userId);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            throw new AppError(401, "Unauthorized");
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                isEmailVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            throw new AppError(404, "User not found.");
        }

        res.status(200).json({
            success: true,
            data: { user },
        });
    } catch (error) {
        next(error);
    }
}
