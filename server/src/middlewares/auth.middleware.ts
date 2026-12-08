import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../config/jwt.js";

export function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
):void{
    const authHeader=req.headers.authorization

    if(!authHeader?.startsWith("Bearer ")){
        next(new AppError(401,"Unauthorized"))
        return
    }
    const token=authHeader.slice("Bearer ".length).trim()
    req.user=verifyAccessToken(token)

    
    next()
}