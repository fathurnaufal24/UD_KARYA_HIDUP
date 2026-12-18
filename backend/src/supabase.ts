import { createClient } from "@supabase/supabase-js";
import { config } from "./config.js";

const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const { supabaseUrl, secretKey, publishableKey } = config;

// Klien admin hanya di backend. Jangan gunakan klien ini untuk login pembeli.
export const db = supabaseUrl && secretKey && publishableKey
  ? createClient(supabaseUrl, secretKey, options)
  : null;

// Isolasi sesi tiap permintaan, termasuk saat Netlify memakai ulang proses.
export function buyerAuth() {
  return createClient(supabaseUrl, publishableKey, options).auth;
}

// PostgREST membatasi jumlah baris per respons.
export async function listRows<T>(table: string, order: string, ascending = true): Promise<T[]> {
  if (!db) throw new Error("Supabase belum diatur.");
  const result: T[] = [];
  for (;;) {
    const query = db.from(table).select("*", { count: "exact" }).order(order, { ascending });
    if (order !== "dibuat") query.order("dibuat", { ascending });
    const { data, error, count } = await query.order("id")
      .range(result.length, result.length + 499);
    if (error) throw error;
    result.push(...(data as T[]));
    if (!data.length || result.length >= (count ?? Infinity)) return result;
  }
}
