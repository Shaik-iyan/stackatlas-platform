import "dotenv/config";

// Every variable the app cannot run without. The server refuses to start
// (instead of failing later with confusing 500s) if any of these is missing.
const requiredVariables = [
  "PORT",
  "CLIENT_URL",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
  "DATABASE_URL",
];

const missing = requiredVariables.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(
    `Missing environment variable(s): ${missing.join(", ")}`
  );
}

const env = {
  PORT: Number(process.env.PORT),
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_URL: process.env.CLIENT_URL,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  // Optional: number of reverse proxies in front of the app (e.g. 1 on
  // Render/Heroku/nginx). Needed so rate limiting sees the real client IP.
  TRUST_PROXY: process.env.TRUST_PROXY
    ? Number(process.env.TRUST_PROXY)
    : undefined,
};

if (!Number.isInteger(env.PORT) || env.PORT < 1 || env.PORT > 65535) {
  throw new Error("Invalid PORT configuration");
}

if (
  env.TRUST_PROXY !== undefined &&
  (!Number.isInteger(env.TRUST_PROXY) || env.TRUST_PROXY < 0)
) {
  throw new Error("Invalid TRUST_PROXY configuration (use a whole number)");
}

if (env.JWT_SECRET === env.JWT_REFRESH_SECRET) {
  throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be different");
}

if (env.JWT_REFRESH_SECRET.length < 32) {
  const message =
    "JWT_REFRESH_SECRET is shorter than 32 characters; use a long random value.";
  if (env.NODE_ENV === "production") {
    throw new Error(message);
  }
  console.warn(`Warning: ${message}`);
}

if (env.JWT_SECRET.length < 32) {
  const message =
    "JWT_SECRET is shorter than 32 characters; use a long random value.";
  if (env.NODE_ENV === "production") {
    throw new Error(message);
  }
  console.warn(`Warning: ${message}`);
}

export default env;
