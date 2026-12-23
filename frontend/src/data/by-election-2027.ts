/**
 * 2027년 4월 7일 재·보궐선거(/elections/2027-04-07) 편집 데이터.
 *
 * 모두 중앙선거관리위원회 선거통계시스템 원문에서 옮겼다. 선거구가 추가되거나 예비후보가
 * 등록·사퇴하면 여기와 checkedAt을 함께 고친다. 예비후보는 선관위 명부 순서를 지킨다.
 */
const NEC = "https://info.nec.go.kr/main";

interface PreCandidate {
  name: string;
  party: string;
  career: string;
  registeredAt: string;
}

interface ByElectionDistrict {
  office: string;
  region: string;
  name: string;
  reason: string;
  /** 예비후보자 등록 시작일 */
  preRegistrationFrom: string;
}

export const BY_ELECTION_2027 = {
  path: "/elections/2027-04-07",
  date: "2027-04-07",
  title: "2027년 4월 7일 재보궐선거 — 지역·후보·사전투표 일정",
  description:
    "2027년 4월 7일 재·보궐선거가 열리는 5곳과 강릉 국회의원 보궐선거 예비후보 명단, 후보 등록·사전투표·본투표 날짜와 시간을 선관위 자료로 정리했습니다.",
  publishedAt: "2026-12-23",
  checkedAt: "2026-12-23",
  districts: [
    {
      office: "국회의원",
      region: "강원특별자치도",
      name: "강릉시",
      reason: "권성동 전 의원의 피선거권 상실",
      preRegistrationFrom: "2026-12-08",
    },
    {
      office: "군수",
      region: "경상북도",
      name: "고령군",
      reason: "이남철 전 군수의 사망",
      preRegistrationFrom: "2027-01-24",
    },
    {
      office: "구의원",
      region: "서울특별시",
      name: "중랑구 나선거구",
      reason: "나은하 전 의원의 사망",
      preRegistrationFrom: "2026-12-25",
    },
    {
      office: "시의원",
      region: "충청북도",
      name: "청주시 바선거구",
      reason: "최영중 전 의원의 사직",
      preRegistrationFrom: "2026-12-25",
    },
    {
      office: "군의원",
      region: "충청북도",
      name: "단양군 가선거구",
      reason: "김영길 전 의원의 사망",
      preRegistrationFrom: "2027-01-24",
    },
  ] satisfies ByElectionDistrict[],
  gangneung: [
    {
      name: "이은경",
      party: "더불어민주당",
      career: "강릉아산병원노동조합 위원장",
      registeredAt: "2026-12-08",
    },
    {
      name: "김경수",
      party: "더불어민주당",
      career: "전 더불어민주당 강릉시지역위원장",
      registeredAt: "2026-12-15",
    },
    {
      name: "권혁열",
      party: "국민의힘",
      career: "전 강원특별자치도의회 의장",
      registeredAt: "2026-12-08",
    },
    {
      name: "김광래",
      party: "국민의힘",
      career: "전 강원특별자치도 경제부지사",
      registeredAt: "2026-12-08",
    },
    {
      name: "오세인",
      party: "국민의힘",
      career: "전 광주고등검찰청 검사장",
      registeredAt: "2026-12-08",
    },
    {
      name: "최돈익",
      party: "국민의힘",
      career: "국민의힘 중앙재해대책위원회 부위원장",
      registeredAt: "2026-12-08",
    },
    {
      name: "고광록",
      party: "국민의힘",
      career: "강릉시 자원봉사센터 이사장",
      registeredAt: "2026-12-17",
    },
  ] satisfies PreCandidate[],
  steps: [
    { from: "2026-12-08", label: "국회의원 예비후보 등록 시작", detail: "강릉시" },
    {
      from: "2026-12-25",
      label: "구·시의원 예비후보 등록 시작",
      detail: "서울 중랑구 나, 청주시 바",
    },
    {
      from: "2027-01-24",
      label: "군수·군의원 예비후보 등록 시작",
      detail: "고령군수, 단양군 가",
    },
    { from: "2027-03-18", to: "2027-03-19", label: "후보자 등록", detail: "오전 9시~오후 6시" },
    { from: "2027-03-25", label: "공식 선거운동 시작", detail: "선거 전날까지" },
    { from: "2027-04-02", to: "2027-04-03", label: "사전투표", detail: "오전 6시~오후 6시" },
    { from: "2027-04-07", label: "본투표·개표", detail: "오전 6시~오후 8시" },
  ] as { from: string; to?: string; label: string; detail: string }[],
  sources: [
    {
      title: "중앙선거관리위원회, 재보궐선거 실시사유 확정상황",
      url: `${NEC}/help/helpMenu.xhtml?selectedName=byelection`,
    },
    {
      title: "중앙선거관리위원회, 2027년 상반기 재·보궐선거 선거일정",
      url: `${NEC}/showDocument.xhtml?electionId=0020270407&topMenuId=BI&secondMenuId=BIES01`,
    },
    {
      title: "중앙선거관리위원회, 예비후보자 명부",
      url: `${NEC}/showDocument.xhtml?electionId=0020270407&topMenuId=PC&secondMenuId=PCRI03`,
    },
  ],
};
