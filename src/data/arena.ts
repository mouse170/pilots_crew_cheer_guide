export type CameraGearId =
  | 'iphone_18_pm'
  | 's25_ultra'
  | 'dslr_24_70'
  | 'dslr_70_200';

export type TrafficLightStatus = 'green' | 'yellow' | 'red';

export type OrientationType =
  | 'front'
  | 'angled'
  | 'behind_turn'
  | 'cross_court_back';

export type CheerStationZoneId =
  | 'R'
  | 'Q'
  | 'P'
  | 'O'
  | 'N'
  | 'M'
  | 'L'
  | 'K'
  | 'H'
  | 'G'
  | 'F'
  | 'E'
  | 'D';

export type AudienceZoneId =
  | 'R'
  | 'Q'
  | 'P'
  | 'O'
  | 'N'
  | 'M'
  | 'L'
  | 'T'
  | 'K'
  | 'FLY_W'
  | 'FLY_E'
  | 'MACH_B'
  | 'MACH_A'
  | 'VIP'
  | 'RUNWAY_W'
  | 'RUNWAY_E'
  | '1F_I'
  | '1F_H'
  | '1F_G'
  | '1F_F'
  | '1F_E'
  | '1F_D'
  | '1F_C'
  | '2F_W'
  | '2F_C'
  | '2F_E';

export type StandGroup =
  | 'north_orange'
  | 'side_stand'
  | 'courtside'
  | 'south_1f'
  | 'upper_2f';

export interface CameraGearProfile {
  id: CameraGearId;
  labelZh: string;
  labelKo: string;
  shortLabel: string;
  lensHintZh: string;
  lensHintKo: string;
  iconPath: string;
  /** Maximum distance (m) for Green (Golden Zone) when front/good angle */
  greenMaxMeters: number;
  /** Maximum distance (m) for Yellow (Safe / Usable Zone) */
  yellowMaxMeters: number;
  /** Whether cross-court long-range shooting can still reach Yellow (with back/angle note) */
  canCrossCourtYellow: boolean;
  summaryTipZh: string;
  summaryTipKo: string;
}

export const CAMERA_GEARS: CameraGearProfile[] = [
  {
    id: 'iphone_18_pm',
    labelZh: 'iPhone 18 Pro Max',
    labelKo: 'iPhone 18 Pro Max',
    shortLabel: '18 PM',
    lensHintZh: '潛望長焦 · 5x–8x',
    lensHintKo: '잠망경 망원 · 5x–8x',
    iconPath: './images/icons/gear-iphone.png',
    greenMaxMeters: 11.5,
    yellowMaxMeters: 19,
    canCrossCourtYellow: false,
    summaryTipZh:
      '綠燈 11.5m 內正面畫質最銳利；19m 內斜角可用；跨場對面受球場燈光與數位變焦限制易偏糊。',
    summaryTipKo:
      '초록 11.5m 이내 정면 화질 최적, 19m 이내 사선 촬영 가능, 코트 반대편은 조명과 디지털 줌 한계 주의.',
  },
  {
    id: 's25_ultra',
    labelZh: 'S25 Ultra',
    labelKo: 'Galaxy S25 Ultra',
    shortLabel: 'S25U',
    lensHintZh: '雙長焦 · 3x / 5x+',
    lensHintKo: '듀얼 망원 · 3x / 5x+',
    iconPath: './images/icons/gear-s25.png',
    greenMaxMeters: 13.5,
    yellowMaxMeters: 23.5,
    canCrossCourtYellow: true,
    summaryTipZh:
      '綠燈 13.5m 內遠距細節佳；23.5m 內跨鄰區可拍半身；跨場對面可拉近但多為側背角。',
    summaryTipKo:
      '초록 13.5m 이내 원거리 디테일 우수, 23.5m 이내 인접 구역 반신 촬영 가능, 코트 맞은편은 측면·후면 각도.',
  },
  {
    id: 'dslr_24_70',
    labelZh: '單眼 24-70mm',
    labelKo: 'DSLR 24-70mm',
    shortLabel: '24-70',
    lensHintZh: '標準變焦 · F2.8',
    lensHintKo: '표준 줌 · F2.8',
    iconPath: './images/icons/gear-24-70.png',
    greenMaxMeters: 7.5,
    yellowMaxMeters: 12.5,
    canCrossCourtYellow: false,
    summaryTipZh:
      '綠燈 7.5m 內前排正對半身極佳；12.5m 內需略裁切；後排與跨場焦段不足難以特寫。',
    summaryTipKo:
      '초록 7.5m 이내 앞줄 정면 반신 최적, 12.5m 이내 크롭 권장, 뒷줄 및 코트 반대편은 화각 부족.',
  },
  {
    id: 'dslr_70_200',
    labelZh: '單眼 70-200mm',
    labelKo: 'DSLR 70-200mm',
    shortLabel: '70-200',
    lensHintZh: '望遠大三元 · F2.8',
    lensHintKo: '망원 줌 · F2.8',
    iconPath: './images/icons/gear-70-200.png',
    greenMaxMeters: 18.5,
    yellowMaxMeters: 31,
    canCrossCourtYellow: true,
    summaryTipZh:
      '綠燈 18.5m 內同側跨多區壓縮特寫；31m 內 2F 與對面看台仍具清晰度，跨場須留意背向視角。',
    summaryTipKo:
      '초록 18.5m 이내 같은 측 여러 구역 압축 클로즈업, 31m 이내 2층·맞은편도 선명하나 후면 각도 유의.',
  },
];

export function getCameraGearProfile(gearId: CameraGearId): CameraGearProfile {
  return CAMERA_GEARS.find((g) => g.id === gearId) ?? CAMERA_GEARS[0];
}

export interface Point2D {
  x: number;
  y: number;
}

