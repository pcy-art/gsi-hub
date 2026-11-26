// 북한 최우선·타국가 연계 안보 인텔리전스 도메인 분류 체계: 카테고리, 태그, 주요 주체 및 정체성 사전
// 모델은 본 사전에 따라 팩트를 추출하고 태그를 부여하며, 정세 일보 편철 및 필터링에 반영됨.

/**
 * 포털 카테고리 (필터, 카드 뱃지, RSS 분류 구독).
 * key는 시스템 URL 및 API 식별자.
 * section은 정세 일보 및 리포트 섹션 헤더.
 */
export const CATEGORIES = [
  {
    key: "military_strategic",
    tagColor: "red",
    label: "군사·도발",
    feedLabel: "북한 군사·핵·무력도발",
    section: "북한 핵·미사일 도발 및 군사 대비태세",
    guide: "북한의 탄도·순항·극초음속 미사일 발사, 핵시설(영변·풍계리·강선) 가동 및 WMD 징후, 전방 부대·해군/잠수함 전력 배치, 한미연합훈련·미 전략자산 전개, 러·북 무기 이전 및 파병 전황, 대남 접경(DMZ·오물풍선·무인기) 도발.",
  },
  {
    key: "maritime_security",
    tagColor: "turquoise",
    label: "해양안보",
    feedLabel: "서해 NLL·다크쉽·해상안보",
    section: "서해 NLL·다크쉽 불법환적 및 해상교통로",
    guide: "서해 NLL·동해 해상 도발 및 북방한계선 침범, 공해상 북한 선박 다크쉽 불법 환적(STS)·제재 회피 항적, 한반도 주변 해역 중·러 함정/군용기(KADIZ) 작전 및 연계 해상교통로(SLOC) 위협.",
  },
  {
    key: "alliance_sanctions",
    tagColor: "indigo",
    label: "동맹·외교",
    feedLabel: "대북제재·한미일·러북·북중 외교",
    section: "대북 제재·한미일 동맹 및 러·북·북·중 외교",
    guide: "북·러 밀착(조약·고위급 방러·파병), 북·중 외교·접경 협력, 북·미 비핵화/정상외교, 한미동맹(NCG·확장억제)·한미일 안보협력, UN 안보리(1718위)·MSMT·OFAC·DoJ·OFSI 대북/대러 제재 및 해외노동자 차단.",
  },
  {
    key: "hybrid_cyber_crime",
    tagColor: "violet",
    label: "사이버·우주",
    feedLabel: "북한 APT·가상자산·정찰위성",
    section: "북한 사이버 공작(APT)·가상자산 탈취 및 우주·전자전",
    guide: "북한 정찰총국 산하 APT(라자루스·김수키·안다리엘 등)의 방산·원전·금융 해킹, 가상자산 탈취 및 믹서 세탁, 위장 해외 IT 노동자 침투, 군사정찰위성(동창리)·우주발사체, 서해·수도권 GPS 전파교란 및 전자전(EW).",
  },
  {
    key: "economic_security",
    tagColor: "orange",
    label: "경제안보",
    feedLabel: "대북 외화벌이·공급망·방산",
    section: "대북 전략물자 통제·외화벌이 및 방위산업",
    guide: "북한 외화벌이·밀수·석탄/광물 불법 수출, 러·북/북·중 접경 교역 및 군수·이중용도 물자 유입, K-방산 및 한반도 안보 연계 핵심 방위산업·반도체·핵심광물 수출 통제.",
  },
  {
    key: "nk_internal",
    tagColor: "yellow",
    label: "북한내부",
    feedLabel: "북한 내부·체제 동향",
    section: "북한 내부 체제·권력·경제 및 접경 동향",
    guide: "김정은 공개활동·현지지도, 당·군·정 엘리트 인사 및 조직 개편, 북한 내부 경제·장마당·환율·식량·물가, 북중 국경 통제·주민 동향, 노동신문·KCNA 노선 전환 및 대남 적대 정책.",
  },
  {
    key: "opinion",
    tagColor: "purple",
    label: "정세분석",
    section: "전문가 및 싱크탱크 정세 평가",
    guide: "국내외 권위 있는 안보 싱크탱크(38 North, CSIS Beyond Parallel, ACW, RUSI, KEIA, KIDA 등) 및 전문가의 위성사진 판독, 북한 전략 의도 평가, 한반도 정세 전망.",
    commentary: true,
  },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/** 정세 일보 헤더의 주요 지표 카운트 기준 */
export const RELEASE: { category: string; tag: string; unit: string } | null = {
  category: "military_strategic",
  tag: "미사일 도발",
  unit: "회 도발",
};

/** 종합 리포트 총괄 브리핑에서 출처 검증 없이 사용할 수 있는 범용 군사·안보 용어 (소문자) */
export const PLAIN_TERMS: readonly string[] = [
  "icbm", "srbm", "irbm", "slbm", "nll", "dprk", "un", "nato", "tel", "gps", "apt", "eez", "sloc",
  "quad", "aukus", "msmt", "iaea", "ew", "emp",
  "kn-23", "kn-24", "kn-25", "dmz", "mdl", "jsa", "kadiz", "ofac", "sts", "wmd", "osint", "cti",
  "usfk", "indopacom", "fbi", "cisa", "doj",
];

/** 팩트 추출 단계(`prompts/content-understanding.md`)에서 분류하는 콘텐츠 유형 */
export const ITEM_TYPES = [
  "missile_launch",
  "military_clash",
  "nuclear_wmd",
  "maritime_incident",
  "diplomatic_sanction",
  "cyber_attack",
  "strategic_analysis",
  "nk_internal",
  "sanctions_evasion",
] as const;

// ── 태그 및 어휘 사전 ──────────────────────────────────────────────────────────────────

/** 기사 1차 분류 태그 (마지막 요소는 반드시 "기타") */
export const CATEGORY_TAGS = [
  "미사일 도발", "군사 훈련/배치", "핵·WMD 동향", "국경/무력 충돌", "무기 수출/이전",
  "해양 도발/충돌", "항행의 자유/봉쇄", "다크쉽/제재 회피", "해저 인프라",
  "정상회담/동맹", "안보리/제재 결의",
  "사이버 공격/APT", "가상자산 탈취", "우주/정찰위성", "전자전/GPS 교란",
  "공급망/광물 통제", "전문가 정세 평가",
  "김정은·권력/인사", "북한 내부·경제", "제재 회피·외화벌이", "대남·접경 도발", "해외노동자·IT",
  "기타",
] as const;

/** 세부 토픽 태그 */
export const TOPIC_TAGS = [
  "대북 위협", "우크라이나 전선", "중동 분쟁", "대만해협", "남중국해",
  "한미동맹", "캠프 데이비드", "NATO-IP4", "QUAD", "AUKUS",
  "러·북 군사협력", "하마스·헤즈볼라", "후티 반군", "라자루스",
  "SLOC/해상교통로", "반도체/희토류 공급망", "방위산업",
  "김정은 동선/지도", "당·군·정 인사", "핵시설(영변·풍계리)", "북·중 관계/접경",
  "북·미 외교/협상", "대남 노선/DMZ", "북한 내부 경제/민심", "북한 해군/잠수함", "해외노동자/IT 공작",
] as const;

/** 주요 주체 태그 */
export const ENTITY_TAGS = [
  "합참", "국방부", "주한미군", "백악관", "DoD", "방위성", "중국군", "크렘린", "이란/IRGC", "KCNA", "노동신문", "UN", "NATO",
  "김정은", "김여정", "통일부", "외교부", "국정원", "미 국무부", "OFAC", "MSMT", "INDOPACOM",
] as const;

/** 유의어 정규화 매핑 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  "탄도미사일": "미사일 도발", "순항미사일": "미사일 도발", "ICBM": "미사일 도발", "SRBM": "미사일 도발",
  "핵실험": "핵·WMD 동향", "영변": "핵·WMD 동향", "풍계리": "핵·WMD 동향",
  "강선": "핵·WMD 동향", "신포": "핵·WMD 동향",
  "NLL": "해양 도발/충돌", "물대포": "해양 도발/충돌", "항적차단": "다크쉽/제재 회피", "불법환적": "다크쉽/제재 회피",
  "해킹": "사이버 공격/APT", "랜섬웨어": "사이버 공격/APT", "코인탈취": "가상자산 탈취",
  "정찰위성": "우주/정찰위성", "동창리": "우주/정찰위성", "전파교란": "전자전/GPS 교란",
  "희토류": "공급망/광물 통제", "반도체통제": "공급망/광물 통제",
  "김정은": "김정은·권력/인사", "현지지도": "김정은·권력/인사",
  "장마당": "북한 내부·경제", "환율": "북한 내부·경제",
  "해외노동자": "해외노동자·IT", "IT노동자": "해외노동자·IT",
  "제재회피": "제재 회피·외화벌이",
  "오물풍선": "대남·접경 도발", "DMZ": "대남·접경 도발", "적대적 두 국가": "대남·접경 도발",
};

// ── 주요 안보 기구 및 국가 주체 ────────────────────────────────────────────────────────

export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  dprk: {
    name: "북한(DPRK)",
    displayTag: "북한",
    aliases: ["북한", "조선민주주의인민공화국", "DPRK", "North Korea"],
    orgNames: ["조선중앙통신", "노동신문", "국방성", "미사일총국", "정찰총국"],
    otherNames: ["KCNA", "조선인민군"],
  },
  "kim-jong-un": {
    name: "김정은·북한 지도부",
    displayTag: "김정은",
    aliases: ["김정은", "김여정", "김주애", "조용원", "최선희", "박정천", "Kim Jong Un", "Kim Yo Jong"],
    orgNames: ["노동당 중앙위원회", "국무위원회", "중앙군사위원회"],
  },
  "jcs-korea": {
    name: "합동참모본부",
    displayTag: "합참",
    aliases: ["합참", "합동참모본부", "JCS"],
    orgNames: ["합동참모본부", "대한민국 합참"],
  },
  "mod-korea": {
    name: "대한민국 국방부",
    displayTag: "국방부",
    aliases: ["국방부", "MND"],
    orgNames: ["대한민국 국방부"],
  },
  "mou-korea": {
    name: "대한민국 통일부",
    displayTag: "통일부",
    aliases: ["통일부", "MOU"],
    orgNames: ["대한민국 통일부"],
  },
  usfk: {
    name: "주한미군",
    displayTag: "주한미군",
    aliases: ["주한미군", "USFK"],
    orgNames: ["주한미군사령부"],
  },
  "us-dod": {
    name: "미 국방부(DoD)",
    displayTag: "미 국방부",
    aliases: ["미 국방부", "DoD", "Pentagon", "펜타곤", "INDOPACOM", "미 인도태평양사령부"],
    orgNames: ["미국 국방부", "U.S. Department of Defense", "미 7함대"],
  },
  "us-state": {
    name: "미 국무부",
    displayTag: "미 국무부",
    aliases: ["미 국무부", "State Department", "국무부"],
    orgNames: ["미국 국무부", "U.S. Department of State"],
  },
  ofac: {
    name: "미 재무부(OFAC) · 법무부(DoJ)",
    displayTag: "OFAC",
    aliases: ["OFAC", "미 재무부", "미 법무부", "DoJ", "OFSI", "영국 재무부"],
    orgNames: ["해외자산통제국", "U.S. Treasury", "Department of Justice"],
  },
  "japan-mod": {
    name: "일본 방위성",
    displayTag: "방위성",
    aliases: ["방위성", "통합막료감부"],
    orgNames: ["일본 방위성", "통합막료감부"],
  },
  "prc-pla": {
    name: "중국 국방부 / 인민해방군(PLA)",
    displayTag: "중국군",
    aliases: ["중국 국방부", "인민해방군", "PLA", "중국 외교부", "중국 해경"],
    orgNames: ["중국 인민해방군", "동부전구", "북부전구", "중국 외교부", "신화통신", "인민일보"],
    otherNames: ["CCG", "중공군"],
  },
  "russia-mod": {
    name: "러시아 국방부",
    displayTag: "러 국방부",
    aliases: ["러시아 국방부", "크렘린", "러 국방부", "러시아 외무부", "타스통신", "리아노보스티"],
    orgNames: ["러시아 국방부", "크렘린궁", "러시아 연방군", "태평양함대", "ТАСС", "РИА Новости"],
  },
  "iran-irgc": {
    name: "이란 / 이슬람혁명수비대(IRGC)",
    displayTag: "이란/IRGC",
    aliases: ["이란", "혁명수비대", "IRGC", "이란 국방부", "이란 외무부", "테헤란"],
    orgNames: ["이슬람혁명수비대", "이란군", "쿠드스군", "IRNA", "Mehr News"],
    otherNames: ["Islamic Revolutionary Guard Corps"],
  },
  un: {
    name: "유엔(UN)",
    displayTag: "UN",
    aliases: ["UN", "유엔", "안보리", "IAEA", "MSMT"],
    orgNames: ["유엔 안보리", "UN Security Council", "다국적제재모니터링팀"],
  },
  nato: {
    name: "NATO",
    displayTag: "NATO",
    aliases: ["NATO", "나토", "북대서양조약기구"],
    orgNames: ["NATO"],
  },
};

/**
 * 팩트 프레임 주체 오인 방지 사전.
 * 다국어(영·중·러·일) 안보 보도에서는 인명·직책을 한국어 요약 시 기관명과 함께 풀어서 표기하는 경우가 많으므로 비워 둡니다.
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [];

export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "jcs-korea", domains: ["jcs.mil.kr"] },
  { entityId: "mod-korea", domains: ["mnd.go.kr"] },
  { entityId: "mou-korea", domains: ["unikorea.go.kr"] },
  { entityId: "us-dod", domains: ["defense.gov", "pacom.mil", "navy.mil"] },
  { entityId: "us-state", domains: ["state.gov"] },
  { entityId: "ofac", domains: ["justice.gov", "treasury.gov"] },
  { entityId: "japan-mod", domains: ["mod.go.jp"] },
  { entityId: "un", domains: ["un.org", "iaea.org"] },
  { entityId: "nato", domains: ["nato.int"] },
];

export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [];
