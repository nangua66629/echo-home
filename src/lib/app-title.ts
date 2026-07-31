// App title · echo-home · default changed
const KEY = 'echo-app-title';
const DEFAULT = 'Echo-Home';
export function getAppTitle(): string {
  if (typeof window === 'undefined') return DEFAULT;
  try {
    return localStorage.getItem(KEY) ?? DEFAULT;
  } catch {
    return DEFAULT;
  }
}
export function setAppTitle(title: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, trimmed);
    }
  } catch {}
}
export const APP_TITLE_DEFAULT = DEFAULT;
