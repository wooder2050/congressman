"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useCongressSuspenseQuery } from "@/hooks/useCongressQuery";
import { getLocalElectionRace } from "@/lib/api";
import { electionTypeLabel, sidoToShort } from "@/constants/local-elections";
import type { LocalElectionCandidateDetail, LocalElectionType } from "@/types";
import {
  fillVoteRates,
  isCandidateWon,
  isElectionMode,
  isRaceTallied,
  sortByResult,
} from "@/lib/local-election-result";
import LocalCandidateCard from "./LocalCandidateCard";
import LocalResultCandidateRow from "./LocalResultCandidateRow";
import AdSlot from "@/components/ads/AdSlot";
import RacePollTimeseries from "@/components/polls/RacePollTimeseries";

interface Props {
  electionId: string;
  raceId: number;
}

/** electionId "local-2026" → "2026" */
function parseYear(electionId: string): string {
  return electionId.replace(/^local-/, "");
}

const PROPORTIONAL_TYPES = new Set<LocalElectionType>(["metro-proportional", "local-proportional"]);

interface PartyBucket {
  partyId: string;
  partyName: string;
  partyShortName: string;
  partyColor: string;
  candidates: LocalElectionCandidateDetail[];
}

function groupByParty(candidates: LocalElectionCandidateDetail[]): PartyBucket[] {
  const map = new Map<string, PartyBucket>();
  for (const c of candidates) {
    const id = c.party?.id ?? "independent";
    const existing = map.get(id);
    if (existing) {
      existing.candidates.push(c);
    } else {
      map.set(id, {
        partyId: id,
        partyName: c.party?.name ?? "무소속",
        partyShortName: c.party?.shortName ?? c.party?.name ?? "무소속",
        partyColor: c.party?.color ?? "#999999",
        candidates: [c],
      });
    }
  }
  // 정당별로 추천순위(candidateNumber) 오름차순 정렬, 그룹은 후보 수 내림차순
  for (const bucket of map.values()) {
    bucket.candidates.sort((a, b) => {
      const an = a.candidateNumber ?? 999;
      const bn = b.candidateNumber ?? 999;
      if (an !== bn) return an - bn;
      return a.name.localeCompare(b.name, "ko");
    });
  }
  return Array.from(map.values()).sort((a, b) => b.candidates.length - a.candidates.length);
}

