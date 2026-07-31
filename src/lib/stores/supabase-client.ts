// echo-home · Supabase client · supports both env vars AND localStorage config
//
// Priority: localStorage (echo-sb-url / echo-sb-key) > .env vars
// This lets users configure Supabase from the settings UI without redeploy.

export type SbRow = {
  id: string;
  collection: string;
  created_at: string;
  updated_at: string;
  data: Record<string, unknown>;
};

export interface SbResponse<T> {
  data: T | null;
  error: { message: string } | null;
}

export interface SbBuilder<T> extends PromiseLike<SbResponse<T>> {
  select(columns?: string): SbBuilder<T>;
  eq(column: string, value: unknown): SbBuilder<T>;
  neq(column: string, value: unknown): SbBuilder<T>;
  upsert(values: SbRow | SbRow[]): SbBuilder<T>;
  delete(): SbBuilder<T>;
}

export interface SbAuth {
  signInWithPassword(creds: {
    email: string;
    password: string;
  }): Promise<SbResponse<unknown>>;
  signInWithOtp(creds: { email: string }): Promise<SbResponse<unknown>>;
  signOut(): Promise<{ error: { message: string } | null }>;
  getUser(): Promise<{
    data: { user: { id: string; email?: string | null } | null };
    error: { message: string } | null;
  }>;
}

export interface SbClient {
  from(table: string): SbBuilder<SbRow[]>;
  auth: SbAuth;
}

export const STORE_TABLE = 'store_rows';
export const STORE_COLS = 'id, collection, created_at, updated_at, data';

// ── Config from localStorage (echo-home extension) ──────

const LS_URL_KEY = 'echo-sb-url';
const LS_KEY_KEY = 'echo-sb-key';

export function getSupabaseConfig(): { url: string; key: string } | null {
  // 1. Try localStorage (browser-side settings UI)
  if (typeof window !== 'undefined') {
    try {
      const url = localStorage.getItem(LS_URL_KEY)?.trim();
      const key = localStorage.getItem(LS_KEY_KEY)?.trim();
      if (url && key) return { url, key };
    } catch {}
  }
  // 2. Fallback to env vars (original kimi-room behaviour)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) return { url, key };
  return null;
}

export function setSupabaseConfig(url: string, key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LS_URL_KEY, url.trim());
    localStorage.setItem(LS_KEY_KEY, key.trim());
  } catch {}
}

export function clearSupabaseConfig(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LS_URL_KEY);
    localStorage.removeItem(LS_KEY_KEY);
  } catch {}
}

// ── Lazy client ──────────────────────────────────────────

let _client: SbClient | null = null;

export function resetSupabaseClient(): void {
  _client = null;
}

export async function getSupabase(): Promise<SbClient> {
  if (_client) return _client;
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error(
      'Supabase 未配置 · 在设置页填入 URL 和 Anon Key, 或设置环境变量 NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY',
    );
  }
  const { createClient } = await import('@supabase/supabase-js');
  _client = createClient(cfg.url, cfg.key) as unknown as SbClient;
  return _client;
}