import type { Schedule } from "@/types";

/** 회의 날짜는 한국 날짜라 오늘도 KST로 계산한다 */
export function kstToday(now = Date.now()): string {
  return new Date(now + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function formatPlenaryDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const wd = "일월화수목금토"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}년 ${m}월 ${d}일(${wd})`;
}

/** 국회 원문 안건을 줄 단위로 나눈다. 원문의 깨진 가운뎃점(middot;)과 안내 문구(※)는 정리한다 */
export function agendaItems(agenda: string | null | undefined): string[] {
  return (agenda ?? "")
    .replace(/&?middot;/g, "·")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("※"));
}

export function splitPlenary(schedules: Schedule[], today: string) {
  const key = (s: Schedule) => `${s.meetingDate} ${s.meetingTime}`;
  const plenary = schedules.filter((s) => s.type === "plenary");
  return {
    upcoming: plenary
      .filter((s) => s.meetingDate >= today)
      .sort((a, b) => key(a).localeCompare(key(b))),
    past: plenary.filter((s) => s.meetingDate < today).sort((a, b) => key(b).localeCompare(key(a))),
  };
}

export function groupByMonth(schedules: Schedule[]): [string, Schedule[]][] {
  const m = new Map<string, Schedule[]>();
  for (const s of schedules) {
    const k = s.meetingDate.slice(0, 7);
    m.set(k, [...(m.get(k) ?? []), s]);
  }
  return [...m];
}