export interface AudienceZoneSpec {
  id: AudienceZoneId;
  group: StandGroup;
  code: string;
  labelZh: string;
  labelKo: string;
  subtitleZh: string;
  subtitleKo: string;
  rowCount: number;
  seatCountPerRow: number;
  /** Per-row seat count from row 1 (closest to court) to last row */
  rowsSeats?: number[];
  /** Seat numbering order from left to right ('desc': N->1, 'asc': 1->N) */
  direction?: 'desc' | 'asc';
  /** Visual aisle divider placed after this seat number (e.g. 5 -> 8..5 | 4..1) */
  aisleAfterSeat?: number;
  /** Official ibon ticket price (NTD) */
  priceNtd?: number;
  /** Official orientation description relative to the court */
  sideDescZh?: string;
  sideDescKo?: string;
  /** Seat coordinate at front row center (meters; court center is 0,0) */
  frontCenter: Point2D;
  /** Unit vector pointing deeper into the stand (increasing row number) */
  depthDir: Point2D;
  /** Distance per row in meters */
  rowDepthMeters: number;
  /** Elevation height at row 1 (meters above court) */
  baseElevation: number;
  /** Elevation gain per row (meters) */
  rowElevationStep: number;
  /** Lateral axis (left-to-right from viewer facing court) half-width in meters */
  lateralDir: Point2D;
  halfWidthMeters: number;
  /** Unit vector pointing in the viewer's natural facing direction (toward court) */
  viewDir: Point2D;
  /** True if cheerleaders stand directly BEHIND this courtside zone */
  isCourtsideFrontOfCheer?: boolean;
  /** Which side of court this zone is on */
  side: 'north' | 'south' | 'east' | 'west';
  /** SVG polygon/path geometry in 1000x680 viewBox */
  svgShape: string;
  /** Center point for SVG text label */
  svgLabelPos: Point2D;
  /** Optional primary adjacent cheer station */
  primaryCheerZone?: CheerStationZoneId;
}

/**
 * 桃園市立綜合體育館（桃園巨蛋）領航猿主場 2D 空間模型
 * - 場地中心為 (0, 0)，籃球場長 28m (x: -14..+14)，寬 15m (y: -7.5..+7.5)
 * - 北側（畫面上方 y < 0）：手動式伸縮看台「橙客席 R/Q/P/O/N/M/L」（8 排）與馬赫席 B/A
 * - 東側（畫面右側 x > 0）：飛人席 A1–A3 與橙客席 K
 * - 西側（畫面左側 x < 0）：飛人席 D3–D1 與橙客席 T
 * - 南側（畫面下方 y > 0）：VIP 包廂、跑道席(一)/(二)、南側應援區、電動伸縮看台 1F I~C、2F 塔台席
 */
