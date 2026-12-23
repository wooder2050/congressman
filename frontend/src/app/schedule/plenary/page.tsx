import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/ads/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import { getSchedules } from "@/lib/api";
import {
  agendaItems,
  formatPlenaryDate,
  groupByMonth,
  kstToday,
  splitPlenary,
} from "@/lib/plenary-schedule";
import type { Schedule } from "@/types";

const TERM_ID = 22;
const CANONICAL = "https://www.lawmake.kr/schedule/plenary";
const AGENDA_PREVIEW = 5;

// 일정은 매일 동기화된다. '다음 본회의'가 날짜를 넘겨 낡지 않게 1시간마다 다시 만든다.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const [y, m] = kstToday().split("-").map(Number);
  const title = `국회 본회의 일정 — ${y}년 ${m}월 날짜·시간·안건`;
  const description = `다음 국회 본회의가 언제 열리는지, ${y}년 ${m}월 본회의 날짜와 시간, 상정 안건을 확인하세요. 지난 본회의에서 다룬 안건도 월별로 정리했습니다.`;
  return {
    title,
    description,
    alternates: { canonical: CANONICAL },
    openGraph: { title, description, url: CANONICAL },
  };
}

function Agenda({ schedule }: { schedule: Schedule }) {
  const items = agendaItems(schedule.agenda);
  if (items.length === 0) {
    return <p className="text-sm text-(--color-text-tertiary)">안건이 아직 공개되지 않았습니다.</p>;
  }
  const rest = items.slice(AGENDA_PREVIEW);
  return (
    <div className="space-y-2 text-sm leading-relaxed text-(--color-text-secondary)">
      <ul className="space-y-1">
        {items.slice(0, AGENDA_PREVIEW).map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer font-medium text-(--color-primary)">
            나머지 안건 {rest.length}줄 보기
          </summary>
          <ul className="mt-2 space-y-1">
            {rest.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Meeting({ schedule, next = false }: { schedule: Schedule; next?: boolean }) {
  return (
    <li
      className={`space-y-2 rounded-xl border p-4 ${
        next
          ? "border-(--color-primary) bg-(--color-bg-secondary)"
          : "border-(--color-border-primary) bg-(--color-bg-primary)"
      }`}
    >
      <h3 className="text-base font-bold">
        <time dateTime={schedule.meetingDate}>{formatPlenaryDate(schedule.meetingDate)}</time>
        {schedule.meetingTime && ` ${schedule.meetingTime}`}
      </h3>
      <p className="text-xs text-(--color-text-tertiary)">
        {schedule.session} {schedule.degree} 본회의
      </p>
      <Agenda schedule={schedule} />
    </li>
  );
}

export default async function PlenarySchedulePage() {
  const { schedules } = await getSchedules({ termId: TERM_ID, type: "plenary", limit: 50 });
  const { upcoming, past } = splitPlenary(schedules, kstToday());
  const months = groupByMonth(past).slice(0, 6);

  return (
    <div className="google-anno-skip mx-auto max-w-4xl space-y-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "국회 일정",
              item: "https://www.lawmake.kr/schedule",
            },
            { "@type": "ListItem", position: 2, name: "본회의 일정", item: CANONICAL },
          ],
        }}
      />
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight">국회 본회의 일정</h1>
        <p className="text-base leading-relaxed text-(--color-text-secondary)">
          {upcoming[0] ? (
            <>
              다음 본회의는{" "}
              <strong className="text-(--color-text-primary)">
                {formatPlenaryDate(upcoming[0].meetingDate)}
                {upcoming[0].meetingTime && ` ${upcoming[0].meetingTime}`}
              </strong>
              에 열릴 예정입니다. 여야 협의에 따라 날짜와 안건이 바뀔 수 있습니다.
            </>
          ) : (
            "현재 국회에 공개된 다음 본회의 일정이 없습니다. 새 일정이 공개되면 이 페이지에 표시됩니다."
          )}
        </p>
      </header>

      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming" className="space-y-4">
          <h2 id="upcoming" className="text-2xl font-bold">
            다가오는 본회의
          </h2>
          <ul className="space-y-3">
            {upcoming.map((s, i) => (
              <Meeting key={s.id} schedule={s} next={i === 0} />
            ))}
          </ul>
        </section>
      )}

      {months.map(([month, list], i) => (
        <section key={month} aria-labelledby={`m-${month}`} className="space-y-4">
          <h2 id={`m-${month}`} className="text-2xl font-bold">
            {Number(month.slice(0, 4))}년 {Number(month.slice(5))}월 지난 일정 ({list.length}건)
          </h2>
          <ul className="space-y-3">
            {list.map((s) => (
              <Meeting key={s.id} schedule={s} />
            ))}
          </ul>
          {i === 0 && <AdSlot placement="schedule-list" />}
        </section>
      ))}

      <section aria-labelledby="when" className="space-y-3">
        <h2 id="when" className="text-2xl font-bold">
          본회의는 언제 열리나요?
        </h2>
        <p className="leading-relaxed text-(--color-text-secondary)">
          9월 1일부터는 최대 100일 동안 정기회가 열립니다. 그 밖의 기간에는 임시회가 열려야 본회의를
          할 수 있습니다. 국회법은 2·3·4·5·6월 1일과 8월 16일에 임시회를 열도록 정하고 있고, 1월을
          비롯한 나머지 시기에는 대통령이나 재적의원 4분의 1 이상이 요구하면 열립니다.
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {[
            ["/schedule", "위원회까지 전체 국회 일정"],
            ["/votes", "본회의 표결 결과"],
            ["/glossary/임시국회", "임시국회와 정기국회 차이"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="text-(--color-primary) underline underline-offset-2">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-(--color-text-tertiary)">
          자료: 국회가 공개한 본회의 의사일정. 매일 갱신합니다.
        </p>
      </section>
    </div>
  );
}
