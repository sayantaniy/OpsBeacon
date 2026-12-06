import { Router } from "express";
import { registerUser } from "../services/auth.service.js";

const authRouter = Router();

authRouter.post("/register",async(req,res,next)=>{
    try {
        const {email,password}=req.body;

        //not writing service logic here
        //service logic->servicefile
        await registerUser();

        res.status(201).json({
            service:true,
            message:"Registration successfull.Please Login to continue."
        })

    } catch (error) {
        next(error)
    }
});