export const AUDIENCE_ZONES: AudienceZoneSpec[] = [
  // === 北側 橙客席 R / Q / P / O / N / M / L (8 排直排手動伸縮看台) ===
  {
    id: 'R',
    group: 'north_orange',
    code: 'R',
    labelZh: '橙客席 R 區',
    labelKo: '오렌지존 R구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,500',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,500',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1500,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: -13.2, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 255 34 L 323 34 L 323 94 L 255 94 Z',
    svgLabelPos: { x: 289, y: 66 },
    primaryCheerZone: 'R',
  },
  {
    id: 'Q',
    group: 'north_orange',
    code: 'Q',
    labelZh: '橙客席 Q 區',
    labelKo: '오렌지존 Q구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,700',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,700',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1700,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: -8.8, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 326 34 L 394 34 L 394 94 L 326 94 Z',
    svgLabelPos: { x: 360, y: 66 },
    primaryCheerZone: 'Q',
  },
  {
    id: 'P',
    group: 'north_orange',
    code: 'P',
    labelZh: '橙客席 P 區',
    labelKo: '오렌지존 P구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,800',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,800',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1800,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: -4.4, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 397 34 L 465 34 L 465 94 L 397 94 Z',
    svgLabelPos: { x: 431, y: 66 },
    primaryCheerZone: 'P',
  },
  {
    id: 'O',
    group: 'north_orange',
    code: 'O',
    labelZh: '橙客席 O 區',
    labelKo: '오렌지존 O구역',
    subtitleZh: '北側正中央橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,800',
    subtitleKo: '북측 중앙 오렌지존 · 8열 · 8→1 · NT$ 1,800',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1800,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: 0, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 468 34 L 532 34 L 532 94 L 468 94 Z',
    svgLabelPos: { x: 500, y: 66 },
    primaryCheerZone: 'O',
  },
  {
    id: 'N',
    group: 'north_orange',
    code: 'N',
    labelZh: '橙客席 N 區',
    labelKo: '오렌지존 N구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,800',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,800',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1800,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: 4.4, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 535 34 L 603 34 L 603 94 L 535 94 Z',
    svgLabelPos: { x: 569, y: 66 },
    primaryCheerZone: 'N',
  },
  {
    id: 'M',
    group: 'north_orange',
    code: 'M',
    labelZh: '橙客席 M 區',
    labelKo: '오렌지존 M구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,700',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,700',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1700,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: 8.8, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 606 34 L 674 34 L 674 94 L 606 94 Z',
    svgLabelPos: { x: 640, y: 66 },
    primaryCheerZone: 'M',
  },
  {
    id: 'L',
    group: 'north_orange',
    code: 'L',
    labelZh: '橙客席 L 區',
    labelKo: '오렌지존 L구역',
    subtitleZh: '北側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,500',
    subtitleKo: '북측 오렌지존 · 8열 · 8→1 · NT$ 1,500',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1500,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: 13.2, y: -13.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.85,
    baseElevation: 1.0,
    rowElevationStep: 0.35,
    lateralDir: { x: -1, y: 0 },
    halfWidthMeters: 2.1,
    viewDir: { x: 0, y: 1 },
    side: 'north',
    svgShape: 'M 677 34 L 745 34 L 745 94 L 677 94 Z',
    svgLabelPos: { x: 711, y: 66 },
    primaryCheerZone: 'L',
  },

  // === 東西兩側 橙客席 T / K 與 飛人席 ===
  {
    id: 'T',
    group: 'side_stand',
    code: 'T',
    labelZh: '橙客席 T 區',
    labelKo: '오렌지존 T구역',
    subtitleZh: '西側籃架後方看台 · 側看北側 R/Q 與南側 H 區',
    subtitleKo: '서측 골대 뒤 스탠드',
    rowCount: 6,
    seatCountPerRow: 10,
    frontCenter: { x: -19.2, y: -4.2 },
    depthDir: { x: -1, y: 0 },
    rowDepthMeters: 0.85,
    baseElevation: 1.2,
    rowElevationStep: 0.35,
    lateralDir: { x: 0, y: 1 },
    halfWidthMeters: 2.8,
    viewDir: { x: 1, y: 0 },
    side: 'west',
    svgShape: 'M 176 176 L 268 176 L 268 232 L 176 232 Z',
    svgLabelPos: { x: 222, y: 206 },
  },
  {
    id: 'K',
    group: 'side_stand',
    code: 'K',
    labelZh: '橙客席 K 區',
    labelKo: '오렌지존 K구역',
    subtitleZh: '東側橙客席 · 8 排 · 每排 8→1（走道 5|4）· NT$ 1,400',
    subtitleKo: '동측 오렌지존 · 8열 · 8→1 · NT$ 1,400',
    rowCount: 8,
    seatCountPerRow: 8,
    rowsSeats: [8, 8, 8, 8, 8, 8, 8, 8],
    direction: 'desc',
    aisleAfterSeat: 5,
    priceNtd: 1400,
    sideDescZh: '球場對面看台，面對球場',
    sideDescKo: '코트 맞은편 스탠드 · 코트 정면',
    frontCenter: { x: 19.2, y: -3.2 },
    depthDir: { x: 1, y: 0 },
    rowDepthMeters: 0.85,
    baseElevation: 1.2,
    rowElevationStep: 0.35,
    lateralDir: { x: 0, y: -1 },
    halfWidthMeters: 2.8,
    viewDir: { x: -1, y: 0 },
    side: 'east',
    svgShape: 'M 732 176 L 824 176 L 824 232 L 732 232 Z',
    svgLabelPos: { x: 778, y: 206 },
    primaryCheerZone: 'K',
  },
  {
    id: 'FLY_W',
    group: 'side_stand',
    code: '飛人D',
    labelZh: '飛人席（D1–D3）',
    labelKo: '플라이어석 D1–D3',
    subtitleZh: '西側底線籃下席 · 近距觀賽並可斜望 R 與 H 區',
    subtitleKo: '서측 엔드라인 좌석',
    rowCount: 3,
    seatCountPerRow: 10,
    frontCenter: { x: -15.8, y: 2.2 },
    depthDir: { x: -1, y: 0 },
    rowDepthMeters: 0.95,
    baseElevation: 0.2,
    rowElevationStep: 0.15,
    lateralDir: { x: 0, y: 1 },
    halfWidthMeters: 3.4,
    viewDir: { x: 1, y: 0 },
    side: 'west',
    svgShape: 'M 208 262 L 292 262 L 292 346 L 208 346 Z',
    svgLabelPos: { x: 250, y: 306 },
  },
  {
    id: 'FLY_E',
    group: 'side_stand',
    code: '飛人A',
    labelZh: '飛人席（A1–A3）',
    labelKo: '플라이어석 A1–A3',
    subtitleZh: '東側底線籃下席 · 緊鄰 K 區與 D 區雙重應援視角',
    subtitleKo: '동측 엔드라인 좌석 · K구역 인접',
    rowCount: 3,
    seatCountPerRow: 10,
    frontCenter: { x: 15.8, y: 2.2 },
    depthDir: { x: 1, y: 0 },
    rowDepthMeters: 0.95,
    baseElevation: 0.2,
    rowElevationStep: 0.15,
    lateralDir: { x: 0, y: 1 },
    halfWidthMeters: 3.4,
    viewDir: { x: -1, y: 0 },
    side: 'east',
    svgShape: 'M 708 262 L 792 262 L 792 346 L 708 346 Z',
    svgLabelPos: { x: 750, y: 306 },
    primaryCheerZone: 'K',
  },

  // === 場邊席（馬赫席、VIP 包廂、跑道席）===
  {
    id: 'MACH_B',
    group: 'courtside',
    code: '馬赫B',
    labelZh: '馬赫席 B（客隊後方）',
    labelKo: '마하석 B (원정 뒤)',
    subtitleZh: '位於北側應援區前方 · 啦啦隊 R/Q/P 在身後需回頭',
    subtitleKo: '북측 응원단 앞 · 뒤돌아 촬영 필요',
    rowCount: 2,
    seatCountPerRow: 12,
    frontCenter: { x: -7.2, y: -9.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.9,
    baseElevation: 0.2,
    rowElevationStep: 0.15,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 4.8,
    viewDir: { x: 0, y: 1 },
    isCourtsideFrontOfCheer: true,
    side: 'north',
    svgShape: 'M 304 134 L 468 134 L 468 164 L 304 164 Z',
    svgLabelPos: { x: 386, y: 152 },
    primaryCheerZone: 'P',
  },
  {
    id: 'MACH_A',
    group: 'courtside',
    code: '馬赫A',
    labelZh: '馬赫席 A（主隊後方）',
    labelKo: '마하석 A (홈팀 뒤)',
    subtitleZh: '位於北側應援區前方 · 啦啦隊 N/M/L 在身後需回頭',
    subtitleKo: '북측 응원단 앞 · 뒤돌아 촬영 필요',
    rowCount: 2,
    seatCountPerRow: 12,
    frontCenter: { x: 7.2, y: -9.4 },
    depthDir: { x: 0, y: -1 },
    rowDepthMeters: 0.9,
    baseElevation: 0.2,
    rowElevationStep: 0.15,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 4.8,
    viewDir: { x: 0, y: 1 },
    isCourtsideFrontOfCheer: true,
    side: 'north',
    svgShape: 'M 532 134 L 696 134 L 696 164 L 532 164 Z',
    svgLabelPos: { x: 614, y: 152 },
    primaryCheerZone: 'N',
  },
  {
    id: 'VIP',
    group: 'courtside',
    code: 'VIP',
    labelZh: 'VIP 包廂（A–D）',
    labelKo: 'VIP 박스 A–D',
    subtitleZh: '南側場邊尊榮席 · 1F 應援區 H/G 位於身後',
    subtitleKo: '남측 코트사이드 · 응원단 뒤편 위치',
    rowCount: 2,
    seatCountPerRow: 8,
    frontCenter: { x: -11.4, y: 9.4 },
    depthDir: { x: 0, y: 1 },
    rowDepthMeters: 0.95,
    baseElevation: 0.1,
    rowElevationStep: 0.1,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 2.6,
    viewDir: { x: 0, y: -1 },
    isCourtsideFrontOfCheer: true,
    side: 'south',
    svgShape: 'M 304 352 L 392 352 L 392 396 L 304 396 Z',
    svgLabelPos: { x: 348, y: 377 },
    primaryCheerZone: 'H',
  },
  {
    id: 'RUNWAY_W',
    group: 'courtside',
    code: '跑道西',
    labelZh: '跑道席西側（一／二）',
    labelKo: '런웨이석 서측',
    subtitleZh: '主播台左側場邊席 · 南側應援區 G/F 位於身後',
    subtitleKo: '중계석 좌측 코트사이드 · 응원단 뒤편',
    rowCount: 2,
    seatCountPerRow: 10,
    frontCenter: { x: -4.8, y: 9.4 },
    depthDir: { x: 0, y: 1 },
    rowDepthMeters: 0.95,
    baseElevation: 0.1,
    rowElevationStep: 0.12,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 3.1,
    viewDir: { x: 0, y: -1 },
    isCourtsideFrontOfCheer: true,
    side: 'south',
    svgShape: 'M 398 352 L 478 352 L 478 396 L 398 396 Z',
    svgLabelPos: { x: 438, y: 377 },
    primaryCheerZone: 'G',
  },
  {
    id: 'RUNWAY_E',
    group: 'courtside',
    code: '跑道東',
    labelZh: '跑道席東側（一／二）',
    labelKo: '런웨이석 동측',
    subtitleZh: '主播台右側場邊席 · 南側應援區 F/E/D 位於身後',
    subtitleKo: '중계석 우측 코트사이드 · 응원단 뒤편',
    rowCount: 2,
    seatCountPerRow: 14,
    frontCenter: { x: 6.8, y: 9.4 },
    depthDir: { x: 0, y: 1 },
    rowDepthMeters: 0.95,
    baseElevation: 0.1,
    rowElevationStep: 0.12,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 5.5,
    viewDir: { x: 0, y: -1 },
    isCourtsideFrontOfCheer: true,
    side: 'south',
    svgShape: 'M 522 352 L 696 352 L 696 396 L 522 396 Z',
    svgLabelPos: { x: 609, y: 377 },
    primaryCheerZone: 'E',
  },

  // === 南側 1F 弧形電動伸縮看台 (I / H / G / F / E / D / C) ===
  {
    id: '1F_I',
    group: 'south_1f',
    code: 'I',
    labelZh: '1F I 區（弧形看台）',
    labelKo: '1F I구역 (곡면 스탠드)',
    subtitleZh: '南側弧形看台最西側 · 10 排 · 斜望 H 區應援',
    subtitleKo: '남측 곡면 최서측 · 10열',
    rowCount: 10,
    seatCountPerRow: 14,
    frontCenter: { x: -20.5, y: 8.2 },
    depthDir: { x: -0.78, y: 0.62 },
    rowDepthMeters: 0.85,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.62, y: 0.78 },
    halfWidthMeters: 3.4,
    viewDir: { x: 0.78, y: -0.62 },
    side: 'south',
    svgShape: 'M 105 268 L 170 245 L 194 358 L 122 398 Z',
    svgLabelPos: { x: 148, y: 320 },
  },
  {
    id: '1F_H',
    group: 'south_1f',
    code: 'H',
    labelZh: '航廈席 1F H 區',
    labelKo: '1F H구역 (터미널석)',
    subtitleZh: '南側航廈席左翼（約 44°）· 13 排 · 走道 11|10 · NT$ 500',
    subtitleKo: '남측 터미널석 좌익 (약 44°) · 13열 · NT$ 500',
    rowCount: 13,
    seatCountPerRow: 25,
    rowsSeats: [22, 22, 22, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25],
    direction: 'desc',
    aisleAfterSeat: 11,
    priceNtd: 500,
    sideDescZh: '近側／側邊看台，面對球場',
    sideDescKo: '근측 스탠드 · 코트 정면',
    frontCenter: { x: -15.4, y: 11.4 },
    depthDir: { x: -0.695, y: 0.719 },
    rowDepthMeters: 0.82,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.719, y: 0.695 },
    halfWidthMeters: 3.8,
    viewDir: { x: 0.695, y: -0.719 },
    side: 'south',
    svgShape: 'M 206 322 L 288 394 L 210 474 L 118 378 Z',
    svgLabelPos: { x: 206, y: 396 },
    primaryCheerZone: 'H',
  },
  {
    id: '1F_G',
    group: 'south_1f',
    code: 'G',
    labelZh: '航廈席 1F G 區',
    labelKo: '1F G구역 (터미널석)',
    subtitleZh: '南側航廈席（約 23°）· 13 排 · 20→26 席 · NT$ 600',
    subtitleKo: '남측 터미널석 (약 23°) · 13열 · NT$ 600',
    rowCount: 13,
    seatCountPerRow: 26,
    rowsSeats: [20, 20, 20, 22, 22, 22, 24, 24, 24, 26, 26, 26, 26],
    direction: 'desc',
    priceNtd: 600,
    sideDescZh: '近側／側邊看台，面對球場',
    sideDescKo: '근측 스탠드 · 코트 정면',
    frontCenter: { x: -8.1, y: 15.1 },
    depthDir: { x: -0.391, y: 0.921 },
    rowDepthMeters: 0.82,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.921, y: 0.391 },
    halfWidthMeters: 3.8,
    viewDir: { x: 0.391, y: -0.921 },
    side: 'south',
    svgShape: 'M 296 400 L 420 452 L 382 554 L 218 480 Z',
    svgLabelPos: { x: 329, y: 474 },
    primaryCheerZone: 'G',
  },
  {
    id: '1F_F',
    group: 'south_1f',
    code: 'F',
    labelZh: '航廈席 1F F 區',
    labelKo: '1F F구역 (터미널석 중앙)',
    subtitleZh: '南側正中央航廈席 · 13 排 · 20→26 席 · NT$ 700',
    subtitleKo: '남측 정중앙 터미널석 · 13열 · NT$ 700',
    rowCount: 13,
    seatCountPerRow: 26,
    rowsSeats: [20, 20, 20, 22, 22, 22, 24, 24, 24, 26, 26, 26, 26],
    direction: 'desc',
    priceNtd: 700,
    sideDescZh: '近側／側邊看台，面對球場',
    sideDescKo: '근측 스탠드 · 코트 정면',
    frontCenter: { x: 0, y: 16.4 },
    depthDir: { x: 0, y: 1 },
    rowDepthMeters: 0.82,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 4.1,
    viewDir: { x: 0, y: -1 },
    side: 'south',
    svgShape: 'M 426 456 L 574 456 L 606 562 L 394 562 Z',
    svgLabelPos: { x: 500, y: 510 },
    primaryCheerZone: 'F',
  },
  {
    id: '1F_E',
    group: 'south_1f',
    code: 'E',
    labelZh: '航廈席 1F E 區',
    labelKo: '1F E구역 (터미널석)',
    subtitleZh: '南側航廈席（約 23°）· 13 排 · 20→26 席 · NT$ 600',
    subtitleKo: '남측 터미널석 (약 23°) · 13열 · NT$ 600',
    rowCount: 13,
    seatCountPerRow: 26,
    rowsSeats: [20, 20, 20, 22, 22, 22, 24, 24, 24, 26, 26, 26, 26],
    direction: 'desc',
    priceNtd: 600,
    sideDescZh: '近側／側邊看台，面對球場',
    sideDescKo: '근측 스탠드 · 코트 정면',
    frontCenter: { x: 8.1, y: 15.1 },
    depthDir: { x: 0.391, y: 0.921 },
    rowDepthMeters: 0.82,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.921, y: -0.391 },
    halfWidthMeters: 3.8,
    viewDir: { x: -0.391, y: -0.921 },
    side: 'south',
    svgShape: 'M 580 452 L 704 400 L 782 480 L 618 554 Z',
    svgLabelPos: { x: 671, y: 474 },
    primaryCheerZone: 'E',
  },
  {
    id: '1F_D',
    group: 'south_1f',
    code: 'D',
    labelZh: '航廈席 1F D 區',
    labelKo: '1F D구역 (터미널석)',
    subtitleZh: '南側航廈席右翼（約 44°）· 13 排 · 22→25 席 · NT$ 500',
    subtitleKo: '남측 터미널석 우익 (약 44°) · 13열 · NT$ 500',
    rowCount: 13,
    seatCountPerRow: 25,
    rowsSeats: [22, 22, 22, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25],
    direction: 'desc',
    priceNtd: 500,
    sideDescZh: '近側／側邊看台，面對球場',
    sideDescKo: '근측 스탠드 · 코트 정면',
    frontCenter: { x: 15.4, y: 11.4 },
    depthDir: { x: 0.695, y: 0.719 },
    rowDepthMeters: 0.82,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.719, y: -0.695 },
    halfWidthMeters: 3.8,
    viewDir: { x: -0.695, y: -0.719 },
    side: 'south',
    svgShape: 'M 712 394 L 794 322 L 882 378 L 790 474 Z',
    svgLabelPos: { x: 794, y: 396 },
    primaryCheerZone: 'D',
  },
  {
    id: '1F_C',
    group: 'south_1f',
    code: 'C',
    labelZh: '1F C 區（弧形看台）',
    labelKo: '1F C구역 (곡면 스탠드)',
    subtitleZh: '南側弧形看台最東側 · 10 排 · 斜望 D 區與 K 區',
    subtitleKo: '남측 곡면 최동측 · 10열',
    rowCount: 10,
    seatCountPerRow: 14,
    frontCenter: { x: 20.5, y: 8.2 },
    depthDir: { x: 0.78, y: 0.62 },
    rowDepthMeters: 0.85,
    baseElevation: 1.2,
    rowElevationStep: 0.36,
    lateralDir: { x: 0.62, y: -0.78 },
    halfWidthMeters: 3.4,
    viewDir: { x: -0.78, y: -0.62 },
    side: 'south',
    svgShape: 'M 830 245 L 895 268 L 878 398 L 806 358 Z',
    svgLabelPos: { x: 852, y: 320 },
  },

  // === 2F 塔台席（自由入座）===
  {
    id: '2F_W',
    group: 'upper_2f',
    code: '2F西',
    labelZh: '2F 塔台席（西側自由入座）',
    labelKo: '2F 타워석 서측 (자유석)',
    subtitleZh: '高層俯瞰看台（對應 H/G 上方）· 建議望遠焦段',
    subtitleKo: '상층 전망석 (H/G 상단) · 망원 권장',
    rowCount: 6,
    seatCountPerRow: 20,
    frontCenter: { x: -16.5, y: 24.5 },
    depthDir: { x: -0.4, y: 0.916 },
    rowDepthMeters: 0.9,
    baseElevation: 7.4,
    rowElevationStep: 0.45,
    lateralDir: { x: 0.916, y: 0.4 },
    halfWidthMeters: 6.5,
    viewDir: { x: 0.4, y: -0.916 },
    side: 'south',
    svgShape: 'M 108 424 L 216 512 L 386 564 L 368 626 L 172 566 L 62 462 Z',
    svgLabelPos: { x: 222, y: 552 },
  },
  {
    id: '2F_C',
    group: 'upper_2f',
    code: '2F中',
    labelZh: '2F 塔台席（中央自由入座）',
    labelKo: '2F 타워석 중앙 (자유석)',
    subtitleZh: '高層正中央俯瞰看台（對應 F 上方）· 70-200mm 可收全場',
    subtitleKo: '상층 정중앙 전망석 (F 상단)',
    rowCount: 6,
    seatCountPerRow: 24,
    frontCenter: { x: 0, y: 27.6 },
    depthDir: { x: 0, y: 1 },
    rowDepthMeters: 0.9,
    baseElevation: 7.4,
    rowElevationStep: 0.45,
    lateralDir: { x: 1, y: 0 },
    halfWidthMeters: 7.0,
    viewDir: { x: 0, y: -1 },
    side: 'south',
    svgShape: 'M 394 566 L 606 566 L 624 630 L 376 630 Z',
    svgLabelPos: { x: 500, y: 602 },
  },
  {
    id: '2F_E',
    group: 'upper_2f',
    code: '2F東',
    labelZh: '2F 塔台席（東側自由入座）',
    labelKo: '2F 타워석 동측 (자유석)',
    subtitleZh: '高層俯瞰看台（對應 E/D 上方）· 建議望遠焦段',
    subtitleKo: '상층 전망석 (E/D 상단) · 망원 권장',
    rowCount: 6,
    seatCountPerRow: 20,
    frontCenter: { x: 16.5, y: 24.5 },
    depthDir: { x: 0.4, y: 0.916 },
    rowDepthMeters: 0.9,
    baseElevation: 7.4,
    rowElevationStep: 0.45,
    lateralDir: { x: 0.916, y: -0.4 },
    halfWidthMeters: 6.5,
    viewDir: { x: -0.4, y: -0.916 },
    side: 'south',
    svgShape: 'M 614 564 L 784 512 L 892 424 L 938 462 L 828 566 L 632 626 Z',
    svgLabelPos: { x: 778, y: 552 },
  },
];

