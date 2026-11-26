import { supabase } from "./supabaseClient";

export const fetchPublicReviews = () => supabase.from("reviews")
  .select("id, name, service, rating, comment, created_at")
  .eq("approved", true).order("created_at", { ascending: false });
export const fetchAdminReviews = () => supabase.from("reviews")
  .select("id, name, service, rating, comment, approved, created_at")
  .order("created_at", { ascending: false });
export const insertReview = (review) => supabase.from("reviews").insert([review]);
export const removeReview = (id) => supabase.from("reviews").delete().eq("id", id).select("id").maybeSingle();
