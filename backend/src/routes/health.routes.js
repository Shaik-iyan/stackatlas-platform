import express from "express";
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
export default router;