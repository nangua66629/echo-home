// echo-home · V2 store entry-point · runtime-switchable adapter
//
// Supports switching between IndexedDB and Supabase at runtime
// via the settings page. The adapter is re-selected on each call
// to getAdapter() (with a brief cache that's invalidated on switch).

import { idbAdapter } from './idb-adapter';
import { supabaseAdapter } from './supabase-adapter';
import type { AdapterBundle } from './types';

const ADAPTER_KEY = 'echo-adapter'; // 'idb' | 'supabase'

type AdapterType = 'idb' | 'supabase';

export function getAdapterType(): AdapterType {
 if (typeof window === 'undefined') return 'idb';
 try {
 const stored = localStorage.getItem(ADAPTER_KEY);
 if (stored === 'supabase') return 'supabase';
 } catch {}
 return 'idb';
}

export function setAdapterType(type: AdapterType): void {
 if (typeof window === 'undefined') return;
 localStorage.setItem(ADAPTER_KEY, type);
 // Invalidate cached adapter so next call picks up the new one
 _bundle = null;
}

const ADAPTERS: Record<AdapterType, AdapterBundle> = {
 idb: idbAdapter,
 supabase: supabaseAdapter,
};

let _bundle: AdapterBundle | null = null;
let _bundleType: AdapterType | null = null;

export function getAdapter(): AdapterBundle {
 const type = getAdapterType();
 if (_bundle && _bundleType === type) return _bundle;
 _bundle = ADAPTERS[type];
 _bundleType = type;
 return _bundle;
}

// Convenience hooks
export const keepsakeStore = () => getAdapter().keepsake;
export const pieceStore = () => getAdapter().piece;
export const bookStore = () => getAdapter().book;
export const conceptStore = () => getAdapter().concept;
export const memoStore = () => getAdapter().memo;
export const calendarStore = () => getAdapter().calendar;
export const memoryStore = () => getAdapter().memory;
export const chatStore = () => getAdapter().chat;
export const trackStore = () => getAdapter().track;
export const activeStateStore = () => getAdapter().activeState;
export const sleepStore = () => getAdapter().sleep;
export const blobStore = () => getAdapter().blob;

export type {
 ActiveStateEntry,
 AdapterBundle,
 BlobEntry,
 BookEntry,
 CalendarEvent,
 ChatEntry,
 ConceptEntry,
 Filter,
 MemoEntry,
 MemoryEntry,
 PieceEntry,
 SleepEntry,
 StoreContract,
 StoreEntry,
 KeepsakeEntry,
 TrackEntry,
} from './types';