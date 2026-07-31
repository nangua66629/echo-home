// V3 system prompt + memory injection · echo-home dual-character aware
// SP 存储委托给 character.ts（分角色 localStorage）
// Memory inject toggle 仍共享（所有角色共用记忆注入开关）

import { memoryStore } from '@/lib/stores';
import { tmpl } from '@/lib/template';
import { getSystemPrompt as _getSP, setSystemPrompt as _setSP } from '@/lib/character';

const INJECT_KEY = 'echo-memory-inject';
const MEM_BUDGET = 5000; // 字 cap on injected memory text

// ── SP 读写（委托） ──────────────────────────────────────

export function getSystemPrompt(): string {
  return _getSP();
}

export function setSystemPrompt(s: string): void {
  _setSP(s);
}

// ── Memory inject toggle ──────────────────────────────────

export function isMemoryInjectOn(): boolean {
  if (typeof localStorage === 'undefined') return true;
  return localStorage.getItem(INJECT_KEY) !== '0';
}

export function setMemoryInject(on: boolean): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(INJECT_KEY, on ? '1' : '0');
}

// ── Build system message ──────────────────────────────────

export type SystemMessageBundle = {
  text: string;
  spChars: number;
  memCount: number;
  memChars: number;
  memTotalActive: number;
};

export async function buildSystemMessage(): Promise<SystemMessageBundle> {
  const rawSP = getSystemPrompt();
  const sp = rawSP.trim() ? tmpl(rawSP) : '';
  const spChars = sp.length;

  let memText = '';
  let memCount = 0;
  let memChars = 0;
  let memTotalActive = 0;

  if (isMemoryInjectOn()) {
    const all = await memoryStore().list();
    const active = all
      .filter((m) => m.active !== false && (m.content?.length ?? 0) > 0)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    memTotalActive = active.length;

    const parts: string[] = [];
    for (const m of active) {
      const next = memChars + m.content.length + 2;
      if (next > MEM_BUDGET) break;
      parts.push(m.content);
      memCount++;
      memChars = next;
    }
    if (parts.length > 0) {
      memText = `\n\n## 背景记忆\n${parts.join('\n\n')}`;
    }
  }

  const text = sp + memText;
  return { text, spChars, memCount, memChars, memTotalActive };
}

// ── Character context helper ──────────────────────────────

export async function buildCharacterContext(
  extraInstruction?: string,
): Promise<string> {
  const sys = await buildSystemMessage();
  if (!extraInstruction) return sys.text;
  const trimmed = extraInstruction.trim();
  if (!trimmed) return sys.text;
  if (!sys.text) return trimmed;
  return `${sys.text}\n\n---\n\n${trimmed}`;
}

// ── Stats (no full text build) ───────────────────────────

export async function getSystemContextStats(): Promise<{
  spChars: number;
  memInjectOn: boolean;
  memTotalActive: number;
}> {
  const sp = getSystemPrompt();
  const memInjectOn = isMemoryInjectOn();
  let memTotalActive = 0;
  if (memInjectOn) {
    const all = await memoryStore().list();
    memTotalActive = all.filter(
      (m) => m.active !== false && (m.content?.length ?? 0) > 0,
    ).length;
  }
  return { spChars: sp.length, memInjectOn, memTotalActive };
}