import type { CheerStationZoneId } from './arena';

export interface FirstHalfStationMatch {
  matchId: string;
  date: string;
  dayOfWeekZh: string;
  dayOfWeekKo: string;
  tipOffTime: string;
  opponentZh: string;
  opponentKo: string;
  themeZh: string;
  themeKo: string;
  postUrl: string;
  /** Official first-half cheerleader station assignments (ONLY first half; second half omitted) */
  stations: Partial<Record<CheerStationZoneId, string[]>>;
  mcIds: string[];
  noteZh?: string;
  noteKo?: string;
}

export interface HomeGameScheduleItem {
  id: string;
  monthGroup: string;
  date: string;
  dayOfWeekZh: string;
  dayOfWeekKo: string;
  time: string;
  opponentZh: string;
  opponentKo: string;
  themeZh: string;
  themeKo: string;
  attendingMemberIds: string[];
  hasFirstHalfStation?: boolean;
  postUrl: string;
}

/**
 * 基準場次：依使用者提供之官方上半場站位表（17 名成員站位），場次日期待官方站位貼文確認。
 * HOME_GAME_SCHEDULES 已依 Pilots Crew 官方 IG 2026-12-10 公布之 12、1、2 月班表補齊
 * （https://www.instagram.com/p/DgwyFyUI1Ki/）。2026-12-16 官方公布 12、1 月站位與兩處班表異動
 * （https://www.instagram.com/p/DhAckP3I2Pi/）：12/30 寧寧改娜比、1/9 ZI 改金世星；
 * 12/30、1/3、1/9、1/10、1/13 已補站位並設定 hasFirstHalfStation，2 月站位尚未公布。
 * 東超開賽時間依官方文案為 12/30 19:10、1/3 17:10（2026-12-28 以領航猿飛行預告
 * https://www.instagram.com/p/Dhemnl0ytJT/ 複核修正）。
 */
