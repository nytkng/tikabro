// فكرة 022 «سجلي مثبوت»: كل ملف CSV ذهبي يخرج من HADAF تتسجل بصمتو (sha256 تاع البايتات كاملين) في record_exports.
// أي واحد يقدر يحط الملف في /verify/record: المتصفح يحسب البصمة محليا (الملف ما يطلعش)، ويسقسي /api/verify/record واش HADAF هي اللي صدّراتو.
// حرف واحد يتبدّل = بصمة أخرى = "تبدّل بعد التصدير". ما نخزنو حتى محتوى، غير البصمة + الوقت + عدد السطور.
// دوال نقية (Web Crypto) تخدم في الـ Worker، في المتصفح وفي node --test.

export const HASH_RE = /^[0-9a-f]{64}$/;

/** sha256 hex تاع نص (UTF-8) ولا بايتات */
export async function sha256Hex(data: string | ArrayBuffer | Uint8Array): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data instanceof Uint8Array ? data : new Uint8Array(data);
  const d = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, "0")).join("");
}

/** البصمة من query (?h=) — حروف صغيرة، 64 خانة hex، وإلا null */
export function cleanHash(raw: string | null | undefined): string | null {
  const h = (raw ?? "").trim().toLowerCase();
  return HASH_RE.test(h) ? h : null;
}

export type RecordSummary = { rows: number; right: number; wrong: number; open: number; first: string | null; last: string | null };

/**
 * ملخص الملف من العمود result (right / wrong / open) و kickoff_utc. يقرا CSV كيما RFC 4180 (خانات بين "" فيها فواصل وسطور).
 * إذا الرأس ماشي تاع HADAF يرجع null (ما نخترعو والو).
 */
export function summarizeRecord(text: string): RecordSummary | null {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!rows.length) return null;
  const head = rows[0];
  const iRes = head.indexOf("result"), iKo = head.indexOf("kickoff_utc");
  if (head[0] !== "match_id" || iRes < 0 || iKo < 0) return null;
  const s: RecordSummary = { rows: 0, right: 0, wrong: 0, open: 0, first: null, last: null };
  for (const r of rows.slice(1)) {
    if (r.length === 1 && r[0] === "") continue;
    s.rows++;
    const res = r[iRes];
    if (res === "right") s.right++; else if (res === "wrong") s.wrong++; else s.open++;
    const ko = r[iKo] || "";
    if (/^\d{4}-\d{2}-\d{2}/.test(ko)) {
      const d = ko.slice(0, 10);
      if (!s.first || d < s.first) s.first = d;
      if (!s.last || d > s.last) s.last = d;
    }
  }
  return s;
}

/** قارئ CSV صغير (RFC 4180): "" = " داخل خانة، فواصل وسطور داخل "" ما يقطعوش */
export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); out.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); out.push(row); }
  return out;
}

/** السطر اللي يتسجل في record_exports (بلا محتوى الملف) */
export const exportRow = (playerId: string, sha256: string, rows: number) => ({ sha256, player_id: playerId, rows });
