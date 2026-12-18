import cors from "cors";
import express from "express";
import dns from "node:dns";
import fs from "node:fs";
import { config } from "./config.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { chatRouter } from "./routes/chat.js";
import { produkRouter } from "./routes/produk.js";

// Prioritaskan IPv4 agar fetch ke API eksternal tidak timeout di jaringan tanpa rute IPv6.
dns.setDefaultResultOrder("ipv4first");

const app = express();
app.set("trust proxy", 1);

fs.mkdirSync(config.uploadsDir, { recursive: true });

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

app.use("/uploads", express.static(config.uploadsDir));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ud-karya-hidup-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/produk", produkRouter);
app.use("/api/chat", chatRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan." });
});

app.listen(config.port, () => {
  console.log(`Backend UD Karya Hidup berjalan di http://localhost:${config.port}`);
});
