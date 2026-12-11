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
 * 基準場次：依使用者提供之官方上半場站位表（17 名成員站位）
 * 待瀏覽器採集官方 IG 12/1/2 月班表與最新站位貼文後將補齊所有場次日期與輪班。
 */
export const FIRST_HALF_STATION_MATCHES: FirstHalfStationMatch[] = [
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
    id: '2026-12-default',
    monthGroup: '2026 年 12 月',
    date: '場次日期待核對',
    dayOfWeekZh: '',
    dayOfWeekKo: '',
    time: '',
    opponentZh: '桃園巨蛋主場賽事',
    opponentKo: '타오위안 아레나 홈 경기',
    themeZh: '12 月主場出勤場次',
    themeKo: '12월 홈 경기',
    attendingMemberIds: [
      'kelly',
      'dabin',
      'minseo',
      'baixuan',
      'tanya',
      'seoyoon',
      'anqi',
      'umia',
      'hyohee',
      'saebyeol',
      'yipei',
      'weiwei',
      'elsa',
      'zi',
      'miji',
      'nabi',
      'minsol',
      'eva',
    ],
    hasFirstHalfStation: true,
    postUrl: 'https://www.instagram.com/pilots_crew_official/',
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

