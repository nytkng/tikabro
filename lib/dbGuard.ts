// حارس القاعدة: كي تتخنق Supabase (20/12/2026: من 08:55 UTC كل طلب يستنى حتى 60 ثانية ويرجع 500)،
// الصفحة ما تستناش: كل طلب عندو مهلة، وبعد 3 فشلات متتابعة نوقفو الطلبات 20 ثانية في هاد الـ isolate
// (الصفحة تبان بحالة "ما كاينش بيانات" في ثانية، والقاعدة ترتاح باش ترجع). أي نجاح يرجّع العدّاد للصفر.
// خالص (بلا Next، بلا env) باش يتختبر وحدو.

export const READ_MS = 8000;   // GET/HEAD (= statement timeout تاع authenticated)
export const WRITE_MS = 10000; // POST/PATCH/DELETE: نعطيوها وقت أكثر
export const TRIP_AFTER = 3;   // فشلات متتابعة قبل ما نوقفو
export const OPEN_MS = 20000;  // مدة التوقف

export type Guard = { fails: number; openUntil: number };
export const newGuard = (): Guard => ({ fails: 0, openUntil: 0 });
const G: Guard = newGuard();

/** واش الطلبات موقوفة دركا؟ */
export function isOpen(g: Guard = G, now = Date.now()): boolean {
  return g.openUntil > now;
}

/** فشل "تاع خنقة": مهلة، شبكة، أو 5xx (PostgREST يرجّع 500 على statement timeout و 504 على الـ pool). 4xx ماشي خنقة. */
export function isChoke(status: number): boolean {
  return status === 0 || status >= 500;
}

export function record(ok: boolean, g: Guard = G, now = Date.now()): void {
  if (ok) { g.fails = 0; return; }
  g.fails++;
  if (g.fails >= TRIP_AFTER) { g.openUntil = now + OPEN_MS; g.fails = 0; }
}

export function timeoutFor(method?: string): number {
  const m = (method || "GET").toUpperCase();
  return m === "GET" || m === "HEAD" ? READ_MS : WRITE_MS;
}

/**
 * fetch مع مهلة وحارس. يرجّع Response، أو null إذا الحارس موقوف / المهلة فاتت / الشبكة طاحت.
 * ما يرمي حتى خطأ (قبل كان db() يرمي على خطأ الشبكة والصفحة كاملة تطيح 500).
 */
export async function guardedFetch(
  url: string,
  init: RequestInit = {},
  g: Guard = G,
  f: typeof fetch = fetch,
): Promise<Response | null> {
  if (isOpen(g)) return null;
  const ms = timeoutFor(init.method);
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  // إذا المستدعي عطا signal تاعو، نحترموه هو ثاني
  if (init.signal) {
    if (init.signal.aborted) ctl.abort();
    else init.signal.addEventListener("abort", () => ctl.abort(), { once: true });
  }
  try {
    const r = await f(url, { ...init, signal: ctl.signal });
    record(!isChoke(r.status), g);
    return r;
  } catch {
    record(false, g);
    return null;
  } finally {
    clearTimeout(t);
  }
}