export const FIRST_HALF_STATION_MATCHES: FirstHalfStationMatch[] = [
  {
    matchId: '2026-12-30',
    date: '2026.12.30',
    dayOfWeekZh: '週三',
    dayOfWeekKo: '수요일',
    tipOffTime: '19:10',
    opponentZh: '阿布拉編織者',
    opponentKo: '阿布拉編織者',
    themeZh: 'EASL 東超主場',
    themeKo: 'EASL 홈 경기',
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
    stations: {
      P: ['elsa'],
      O: ['minsol'],
      N: ['anqi'],
      M: ['yipei'],
      L: ['kelly'],
      H: ['umia'],
      G: ['seoyoon'],
      F: ['nabi'],
      E: ['shen'],
      D: ['peichen'],
    },
    mcIds: [],
    noteZh: '官方 2026-12-16 公布 12、1 月站位；本場站位圖共 10 位。班表異動：寧寧改由娜比出席，娜比站 F 區。原班表出席名單中的牙牙未列於站位圖，其當場角色官方未說明。',
    noteKo: '2026-12-16 공식 발표 12·1월 배치입니다. 본 경기 배치도에는 10명이 있으며, 닝닝 대신 나비가 F구역에 배치되었습니다. 기존 명단의 야야는 배치도에 없고 역할은 공식 발표에 없습니다.',
  },
  {
    matchId: '2027-01-03',
    date: '2027.01.03',
    dayOfWeekZh: '週日',
    dayOfWeekKo: '일요일',
    tipOffTime: '17:10',
    opponentZh: '香港東方',
    opponentKo: '香港東方',
    themeZh: 'EASL 東超主場',
    themeKo: 'EASL 홈 경기',
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
    stations: {
      Q: ['ning'],
      P: ['anqi'],
      O: ['peichen'],
      N: ['weiwei'],
      M: ['hyohee'],
      L: ['nabi'],
      H: ['minseo', 'eva'],
      G: ['shen'],
      F: ['minsol'],
      E: ['miji'],
      D: ['yipei'],
    },
    mcIds: ['tanya'],
    noteZh: '官方 2026-12-16 公布 12、1 月站位；本場站位圖共 12 位。金旼抒站 H 區，娜比站 L 區；MC 若潼出席但未列於站位圖。',
    noteKo: '2026-12-16 공식 발표 12·1월 배치입니다. 본 경기 배치도에는 12명이 있으며, 김민서는 H구역, 나비는 L구역입니다. MC 타냐는 참석하나 배치도에 없습니다.',
  },
  {
    matchId: '2027-01-09',
    date: '2027.01.09',
    dayOfWeekZh: '週六',
    dayOfWeekKo: '토요일',
    tipOffTime: '17:00',
    opponentZh: '新竹洋基工程方舟',
    opponentKo: '新竹洋基工程方舟',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
    stations: {
      Q: ['saebyeol'],
      P: ['kelly'],
      O: ['umia'],
      N: ['elsa'],
      M: ['minsol'],
      L: ['ning'],
      H: ['baixuan', 'dabin'],
      G: ['yuna'],
      F: ['miji'],
      E: ['hyohee'],
      D: ['nabi'],
    },
    mcIds: ['tanya'],
    noteZh: '官方 2026-12-16 公布 12、1 月站位；本場站位圖共 12 位。班表異動：ZI 改由金世星出席，金世星站 Q 區；娜比站 D 區。MC 若潼出席但未列於站位圖。',
    noteKo: '2026-12-16 공식 발표 12·1월 배치입니다. 본 경기 배치도에는 12명이 있으며, ZI 대신 김새별이 Q구역, 나비는 D구역입니다. MC 타냐는 참석하나 배치도에 없습니다.',
  },
  {
    matchId: '2027-01-10',
    date: '2027.01.10',
    dayOfWeekZh: '週日',
    dayOfWeekKo: '일요일',
    tipOffTime: '17:00',
    opponentZh: '臺北富邦勇士',
    opponentKo: '臺北富邦勇士',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
    stations: {
      Q: ['yuna'],
      P: ['hyohee'],
      O: ['miji'],
      N: ['dabin'],
      M: ['eva'],
      L: ['kelly'],
      H: ['nabi'],
      G: ['umia'],
      F: ['saebyeol'],
      E: ['ning'],
      D: ['baixuan', 'minsol'],
    },
    mcIds: ['tanya'],
    noteZh: '官方 2026-12-16 公布 12、1 月站位；本場站位圖共 12 位。娜比站 H 區；MC 若潼出席但未列於站位圖。',
    noteKo: '2026-12-16 공식 발표 12·1월 배치입니다. 본 경기 배치도에는 12명이 있으며, 나비는 H구역입니다. MC 타냐는 참석하나 배치도에 없습니다.',
  },
  {
    matchId: '2027-01-13',
    date: '2027.01.13',
    dayOfWeekZh: '週三',
    dayOfWeekKo: '수요일',
    tipOffTime: '19:00',
    opponentZh: '臺北富邦勇士',
    opponentKo: '臺北富邦勇士',
    themeZh: 'PLG 主場（10/24 補賽）',
    themeKo: 'PLG 홈 경기 (10/24 연기 경기)',
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
    stations: {
      P: ['weiwei'],
      O: ['kelly'],
      N: ['yuna'],
      M: ['umia'],
      L: ['miji'],
      H: ['minsol'],
      G: ['nabi'],
      F: ['peichen'],
      E: ['saebyeol'],
      D: ['anqi'],
    },
    mcIds: ['tanya'],
    noteZh: '官方 2026-12-16 公布 12、1 月站位；本場站位圖共 10 位。娜比站 G 區；MC 若潼出席但未列於站位圖。',
    noteKo: '2026-12-16 공식 발표 12·1월 배치입니다. 본 경기 배치도에는 10명이 있으며, 나비는 G구역입니다. MC 타냐는 참석하나 배치도에 없습니다.',
  },
  {
    matchId: '2026-12-default',
    date: '場次日期待核對',
    dayOfWeekZh: '',
    dayOfWeekKo: '',
    tipOffTime: '',
    opponentZh: '桃園巨蛋主場賽事',
    opponentKo: '타오위안 아레나 홈 경기',
    themeZh: '2026–27 主場上半場官方站位',
    themeKo: '2026–27 홈 경기 전반전 공식 배치',
    postUrl: 'https://www.instagram.com/pilots_crew_official/',
    stations: {
      R: ['kelly'],
      Q: ['dabin'],
      P: ['minseo', 'baixuan'],
      O: ['seoyoon', 'anqi'],
      N: ['umia', 'hyohee', 'tanya'],
      M: ['saebyeol'],
      L: ['yipei'],
      K: ['weiwei', 'elsa'],
      H: ['zi'],
      G: ['miji'],
      F: ['nabi'],
      E: ['minsol'],
      D: ['eva'],
    },
    mcIds: ['tanya'],
    noteZh: '本場上半場共安排 17 位啦啦隊成員分駐北側橙客席 R–L、東側 K 區與南側 1F H–D 區應援；MC 若潼專任主持（不參與應援），固定駐點 N 區前工作人員席。下半場站位不予呈現。',
    noteKo: '전반전 총 17명의 치어리더가 북측 R–L, 동측 K, 남측 1F H–D 구역에 배치되며, 전담 MC 타냐(응원 미참여)는 N구역 앞 스태프석에 위치합니다. 후반전은 표시하지 않습니다.',
  },
];

