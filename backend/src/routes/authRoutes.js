import express from "express";
import {signup,login} from "../controllers/authController.js";
import authMiddleware from "../middleware/auth.middleware.js";


const router =express.Router();
router.post("/login",login);
router.post("/signup",signup);

router.get("/me",authMiddleware,(req,res)=>{
    return res.status(200).json({message:"Authenticaction success",
        user:req.user,
    });
});
export default router;