export const AUDIENCE_ZONE_MAP = new Map<AudienceZoneId, AudienceZoneSpec>(
  AUDIENCE_ZONES.map((z) => [z.id, z])
);

/** 僅保留有啦啦隊實際站位的 13 個看台分區（北側 R–L、東側 K、南側 1F H–D） */
export const SELECTABLE_ZONE_IDS: AudienceZoneId[] = [
  'R',
  'Q',
  'P',
  'O',
  'N',
  'M',
  'L',
  'K',
  '1F_H',
  '1F_G',
  '1F_F',
  '1F_E',
  '1F_D',
];

export const SELECTABLE_AUDIENCE_ZONES: AudienceZoneSpec[] =
  AUDIENCE_ZONES.filter((z) => SELECTABLE_ZONE_IDS.includes(z.id));

export interface CheerStationAnchor {
  zone: CheerStationZoneId;
  side: 'north' | 'south' | 'east';
  center: Point2D;
  elevation: number;
  /** Direction the cheerleader faces when cheering for fans */
  facing: Point2D;
  /** Lateral axis when 2 cheerleaders share a zone */
  slotAxis: Point2D;
  /** SVG coordinates in 1000x680 viewBox for single or dual avatars */
  svgAnchor: Point2D;
  svgSlotOffset: Point2D;
}

