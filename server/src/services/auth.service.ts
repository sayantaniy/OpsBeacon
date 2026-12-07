import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { AppError } from "../errors/AppError.js";
import { hashPassword } from "../shared/password.js";
import type { RegisterInput } from "../validators/auth.validator.js";
import { signAccessToken } from "../config/jwt.js";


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
    
    if(!existingUser?.password_hash){
        throw new AppError(401,"Invalid Credentials")
    }

    const isPasswordValid=await bcrypt.compare(password,existingUser.password_hash)

    if(!isPasswordValid){
        throw new AppError(401,"Invalid Credentials")
    }

    
    const accessToken=signAccessToken({
        userId:existingUser.id,
        email:existingUser.email,
        role:existingUser.role
    })

    return {accessToken}

}