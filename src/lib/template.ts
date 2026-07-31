// V2 template substitution helper · rewritten for echo-home dual-character
// Char/scenario now delegates to character.ts (dual-role storage)
// userName stays here (shared across characters)

import {
  getCharName as _getCharName,
  setCharName as _setCharName,
  getScenario as _getScenario,
  setScenario as _setScenario,
  CHAR_NAME_DEFAULT,
} from '@/lib/character';

// ── User name (shared, not per-character) ───────────────

const KEY_USER_NAME = 'echo-user-name';
const DEFAULT_USER_NAME = '宝贝';

function readLS(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

function writeLS(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    const t = value.trim();
    if (!t) localStorage.removeItem(key);
    else localStorage.setItem(key, t);
  } catch {}
}

export function getUserName(): string {
  return readLS(KEY_USER_NAME, DEFAULT_USER_NAME);
}

export function setUserName(name: string): void {
  writeLS(KEY_USER_NAME, name);
}

// ── Re-exports from character.ts (backward compat) ──────

export { _getCharName as getCharName, _setCharName as setCharName, CHAR_NAME_DEFAULT };
export { _getScenario as getScenario, _setScenario as setScenario };

// ── Template substitution ───────────────────────────────
// {{char}} / {{char_name}} / {{char name}}  → getCharName()
// {{user}} / {{user_name}} / {{user name}}  → getUserName()
// {{scenario}}                              → getScenario()

export function tmpl(s: string, ctx?: Record<string, string>): string {
  return s.replace(/\{\{\s*([\w\s-]+?)\s*\}\}/g, (_, raw: string) => {
    const key = raw.toLowerCase().replace(/[\s_-]/g, '');
    if (ctx) {
      for (const k of Object.keys(ctx)) {
        if (k.toLowerCase().replace(/[\s_-]/g, '') === key) return ctx[k];
      }
    }
    if (key === 'char' || key === 'charname') return _getCharName();
    if (key === 'user' || key === 'username') return getUserName();
    if (key === 'scenario') return _getScenario();
    return '';
  });
}