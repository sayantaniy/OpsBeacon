import {env} from "./env.js";
import { AppError } from "../errors/AppError.js";
import Jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

export type TokenPayload = {
    userId: string;
    email: string;
    tokenVersion: number;
};

export function signAccessToken(payload: TokenPayload): string {
    const options:SignOptions={
        expiresIn: env.jwtAccessExpiresIn as NonNullable<SignOptions["expiresIn"]>
    }

    return Jwt.sign(payload,env.jwtAccessSecret,options)

}

export function verifyAccessToken(token:string):TokenPayload{
    try {
        const payload = Jwt.verify(token, env.jwtAccessSecret);

        if (
            typeof payload !== "object" ||
            payload === null ||
            typeof payload.userId !== "string" ||
            typeof payload.email !== "string" ||
            typeof payload.tokenVersion !== "number" ||
            !Number.isSafeInteger(payload.tokenVersion) ||
            payload.tokenVersion < 0
        ) {
            throw new Error("Invalid access token payload");
        }

        return {
            userId: payload.userId,
            email: payload.email,
            tokenVersion: payload.tokenVersion,
        };
    } catch (error) {
        throw new AppError(401,"Invalid or expired Access Token")
    }
}