import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/ads/AdSlot";
import AuditSources from "@/components/issues/AuditSources";
import JsonLd from "@/components/seo/JsonLd";
import { BY_ELECTION_2027 as d } from "@/data/by-election-2027";
import { formatPlenaryDate, kstToday } from "@/lib/plenary-schedule";

const BASE = "https://www.lawmake.kr";
const CANONICAL = `${BASE}${d.path}`;

// 날짜가 지나면 일정의 '지남' 표시만 바뀐다. 편집 데이터는 배포로 바뀐다.
export const revalidate = 21600;

export const metadata: Metadata = {
  title: d.title,
  description: d.description,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: d.title,
    description: d.description,
    url: CANONICAL,
    type: "article",
    publishedTime: d.publishedAt,
    modifiedTime: d.checkedAt,
  },
};

const card = "rounded-xl border border-(--color-border-primary) bg-(--color-bg-primary) p-4";

export default function ByElection2027Page() {
  const today = kstToday();
  const checked = formatPlenaryDate(d.checkedAt);

  return (
    <div className="google-anno-skip mx-auto max-w-4xl space-y-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: d.title,
          description: d.description,
          datePublished: d.publishedAt,
          dateModified: d.checkedAt,
          mainEntityOfPage: CANONICAL,
          publisher: { "@type": "Organization", name: "로메이크", url: BASE },
        }}
      />

      <header className="space-y-3">
        <p className="text-sm font-medium text-(--color-text-tertiary)">
          선관위 자료 확인 {checked}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">2027년 4월 7일 재·보궐선거</h1>
        <p className="text-base leading-relaxed text-(--color-text-secondary)">
          지금까지 확정된 선거구는{" "}
          <strong className="text-(--color-text-primary)">강릉시 국회의원을 포함해 5곳</strong>
          입니다. 사전투표는 4월 2일(금)과 3일(토), 본투표는 4월 7일(수)입니다. 2027년 2월 28일까지
          사유가 확정되는 선거구가 있으면 더 늘어날 수 있습니다.
        </p>
      </header>

      <section aria-labelledby="districts" className="space-y-4">
        <h2 id="districts" className="text-2xl font-bold">
          선거가 열리는 곳
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {d.districts.map((x) => (
            <li key={x.name} className={`${card} space-y-1`}>
              <p className="text-sm text-(--color-text-tertiary)">{x.region}</p>
              <h3 className="text-lg font-bold">
                {x.name} {x.office}
              </h3>
              <p className="text-sm text-(--color-text-secondary)">사유: {x.reason}</p>
              <p className="text-sm text-(--color-text-secondary)">
                예비후보 등록: {formatPlenaryDate(x.preRegistrationFrom)}부터
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gangneung" className="space-y-4">
        <h2 id="gangneung" className="text-2xl font-bold">
          강릉 국회의원 보궐선거 예비후보 {d.gangneung.length}명
        </h2>
        <p className="leading-relaxed text-(--color-text-secondary)">
          {checked} 선관위 명부에 있는 순서입니다. 예비후보는 정식 후보가 아니며, 정당 공천과 3월
          18~19일 후보자 등록을 거쳐 최종 후보가 정해집니다.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {d.gangneung.map((c) => (
            <li key={c.name} className={`${card} space-y-1`}>
              <h3 className="text-lg font-bold">
                {c.name}{" "}
                <span className="text-sm font-medium text-(--color-text-tertiary)">{c.party}</span>
              </h3>
              <p className="text-sm text-(--color-text-secondary)">{c.career}</p>
              <p className="text-xs text-(--color-text-tertiary)">
                등록 {formatPlenaryDate(c.registeredAt)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <AdSlot placement="weekly-issue-inline" />

      <section aria-labelledby="steps" className="space-y-4">
        <h2 id="steps" className="text-2xl font-bold">
          후보 등록·사전투표·본투표 일정
        </h2>
        <ol className="space-y-3">
          {d.steps.map((s) => {
            const past = (s.to ?? s.from) < today;
            return (
              <li key={s.label} className={card}>
                <p className="text-sm font-medium text-(--color-text-tertiary)">
                  {formatPlenaryDate(s.from)}
                  {s.to && ` ~ ${formatPlenaryDate(s.to).replace(/^\d+년 /, "")}`}
                  {past && " · 지남"}
                </p>
                <h3 className="font-bold">{s.label}</h3>
                <p className="text-sm text-(--color-text-secondary)">{s.detail}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="who" className="space-y-3">
        <h2 id="who" className="text-2xl font-bold">
          누가 투표하나요?
        </h2>
        <p className="leading-relaxed text-(--color-text-secondary)">
          선거가 열리는 선거구의 유권자만 투표합니다. 다른 지역에는 투표가 없고, 선거일은 공휴일이
          아닙니다. 대신 본투표 시간이 오후 8시까지로 전국 선거보다 2시간 깁니다.
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {[
            ["/elections/2026-06-03", "2026년 6·3 재보궐선거 결과"],
            ["/schedule/plenary", "국회 본회의 일정"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="text-(--color-primary) underline underline-offset-2">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <AuditSources sources={d.sources} />
      </section>
    </div>
  );
}