export const CHEER_STATION_ANCHORS: Record<CheerStationZoneId, CheerStationAnchor> = {
  R: {
    zone: 'R',
    side: 'north',
    center: { x: -13.2, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 289, y: 112 },
    svgSlotOffset: { x: 14, y: 0 },
  },
  Q: {
    zone: 'Q',
    side: 'north',
    center: { x: -8.8, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 360, y: 112 },
    svgSlotOffset: { x: 14, y: 0 },
  },
  P: {
    zone: 'P',
    side: 'north',
    center: { x: -4.4, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 431, y: 112 },
    svgSlotOffset: { x: 16, y: 0 },
  },
  O: {
    zone: 'O',
    side: 'north',
    center: { x: 0, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 500, y: 112 },
    svgSlotOffset: { x: 16, y: 0 },
  },
  N: {
    zone: 'N',
    side: 'north',
    center: { x: 4.4, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 569, y: 112 },
    svgSlotOffset: { x: 13, y: 0 },
  },
  M: {
    zone: 'M',
    side: 'north',
    center: { x: 8.8, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 640, y: 112 },
    svgSlotOffset: { x: 14, y: 0 },
  },
  L: {
    zone: 'L',
    side: 'north',
    center: { x: 13.2, y: -11.4 },
    elevation: 0.6,
    facing: { x: 0, y: -1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 711, y: 112 },
    svgSlotOffset: { x: 14, y: 0 },
  },
  K: {
    zone: 'K',
    side: 'east',
    center: { x: 17.2, y: -3.2 },
    elevation: 0.7,
    facing: { x: 1, y: 0 },
    slotAxis: { x: 0, y: 1 },
    svgAnchor: { x: 710, y: 204 },
    svgSlotOffset: { x: 0, y: 18 },
  },
  H: {
    zone: 'H',
    side: 'south',
    center: { x: -13.9, y: 9.8 },
    elevation: 0.6,
    facing: { x: -0.695, y: 0.719 },
    slotAxis: { x: 0.719, y: 0.695 },
    svgAnchor: { x: 266, y: 344 },
    svgSlotOffset: { x: 12, y: 11 },
  },
  G: {
    zone: 'G',
    side: 'south',
    center: { x: -7.4, y: 13.0 },
    elevation: 0.6,
    facing: { x: -0.391, y: 0.921 },
    slotAxis: { x: 0.921, y: 0.391 },
    svgAnchor: { x: 370, y: 412 },
    svgSlotOffset: { x: 14, y: 6 },
  },
  F: {
    zone: 'F',
    side: 'south',
    center: { x: 0, y: 13.9 },
    elevation: 0.6,
    facing: { x: 0, y: 1 },
    slotAxis: { x: 1, y: 0 },
    svgAnchor: { x: 500, y: 432 },
    svgSlotOffset: { x: 15, y: 0 },
  },
  E: {
    zone: 'E',
    side: 'south',
    center: { x: 7.4, y: 13.0 },
    elevation: 0.6,
    facing: { x: 0.391, y: 0.921 },
    slotAxis: { x: 0.921, y: -0.391 },
    svgAnchor: { x: 630, y: 412 },
    svgSlotOffset: { x: 14, y: -6 },
  },
  D: {
    zone: 'D',
    side: 'south',
    center: { x: 13.9, y: 9.8 },
    elevation: 0.6,
    facing: { x: 0.695, y: 0.719 },
    slotAxis: { x: 0.719, y: -0.695 },
    svgAnchor: { x: 734, y: 344 },
    svgSlotOffset: { x: 12, y: -11 },
  },
};

