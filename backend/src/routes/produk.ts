import { Router, type Request, type Response } from "express";
import { cariProduk, semuaProduk } from "../produkStore.js";

export const produkRouter = Router();

produkRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await semuaProduk();
    res.json({ data });
  } catch (error) {
    console.error("Gagal membaca katalog produk:", error);
    res.status(500).json({ error: "Gagal mengambil data produk." });
  }
});

produkRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const data = await cariProduk(String(req.params.id ?? ""));
    if (!data) {
      res.status(404).json({ error: "Produk tidak ditemukan." });
      return;
    }
    res.json({ data });
  } catch (error) {
    console.error("Gagal membaca detail produk:", error);
    res.status(500).json({ error: "Gagal mengambil detail produk." });
  }
});
