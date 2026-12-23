import type { Metadata } from "next";
import CongressWrapper from "@/common/CongressWrapper";
import PageIntro from "@/components/ui/page-intro";
import RelatedEditorial from "@/components/ui/related-editorial";
import ScheduleListInner from "@/components/schedules/ScheduleListInner";
import { ScheduleListSkeleton } from "@/components/skeletons/ScheduleSkeleton";
import { getFirstSchedules } from "@/lib/api";

export const metadata: Metadata = {
  title: "국회 일정 — 오늘 본회의·상임위 의사일정 한눈에",
  description:
    "오늘 국회 일정을 한 화면에서 확인하세요. 본회의·상임위원회 회의를 날짜순으로 정리하고, 22대 국회 정기회·임시회 의사일정과 법안 심사 안건, 표결 예정 법안까지 매일 갱신합니다.",
  alternates: { canonical: "https://www.lawmake.kr/schedule" },
  openGraph: {
    title: "국회 일정 — 오늘 본회의·상임위 의사일정",
    description:
      "국회 본회의·위원회 회의 일정을 날짜순으로 확인하세요. 임시회·정기회 일정, 표결 예정 법안 안내.",
    url: "https://www.lawmake.kr/schedule",
  },
};

interface SchedulePageProps {
  searchParams: Promise<{ term?: string }>;
}

export default async function SchedulePage({ searchParams }: SchedulePageProps) {
  const params = await searchParams;
  const termId = Number(params.term) || 22;
  // 실패하거나 늦으면 기존처럼 브라우저에서 불러온다
  const initialData = await getFirstSchedules(termId).catch(() => undefined);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-4 space-y-3">
        <h1 className="text-2xl font-bold">국회 일정</h1>
        <PageIntro
          description="국회 본회의와 상임위원회의 예정된 회의 일정을 확인할 수 있습니다. 국회는 정기회(9월~12월)와 임시회(필요시 소집)를 통해 법안 심사, 예산 심의, 국정감사 등의 업무를 수행합니다."
          details={[
            "본회의 일정: 국회의원 전체가 모여 법안을 최종 의결하는 회의 일정을 확인하세요.",
            "위원회 일정: 각 상임위원회의 법안 심사, 현안 보고 등 회의 일정을 확인할 수 있습니다.",
            "지난 회의와 다가오는 회의를 시간순으로 확인하고, 관심 있는 안건의 심사 일정을 추적하세요.",
          ]}
        />
        <RelatedEditorial
          links={[
            {
              kind: "일정",
              label: "다음 국회 본회의는 언제? 날짜·시간·안건",
              href: "/schedule/plenary",
            },
            {
              kind: "분석",
              label: "패스트트랙 330일 → 90일, 국회 룰이 바뀐다 — 8월 국회 최대 쟁점",
              href: "/weekly/2026-07-w4/패스트트랙-단축-국회법-8월-국회로",
            },
            {
              kind: "용어",
              label: "임시국회와 정기국회는 뭐가 다른가요?",
              href: "/glossary/임시국회",
            },
            { kind: "용어", label: "필리버스터는 언제 끝나나요?", href: "/glossary/필리버스터" },
          ]}
        />
      </div>
      <CongressWrapper key={termId} fallback={<ScheduleListSkeleton />}>
        <ScheduleListInner termId={termId} initialData={initialData} />
      </CongressWrapper>
    </div>
  );
}