export interface UserSeatSelection {
  zoneId: AudienceZoneId;
  /** 1-based row number */
  row: number;
  /** Normalized lateral position within the zone: -1 (left) to +1 (right) */
  seatRatio: number;
}

export interface ComputedSeatPoint {
  x: number;
  y: number;
  elevation: number;
  zone: AudienceZoneSpec;
  estimatedSeatNumber: number;
}

export function getRowSeatCount(zone: AudienceZoneSpec, row: number): number {
  const idx = Math.max(0, Math.min(zone.rowCount - 1, row - 1));
  return zone.rowsSeats?.[idx] ?? zone.seatCountPerRow;
}

export function getOrderedSeatNumbers(
  zone: AudienceZoneSpec,
  row: number = 1
): number[] {
  const n = Math.max(1, getRowSeatCount(zone, row));
  if (zone.direction === 'asc') {
    return Array.from({ length: n }, (_, i) => i + 1);
  }
  // ibon 桃園巨蛋可選位區域（橙客席 K–R、航廈席 H–D）皆為連續編號且由左至右遞減至 1
  return Array.from({ length: n }, (_, i) => n - i);
}

export function ratioToSeatNumber(
  zone: AudienceZoneSpec,
  seatRatio: number,
  row: number = 1
): number {
  const ordered = getOrderedSeatNumbers(zone, row);
  const clamped = Math.max(-1, Math.min(1, seatRatio));
  const idx = Math.max(
    0,
    Math.min(
      ordered.length - 1,
      Math.round(((clamped + 1) / 2) * (ordered.length - 1))
    )
  );
  return ordered[idx];
}