export default function RaceDetailInner({ electionId, raceId }: Props) {
  const { data: race } = useCongressSuspenseQuery(getLocalElectionRace, {
    id: electionId,
    raceId,
  });

  // 개표 모드: 전역(election.status === "completed") 또는 중간 득표 유입 + race별 개표 여부
  const resultMode = isElectionMode(race?.electionStatus, race?.candidates);
  const tallied = race ? isRaceTallied(race.candidates) : false;
  const showResults = resultMode && tallied;
  const hasVotes = race?.candidates.some((c) => c.voteCount != null) ?? false;
  // 개표 완료 여부 — 전역 status가 completed, 당선자 확정, 또는 race 개표율이 사실상 100%(≥99%)일 때 "개표 완료".
  // 다인선거구·비례는 당선자(isWinner)를 단정하지 않아도 개표율로 완료를 판정한다(당선 표기는 wonIds로 별도 처리).
  const finalized =
    race?.electionStatus === "completed" ||
    (race?.candidates.some((c) => c.isWinner) ?? false) ||
    (race?.countedRate != null && race.countedRate >= 99);

  // 당선(확정/추정) 후보 id 집합 — 종합 페이지와 동일하게 getRaceCallStatus 기반.
  // isWinner(공식 확정) 또는 보수적 추정 당선("leading"의 득표 1위)을 "당선"으로 통합 표시.
  const wonIds = useMemo(() => {
    if (!race) return new Set<number>();
    const ids = new Set<number>();
    for (const c of race.candidates) {
      if (isCandidateWon(race, race.candidates, c)) ids.add(c.id);
    }
    return ids;
  }, [race]);

  const partyBuckets = useMemo(() => {
    if (!race || !PROPORTIONAL_TYPES.has(race.electionType)) return null;
    return groupByParty(race.candidates);
  }, [race]);

  // 개표 완료 시 비례 외 후보는 득표순(당선자 우선) 정렬
  const orderedCandidates = useMemo(() => {
    if (!race) return [];
    if (!showResults) return race.candidates;
    const sorted = sortByResult(race.candidates);
    return PROPORTIONAL_TYPES.has(race.electionType) ? sorted : fillVoteRates(sorted);
  }, [race, showResults]);

  // 개표 결과 요약: 최다 득표(바 정규화 기준)와 1·2위 격차
  const resultSummary = useMemo(() => {
    if (!showResults || orderedCandidates.length === 0) return null;
    const top = orderedCandidates[0];
    const runnerUp = orderedCandidates[1];
    const maxVoteCount = top.voteCount ?? 0;
    const gapRate =
      top.voteRate != null && runnerUp?.voteRate != null ? top.voteRate - runnerUp.voteRate : null;
    const gapVotes =
      top.voteCount != null && runnerUp?.voteCount != null
        ? top.voteCount - runnerUp.voteCount
        : null;
    // 당선자가 여러 명인 선거구(기초의원)는 1·2위 격차가 의미 없어 이름만 나열한다
    const winners = orderedCandidates.filter((c) => wonIds.has(c.id));
    return {
      winner: winners.length === 1 ? winners[0] : null,
      winners,
      maxVoteCount,
      gapRate,
      gapVotes,
    };
  }, [showResults, orderedCandidates, wonIds]);

  if (!race) {
    return (
      <div className="py-12 text-center text-(--color-text-tertiary)">
        선거구 정보를 찾을 수 없습니다.
      </div>
    );
  }

  const year = parseYear(electionId);
  const sidoShort = sidoToShort(race.sido);
  const regionHref = race.sido
    ? `/local-elections/${year}/regions/${encodeURIComponent(race.sido)}${
        race.sigungu ? `?sigungu=${encodeURIComponent(race.sigungu)}` : ""
      }`
    : `/local-elections/${year}`;
  const isProportional = partyBuckets !== null;

  return (
    <div className="space-y-6">
      {/* Breadcrumb — 사용자가 한 단계 위(시도)·두 단계 위(메인)로 돌아갈 수 있도록 */}
      {/* inline 렌더링: flex로 묶으면 [구분자+텍스트] 단위가 wrap되며 구분자가 다음 줄 앞에 떨어져 어색해진다. */}
      <nav aria-label="Breadcrumb" className="text-xs leading-relaxed text-(--color-text-tertiary)">
        <Link
          href={`/local-elections/${year}`}
          className="hover:text-(--color-primary) hover:underline"
        >
          제9회 전국동시지방선거
        </Link>
        {race.sido && (
          <>
            <span aria-hidden="true" className="mx-1.5">
              ›
            </span>
            <Link href={regionHref} className="hover:text-(--color-primary) hover:underline">
              {sidoShort}
              {race.sigungu ? ` · ${race.sigungu}` : ""}
            </Link>
          </>
        )}
        <span aria-hidden="true" className="mx-1.5">
          ›
        </span>
        <span className="text-(--color-text-secondary)">{race.displayName}</span>
      </nav>

      {/* 헤더 */}
      <section className="space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-(--color-text-tertiary)">
            {electionTypeLabel(race.electionType)}
          </span>
          {resultMode && (
            <>
              <span aria-hidden="true" className="text-(--color-text-tertiary)">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-(--color-text-secondary)">
                <span
                  className={`size-1.5 rounded-full ${finalized ? "bg-(--color-text-secondary)" : "animate-pulse bg-(--color-text-tertiary)"}`}
                  aria-hidden="true"
                />
                {finalized ? "개표 완료" : "개표 진행 중"}
              </span>
            </>
          )}
        </div>
        <h1 className="text-2xl font-bold text-(--color-text-primary)">{race.displayName}</h1>
        <p className="text-sm text-(--color-text-secondary)">
          {isProportional
            ? `${partyBuckets.length}개 정당 · 명부 후보 ${race.candidates.length}명`
            : `후보 ${race.candidates.length}명${race.seatCount > 1 ? ` · ${race.seatCount}석 선출` : ""}`}
        </p>
        {resultMode && !showResults && (
          <p className="text-xs text-(--color-text-tertiary)">
            {finalized
              ? "이 선거구는 득표 자료가 없습니다. 후보자 수가 선출 인원을 넘지 않으면 투표 없이 당선인이 결정됩니다."
              : "개표가 진행 중입니다. 득표 결과는 NEC 당선인 정보가 이관되는 대로 자동 반영됩니다."}
          </p>
        )}
        {showResults && !finalized && (
          <p className="text-xs text-(--color-text-tertiary)">
            개표가 진행 중입니다. 득표수는 선관위 개표진행상황 기준으로 갱신되며, 최종 결과와 다를
            수 있습니다.
          </p>
        )}
        {showResults && finalized && !hasVotes && wonIds.size === race.candidates.length && (
          <p className="text-xs text-(--color-text-tertiary)">
            후보자 수가 선출 인원을 넘지 않아 투표 없이 당선이 결정된 선거구입니다.
          </p>
        )}
        {showResults && finalized && wonIds.size === 0 && (
          <p className="text-xs text-(--color-text-tertiary)">
            득표 순위입니다. 당선인 정보는 선거관리위원회 자료를 확인하는 대로 반영합니다.
          </p>
        )}
        {isProportional && !resultMode && (
          <p className="text-xs text-(--color-text-tertiary)">
            정당별 비례대표 명부입니다. 번호는 정당 안에서의 추천순위이며, 사용자는 정당에
            투표합니다.
          </p>
        )}
      </section>

      {/* 개표 결과 — 당선자 헤드라인 한 줄 + 득표율 구분선 리스트 (에디토리얼 톤) */}
      {showResults && !isProportional ? (
        <section className="rounded-lg border border-(--color-border-primary)">
          {/* 당선자 헤드라인 — 상단 정당색 키라인 */}
          {resultSummary?.winner && (
            <div
              className="border-b border-(--color-border-primary) px-4 py-3.5"
              style={{
                boxShadow: `inset 3px 0 0 ${resultSummary.winner.party?.color ?? "var(--color-text-secondary)"}`,
              }}
            >
              <p className="text-xs font-semibold tracking-wide text-(--color-text-tertiary)">
                당선
                {!resultSummary.winner.isWinner && (
                  <span className="ml-1 font-normal">(개표 중 잠정)</span>
                )}
              </p>
              <p className="mt-0.5 flex items-baseline gap-2">
                <span className="text-lg font-bold text-(--color-text-primary)">
                  {resultSummary.winner.name}
                </span>
                <span className="text-sm text-(--color-text-secondary)">
                  {resultSummary.winner.party?.name ?? "무소속"}
                </span>
                {resultSummary.winner.voteRate != null && (
                  <span className="ml-auto text-lg font-bold text-(--color-text-primary) tabular-nums">
                    {resultSummary.winner.voteRate.toFixed(1)}%
                  </span>
                )}
              </p>
              {resultSummary.gapRate != null && (
                <p className="mt-0.5 text-xs text-(--color-text-tertiary)">
                  2위와 {resultSummary.gapRate.toFixed(1)}%p
                  {resultSummary.gapVotes != null
                    ? ` · ${resultSummary.gapVotes.toLocaleString()}표`
                    : ""}{" "}
                  차이
                </p>
              )}
            </div>
          )}

          {resultSummary && resultSummary.winners.length > 1 && (
            <div className="border-b border-(--color-border-primary) px-4 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-(--color-text-tertiary)">
                당선 {resultSummary.winners.length}명
              </p>
              <p className="mt-0.5 text-lg font-bold text-(--color-text-primary)">
                {resultSummary.winners.map((c) => c.name).join(" · ")}
              </p>
            </div>
          )}

          {/* 전체 순위 리스트 */}
          <ul className="divide-y divide-(--color-border-primary) px-4">
            {orderedCandidates.map((c, i) => (
              <LocalResultCandidateRow
                key={c.id}
                candidate={c}
                rank={i + 1}
                maxVoteCount={resultSummary?.maxVoteCount ?? 0}
                won={wonIds.has(c.id)}
              />
            ))}
          </ul>
        </section>
      ) : isProportional ? (
        <div className="space-y-6">
          {partyBuckets.map((bucket) => (
            <section
              key={bucket.partyId}
              className="overflow-hidden rounded-xl border border-(--color-border-primary) bg-(--color-bg-primary)"
            >
              <header
                className="flex items-center gap-2 border-b border-(--color-border-primary) px-4 py-3"
                style={{ borderLeft: `4px solid ${bucket.partyColor}` }}
              >
                <h2 className="text-base font-bold text-(--color-text-primary)">
                  {bucket.partyName}
                </h2>
                <span className="text-xs text-(--color-text-tertiary)">
                  명부 {bucket.candidates.length}명
                </span>
              </header>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                {(showResults ? sortByResult(bucket.candidates) : bucket.candidates).map((c) => (
                  <LocalCandidateCard
                    key={c.id}
                    candidate={c}
                    year={year}
                    resultMode={showResults}
                    won={wonIds.has(c.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section>
          <div className="grid gap-4 sm:grid-cols-2">
            {orderedCandidates.map((c) => (
              <LocalCandidateCard
                key={c.id}
                candidate={c}
                year={year}
                resultMode={showResults}
                won={wonIds.has(c.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* 여론조사 시계열 추이 — 개표 완료 후에는 결과가 우선이므로 노출하지 않음 */}
      {!showResults && (
        <div className="border-t border-(--color-border-primary) pt-6">
          <RacePollTimeseries raceId={race.id} />
        </div>
      )}

      {/* 광고 — 개표 결과 뒤. 무투표·단독 후보나 득표가 없는 얇은 화면은 제외한다 */}
      {showResults && hasVotes && race.candidates.length >= 2 && <AdSlot placement="race-result" />}

      {/* 시도 페이지로 돌아가기 — 모바일에서 페이지 하단 액션으로도 노출 */}
      <section className="border-t border-(--color-border-primary) pt-4">
        <Link
          href={regionHref}
          className="inline-flex items-center gap-1 text-sm font-medium text-(--color-primary) hover:underline"
        >
          ← {sidoShort}
          {race.sigungu ? ` ${race.sigungu}` : ""} 선거구 목록으로 돌아가기
        </Link>
      </section>
    </div>
  );
}
