import type { HistRow, LiveOut } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";

// helper อ่าน JSON แบบกัน stream ถูกอ่านซ้ำ
async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.clone().json() as Promise<T>;   // <— สำคัญ
}

export function formatTodayThai(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const bangkok = new Date(utc + 7 * 3600000);
  const y = bangkok.getFullYear();
  const m = String(bangkok.getMonth() + 1).padStart(2, "0");
  const d = String(bangkok.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function getLive(): Promise<LiveOut> {
  return fetchJSON<LiveOut>(`${API_BASE}/api/v2/live`);
}

export async function getReadings(date: string): Promise<HistRow[]> {
  const j = await fetchJSON<{ date: string; data: HistRow[] }>(
    `${API_BASE}/api/v2/readings?date=${date}`
  );
  return j.data ?? [];
}
