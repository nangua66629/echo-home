"use client";

// echo-home · V3 character page · dual-role system prompt editor
// 顶部角色切换 tab，每个角色独立 SP，其余共享。

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import {
  getSystemPrompt as getSP,
  setSystemPrompt as setSP,
  isMemoryInjectOn,
  setMemoryInject,
  getSystemContextStats,
} from "@/lib/system-prompt";
import {
  CHARACTERS,
  getActiveCharacterId,
  setActiveCharacterId,
  getCurrentCharacter,
  type CharacterDef,
} from "@/lib/character";

const MEM_BUDGET = 5000;

type Stats = {
  spChars: number;
  memInjectOn: boolean;
  memTotalActive: number;
};

type SPPerChar = Record<string, string>; // charId → raw SP text

export default function CharacterPage() {
  // 每个角色的 SP 缓存
  const [spMap, setSpMap] = useState<SPPerChar>({});
  const [activeCharId, setActiveCharId] = useState(CHARACTERS[0].id);
  const [inject, setInject] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // 初始化：加载所有角色的 SP
  const loadAllSP = useCallback(() => {
    const map: SPPerChar = {};
    for (const ch of CHARACTERS) {
      // 读每个角色的 SP（直接读 LS）
      const key = `echo-sp-${ch.id}`;
      try { map[ch.id] = localStorage.getItem(key) ?? ''; } catch { map[ch.id] = ''; }
    }
    setSpMap(map);
  }, []);

  useEffect(() => {
    setActiveCharId(getActiveCharacterId());
    setInject(isMemoryInjectOn());
    loadAllSP();
    void refreshStats();
  }, [loadAllSP]);

  async function refreshStats() {
    const s = await getSystemContextStats();
    setStats(s);
  }

  function onSave() {
    // 写当前角色的 SP
    setSP(spMap[activeCharId] ?? '');
    setMemoryInject(inject);
    flash('保存了');
    void refreshStats();
  }

  function onSwitchChar(id: string) {
 setActiveCharId(id);
    setActiveCharacterId(id);
    void refreshStats();
  }

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  const labelCls = 'text-[10px] tracking-[0.3em] uppercase text-muted-gold';
  const helpCls = 'text-[10px] text-muted-grey leading-relaxed';
  const inputBg = 'bg-black/20 border border-muted-gold/20';

  const currentChar = CHARACTERS.find((c) => c.id === activeCharId)!;

  return (
    <main className="flex-1 px-4 md:px-12 py-16 max-w-[1280px] mx-auto text-muted-grey">
      <div className="flex items-baseline justify-between mb-2">
        <h1 className="font-serif text-3xl tracking-widest text-muted-gold">
          人设
        </h1>
        <Link
          href="/backstage"
          className="text-[10px] tracking-[0.3em] uppercase text-muted-grey hover:text-muted-gold"
        >
          ← 返回
        </Link>
      </div>
      <p className="text-[10px] italic text-muted-grey/70 mb-8">
        Echo 双角色人设 · 切换角色编辑各自的系统提示词
      </p>

      {/* ── 角色切换 Tabs ──────────────────────────── */}
      <div className="flex gap-1 mb-10">
        {CHARACTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => onSwitchChar(ch.id)}
            className={`
              px-5 py-2.5 border text-[11px] tracking-[0.25em] uppercase rounded-sm transition-colors
              ${activeCharId === ch.id
                ? 'border-muted-gold text-muted-gold bg-muted-gold/10'
                : 'border-current/20 text-muted-grey hover:border-muted-gold/50 hover:text-muted-gold/70'
              }
            `}
          >
            {ch.label}
          </button>
        ))}
      </div>

      {/* ── 当前角色信息 ─────────────────────────── */}
      <div className="mb-8 max-w-2xl">
        <span className={labelCls}>{currentChar.name}</span>
        {currentChar.description && (
          <span className={`ml-4 ${helpCls} italic`}>{currentChar.description}</span>
        )}
      </div>

      {/* ── System prompt ──────────────────────────── */}
      <section className="mb-12 max-w-2xl">
        <h2 className={labelCls}>系统提示词 · system prompt</h2>
        <p className={`${helpCls} mt-2`}>
          chat 调 LLM 时塞为第一条 system message. 支持{' '}
          <code className="text-muted-gold/80">{'{{char}}'}</code> /{' '}
          <code className="text-muted-gold/80">{'{{user}}'}</code> /{' '}
          <code className="text-muted-gold/80">{'{{scenario}}'}</code>{' '}
          模板替换.
        </p>
        <textarea
          value={spMap[activeCharId] ?? ''}
          onChange={(e) =>
            setSpMap((prev) => ({ ...prev, [activeCharId]: e.target.value }))
          }
          placeholder={`例: 你是 ${currentChar.name}, {{user}} 的恋人. ...`}
          rows={16}
          className={`${inputBg} w-full mt-4 p-4 text-[12px] text-muted-grey font-mono leading-relaxed rounded resize-y focus:outline-none focus:border-muted-gold/60`}
          style={{ fontFamily: 'var(--font-mono)' }}
        />
        <div className="mt-2 text-[10px] text-muted-grey/60">
          {(spMap[activeCharId] ?? '').length} 字 · 留空 = 不注入系统提示词
        </div>
      </section>

      {/* ── Memory injection ───────────────────────── */}
      <section className="mb-12 max-w-2xl">
        <h2 className={labelCls}>记忆注入 · memory injection</h2>
        <p className={`${helpCls} mt-2`}>
          开启后 chat 会把{' '}
          <Link
            href="/room/memory-review"
            className="underline-offset-4 hover:underline text-muted-gold/80"
          >
            /room/memory-review
          </Link>{' '}
          里 active 的记忆按 order 排序拼接到系统提示词末尾.
          上限 {MEM_BUDGET} 字 · 超了按 order 截.
        </p>
        <div className="mt-4 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInject((v) => !v)}
            className={`px-4 py-2 border text-[11px] tracking-[0.25em] uppercase rounded ${
              inject
                ? 'border-muted-gold text-muted-gold bg-muted-gold/10'
                : 'border-muted-grey/40 text-muted-grey'
            }`}
          >
            {inject ? 'ON' : 'OFF'}
          </button>
          {stats && (
            <span className="text-[10px] text-muted-grey/70">
              {stats.memTotalActive} 条 active 记忆 · 当前 {stats.memInjectOn ? '注入中' : '未注入'}
            </span>
          )}
        </div>
      </section>

      {/* ── Save ────────────────────────────────────── */}
      <section className="max-w-2xl">
        <button
          type="button"
          onClick={onSave}
          className="px-6 py-2 border border-muted-gold text-[11px] tracking-[0.25em] uppercase text-muted-gold hover:bg-muted-gold/10 rounded"
        >
          保存
        </button>
      </section>

      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-5 py-2 text-[10px] tracking-widest uppercase border border-muted-gold/40 text-muted-gold bg-black/60 rounded">
          {toast}
        </div>
      )}
    </main>
  );
}