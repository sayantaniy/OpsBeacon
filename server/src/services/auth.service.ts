import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { AppError } from "../errors/AppError.js";
import { hashPassword } from "../shared/password.js";
import type { RegisterInput } from "../validators/auth.validator.js";
import { signAccessToken } from "../config/jwt.js";
import {OAuth2Client} from 'google-auth-library'
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { randomBytes } from "node:crypto";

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
    return new OAuth2Client({
        clientId: env.google.clientId,
        clientSecret: env.google.clientSecret,
        redirectUri: env.google.redirectUri,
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

export async function googleAuthCallbackHandler(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    const code=req.query.code as string | undefined;

    if(!code){
        next(new AppError(400,"Authorization code is missing in the request."))
        return;
    }

    try{
        const client=getGoogleClient();

        const {tokens} = await client.getToken(code);

        if(!tokens.id_token){
            next(new AppError(400,"ID Token is missing in the response from Google."))
            return;
        }

        //vertify krega id token and read the user info from it
        const ticket=await client.verifyIdToken({
            idToken:tokens.id_token,
            audience:env.google.clientId as string
        })

        const payload=ticket.getPayload();

        const email=payload?.email;
        const emailVerified=payload?.email_verified;

        if(!email || !emailVerified){
            next(new AppError(400,"Email is not verified by Google."))
            return;
        }

        const normalizedEmail=email.toLowerCase().trim();

        let user=await prisma.user.findUnique({
            where:{
                email:normalizedEmail
            }
        })
        
        if(!user){
            // Create new user
            const randomPassword=randomBytes(16).toString('hex');
            const passwordHash=await hashPassword(randomPassword);

            user=await prisma.user.create({
                data:{
                    email:normalizedEmail,
                    passwordHash,
                    isEmailVerified:true,
                    twoFactorEnabled:false,
                }
            })

            const accessToken = signAccessToken({
                userId: String(user.id),
                email: user.email,
            });

            // const refreshToken

            
        } else{
            if(!user.isEmailVerified){
                
                await prisma.user.update({
                    where: { id: user.id },
                    data: { isEmailVerified: true },
                });
            }
        }
        



    } catch (error) {
        next(error)
    }
}



// Get user by particular id