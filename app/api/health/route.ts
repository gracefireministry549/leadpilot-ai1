import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Liveness check for deployments. Reports configuration presence and backend
 * reachability, never values. `supabaseReachable` is null when Supabase is not
 * configured (nothing to probe), true when /auth/v1/health answers, false when
 * the backend cannot be reached (paused/deleted project, DNS failure, outage).
 */
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseConfigured = Boolean(url && key);
  let supabaseReachable: boolean | null = null;
  if (supabaseConfigured) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${url!.replace(/\/+$/, '')}/auth/v1/health`, {
        headers: { apikey: key! },
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timer);
      supabaseReachable = res.ok;
    } catch {
      supabaseReachable = false;
    }
  }
  return NextResponse.json(
    { ok: true, supabaseConfigured, supabaseReachable },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
