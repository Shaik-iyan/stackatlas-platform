const errorHandler=(err,req,res,next)=>{
    const statusCode=err.statusCode || 500;
    const message=process.env.NODE_ENV ==="production" ? (statusCode>=500 ?"internal server error" :err.message):err.message;
    console.log(err);
    res.status(statusCode).json({
        success:false,message
    });
};
export default errorHandler;