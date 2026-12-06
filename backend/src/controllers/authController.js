import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
export const signup =async(req,res)=>{
    try{
        const{name,email,password}=req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                message:"All fields are required",
            });
        }
        if(password.length<8){
            return res.status(400).json({
                message:"password must be at least 8 charecters",
            });
        }
        const existingUser=await prisma.user.findUnique({
            where:{email},
        });
        if(existingUser){return res.status(409).json({message:"email already registered",});
    }
    const passwordHash=await bcrypt.hash(password,12);
    const user=await prisma.user.create({
        data:{name,email,passwordHash,},select:{
            id:true,name:true,email:true,createdAt:true,
        },
    });
    return res.status(201).json({message:"User registred successfully",user,});
    }catch(error){
        console.error("Signup error",error);
        return res.status(500).json({message:"internal server error",});
    }
};
export const login =async(req,res)=>{
    try{
        const{email,password}=req.body;
        if(!email || !password){
            return res.status(400).json({message:"Email and password are required",});
        }
        const user=await prisma.user.findUnique({where:{email:email.trim().toLowerCase(),},});
        if(!user){return res.status(401).json({message:"invalid email or password",});}
        const isPasswordValid=await bcrypt.compare(password,user.passwordHash);
        if(!isPasswordValid){
            return res.status(401).json({
                message:"invalid email or password ",
            });
        }
        const token=jwt.sign({
            userId:user.id,email:user.email,
        },env.JWT_SECRET,{expiresIn:env.JWT_EXPIRES_IN,});
        return res.status(200).json({
            message:"login successful",token,user:{id:user.id,name:user.name,email:user.email,},
        });
    }catch(error){
        console.log("login error :",error);
        return res.status(500).json({
            message:"internal server error",
        });
    }
};