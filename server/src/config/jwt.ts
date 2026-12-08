import {env} from "./env.js";
import { AppError } from "../errors/AppError.js";
import Jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

export type TokenPayload = {
    userId: string,
    email: string
};

export function signAccessToken(payload: TokenPayload): string {
    const options:SignOptions={
        expiresIn: env.jwtAccessExpiresIn as NonNullable<SignOptions["expiresIn"]>
    }

    return Jwt.sign(payload,env.jwtAccessSecret,options)

}

export function verifyAccessToken(token:string):TokenPayload{
    try {
        return Jwt.verify(token,env.jwtAccessSecret) as TokenPayload;
    } catch (error) {
        throw new AppError(401,"Invalid or expired Access Token")
    }
}