import type { IncomingMessage, ServerResponse } from "node:http";
import { app } from "./app.js";
import { db } from "./supabase.js";
import { config } from "./config.js";

export function handleApi(req: IncomingMessage, res: ServerResponse) {
  if (!db || config.adminPassword.length < 12 || (process.env.ADMIN_SECRET?.length ?? 0) < 32) {
    res.writeHead(503, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ error: "Periksa konfigurasi Supabase dan admin di Vercel." }));
    return;
  }
  app(req, res);
}
