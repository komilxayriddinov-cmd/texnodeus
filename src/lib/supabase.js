import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function mapRowToProduct(row) {
  return {
    id: row.id,
    category: row.category,
    brand: row.brand,
    image: row.image,
    price: Number(row.price),
    oldPrice: row.old_price ? Number(row.old_price) : null,
    rating: Number(row.rating || 4.9),
    reviews: Number(row.reviews || 1),
    badge: row.badge || "",
    warranty: row.warranty || { uz: "1 yil rasmiy kafolat", ru: "1 год официальной гарантии" },
    color: row.color || { uz: "Qora", ru: "Чёрный" },
    name: row.name,
    shortDesc: row.short_desc,
    specs: row.specs || [],
  };
}

export function mapProductToRow(p) {
  return {
    id: p.id,
    category: p.category,
    brand: p.brand,
    image: p.image,
    price: p.price,
    old_price: p.oldPrice || null,
    rating: p.rating || 4.9,
    reviews: p.reviews || 1,
    badge: p.badge || "",
    warranty: p.warranty,
    color: p.color,
    name: p.name,
    short_desc: p.shortDesc,
    specs: p.specs || [],
  };
}
