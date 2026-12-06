import prisma from "../utils/prisma.js";
import bcrypt from "bcryptjs";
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