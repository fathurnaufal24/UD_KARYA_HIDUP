import cors from "cors";
import express from "express";
import dns from "node:dns";
import { db } from "./supabase.js";
import { config } from "./config.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { chatRouter } from "./routes/chat.js";
import { produkRouter } from "./routes/produk.js";
import { galeriRouter } from "./routes/galeri.js";

// Prioritaskan IPv4 agar fetch ke API eksternal tidak timeout di jaringan tanpa rute IPv6.
dns.setDefaultResultOrder("ipv4first");

export const app = express();
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || config.frontendOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS`));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));

if (!db) app.use("/uploads", express.static(config.uploadsDir));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ud-karya-hidup-backend", storage: db ? "supabase" : "local" });
});

app.use("/api/auth", authRouter);
app.use("/api/produk", produkRouter);
app.use("/api", galeriRouter);
app.use("/api/chat", chatRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan." });
});
