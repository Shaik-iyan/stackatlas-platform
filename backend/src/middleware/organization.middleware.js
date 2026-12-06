import prisma from "../config/prisma.js";
const requireOrganizationRole=(...allowedRoles)=>{
    return async(req,res,next)=>{
        try{
            const {organizationId}=req.params;
            if(!organizationId){
                return res.status(400).json({message:"organization id is required",});
            }
            //find logeduser membership
            const membership=await prisma.organizationMember.findFirst({
                where:{userId:req.user.userId,organizationId,},
            });
            if(!membership){
                return res.status(403).json({message:"you are not a member of this organization",});
            }
            //checks user org role
            if(!allowedRoles.includes(membership.role)){
                return res.status(403).json({message:"you do not have permission to perform this action",});
            }
            req.organizationMembership=membership;
            next();
        }catch(error){
            console.error("organization authorization error:",error);
            return res.status(500).json({message:"internal server error",});
        }
    };
};
export default requireOrganizationRole;