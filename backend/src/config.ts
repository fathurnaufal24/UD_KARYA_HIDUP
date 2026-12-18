import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Bundle CommonJS di Netlify memakai variabel runtime, tanpa file .env.
const isFunction = typeof __dirname === "string" || !!process.env.NETLIFY;
export const BACKEND_ROOT = isFunction
  ? process.cwd()
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!isFunction) dotenv.config({ path: path.join(BACKEND_ROOT, ".env") });

const siteOrigins = [process.env.NEXT_PUBLIC_SITE_URL, process.env.URL, process.env.DEPLOY_PRIME_URL]
  .filter(Boolean)
  .join(",");

export const config = {
  supabaseUrl: process.env.SUPABASE_URL?.trim() || "",
  secretKey: process.env.SUPABASE_SECRET_KEY?.trim() || "",
  publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || "",
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendOrigins: (process.env.FRONTEND_ORIGIN || siteOrigins || "http://localhost:3000")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  geminiModel: (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim(),
  adminUsername: (process.env.ADMIN_USERNAME || "admin").trim(),
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  adminSecret: process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "",
  adminDataDir: process.env.ADMIN_DATA_DIR
    ? path.resolve(process.env.ADMIN_DATA_DIR)
    : path.join(BACKEND_ROOT, "data"),
  uploadsDir: process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : path.join(BACKEND_ROOT, "uploads"),
};
