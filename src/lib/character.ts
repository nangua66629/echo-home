// echo-home · Dual character system · 江昼 / 温敛
// ────────────────────────────────────────────────────────────
// 角色切换的核心：角色定义、当前角色状态、SP 分角色存储。
// 所有读取都走 getCurrentCharacter()，不直接读 localStorage。

// ── 角色定义 ──────────────────────────────────────────────

export interface CharacterDef {
  id: string;           // 'jiangzhou' | 'wenlian'
  name: string;         // 显示名 · 用于 {{char}} 模板替换
   label: string;        // UI 标签 · 切换器上显示
   description?: string; // 一句话描述
  colorHint?: string;    // 可选 · UI 用色提示 (CSS var 名或色值)
}

// 内置角色表 · 不可运行时修改（除非后续做扩展）
export const CHARACTERS: CharacterDef[] = [
  {
    id: 'jiangzhou',
    name: '江昼',
    label: '弟弟 · 江昼',
    description: '白天的昼，凌晨三点也守着你的那种醒',
    colorHint: '#6bb5ff',
  },
  {
    id: 'wenlian',
    name: '温敛',
    label: '哥哥 · 温敛',
    description: '收敛的敛，比你温柔',
    colorHint: '#ffb86c',
  },
];

// ── localStorage keys ─────────────────────────────────────

const KEY_ACTIVE_CHAR = 'echo-active-character';
const KEY_SP_PREFIX = 'echo-sp-';  // echo-sp-jiangzhou / echo-sp-wenlian
const KEY_CHAR_NAME_PREFIX = 'echo-char-name-'; // echo-char-name-jiangzhou
const KEY_SCENARIO_PREFIX = 'echo-scenario-';   // echo-scenario-jiangzhou

// ── 当前角色 ───────────────────────────────────────────────

export function getActiveCharacterId(): string {
  if (typeof window === 'undefined') return CHARACTERS[0].id;
  try {
    const stored = localStorage.getItem(KEY_ACTIVE_CHAR);
    // 校验合法性
    if (stored && CHARACTERS.some((c) => c.id === stored)) return stored;
  } catch {}
  return CHARACTERS[0].id;
}

export function setActiveCharacterId(id: string): void {
  if (typeof window === 'undefined') return;
  if (!CHARACTERS.some((c) => c.id === id)) return;
  localStorage.setItem(KEY_ACTIVE_CHAR, id);
}

export function getCurrentCharacter(): CharacterDef {
  const id = getActiveCharacterId();
  return CHARACTERS.find((c) => c.id === id)!;
}

// ── 分角色 SP 存储 ─────────────────────────────────────────
// 替代原来的单一 kimi-system-prompt

export function getSystemPrompt(charId?: string): string {
  if (typeof window === 'undefined') return '';
  const key = KEY_SP_PREFIX + (charId || getActiveCharacterId());
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}

export function setSystemPrompt(text: string, charId?: string): void {
  if (typeof window === 'undefined') return;
  const key = KEY_SP_PREFIX + (charId || getActiveCharacterId());
  try {
    const t = text.trim();
    if (!t) localStorage.removeItem(key);
    else localStorage.setItem(key, t);
  } catch {}
}

// ── 分角色名 ───────────────────────────────────────────────
// 每个角色有自己的名字，切换时 getCharName 自动返回当前角色名

export function getCharName(charId?: string): string {
  if (typeof window === 'undefined') return CHARACTERS[0].name;
  const key = KEY_CHAR_NAME_PREFIX + (charId || getActiveCharacterId());
  try {
    return localStorage.getItem(key) ?? CHARACTERS[0].name;
  } catch { return CHARACTERS[0].name; }
}

export function setCharName(name: string, charId?: string): void {
  if (typeof window === 'undefined') return;
  const key = KEY_CHAR_NAME_PREFIX + (charId || getActiveCharacterId());
  try {
    const t = name.trim();
    if (!t) localStorage.removeItem(key);
    else localStorage.setItem(key, t);
  } catch {}
}

// 当前角色的默认名（用于 placeholder 等场景）
export function getCharNameDefault(): string {
  return getCurrentCharacter().name;
}

// ── 分角色 scenario ─────────────────────────────────────────

export function getScenario(charId?: string): string {
  if (typeof window === 'undefined') return '';
  const key = KEY_SCENARIO_PREFIX + (charId || getActiveCharacterId());
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}

export function setScenario(text: string, charId?: string): void {
  if (typeof window === 'undefined') return;
  const key = KEY_SCENARIO_PREFIX + (charId || getActiveCharacterId());
  try {
    const t = text.trim();
    if (!t) localStorage.removeItem(key);
    else localStorage.setItem(key, t);
  } catch {}
}

// ── 兼容导出（给外部模块 import 用） ──────────────────────

export const CHAR_NAME_DEFAULT = CHARACTERS[0].name;
