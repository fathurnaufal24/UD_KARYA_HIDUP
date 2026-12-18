import serverless from "serverless-http";
import { app } from "./app.js";
import { db } from "./supabase.js";
import { config } from "./config.js";

const serve = serverless(app);

export async function handleApi(event: { path: string }, context: object) {
  if (!db || config.adminPassword.length < 12 || (process.env.ADMIN_SECRET?.length ?? 0) < 32) {
    return { statusCode: 503, body: JSON.stringify({ error: "Periksa konfigurasi Supabase dan admin di Netlify." }) };
  }
  const path = event.path.replace(/^\/\.netlify\/functions\/api(\/|$)/, "/api/");
  return serve({ ...event, path }, context);
}