export function seatNumberToRatio(
  zone: AudienceZoneSpec,
  seatNumber: number,
  row: number = 1
): number {
  const ordered = getOrderedSeatNumbers(zone, row);
  if (ordered.length <= 1) return 0;
  const idx = ordered.indexOf(seatNumber);
  if (idx === -1) return 0;
  return (idx / (ordered.length - 1)) * 2 - 1;
}

export function computeUserSeatPoint(sel: UserSeatSelection): ComputedSeatPoint {
  const rawZone = AUDIENCE_ZONE_MAP.get(sel.zoneId);
  const zone =
    rawZone && SELECTABLE_ZONE_IDS.includes(rawZone.id)
      ? rawZone
      : (AUDIENCE_ZONE_MAP.get('O') ?? AUDIENCE_ZONES[3]);
  const clampedRow = Math.max(1, Math.min(zone.rowCount, sel.row));
  const clampedRatio = Math.max(-1, Math.min(1, sel.seatRatio));

  const depthDist = (clampedRow - 1) * zone.rowDepthMeters;
  const lateralOffset = clampedRatio * zone.halfWidthMeters;

  const x =
    zone.frontCenter.x +
    zone.depthDir.x * depthDist +
    zone.lateralDir.x * lateralOffset;
  const y =
    zone.frontCenter.y +
    zone.depthDir.y * depthDist +
    zone.lateralDir.y * lateralOffset;
  const elevation =
    zone.baseElevation + (clampedRow - 1) * zone.rowElevationStep;

  const estimatedSeatNumber = ratioToSeatNumber(zone, clampedRatio, clampedRow);

  return { x, y, elevation, zone, estimatedSeatNumber };
}

export interface MemberSightEvaluation {
  memberId: string;
  stationZone: CheerStationZoneId;
  slotIndex: number;
  slotTotal: number;
  distanceMeters: number;
  planarDistanceMeters: number;
  /** Angle between cheerleader facing vector and cheerleader->fan vector (0 = dead front face) */
  faceAngleDeg: number;
  /** Signed angle relative to fan's view toward court (-180..+180; negative = left, positive = right) */
  bearingFromFanDeg: number;
  orientation: OrientationType;
  trafficLight: TrafficLightStatus;
  /** Numeric score (higher is better) for sorting closest/best members */
  viewScore: number;
  directionZh: string;
  directionKo: string;
  orientationLabelZh: string;
  orientationLabelKo: string;
  trafficLabelZh: string;
  trafficLabelKo: string;
  svgPos: Point2D;
}