export const HOME_GAME_SCHEDULES: HomeGameScheduleItem[] = [
  {
    id: '2026-12-30',
    monthGroup: '2026 年 12 月',
    date: '2026.12.30',
    dayOfWeekZh: '週三',
    dayOfWeekKo: '수요일',
    time: '19:10',
    opponentZh: '阿布拉編織者',
    opponentKo: '阿布拉編織者',
    themeZh: 'EASL 東超主場',
    themeKo: 'EASL 홈 경기',
    attendingMemberIds: ['umia', 'shen', 'nabi', 'kelly', 'peichen', 'eva', 'yipei', 'anqi', 'seoyoon', 'minsol', 'elsa'],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
  },
  {
    id: '2027-01-03',
    monthGroup: '2027 年 1 月',
    date: '2027.01.03',
    dayOfWeekZh: '週日',
    dayOfWeekKo: '일요일',
    time: '17:10',
    opponentZh: '香港東方',
    opponentKo: '香港東方',
    themeZh: 'EASL 東超主場',
    themeKo: 'EASL 홈 경기',
    attendingMemberIds: ['tanya', 'shen', 'ning', 'peichen', 'eva', 'yipei', 'nabi', 'anqi', 'minseo', 'miji', 'hyohee', 'minsol', 'weiwei'],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
  },
  {
    id: '2027-01-09',
    monthGroup: '2027 年 1 月',
    date: '2027.01.09',
    dayOfWeekZh: '週六',
    dayOfWeekKo: '토요일',
    time: '17:00',
    opponentZh: '新竹洋基工程方舟',
    opponentKo: '新竹洋基工程方舟',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    attendingMemberIds: ['tanya', 'umia', 'ning', 'kelly', 'yuna', 'saebyeol', 'baixuan', 'nabi', 'dabin', 'miji', 'hyohee', 'minsol', 'elsa'],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
  },
  {
    id: '2027-01-10',
    monthGroup: '2027 年 1 月',
    date: '2027.01.10',
    dayOfWeekZh: '週日',
    dayOfWeekKo: '일요일',
    time: '17:00',
    opponentZh: '臺北富邦勇士',
    opponentKo: '臺北富邦勇士',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    attendingMemberIds: ['tanya', 'umia', 'ning', 'kelly', 'yuna', 'eva', 'saebyeol', 'baixuan', 'nabi', 'dabin', 'miji', 'hyohee', 'minsol'],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
  },
  {
    id: '2027-01-13',
    monthGroup: '2027 年 1 月',
    date: '2027.01.13',
    dayOfWeekZh: '週三',
    dayOfWeekKo: '수요일',
    time: '19:00',
    opponentZh: '臺北富邦勇士',
    opponentKo: '臺北富邦勇士',
    themeZh: 'PLG 主場（10/24 補賽）',
    themeKo: 'PLG 홈 경기 (10/24 연기 경기)',
    attendingMemberIds: ['tanya', 'umia', 'kelly', 'yuna', 'peichen', 'saebyeol', 'nabi', 'anqi', 'miji', 'minsol', 'weiwei'],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/p/DhAckP3I2Pi/',
  },
  {
    id: '2027-02-27',
    monthGroup: '2027 年 2 月',
    date: '2027.02.27',
    dayOfWeekZh: '週六',
    dayOfWeekKo: '토요일',
    time: '17:00',
    opponentZh: '新竹洋基工程方舟',
    opponentKo: '新竹洋基工程方舟',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    attendingMemberIds: ['tanya', 'ning', 'kelly', 'yuna', 'zi', 'baixuan', 'nabi', 'minseo', 'seoyoon', 'miji', 'minsol', 'elsa'],
    postUrl: 'https://www.instagram.com/p/DgwyFyUI1Ki/',
  },
  {
    id: '2027-02-28',
    monthGroup: '2027 年 2 月',
    date: '2027.02.28',
    dayOfWeekZh: '週日',
    dayOfWeekKo: '일요일',
    time: '17:00',
    opponentZh: '臺南台鋼獵鷹',
    opponentKo: '臺南台鋼獵鷹',
    themeZh: 'PLG 主場',
    themeKo: 'PLG 홈 경기',
    attendingMemberIds: ['tanya', 'shen', 'peichen', 'yipei', 'saebyeol', 'baixuan', 'nabi', 'minseo', 'seoyoon', 'miji', 'hyohee', 'weiwei'],
    postUrl: 'https://www.instagram.com/p/DgwyFyUI1Ki/',
  },
];

export function getMemberStationZone(
  match: FirstHalfStationMatch,
  memberId: string
): CheerStationZoneId | null {
  for (const [zone, ids] of Object.entries(match.stations) as [
    CheerStationZoneId,
    string[],
  ][]) {
    if (ids.includes(memberId)) return zone;
  }
  return null;
}

export function getMatchFirstHalfMemberIds(
  match: FirstHalfStationMatch
): string[] {
  const result: string[] = [];
  for (const ids of Object.values(match.stations)) {
    if (!ids) continue;
    for (const id of ids) {
      if (!result.includes(id)) result.push(id);
    }
  }
  for (const mcId of match.mcIds) {
    if (!result.includes(mcId)) result.push(mcId);
  }
  return result;
}

