import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Exposes ONLY intentionally public Supabase client config (URL + anon key).
 * Allows Vercel deployments to use SUPABASE_URL / SUPABASE_ANON_KEY even if NEXT_PUBLIC_* wasn't set.
 */
export async function GET() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim() ||
    "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    "";

  return NextResponse.json({
    configured: Boolean(url && anonKey),
    url,
    anonKey,
  });
}
