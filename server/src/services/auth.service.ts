import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { AppError } from "../errors/AppError.js";
import { hashPassword } from "../shared/password.js";
import type { RegisterInput } from "../validators/auth.validator.js";
import { signAccessToken } from "../config/jwt.js";
import {OAuth2Client} from 'google-auth-library'
import type { NextFunction, Request, Response } from "express";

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
    })

    return {accessToken}

}

function getGoogleClient(){
    const clientId=process.env.GOOGLE_CLIENT_ID;
    const clientSecret=process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri=process.env.GOOGLE_REDIRECT_URI;

    if(!clientId || !clientSecret || !redirectUri){
        throw new AppError(500,"Google OAuth Client is not configured properly.")
    }

    return new OAuth2Client({

        clientId,
        clientSecret,
        redirectUri

    })



}

export async function googleAuthStartHandler(
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const client = getGoogleClient();

        const url = client.generateAuthUrl({
            access_type: 'offline',
            prompt: 'consent',
            scope: ['openid', 'email', 'profile'],
        });

        res.redirect(url);
    } catch (error) {
        next(error);
    }
}



// Get user by particular id