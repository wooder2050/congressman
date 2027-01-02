import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/ads/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import AuditSources from "@/components/issues/AuditSources";
import { BUDGET_2027, type BudgetStepStatus } from "@/data/budget-2027";

const BASE = "https://www.lawmake.kr";
const d = BUDGET_2027;
const CANONICAL = `${BASE}${d.path}`;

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
    modifiedTime: d.updatedAt,
  },
};

function formatDate(iso: string): string {
  const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
  const wd = ["일", "월", "화", "수", "목", "금", "토"][
    new Date(Date.UTC(y, m - 1, day)).getUTCDay()
  ];
  return `${y}년 ${m}월 ${day}일(${wd})`;
}

/** 조 원 단위 증감 표기 */
function formatDelta(v: number): string {
  // 보고서가 △0.0으로 적은 분야는 -0 — 반올림하면 0이지만 감액이다
  if (v === 0) return Object.is(v, -0) ? "−0.0" : "0.0";
  return `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
}

const STEP_STYLE: Record<BudgetStepStatus, { dot: string; label: string }> = {
  done: { dot: "bg-(--color-text-tertiary)", label: "완료" },
  current: { dot: "bg-(--color-primary)", label: "지금" },
  upcoming: {
    dot: "border-2 border-(--color-border-primary) bg-(--color-bg-primary)",
    label: "예정",
  },
  conditional: {
    dot: "border-2 border-dashed border-(--color-border-primary) bg-(--color-bg-primary)",
    label: "조건부",
  },
};

export default function Budget2027Page() {
  const maxField = Math.max(...d.fields.map((f) => f.final2027));

  return (
    <div className="google-anno-skip mx-auto max-w-4xl space-y-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: d.title,
          description: d.description,
          datePublished: d.publishedAt,
          dateModified: d.updatedAt,
          mainEntityOfPage: CANONICAL,
          publisher: { "@type": "Organization", name: "로메이크", url: BASE },
        }}
      />

      <header className="space-y-3">
        <p className="text-sm font-medium text-(--color-text-tertiary)">
          2027년도 예산 · 원문 확인 {formatDate(d.checkedAt)}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">2027년 예산 825조 원 확정</h1>
        <p className="text-base leading-relaxed text-(--color-text-secondary)">
          2027년도 예산이 2026년 12월 2일 국회 본회의에서 총지출{" "}
          <strong className="text-(--color-text-primary)">{d.final2027}조 원</strong>으로
          확정됐습니다. 정부안({d.total2027}조 원)보다 4조 1천억 원 늘었고, 2026년 본예산(
          {d.total2026}조 원)보다는 {d.finalGrowth}% 많습니다. 분야별 금액과 주요 사업이 국회에서
          어떻게 바뀌었는지 정부안과 나란히 정리했습니다.
        </p>
        <nav aria-label="페이지 안 바로가기">
          <ul className="flex flex-wrap gap-2 text-sm">
            {[
              ["#fields", "분야별 확정 금액"],
              ["#projects", "주요 사업"],
              ["#steps", "심사 과정"],
              ["#about", "출처"],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className="inline-flex min-h-10 items-center rounded-full border border-(--color-border-primary) px-3 font-medium text-(--color-text-primary) no-underline hover:bg-(--color-bg-secondary)"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id="fields" aria-labelledby="fields-title" className="scroll-mt-32 space-y-3">
        <h2 id="fields-title" className="text-2xl font-bold">
          12대 분야별 금액
        </h2>
        <p className="text-sm text-(--color-text-secondary)">
          단위는 조 원입니다. 증감은 국회가 정부안에서 늘리거나 줄인 금액입니다.
        </p>
        <div className="overflow-x-auto rounded-xl border border-(--color-border-primary)">
          <table className="w-full text-sm">
            <thead className="bg-(--color-bg-secondary) text-left text-xs text-(--color-text-tertiary)">
              <tr>
                <th className="px-2 py-2 font-medium sm:px-3">분야</th>
                <th className="px-2 py-2 text-right font-medium sm:px-3">
                  2026
                  <span className="block text-[11px] font-normal">본예산</span>
                </th>
                <th className="px-2 py-2 text-right font-medium sm:px-3">
                  2027
                  <span className="block text-[11px] font-normal">정부안</span>
                </th>
                <th className="px-2 py-2 text-right font-medium sm:px-3">
                  2027
                  <span className="block text-[11px] font-normal">확정</span>
                </th>
                <th className="px-2 py-2 text-right font-medium sm:px-3">증감</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border-primary)">
              {d.fields.map((f) => (
                <tr key={f.name}>
                  <td className="px-2 py-2 sm:px-3">
                    <span className="font-medium text-(--color-text-primary)">{f.name}</span>
                    <span
                      aria-hidden="true"
                      className="mt-1 block h-1.5 rounded-full bg-(--color-primary) opacity-60"
                      style={{ width: `${Math.max(4, (f.final2027 / maxField) * 100)}%` }}
                    />
                  </td>
                  <td className="px-2 py-2 text-right text-(--color-text-secondary) tabular-nums sm:px-3">
                    {f.y2026.toFixed(1)}
                  </td>
                  <td className="px-2 py-2 text-right text-(--color-text-secondary) tabular-nums sm:px-3">
                    {f.y2027.toFixed(1)}
                  </td>
                  <td className="px-2 py-2 text-right font-bold tabular-nums sm:px-3">
                    {f.final2027.toFixed(1)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums sm:px-3">
                    {formatDelta(f.delta)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-(--color-text-tertiary)">
          분야 간 중복(R&D 등)이 있어 분야별 합계는 총지출과 정확히 같지 않습니다. 정부는 통계
          정합성을 위해 군인연금기금을 보건·복지·고용에서 국방 분야로 옮기고 국방 지출을 총지출
          기준으로 바꿔 표기했습니다. 증감은 보고서 표기값이며, 반올림 때문에 두 금액의 차이와 0.1조
          원 다를 수 있습니다. 출처: 국회예산정책처 「2027년도 예산안 심의결과」(2026.12).
        </p>
      </section>

      {/* 일정·분야 요약을 마친 뒤 사업 카드 앞(링크·표와 떨어진 자리) */}
      <AdSlot placement="budget-hub-main" />

      <section id="projects" aria-labelledby="projects-title" className="scroll-mt-32 space-y-4">
        <h2 id="projects-title" className="text-2xl font-bold">
          눈여겨볼 사업
        </h2>
        <p className="text-sm text-(--color-text-secondary)">
          생활과 가깝거나 국정감사에서 쟁점이 된 사업을 골랐습니다. 정부안과 국회 확정액을 함께
          적었고, 지원 대상·신청 방법은 소관 부처 공고로 정해집니다.
        </p>
        <div className="space-y-4">
          {d.projects.map((p) => (
            <article
              key={p.id}
              id={p.id}
              className="scroll-mt-32 rounded-xl border border-(--color-border-primary) bg-(--color-bg-primary) p-5"
            >
              <p className="text-xs font-medium text-(--color-text-tertiary)">{p.stage}</p>
              <h3 className="mt-1 text-lg font-bold text-(--color-text-primary)">{p.name}</h3>
              <p className="mt-1 text-sm text-(--color-text-secondary)">{p.summary}</p>
              <p className="mt-3 text-base font-extrabold text-(--color-text-primary)">
                {p.amount}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-secondary)">{p.body}</p>
              {p.auditLink && (
                <Link
                  href={p.auditLink.href}
                  className="mt-3 inline-flex min-h-10 items-center rounded-full border border-(--color-border-primary) px-3 text-sm font-medium text-(--color-text-primary) no-underline hover:bg-(--color-bg-secondary)"
                >
                  {p.auditLink.label} →
                </Link>
              )}
              <AuditSources sources={p.sources} />
            </article>
          ))}
        </div>
      </section>

      <section id="steps" aria-labelledby="steps-title" className="scroll-mt-32 space-y-4">
        <h2 id="steps-title" className="text-2xl font-bold">
          국회 심사는 이렇게 진행됐습니다
        </h2>
        <ol className="space-y-3">
          {d.steps.map((step) => {
            const st = STEP_STYLE[step.status];
            return (
              <li
                key={step.label}
                className={`flex gap-3 rounded-xl border p-4 ${
                  step.status === "current"
                    ? "border-(--color-primary) bg-(--color-bg-secondary)"
                    : "border-(--color-border-primary) bg-(--color-bg-primary)"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${st.dot}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-(--color-text-primary)">
                    {step.date ? `${formatDate(step.date)} · ` : ""}
                    {step.label}
                    <span className="ml-2 text-xs font-medium text-(--color-text-tertiary)">
                      {st.label}
                    </span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-(--color-text-secondary)">
                    {step.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-(--color-text-tertiary)">
          절차 설명은{" "}
          <Link href="/guide/budget" className="underline">
            국가 예산과 국회의 역할
          </Link>{" "}
          가이드에서 더 자세히 볼 수 있습니다.
        </p>
      </section>

      <section id="about" aria-labelledby="about-title" className="scroll-mt-32 space-y-3">
        <h2 id="about-title" className="text-xl font-bold">
          이 페이지에 대해
        </h2>
        <p className="text-sm leading-relaxed text-(--color-text-secondary)">
          정부 발표 자료, 국회예산정책처 심의결과 보고서, 법령 원문을 직접 확인해 정리했습니다.
          정부안 금액을 지우지 않고 국회 확정 금액을 나란히 적었습니다. 원문에서 확정액을 찾지 못한
          항목은 정부안이라고 밝혔습니다.
        </p>
        <AuditSources sources={d.sources} />
        <p className="text-sm">
          <Link href="/issues/audit-2026" className="underline">
            2026 국정감사 일정·쟁점 보기
          </Link>
        </p>
      </section>
    </div>
  );
}