export function evaluateMemberSight(
  seatPoint: ComputedSeatPoint,
  memberId: string,
  stationZone: CheerStationZoneId,
  slotIndex: number,
  slotTotal: number,
  gearId: CameraGearId,
  isMc: boolean = false
): MemberSightEvaluation {
  const anchor = CHEER_STATION_ANCHORS[stationZone];
  const gear = getCameraGearProfile(gearId);

  const slotShiftMeters =
    slotTotal <= 1 ? 0 : (slotIndex - (slotTotal - 1) / 2) * 1.9;
  const mx = anchor.center.x + anchor.slotAxis.x * slotShiftMeters;
  const my = anchor.center.y + anchor.slotAxis.y * slotShiftMeters;
  const mz = anchor.elevation;

  const dx = seatPoint.x - mx;
  const dy = seatPoint.y - my;
  const dz = seatPoint.elevation - mz;

  const planarDistanceMeters = Math.hypot(dx, dy);
  const distanceMeters = Math.hypot(planarDistanceMeters, dz);

  // Vector from cheerleader to fan
  const toFanLen = Math.max(planarDistanceMeters, 0.001);
  const toFanX = dx / toFanLen;
  const toFanY = dy / toFanLen;

  // Dot product with cheerleader's facing vector
  const faceDot = Math.max(
    -1,
    Math.min(1, anchor.facing.x * toFanX + anchor.facing.y * toFanY)
  );
  const faceAngleDeg = (Math.acos(faceDot) * 180) / Math.PI;

  // Vector from fan to cheerleader (for left/right/behind bearing)
  const toMemberX = -toFanX;
  const toMemberY = -toFanY;
  const vx = seatPoint.zone.viewDir.x;
  const vy = seatPoint.zone.viewDir.y;
  // Cross product (2D) & dot product: screen y points down, so fan's "right" is (-vy, vx)
  const forwardDot = vx * toMemberX + vy * toMemberY;
  const rightDot = -vy * toMemberX + vx * toMemberY;
  const bearingFromFanDeg = (Math.atan2(rightDot, forwardDot) * 180) / Math.PI;

  const isSameSide = seatPoint.zone.side === anchor.side;
  const isAdjacentEastSouth =
    (seatPoint.zone.id === 'FLY_E' ||
      seatPoint.zone.id === '1F_D' ||
      seatPoint.zone.id === '1F_C' ||
      seatPoint.zone.id === 'L') &&
    stationZone === 'K';

  // Determine orientation type
  let orientation: OrientationType;
  if (
    seatPoint.zone.isCourtsideFrontOfCheer &&
    isSameSide &&
    Math.abs(bearingFromFanDeg) > 95
  ) {
    orientation = 'behind_turn';
  } else if (isMc) {
    // MC 駐點 N 區前工作人員席面對全場主持，對側看台不視為純背向，依距離與角度判定可拍性
    orientation = faceAngleDeg <= 56 ? 'front' : 'angled';
  } else if (!isSameSide && !isAdjacentEastSouth && faceAngleDeg > 105) {
    orientation = 'cross_court_back';
  } else if (faceAngleDeg <= 56) {
    orientation = 'front';
  } else if (faceAngleDeg <= 108) {
    orientation = 'angled';
  } else {
    orientation = 'cross_court_back';
  }

  // Evaluate traffic light combining 2D distance + orientation
  let trafficLight: TrafficLightStatus = 'red';
  if (orientation === 'front') {
    if (distanceMeters <= gear.greenMaxMeters) {
      trafficLight = 'green';
    } else if (distanceMeters <= gear.yellowMaxMeters) {
      trafficLight = 'yellow';
    } else {
      trafficLight = 'red';
    }
  } else if (orientation === 'angled') {
    // Angled view has slightly tighter green zone (82% of front threshold)
    if (distanceMeters <= gear.greenMaxMeters * 0.82) {
      trafficLight = 'green';
    } else if (distanceMeters <= gear.yellowMaxMeters) {
      trafficLight = 'yellow';
    } else {
      trafficLight = 'red';
    }
  } else if (orientation === 'behind_turn') {
    // Courtside seats: cheerleaders are super close, just behind you (Yellow max unless turning)
    if (distanceMeters <= Math.max(gear.yellowMaxMeters * 0.65, 9)) {
      trafficLight = 'yellow';
    } else {
      trafficLight = 'red';
    }
  } else {
    // Cross-court back view: cap at yellow for telephoto/S25U within yellowMaxMeters
    if (gear.canCrossCourtYellow && distanceMeters <= gear.yellowMaxMeters) {
      trafficLight = 'yellow';
    } else {
      trafficLight = 'red';
    }
  }

  // Direction text relative to fan's view
  let directionZh: string;
  let directionKo: string;
  if (orientation === 'behind_turn') {
    directionZh = '身後（需轉身）';
    directionKo = '뒤편 (돌아보기)';
  } else if (Math.abs(bearingFromFanDeg) <= 18) {
    directionZh = '正前方';
    directionKo = '정면';
  } else if (bearingFromFanDeg < -18 && bearingFromFanDeg >= -62) {
    directionZh = '左前方';
    directionKo = '좌측 전방';
  } else if (bearingFromFanDeg > 18 && bearingFromFanDeg <= 62) {
    directionZh = '右前方';
    directionKo = '우측 전방';
  } else if (bearingFromFanDeg < -62 && bearingFromFanDeg >= -125) {
    directionZh = '左側斜角';
    directionKo = '좌측 사선';
  } else if (bearingFromFanDeg > 62 && bearingFromFanDeg <= 125) {
    directionZh = '右側斜角';
    directionKo = '우측 사선';
  } else {
    directionZh = '後方視角';
    directionKo = '후방 시야';
  }

  const orientationLabels: Record<
    OrientationType,
    { zh: string; ko: string }
  > = {
    front: { zh: '正面視角', ko: '정면 시선' },
    angled: { zh: '斜側視角', ko: '사선 시야' },
    behind_turn: { zh: '身後需轉身', ko: '뒤편·회전 필요' },
    cross_court_back: { zh: '跨場背向', ko: '코트 맞은편·후면' },
  };

  const trafficLabels: Record<TrafficLightStatus, { zh: string; ko: string }> =
    {
      green: { zh: '綠燈 · 黃金好拍', ko: '초록 · 골든 존' },
      yellow: { zh: '黃燈 · 安全可拍', ko: '노랑 · 촬영 가능' },
      red: { zh: '紅燈 · 偏遠難拍', ko: '빨강 · 원거리' },
    };

  const statusBonus =
    trafficLight === 'green' ? 100 : trafficLight === 'yellow' ? 50 : 0;
  const orientationBonus =
    orientation === 'front'
      ? 25
      : orientation === 'angled'
        ? 12
        : orientation === 'behind_turn'
          ? 8
          : 0;
  const viewScore = statusBonus + orientationBonus - distanceMeters * 1.8;

  const slotSvgMult = slotTotal <= 1 ? 0 : slotIndex - (slotTotal - 1) / 2;
  const svgPos: Point2D = {
    x: anchor.svgAnchor.x + anchor.svgSlotOffset.x * slotSvgMult * 1.7,
    y: anchor.svgAnchor.y + anchor.svgSlotOffset.y * slotSvgMult * 1.7,
  };

  return {
    memberId,
    stationZone,
    slotIndex,
    slotTotal,
    distanceMeters: Math.round(distanceMeters * 10) / 10,
    planarDistanceMeters: Math.round(planarDistanceMeters * 10) / 10,
    faceAngleDeg: Math.round(faceAngleDeg),
    bearingFromFanDeg: Math.round(bearingFromFanDeg),
    orientation,
    trafficLight,
    viewScore,
    directionZh,
    directionKo,
    orientationLabelZh: orientationLabels[orientation].zh,
    orientationLabelKo: orientationLabels[orientation].ko,
    trafficLabelZh: trafficLabels[trafficLight].zh,
    trafficLabelKo: trafficLabels[trafficLight].ko,
    svgPos,
  };
}
