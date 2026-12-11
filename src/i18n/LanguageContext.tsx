import React, { createContext, useContext, useEffect, useState } from 'react';
import type { MemberCategory, PilotsCrewMember } from '../data/members';

export type Lang = 'zh-TW' | 'ko';

const LANG_STORAGE_KEY = 'pilots_crew_lang_v1';

const DICT = {
  'zh-TW': {
    navRadar: '座位視野雷達',
    navRoster: '成員圖鑑',
    navSchedule: '主場班表',
    heroTitle: 'Pilots Crew 桃園巨蛋應援指南',
    heroSubtitle:
      '點選桃園巨蛋座位區並切換攝影器材，即時檢視上半場啦啦隊視野黃金區與 22 位全體成員圖鑑。',
    heroCta: '啟動座位視野雷達',
    radarHeading: '桃園巨蛋上半場座位視野雷達',
    radarLead:
      '先於場館圖點選座位分區並微調排數與左右座次，系統依據 2D 公尺距離與朝向自動標示器材黃金拍攝區。',
    firstHalfNotice:
      '僅呈現官方已公布之「上半場」啦啦隊站位分布；下半場不予呈現，實際站位以現場為準。',
    selectMatchLabel: '選擇已公布上半場站位場次',
    gearSectionLabel: '切換攝影器材',
    zoneControlLabel: '座位區與排數微調',
    rowLabel: '排數',
    rowUnit: '排',
    lateralLabel: '區內左右位置',
    lateralLeft: '偏左',
    lateralCenter: '中央',
    lateralRight: '偏右',
    estSeatLabel: '估計座次',
    seatUnit: '號',
    directFrontTitle: '面前與最近視野成員',
    mobileStripTitle: '面前焦點與主推相對視野',
    oshiRadarTitle: '我的主推距離追蹤',
    noOshiOnDuty: '您收藏的主推未排入本場上半場站位，可於下方圖鑑點選愛心加入主推。',
    notInFirstHalfTitle: '本場未列入上半場站位／MC 成員',
    allStationListTitle: '全場上半場站位視角評估（依綜合視野排序）',
    legendGreen: '綠燈 · 黃金好拍',
    legendYellow: '黃燈 · 安全可拍',
    legendRed: '紅燈 · 偏遠難拍',
    legendCourt: '籃球場',
    legendCheerZone: '應援區',
    rosterHeading: 'Pilots Crew 全體成員圖鑑',
    rosterLead:
      '完整收錄 2026–27 賽季 22 位現役與應援成員（含韓籍七仙女），支援主推收藏、本月壽星篩選與官方 IG 直達。',
    filterAll: '全部成員',
    filterMc: '應援 MC',
    filterTw: '台籍成員',
    filterKr: '韓籍七仙女',
    filterFav: '我的主推',
    filterBday: '🎂 本月壽星',
    searchPlaceholder: '搜尋姓名、背號或韓文名…',
    sortDefault: '預設順序',
    sortNumber: '背號由小到大',
    sortBirthday: '生日月份排序',
    birthdayBadge: '🎂 本月壽星',
    favoriteAdd: '加入主推',
    favoriteRemove: '取消主推',
    openIg: '前往官方 IG',
    viewDetail: '查看檔案',
    scheduleHeading: '2026–27 賽季主場出勤班表',
    scheduleLead:
      '整理自官方 Instagram（@pilots_crew_official）公告之 12 月至 2 月桃園巨蛋主場班表，點選場次可檢視出席名單與上半場站位。',
    scheduleFilterAll: '全部成員',
    scheduleFilterFav: '僅看我的主推',
    scheduleJumpRadar: '套用至座位雷達',
    scheduleStationReady: '已公布上半場站位',
    scheduleLineupOnly: '出勤班表',
    scheduleSourcePost: '官方公告貼文',
    attendingCountSuffix: '位出勤',
    disclaimerHeading: '粉絲自製免責聲明與官方資訊',
    disclaimerBody:
      '本網站為桃園璞園領航猿球迷自製之非官方應援輔助工具，成員資料整理自維基百科與官方公開社群貼文。座位視野雷達僅依官方公布之上半場站位圖建立 2D 空間估算模型，不含下半場站位；桃園巨蛋實際座位編號、視線遮擋與啦啦隊出勤陣容請一律以桃園璞園領航猿球團及 Pilots Crew 官方 Instagram 公告為準。',
    officialPilotsCrew: 'Pilots Crew 官方 IG',
    officialTeam: '桃園璞園領航猿官方 IG',
    wikiSource: '維基百科 Pilots Crew 條目',
    modalClose: '關閉',
    modalJoinSeason: '加入賽季',
    modalBirthday: '出生月日',
    modalCrossLeague: '同步／歷屆跨聯盟',
    modalCurrentStation: '目前選擇場次上半場站位',
    modalNotAssigned: '未排入本場上半場站位（或擔任 MC）',
    modalZoneSuffix: '區應援',
    courtsideTurnTip: '提醒：您選擇的場邊席位於應援區前方，啦啦隊就在身後近距離位置，拍攝時需回頭轉身。',
  },
  ko: {
    navRadar: '좌석 시야 레이더',
    navRoster: '멤버 도감',
    navSchedule: '홈 경기 스케줄',
    heroTitle: 'Pilots Crew 타오위안 아레나 응원 가이드',
    heroSubtitle:
      '타오위안 아레나 좌석 구역과 촬영 장비를 선택해 전반전 치어리더 골든 촬영 존과 22명 전체 멤버 도감을 확인하세요.',
    heroCta: '좌석 시야 레이더 시작',
    radarHeading: '타오위안 아레나 전반전 좌석 시야 레이더',
    radarLead:
      '경기장 배치도에서 좌석 구역을 선택하고 열·좌우 위치를 미세 조정하면 2D 거리와 시선 각도 기반으로 촬영 골든 존을 분석합니다.',
    firstHalfNotice:
      '공식 발표된 「전반전」 치어리더 배치만 제공하며 후반전 배치는 표시하지 않습니다. 실제 배치는 현장 기준입니다.',
    selectMatchLabel: '전반전 배치가 공개된 경기 선택',
    gearSectionLabel: '촬영 장비 선택',
    zoneControlLabel: '좌석 구역 및 열 미세 조정',
    rowLabel: '열 번호',
    rowUnit: '열',
    lateralLabel: '구역 내 좌우 위치',
    lateralLeft: '좌측',
    lateralCenter: '중앙',
    lateralRight: '우측',
    estSeatLabel: '예상 좌석',
    seatUnit: '번',
    directFrontTitle: '정면 및 최근접 멤버 시야',
    mobileStripTitle: '정면 포커스 & 최애 상대 시야',
    oshiRadarTitle: '내 최애 거리 트래킹',
    noOshiOnDuty: '즐겨찾기한 최애 멤버가 해당 경기 전반전 배치에 없습니다. 아래 도감에서 하트를 눌러 추가해 보세요.',
    notInFirstHalfTitle: '해당 경기 전반전 미배정 / MC 멤버',
    allStationListTitle: '전체 전반전 배치 시야 분석 (종합 시야순)',
    legendGreen: '초록 · 골든 존',
    legendYellow: '노랑 · 촬영 가능',
    legendRed: '빨강 · 원거리',
    legendCourt: '농구 코트',
    legendCheerZone: '응원 존',
    rosterHeading: 'Pilots Crew 전체 멤버 도감',
    rosterLead:
      '2026–27 시즌 전체 22명 멤버(한국인 7인 포함)의 프로필, 최애 즐겨찾기, 이달의 생일 필터 및 공식 인스타그램을 제공합니다.',
    filterAll: '전체 멤버',
    filterMc: '응원 MC',
    filterTw: '대만 멤버',
    filterKr: '한국인 7인',
    filterFav: '내 최애',
    filterBday: '🎂 이달의 생일',
    searchPlaceholder: '이름, 등번호, 한국어 이름 검색…',
    sortDefault: '기본 순',
    sortNumber: '등번호 순',
    sortBirthday: '생일 월 순',
    birthdayBadge: '🎂 이달의 생일',
    favoriteAdd: '최애 추가',
    favoriteRemove: '최애 해제',
    openIg: '공식 IG 이동',
    viewDetail: '프로필 보기',
    scheduleHeading: '2026–27 시즌 홈 경기 출근 스케줄',
    scheduleLead:
      '공식 인스타그램(@pilots_crew_official) 공지 기반 12월~2월 홈 경기 스케줄입니다. 경기를 선택해 출근 멤버를 확인하세요.',
    scheduleFilterAll: '전체 멤버',
    scheduleFilterFav: '내 최애만 보기',
    scheduleJumpRadar: '좌석 레이더로 보기',
    scheduleStationReady: '전반전 배치 공개',
    scheduleLineupOnly: '출근 명단',
    scheduleSourcePost: '공식 공지 게시물',
    attendingCountSuffix: '명 출근',
    disclaimerHeading: '팬 제작 면책 공지 및 공식 링크',
    disclaimerBody:
      '본 사이트는 타오위안 푸위안 파일럿츠 팬이 제작한 비공식 응원 가이드입니다. 좌석 시야 레이더는 공식 공개된 전반전 배치도를 바탕으로 한 2D 추정 모델이며 후반전 배치는 포함하지 않습니다. 실제 좌석 시야 및 출근 라인업은 구단 및 Pilots Crew 공식 인스타그램 공지를 기준으로 합니다.',
    officialPilotsCrew: 'Pilots Crew 공식 IG',
    officialTeam: '타오위안 파일럿츠 공식 IG',
    wikiSource: '위키백과 Pilots Crew 문서',
    modalClose: '닫기',
    modalJoinSeason: '합류 시즌',
    modalBirthday: '생일',
    modalCrossLeague: '겸임 / 경력 리그',
    modalCurrentStation: '선택 경기 전반전 배치',
    modalNotAssigned: '해당 경기 전반전 미배정 (또는 MC)',
    modalZoneSuffix: '구역 응원',
    courtsideTurnTip: '안내: 선택한 코트사이드 좌석은 응원단 앞쪽에 위치하여 치어리더가 바로 뒤편에 있습니다. 촬영 시 뒤돌아야 합니다.',
  },
} as const;

type DictKey = keyof (typeof DICT)['zh-TW'];

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  setLang: (lang: Lang) => void;
  t: (key: DictKey) => string;
  getMemberName: (member: PilotsCrewMember) => string;
  getCategoryLabel: (cat: MemberCategory) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ko' || saved === 'zh-TW') return saved;
    } catch {
      // ignore storage errors
    }
    return 'zh-TW';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang === 'ko' ? 'ko' : 'zh-Hant';
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'zh-TW' ? 'ko' : 'zh-TW'));
  const t = (key: DictKey) => DICT[lang][key];

  const getMemberName = (member: PilotsCrewMember) =>
    lang === 'ko' ? member.nameKo : member.nameZh;

  const getCategoryLabel = (cat: MemberCategory) => {
    if (cat === 'mc') return lang === 'ko' ? '응원 MC' : '應援 MC';
    if (cat === 'kr_member') return lang === 'ko' ? '한국인 멤버' : '韓籍成員';
    return lang === 'ko' ? '대만 멤버' : '台籍成員';
  };

  return (
    <LanguageContext.Provider
      value={{ lang, toggleLang, setLang, t, getMemberName, getCategoryLabel }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
