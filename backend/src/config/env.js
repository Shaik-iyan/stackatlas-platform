import "dotenv/config";
const requiredVariables=[
    "PORT","CLIENT_URL"
];
for(const variable of requiredVariables){
    if(!process.env[variable]){
        throw new Error(
            `Missig environmental variable: ${variable}`
        );
    }
}
const env={
    PORT:Number(process.env.PORT),
    NODE_ENV:process.env.NODE_ENV || "develpoment",
    CLIENT_URL:process.env.CLIENT_URL
};
if(!Number.isInteger(env.PORT) || env.PORT <1 || env.PORT >65535){
    throw new Error("invalid PORT configuration");
}
export default env;
