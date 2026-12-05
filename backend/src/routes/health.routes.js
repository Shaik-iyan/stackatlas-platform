import express from "express";
import prisma from "../config/prisma.js";
const router=express.Router();
router.get("/",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"stackAtlas api is healthy",
        data:{
            service:"stackatlas backend",
            version:"1.0.0",
            status:"Operational"
        }
    });
});
router.get("/database",async(req,res)=>{
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
        success:true,
        message:"PostgreSQL connected success",
        database:"stackatlas1",
        status:"Connected"
    });
});
export default router;