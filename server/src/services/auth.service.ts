import { prisma } from "../config/db.js";
import { hashPassword } from "../shared/password.js";
import bcrypt from "bcryptjs"
import { AppError } from "../errors/AppError.js";
import type { RegisterInput } from "../validators/auth.validator.js";

export async function registerUser(email:String,password:string):Promise<void>{

    if(!email || !password){
        throw new AppError(400,"Email or Password is not present.")
    }

    const normalizeEmail=email.toLowerCase().trim();

    const exsistingUser=await prisma.user.findUnique({
        where:{
            email:normalizeEmail
        },
    })

    if(exsistingUser){
        throw new AppError(409,"Email Already Present")
    }

    const passwordhash=await bcrypt.hash(password,10)

    const user = await prisma.user.create({
    data: {
      name: name,
      email: normalizeEmail,
      passwordhash,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };

}

