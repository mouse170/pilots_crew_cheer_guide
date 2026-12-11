import React, { useMemo, useState } from 'react';
import {
  AUDIENCE_ZONES,
  CAMERA_GEARS,
  SELECTABLE_AUDIENCE_ZONES,
  SELECTABLE_ZONE_IDS,
  computeUserSeatPoint,
  evaluateMemberSight,
  getCameraGearProfile,
  getOrderedSeatNumbers,
  getRowSeatCount,
  seatNumberToRatio,
  type AudienceZoneId,
  type CameraGearId,
  type CheerStationZoneId,
  type MemberSightEvaluation,
  type TrafficLightStatus,
  type UserSeatSelection,
} from '../data/arena';
import { MEMBER_MAP, MEMBERS, type PilotsCrewMember } from '../data/members';
import {
  FIRST_HALF_STATION_MATCHES,
  getMatchFirstHalfMemberIds,
  type FirstHalfStationMatch,
} from '../data/schedule';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';

interface SeatRadarSectionProps {
  favoriteIds: string[];
  selectedMatchId: string;
  onSelectMatchId: (matchId: string) => void;
  selectedGear: CameraGearId;
  onSelectGear: (gear: CameraGearId) => void;
  seatSelection: UserSeatSelection;
  onSeatSelectionChange: (sel: UserSeatSelection) => void;
  onOpenMemberDetail: (member: PilotsCrewMember) => void;
}

const TRAFFIC_RING: Record<TrafficLightStatus, string> = {
  green: 'ring-[#22c55e] border-[#22c55e]',
  yellow: 'ring-[#f59e0b] border-[#f59e0b]',
  red: 'ring-[#ef4444]/80 border-[#ef4444]/80',
};

const TRAFFIC_DOT: Record<TrafficLightStatus, string> = {
  green: 'bg-[#22c55e]',
  yellow: 'bg-[#f59e0b]',
  red: 'bg-[#ef4444]',
};

const TRAFFIC_TEXT: Record<TrafficLightStatus, string> = {
  green: 'text-[#15803d]',
  yellow: 'text-[#b45309]',
  red: 'text-[#b91c1c]',
};

const TRAFFIC_SVG_STROKE: Record<TrafficLightStatus, string> = {
  green: '#22c55e',
  yellow: '#f59e0b',
  red: '#ef4444',
};

/** Map real-world meters (x, y) roughly into our 1000x660 SVG space for the user seat dot & radar rings */
function metersToSvg(x: number, y: number): { x: number; y: number } {
  // Court center (0,0) maps to (500, 260), scale ~14.2 px/m horizontally, 12.2 px/m vertically
  return {
    x: 500 + x * 14.5,
    y: 256 + y * 12.4,
  };
}

export const SeatRadarSection: React.FC<SeatRadarSectionProps> = ({
  favoriteIds,
  selectedMatchId,
  onSelectMatchId,
  selectedGear,
  onSelectGear,
  seatSelection,
  onSeatSelectionChange,
  onOpenMemberDetail,
}) => {
  const { lang, t, getMemberName } = useLanguage();
  const [showFullTable, setShowFullTable] = useState(false);
  const [audiencePerspective, setAudiencePerspective] = useState(true);

  const activeMatch: FirstHalfStationMatch = useMemo(() => {
    return (
      FIRST_HALF_STATION_MATCHES.find((m) => m.matchId === selectedMatchId) ??
      FIRST_HALF_STATION_MATCHES[0]
    );
  }, [selectedMatchId]);

  const activeGear = getCameraGearProfile(selectedGear);
  const seatPoint = useMemo(
    () => computeUserSeatPoint(seatSelection),
    [seatSelection]
  );

  // Evaluate EVERY first-half stationed member from the current user seat & camera gear
  const evaluations: MemberSightEvaluation[] = useMemo(() => {
    const list: MemberSightEvaluation[] = [];
    for (const [zoneKey, memberIds] of Object.entries(activeMatch.stations) as [
      CheerStationZoneId,
      string[],
    ][]) {
      if (!memberIds) continue;
      memberIds.forEach((mId, idx) => {
        list.push(
          evaluateMemberSight(
            seatPoint,
            mId,
            zoneKey,
            idx,
            memberIds.length,
            selectedGear
          )
        );
      });
    }
    return list.sort((a, b) => b.viewScore - a.viewScore);
  }, [activeMatch, seatPoint, selectedGear]);

  const evalByMemberId = useMemo(
    () => new Map(evaluations.map((e) => [e.memberId, e])),
    [evaluations]
  );

  // Top closest / best-angle members for immediate display
  const topFocusMembers = useMemo(() => evaluations.slice(0, 4), [evaluations]);

  // Mobile single-row 5-member strip: top closest + prioritize favorites if on duty
  const mobileFiveStrip = useMemo(() => {
    const picked: MemberSightEvaluation[] = [];
    for (const ev of evaluations) {
      if (picked.length < 3) picked.push(ev);
    }
    for (const favId of favoriteIds) {
      const ev = evalByMemberId.get(favId);
      if (ev && !picked.some((p) => p.memberId === favId) && picked.length < 5) {
        picked.push(ev);
      }
    }
    for (const ev of evaluations) {
      if (picked.length >= 5) break;
      if (!picked.some((p) => p.memberId === ev.memberId)) {
        picked.push(ev);
      }
    }
    return picked;
  }, [evaluations, favoriteIds, evalByMemberId]);

  // Favorite oshi tracking
  const oshiEvaluations = useMemo(() => {
    return favoriteIds
      .map((id) => ({
        member: MEMBER_MAP.get(id),
        evaluation: evalByMemberId.get(id) ?? null,
      }))
      .filter((x): x is { member: PilotsCrewMember; evaluation: MemberSightEvaluation | null } =>
        Boolean(x.member)
      );
  }, [favoriteIds, evalByMemberId]);

  // Members not in this match's first-half station lineup (including MC)
  const unlistedMembers = useMemo(() => {
    const activeIds = new Set(getMatchFirstHalfMemberIds(activeMatch));
    return MEMBERS.filter((m) => !activeIds.has(m.id));
  }, [activeMatch]);

  // Traffic light summary counts
  const trafficCounts = useMemo(() => {
    let green = 0;
    let yellow = 0;
    let red = 0;
    for (const ev of evaluations) {
      if (ev.trafficLight === 'green') green += 1;
      else if (ev.trafficLight === 'yellow') yellow += 1;
      else red += 1;
    }
    return { green, yellow, red };
  }, [evaluations]);

  // User seat SVG point & gear radius rings
  const userSvg = useMemo(
    () => metersToSvg(seatPoint.x, seatPoint.y),
    [seatPoint.x, seatPoint.y]
  );
  const greenRadiusPx = activeGear.greenMaxMeters * 13.4;
  const yellowRadiusPx = activeGear.yellowMaxMeters * 13.4;

  // Rotate full-arena SVG so the selected stand's viewDir points UP (audience facing court)
  const { arenaRotDeg, arenaScale } = useMemo(() => {
    if (!audiencePerspective) return { arenaRotDeg: 0, arenaScale: 1 };
    const vx = seatPoint.zone.viewDir.x;
    const vy = seatPoint.zone.viewDir.y;
    const deg = -90 - (Math.atan2(vy, vx) * 180) / Math.PI;
    const rad = (deg * Math.PI) / 180;
    const scale =
      (1 / (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)) * 1.44)) * 0.94;
    return { arenaRotDeg: deg, arenaScale: scale };
  }, [audiencePerspective, seatPoint.zone.viewDir.x, seatPoint.zone.viewDir.y]);

  // Compute 2D positions for the Audience-Facing-Court Schematic ("成員在我哪")
  const schematicNodes = useMemo(() => {
    const cx = 320;
    const cy = 232;
    const maxDisplayMeters = Math.max(activeGear.yellowMaxMeters * 1.15, 22);
    const maxFrontRadius = 186;

    const nodes = evaluations.map((ev) => {
      const rad = (ev.bearingFromFanDeg * Math.PI) / 180;
      const isBehind = Math.abs(ev.bearingFromFanDeg) > 105;
      const rawR = Math.max(
        34,
        Math.min(maxFrontRadius, (ev.distanceMeters / maxDisplayMeters) * maxFrontRadius)
      );
      const r = isBehind ? Math.min(54, rawR * 0.36) : rawR;
      return {
        ev,
        x: cx + Math.sin(rad) * r,
        y: cy - Math.cos(rad) * r,
      };
    });

    // Light collision separation so adjacent cheerleaders remain legible
    for (let iter = 0; iter < 4; iter += 1) {
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.hypot(dx, dy);
          const minDist = 34;
          if (dist < minDist) {
            const nx = dist > 0.01 ? dx / dist : 1;
            const ny = dist > 0.01 ? dy / dist : 0;
            const push = (minDist - dist) * 0.5;
            nodes[i].x = Math.max(36, Math.min(604, nodes[i].x - nx * push));
            nodes[i].y = Math.max(38, Math.min(286, nodes[i].y - ny * push));
            nodes[j].x = Math.max(36, Math.min(604, nodes[j].x + nx * push));
            nodes[j].y = Math.max(38, Math.min(286, nodes[j].y + ny * push));
          }
        }
      }
    }

    return {
      cx,
      cy,
      greenArcR: Math.min(
        maxFrontRadius,
        (activeGear.greenMaxMeters / maxDisplayMeters) * maxFrontRadius
      ),
      yellowArcR: Math.min(
        maxFrontRadius,
        (activeGear.yellowMaxMeters / maxDisplayMeters) * maxFrontRadius
      ),
      nodes,
    };
  }, [evaluations, activeGear.greenMaxMeters, activeGear.yellowMaxMeters]);

  const handleSelectZone = (zoneId: AudienceZoneId) => {
    const targetZone = SELECTABLE_AUDIENCE_ZONES.find((z) => z.id === zoneId);
    if (!targetZone) return;
    onSeatSelectionChange({
      zoneId,
      row: Math.min(seatSelection.row, targetZone.rowCount),
      seatRatio: 0,
    });
  };

  return (
    <section
      id="radar-section"
      className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-3.5">
          <img
            src="./images/icons/radar-emblem.png"
            alt=""
            className="mt-0.5 h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
            width={48}
            height={48}
          />
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {t('radarHeading')}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
              {t('radarLead')}
            </p>
          </div>
        </div>

        {/* Match Selector */}
        {FIRST_HALF_STATION_MATCHES.length > 0 && (
          <div className="w-full lg:w-72">
            <label
              htmlFor="match-select"
              className="block text-xs font-medium text-[var(--muted-foreground)]"
            >
              {t('selectMatchLabel')}
            </label>
            <select
              id="match-select"
              value={activeMatch.matchId}
              onChange={(e) => onSelectMatchId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm font-medium text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none ui-transition"
            >
              {FIRST_HALF_STATION_MATCHES.map((m) => (
                <option key={m.matchId} value={m.matchId}>
                  {m.date}
                  {m.dayOfWeekZh
                    ? ` (${lang === 'ko' ? m.dayOfWeekKo : m.dayOfWeekZh})`
                    : ''}{' '}
                  ·{' '}
                  {lang === 'ko' ? m.opponentKo : m.opponentZh}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Explicit First-Half Only Notice */}
      <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[var(--primary)]/35 bg-[#fff3eb] px-4 py-2.5 text-sm font-medium text-[#9a3d06]">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
        <span>{t('firstHalfNotice')}</span>
      </div>

      {/* 4 Camera Gear Segmented Selector with Custom 3D Icons */}
      <div className="mt-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm font-semibold text-[var(--foreground)]">
            {t('gearSectionLabel')}
          </span>
          <span className="text-xs text-[var(--muted-foreground)]">
            {lang === 'ko' ? activeGear.summaryTipKo : activeGear.summaryTipZh}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={t('gearSectionLabel')}
          className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          {CAMERA_GEARS.map((gear) => {
            const active = gear.id === selectedGear;
            return (
              <button
                key={gear.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectGear(gear.id)}
                className={`flex items-center gap-3 rounded-xl border p-2.5 text-left ui-transition cursor-pointer ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--card)] shadow-[0_0_0_1px_rgba(243,111,33,0.45),0_6px_16px_rgba(243,111,33,0.12)]'
                    : 'border-[var(--border)] bg-[var(--card)]/85 hover:border-[var(--primary)]/45 hover:bg-[var(--card)]'
                }`}
              >
                <img
                  src={gear.iconPath}
                  alt={gear.labelZh}
                  className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
                  width={48}
                  height={48}
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--foreground)]">
                    {lang === 'ko' ? gear.labelKo : gear.labelZh}
                  </div>
                  <div className="truncate text-xs text-[var(--muted-foreground)]">
                    {lang === 'ko' ? gear.lensHintKo : gear.lensHintZh}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Single-Row Relative Avatar Strip */}
      <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 shadow-xs lg:hidden">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--foreground)]">
            {t('mobileStripTitle')}
          </span>
          <span className="font-semibold text-[var(--primary)] tabular-nums">
            {lang === 'ko' ? seatPoint.zone.labelKo : seatPoint.zone.labelZh} ·{' '}
            {seatSelection.row} {t('rowUnit')}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {mobileFiveStrip.map((ev) => {
            const member = MEMBER_MAP.get(ev.memberId);
            if (!member) return null;
            const isFav = favoriteIds.includes(member.id);
            return (
              <button
                key={ev.memberId}
                type="button"
                onClick={() => onOpenMemberDetail(member)}
                className="flex flex-col items-center text-center cursor-pointer"
              >
                <div
                  className={`relative h-12 w-12 overflow-hidden rounded-full ring-2 ${TRAFFIC_RING[ev.trafficLight]}`}
                >
                  <MemberPortrait
                    member={member}
                    variant="avatar"
                    className="h-full w-full"
                  />
                  {isFav && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] text-white"
                    >
                      ♥
                    </span>
                  )}
                </div>
                <span className="mt-1 w-full truncate text-xs font-medium text-[var(--foreground)]">
                  {getMemberName(member)}
                </span>
                <span
                  className={`text-[11px] font-semibold tabular-nums ${TRAFFIC_TEXT[ev.trafficLight]}`}
                >
                  {ev.stationZone} · {ev.distanceMeters}m
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Stage: Interactive Taoyuan Arena SVG (7 cols) + Fine Controls & Live Sightlines (5 cols) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Taoyuan Arena Interactive 2D Map */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[0_4px_20px_rgba(24,31,68,0.06)] sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--foreground)]">
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
                {t('legendGreen')} ({trafficCounts.green})
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
                {t('legendYellow')} ({trafficCounts.yellow})
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
                {t('legendRed')} ({trafficCounts.red})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={audiencePerspective}
                onClick={() => setAudiencePerspective((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-semibold ui-transition cursor-pointer ${
                  audiencePerspective
                    ? 'border-[var(--primary)] bg-[var(--primary)]/12 text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--content)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    audiencePerspective
                      ? 'bg-[var(--primary)]'
                      : 'bg-[var(--muted-foreground)]/50'
                  }`}
                />
                {lang === 'ko'
                  ? '관객 시점(코트 정면) 회전 & 배치도'
                  : '觀眾面向球場視角（含成員位置示意圖）'}
              </button>
              <span className="text-[var(--primary)] font-semibold hidden sm:inline">
                {lang === 'ko'
                  ? '지도 구역을 클릭해 좌석 선택'
                  : '點擊圖面分區即可切換座位'}
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[#141a3d]">
            <svg
              viewBox="0 0 1000 660"
              className="h-auto w-full select-none"
              role="img"
              aria-label="桃園巨蛋籃球主場座位視野互動圖"
            >
              <defs>
                <clipPath id="arena-clip">
                  <rect x="0" y="0" width="1000" height="660" rx="12" />
                </clipPath>
                <linearGradient id="court-wood" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9c6c3b" />
                  <stop offset="50%" stopColor="#85582d" />
                  <stop offset="100%" stopColor="#6f4722" />
                </linearGradient>
                <radialGradient id="green-zone-fill" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.22" />
                  <stop offset="80%" stopColor="#22c55e" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="0.02" />
                </radialGradient>
                {evaluations.map((ev) => (
                  <clipPath key={`clip-${ev.memberId}`} id={`avatar-clip-${ev.memberId}`}>
                    <circle cx={ev.svgPos.x} cy={ev.svgPos.y} r="17" />
                  </clipPath>
                ))}
                {schematicNodes.nodes.map(({ ev, x, y }) => (
                  <clipPath key={`sch-clip-${ev.memberId}`} id={`schematic-avatar-${ev.memberId}`}>
                    <circle cx={x} cy={y} r="13" />
                  </clipPath>
                ))}
              </defs>

              <g clipPath="url(#arena-clip)">
                <g
                  transform={`translate(500, 330) rotate(${arenaRotDeg}) scale(${arenaScale}) translate(-500, -295)`}
                >
                {/* Outer Dome Outline */}
                <ellipse
                  cx="500"
                  cy="295"
                  rx="476"
                  ry="350"
                  fill="#0a152b"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="2"
                />

                {/* Basketball Hardwood Court */}
                <g>
                  <rect
                    x="304"
                    y="174"
                    width="392"
                    height="168"
                    rx="4"
                    fill="url(#court-wood)"
                    stroke="#f4f7fc"
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                  {/* Half court line & center circle */}
                  <line
                    x1="500"
                    y1="174"
                    x2="500"
                    y2="342"
                    stroke="#f4f7fc"
                    strokeOpacity="0.45"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="500"
                    cy="258"
                    r="26"
                    fill="#14264f"
                    fillOpacity="0.72"
                    stroke="#f36f21"
                    strokeWidth="2"
                  />
                  <text
                    x="500"
                    y="265"
                    textAnchor="middle"
                    fill="#ff8a3d"
                    fontSize="20"
                    fontWeight="700"
                    fontFamily="Space Grotesk, sans-serif"
                    transform={
                      arenaRotDeg !== 0
                        ? `rotate(${-arenaRotDeg}, 500, 258)`
                        : undefined
                    }
                  >
                    P
                  </text>
                  {/* Left paint & 3pt arc */}
                  <rect
                    x="304"
                    y="224"
                    width="64"
                    height="68"
                    fill="#0c1730"
                    fillOpacity="0.32"
                    stroke="#f4f7fc"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 304 196 L 348 196 A 68 68 0 0 1 348 320 L 304 320"
                    fill="none"
                    stroke="#f4f7fc"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  {/* Right paint & 3pt arc */}
                  <rect
                    x="632"
                    y="224"
                    width="64"
                    height="68"
                    fill="#0c1730"
                    fillOpacity="0.32"
                    stroke="#f4f7fc"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 696 196 L 652 196 A 68 68 0 0 0 652 320 L 696 320"
                    fill="none"
                    stroke="#f4f7fc"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  {/* Team Bench labels */}
                  <text
                    x="386"
                    y="170"
                    textAnchor="middle"
                    fill="#93a7cb"
                    fontSize="11"
                    transform={
                      arenaRotDeg !== 0
                        ? `rotate(${-arenaRotDeg}, 386, 166)`
                        : undefined
                    }
                  >
                    {lang === 'ko' ? '원정 벤치' : '客隊'}
                  </text>
                  <text
                    x="614"
                    y="170"
                    textAnchor="middle"
                    fill="#ff8a3d"
                    fontSize="11"
                    fontWeight="600"
                    transform={
                      arenaRotDeg !== 0
                        ? `rotate(${-arenaRotDeg}, 614, 166)`
                        : undefined
                    }
                  >
                    {lang === 'ko' ? '홈팀 (파일럿츠)' : '主隊（領航猿）'}
                  </text>
                  {/* Broadcast booth */}
                  <rect
                    x="480"
                    y="352"
                    width="40"
                    height="26"
                    rx="3"
                    fill="#1e293b"
                    stroke="rgba(148,163,184,0.3)"
                  />
                  <text
                    x="500"
                    y="368"
                    textAnchor="middle"
                    fill="#93a7cb"
                    fontSize="9"
                    transform={
                      arenaRotDeg !== 0
                        ? `rotate(${-arenaRotDeg}, 500, 365)`
                        : undefined
                    }
                  >
                    {lang === 'ko' ? '중계' : '主播'}
                  </text>
                </g>

                {/* North & South Cheerleader Strips */}
                <rect
                  x="262"
                  y="100"
                  width="476"
                  height="26"
                  rx="6"
                  fill="#f36f21"
                  fillOpacity="0.16"
                  stroke="#f36f21"
                  strokeOpacity="0.5"
                  strokeWidth="1.2"
                />
                <path
                  d="M 244 334 Q 500 500 756 334 L 774 358 Q 500 528 226 358 Z"
                  fill="#f36f21"
                  fillOpacity="0.14"
                  stroke="#f36f21"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />

                {/* Non-stationed arena areas rendered as dimmed background context */}
                {AUDIENCE_ZONES.filter(
                  (z) => !SELECTABLE_ZONE_IDS.includes(z.id)
                ).map((zone) => (
                  <g key={zone.id} pointerEvents="none" opacity={0.28}>
                    <path
                      d={zone.svgShape}
                      fill="#131f3a"
                      stroke="rgba(148,163,184,0.18)"
                      strokeWidth="1"
                    />
                    <text
                      x={zone.svgLabelPos.x}
                      y={zone.svgLabelPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#64748b"
                      fontSize="10"
                      transform={
                        arenaRotDeg !== 0
                          ? `rotate(${-arenaRotDeg}, ${zone.svgLabelPos.x}, ${zone.svgLabelPos.y})`
                          : undefined
                      }
                    >
                      {zone.code}
                    </text>
                  </g>
                ))}

                {/* Clickable Cheerleader-Stationed Zones (13 zones: R–L, K, 1F H–D) */}
                {SELECTABLE_AUDIENCE_ZONES.map((zone) => {
                  const isSelected = zone.id === seatPoint.zone.id;
                  const baseFill =
                    zone.group === 'north_orange' || zone.id === 'K'
                      ? '#1d2d56'
                      : '#2b2434';

                  return (
                    <g
                      key={zone.id}
                      onClick={() => handleSelectZone(zone.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={lang === 'ko' ? zone.labelKo : zone.labelZh}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectZone(zone.id);
                        }
                      }}
                    >
                      <path
                        d={zone.svgShape}
                        fill={isSelected ? '#f36f21' : baseFill}
                        fillOpacity={isSelected ? 0.44 : 0.9}
                        stroke={
                          isSelected
                            ? '#ff8a3d'
                            : zone.group === 'south_1f'
                              ? 'rgba(243,111,33,0.5)'
                              : 'rgba(148,163,184,0.36)'
                        }
                        strokeWidth={isSelected ? 3 : 1.4}
                        className="hover:fill-[#f36f21] hover:fill-opacity-30 ui-transition"
                      />
                      <text
                        x={zone.svgLabelPos.x}
                        y={zone.svgLabelPos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isSelected ? '#ffffff' : '#e2e8f0'}
                        fontSize="16"
                        fontWeight={isSelected ? '700' : '600'}
                        fontFamily="Space Grotesk, Noto Sans TC, sans-serif"
                        pointerEvents="none"
                        transform={
                          arenaRotDeg !== 0
                            ? `rotate(${-arenaRotDeg}, ${zone.svgLabelPos.x}, ${zone.svgLabelPos.y})`
                            : undefined
                        }
                      >
                        {zone.code}
                      </text>
                    </g>
                  );
                })}

                {/* Dynamic Camera Gear Optical Radar Rings around Selected User Seat */}
                <g pointerEvents="none">
                  {/* Yellow Safe Range Ring */}
                  <circle
                    cx={userSvg.x}
                    cy={userSvg.y}
                    r={yellowRadiusPx}
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity="0.45"
                    strokeWidth="1.6"
                    strokeDasharray="6 6"
                  />
                  {/* Green Golden Zone Ring */}
                  <circle
                    cx={userSvg.x}
                    cy={userSvg.y}
                    r={greenRadiusPx}
                    fill="url(#green-zone-fill)"
                    stroke="#22c55e"
                    strokeOpacity="0.72"
                    strokeWidth="2"
                  />

                  {/* Sightline Beams to Top 3 Members + Favorite Oshi */}
                  {evaluations
                    .filter(
                      (ev, idx) =>
                        idx < 3 ||
                        (favoriteIds.includes(ev.memberId) &&
                          ev.trafficLight !== 'red')
                    )
                    .map((ev) => (
                      <line
                        key={`beam-${ev.memberId}`}
                        x1={userSvg.x}
                        y1={userSvg.y}
                        x2={ev.svgPos.x}
                        y2={ev.svgPos.y}
                        stroke={TRAFFIC_SVG_STROKE[ev.trafficLight]}
                        strokeOpacity={ev.trafficLight === 'green' ? 0.65 : 0.35}
                        strokeWidth={favoriteIds.includes(ev.memberId) ? 2.2 : 1.4}
                        strokeDasharray={
                          ev.orientation === 'cross_court_back' ? '4 4' : undefined
                        }
                      />
                    ))}
                </g>

                {/* User Seat Marker */}
                <g
                  pointerEvents="none"
                  transform={
                    arenaRotDeg !== 0
                      ? `rotate(${-arenaRotDeg}, ${userSvg.x}, ${userSvg.y})`
                      : undefined
                  }
                >
                  <circle
                    cx={userSvg.x}
                    cy={userSvg.y}
                    r="12"
                    fill="#f36f21"
                    fillOpacity="0.32"
                  />
                  <circle
                    cx={userSvg.x}
                    cy={userSvg.y}
                    r="6.5"
                    fill="#ff8a3d"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <rect
                    x={userSvg.x - 16}
                    y={userSvg.y - 25}
                    width="32"
                    height="14"
                    rx="4"
                    fill="#f36f21"
                  />
                  <text
                    x={userSvg.x}
                    y={userSvg.y - 15}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {lang === 'ko' ? '내 자리' : '我的座位'}
                  </text>
                </g>

                {/* First-Half Cheerleader Avatar Pins with Live Traffic-Light Rings */}
                {evaluations.map((ev) => {
                  const member = MEMBER_MAP.get(ev.memberId);
                  if (!member) return null;
                  const isFav = favoriteIds.includes(member.id);
                  const strokeCol = TRAFFIC_SVG_STROKE[ev.trafficLight];
                  return (
                    <g
                      key={`pin-${ev.memberId}`}
                      onClick={() => onOpenMemberDetail(member)}
                      className="cursor-pointer"
                      transform={
                        arenaRotDeg !== 0
                          ? `rotate(${-arenaRotDeg}, ${ev.svgPos.x}, ${ev.svgPos.y})`
                          : undefined
                      }
                    >
                      <title>
                        {`${getMemberName(member)} (${ev.stationZone}) · ${ev.distanceMeters}m · ${
                          lang === 'ko' ? ev.trafficLabelKo : ev.trafficLabelZh
                        }`}
                      </title>
                      <circle
                        cx={ev.svgPos.x}
                        cy={ev.svgPos.y}
                        r={isFav ? 20 : 18.5}
                        fill="#081126"
                        stroke={strokeCol}
                        strokeWidth={isFav ? 3.2 : 2.5}
                      />
                      <image
                        href={member.avatarUrl}
                        x={ev.svgPos.x - 17}
                        y={ev.svgPos.y - 17}
                        width="34"
                        height="34"
                        clipPath={`url(#avatar-clip-${ev.memberId})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                      {/* Compact name pill below avatar */}
                      <rect
                        x={ev.svgPos.x - 21}
                        y={ev.svgPos.y + 15}
                        width="42"
                        height="15"
                        rx="4"
                        fill="#081126"
                        fillOpacity="0.92"
                        stroke={strokeCol}
                        strokeOpacity="0.65"
                        strokeWidth="0.9"
                      />
                      <text
                        x={ev.svgPos.x}
                        y={ev.svgPos.y + 25}
                        textAnchor="middle"
                        fill="#f4f7fc"
                        fontSize="9.5"
                        fontWeight="600"
                      >
                        {member.nameZh}
                      </text>
                      {isFav && (
                        <circle
                          cx={ev.svgPos.x + 14}
                          cy={ev.svgPos.y - 14}
                          r="6.5"
                          fill="#f36f21"
                          stroke="#ffffff"
                          strokeWidth="1.2"
                        />
                      )}
                    </g>
                  );
                })}
                </g>

                {audiencePerspective && (
                  <g pointerEvents="none">
                    <rect
                      x="14"
                      y="14"
                      width="174"
                      height="26"
                      rx="7"
                      fill="#081126"
                      fillOpacity="0.86"
                      stroke="rgba(243,111,33,0.55)"
                      strokeWidth="1"
                    />
                    <text
                      x="101"
                      y="31"
                      textAnchor="middle"
                      fill="#ff9e5e"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {lang === 'ko'
                        ? '↑ 관객 시점: 위쪽이 코트 정면'
                        : '↑ 觀眾面向球場方向（上方為球場）'}
                    </text>
                  </g>
                )}
              </g>
            </svg>
          </div>

          {/* Audience-Facing-Court Relative Position Schematic ("成員在我哪") */}
          {audiencePerspective && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[#0f1738] p-3.5 sm:p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-white">
                    {lang === 'ko'
                      ? '코트 정면 기준 · 멤버 상대 위치 도식'
                      : '觀眾面向球場 · 成員相對位置示意圖'}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    {lang === 'ko'
                      ? `내 자리(${seatPoint.zone.code} ${seatSelection.row}열 ${seatPoint.estimatedSeatNumber}번)가 하단 중앙에서 위쪽 코트를 바라볼 때의 좌/우·거리 배치`
                      : `以我的座位（${seatPoint.zone.code} 區 ${seatSelection.row} 排 ${seatPoint.estimatedSeatNumber} 號）從下方朝上方球場望去的左右與距離分佈`}
                  </p>
                </div>
                <span className="rounded-md bg-[#f36f21]/20 px-2 py-0.5 text-[11px] font-semibold text-[#ff9e5e]">
                  {lang === 'ko' ? '클릭 시 멤버 상세' : '點擊頭像看成員'}
                </span>
              </div>

              <svg
                viewBox="0 0 640 310"
                className="h-auto w-full select-none"
                role="img"
                aria-label="觀眾面向球場成員相對位置示意圖"
              >
                <defs>
                  {schematicNodes.nodes.map(({ ev, x, y }) => (
                    <clipPath
                      key={`sch-def-${ev.memberId}`}
                      id={`schematic-avatar-${ev.memberId}`}
                    >
                      <circle cx={x} cy={y} r="13" />
                    </clipPath>
                  ))}
                </defs>

                {/* Court Horizon Bar at Top */}
                <path
                  d="M 110 38 Q 320 14 530 38"
                  fill="none"
                  stroke="#ff8a3d"
                  strokeOpacity="0.65"
                  strokeWidth="2.5"
                />
                <text
                  x="320"
                  y="20"
                  textAnchor="middle"
                  fill="#ff9e5e"
                  fontSize="11"
                  fontWeight="700"
                >
                  {lang === 'ko'
                    ? '↑ 코트 방향 (정면 시야)'
                    : '↑ 球場方向（正前方）'}
                </text>

                {/* Sight Cone & Left / Right Sector Guides */}
                <path
                  d={`M ${schematicNodes.cx} ${schematicNodes.cy} L ${schematicNodes.cx - 210} 52 A 240 240 0 0 1 ${schematicNodes.cx + 210} 52 Z`}
                  fill="#22c55e"
                  fillOpacity="0.04"
                />
                {[-62, -18, 18, 62].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const ex = schematicNodes.cx + Math.sin(rad) * 195;
                  const ey = schematicNodes.cy - Math.cos(rad) * 195;
                  return (
                    <line
                      key={`sec-${deg}`}
                      x1={schematicNodes.cx}
                      y1={schematicNodes.cy}
                      x2={ex}
                      y2={ey}
                      stroke="rgba(148,163,184,0.2)"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />
                  );
                })}

                {/* Distance Arcs: Yellow & Green */}
                <path
                  d={`M ${schematicNodes.cx - schematicNodes.yellowArcR} ${schematicNodes.cy} A ${schematicNodes.yellowArcR} ${schematicNodes.yellowArcR} 0 0 1 ${schematicNodes.cx + schematicNodes.yellowArcR} ${schematicNodes.cy}`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                  strokeDasharray="5 5"
                />
                <path
                  d={`M ${schematicNodes.cx - schematicNodes.greenArcR} ${schematicNodes.cy} A ${schematicNodes.greenArcR} ${schematicNodes.greenArcR} 0 0 1 ${schematicNodes.cx + schematicNodes.greenArcR} ${schematicNodes.cy}`}
                  fill="none"
                  stroke="#22c55e"
                  strokeOpacity="0.65"
                  strokeWidth="1.8"
                />

                {/* Sector Labels */}
                <text x="88" y="176" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                  {lang === 'ko' ? '좌측 사선' : '左側斜角'}
                </text>
                <text x="190" y="96" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                  {lang === 'ko' ? '좌측 전방' : '左前方'}
                </text>
                <text x="450" y="96" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                  {lang === 'ko' ? '우측 전방' : '右前方'}
                </text>
                <text x="552" y="176" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                  {lang === 'ko' ? '우측 사선' : '右側斜角'}
                </text>
                <text x="320" y="299" textAnchor="middle" fill="#64748b" fontSize="10">
                  {lang === 'ko' ? '등 뒤 (돌아보기 영역)' : '身後區域（轉身視角）'}
                </text>

                {/* Member Pins in Audience-Facing Coordinates */}
                {schematicNodes.nodes.map(({ ev, x, y }) => {
                  const member = MEMBER_MAP.get(ev.memberId);
                  if (!member) return null;
                  const strokeCol = TRAFFIC_SVG_STROKE[ev.trafficLight];
                  const isFav = favoriteIds.includes(member.id);
                  return (
                    <g
                      key={`sch-node-${ev.memberId}`}
                      onClick={() => onOpenMemberDetail(member)}
                      className="cursor-pointer"
                    >
                      <title>
                        {`${getMemberName(member)} (${ev.stationZone}) · ${ev.distanceMeters}m · ${
                          lang === 'ko' ? ev.directionKo : ev.directionZh
                        }`}
                      </title>
                      <line
                        x1={schematicNodes.cx}
                        y1={schematicNodes.cy}
                        x2={x}
                        y2={y}
                        stroke={strokeCol}
                        strokeOpacity={ev.trafficLight === 'green' ? 0.35 : 0.14}
                        strokeWidth={ev.trafficLight === 'green' ? 1.4 : 0.9}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={isFav ? 15.5 : 14}
                        fill="#081126"
                        stroke={strokeCol}
                        strokeWidth={isFav ? 2.8 : 2}
                      />
                      <image
                        href={member.avatarUrl}
                        x={x - 13}
                        y={y - 13}
                        width="26"
                        height="26"
                        clipPath={`url(#schematic-avatar-${ev.memberId})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                      <rect
                        x={x - 24}
                        y={y + 12}
                        width="48"
                        height="13"
                        rx="3.5"
                        fill="#081126"
                        fillOpacity="0.92"
                        stroke={strokeCol}
                        strokeOpacity="0.6"
                        strokeWidth="0.8"
                      />
                      <text
                        x={x}
                        y={y + 21.5}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="8.5"
                        fontWeight="600"
                      >
                        {`${member.nameZh} ${ev.distanceMeters}m`}
                      </text>
                    </g>
                  );
                })}

                {/* User Seat Anchor at Bottom Center */}
                <g pointerEvents="none">
                  <circle
                    cx={schematicNodes.cx}
                    cy={schematicNodes.cy}
                    r="11"
                    fill="#f36f21"
                    fillOpacity="0.3"
                  />
                  <circle
                    cx={schematicNodes.cx}
                    cy={schematicNodes.cy}
                    r="5.5"
                    fill="#ff8a3d"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <rect
                    x={schematicNodes.cx - 42}
                    y={schematicNodes.cy + 12}
                    width="84"
                    height="17"
                    rx="5"
                    fill="#f36f21"
                  />
                  <text
                    x={schematicNodes.cx}
                    y={schematicNodes.cy + 23.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {lang === 'ko'
                      ? `내 자리 (${seatPoint.zone.code})`
                      : `我的座位 (${seatPoint.zone.code} 區)`}
                  </text>
                </g>
              </svg>
            </div>
          )}
        </div>

        {/* Right: Row/Seat Fine-Tuning + Direct Focus Members + Oshi Tracker */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Active Zone Fine-Tuner */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[0_4px_20px_rgba(24,31,68,0.05)]">
            <div>
              <label
                htmlFor="seat-zone-select"
                className="block text-xs font-medium text-[var(--muted-foreground)]"
              >
                {lang === 'ko' ? '내 좌석 구역 선택' : '選擇我的座位區域'}
              </label>
              <select
                id="seat-zone-select"
                value={seatPoint.zone.id}
                onChange={(e) =>
                  handleSelectZone(e.target.value as AudienceZoneId)
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--content)] px-3.5 py-2.5 text-sm font-semibold text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none ui-transition"
              >
                <optgroup
                  label={
                    lang === 'ko'
                      ? '북측 오렌지존 (R–L)'
                      : '北側橙客席（R–L）'
                  }
                >
                  {SELECTABLE_AUDIENCE_ZONES.filter(
                    (z) => z.group === 'north_orange'
                  ).map((z) => (
                    <option key={z.id} value={z.id}>
                      {lang === 'ko' ? z.labelKo : z.labelZh}
                    </option>
                  ))}
                </optgroup>
                <optgroup
                  label={
                    lang === 'ko' ? '동측 오렌지존 (K)' : '東側橙客席（K）'
                  }
                >
                  {SELECTABLE_AUDIENCE_ZONES.filter((z) => z.id === 'K').map(
                    (z) => (
                      <option key={z.id} value={z.id}>
                        {lang === 'ko' ? z.labelKo : z.labelZh}
                      </option>
                    )
                  )}
                </optgroup>
                <optgroup
                  label={
                    lang === 'ko'
                      ? '남측 1F 터미널석 (H–D)'
                      : '南側航廈席 1F（H–D）'
                  }
                >
                  {SELECTABLE_AUDIENCE_ZONES.filter(
                    (z) => z.group === 'south_1f'
                  ).map((z) => (
                    <option key={z.id} value={z.id}>
                      {lang === 'ko' ? z.labelKo : z.labelZh}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3 border-t border-[var(--border)] pt-3.5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--foreground)]">
                  {lang === 'ko'
                    ? seatPoint.zone.labelKo
                    : seatPoint.zone.labelZh}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {lang === 'ko'
                    ? seatPoint.zone.subtitleKo
                    : seatPoint.zone.subtitleZh}
                </p>
                {(seatPoint.zone.sideDescZh || seatPoint.zone.sideDescKo) && (
                  <p className="mt-1 text-[11px] font-medium text-[var(--primary)]">
                    {lang === 'ko'
                      ? `${seatPoint.zone.sideDescKo} (코트 기준 좌→우 내림차순)`
                      : `${seatPoint.zone.sideDescZh}（面對球場由左至右遞減）`}
                  </p>
                )}
              </div>
              <span className="shrink-0 font-display text-sm font-bold text-[var(--primary)] tabular-nums">
                {seatSelection.row} {t('rowUnit')} · {seatPoint.estimatedSeatNumber}{' '}
                {t('seatUnit')}
              </span>
            </div>

            {seatPoint.zone.isCourtsideFrontOfCheer && (
              <p className="mt-3 rounded-lg border border-amber-500/35 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                {t('courtsideTurnTip')}
              </p>
            )}

            {/* Row Slider */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[var(--foreground)]">
                <label htmlFor="row-slider" className="font-medium">
                  {t('rowLabel')}（1–{seatPoint.zone.rowCount} {t('rowUnit')}）
                </label>
                <span className="tabular-nums font-semibold text-[var(--foreground)]">
                  {seatSelection.row} {t('rowUnit')}
                </span>
              </div>
              <input
                id="row-slider"
                type="range"
                min={1}
                max={seatPoint.zone.rowCount}
                value={seatSelection.row}
                onChange={(e) =>
                  onSeatSelectionChange({
                    ...seatSelection,
                    row: Number(e.target.value),
                  })
                }
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--content)] accent-[var(--primary)]"
              />
            </div>

            {/* Lateral Position Slider & Physical Seat Number Picker */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[var(--foreground)]">
                <label htmlFor="lateral-slider" className="font-medium">
                  {t('lateralLabel')}（
                  {getRowSeatCount(seatPoint.zone, seatSelection.row)}→1{' '}
                  {t('seatUnit')}）
                </label>
                <span className="tabular-nums font-semibold text-[var(--foreground)]">
                  {seatPoint.estimatedSeatNumber} {t('seatUnit')}
                </span>
              </div>

              {(() => {
                const ordered = getOrderedSeatNumbers(
                  seatPoint.zone,
                  seatSelection.row
                );
                const curIdx = Math.max(
                  0,
                  ordered.indexOf(seatPoint.estimatedSeatNumber)
                );
                return (
                  <input
                    id="lateral-slider"
                    type="range"
                    min={0}
                    max={Math.max(0, ordered.length - 1)}
                    step={1}
                    value={curIdx}
                    onChange={(e) => {
                      const nextSeat = ordered[Number(e.target.value)];
                      if (nextSeat !== undefined) {
                        onSeatSelectionChange({
                          ...seatSelection,
                          seatRatio: seatNumberToRatio(
                            seatPoint.zone,
                            nextSeat,
                            seatSelection.row
                          ),
                        });
                      }
                    }}
                    className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--content)] accent-[var(--primary)]"
                  />
                );
              })()}

              <div className="mt-2 flex flex-wrap items-center gap-1 rounded-xl bg-[var(--content)] p-2">
                {getOrderedSeatNumbers(seatPoint.zone, seatSelection.row).map(
                  (num) => {
                    const isCurrent = num === seatPoint.estimatedSeatNumber;
                    return (
                      <React.Fragment key={num}>
                        <button
                          type="button"
                          onClick={() =>
                            onSeatSelectionChange({
                              ...seatSelection,
                              seatRatio: seatNumberToRatio(
                                seatPoint.zone,
                                num,
                                seatSelection.row
                              ),
                            })
                          }
                          className={`min-w-[1.75rem] flex-1 rounded-md px-1.5 py-1 text-xs font-medium tabular-nums ui-transition cursor-pointer ${
                            isCurrent
                              ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-bold'
                              : 'bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--primary)]/15 hover:text-[var(--primary)]'
                          }`}
                        >
                          {num}
                        </button>
                        {seatPoint.zone.aisleAfterSeat === num && (
                          <span
                            title={lang === 'ko' ? '통로' : '走道'}
                            className="px-1 text-[10px] font-medium text-[var(--muted-foreground)] select-none"
                          >
                            |
                          </span>
                        )}
                      </React.Fragment>
                    );
                  }
                )}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--content)] p-1 text-xs font-medium">
                {[
                  { label: t('lateralLeft'), val: -0.75 },
                  { label: t('lateralCenter'), val: 0 },
                  { label: t('lateralRight'), val: 0.75 },
                ].map((opt) => {
                  const isCurrent = Math.abs(seatSelection.seatRatio - opt.val) < 0.35;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        onSeatSelectionChange({
                          ...seatSelection,
                          seatRatio: opt.val,
                        })
                      }
                      className={`rounded-lg py-1.5 ui-transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                          : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Closest / Direct Front Focus Members */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[0_4px_20px_rgba(24,31,68,0.05)]">
            <h3 className="font-display text-base font-bold text-[var(--foreground)]">
              {t('directFrontTitle')}
            </h3>
            <div className="mt-3.5 divide-y divide-[var(--border)]">
              {topFocusMembers.map((ev) => {
                const member = MEMBER_MAP.get(ev.memberId);
                if (!member) return null;
                const isFav = favoriteIds.includes(member.id);
                return (
                  <button
                    key={ev.memberId}
                    type="button"
                    onClick={() => onOpenMemberDetail(member)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[var(--content)]/60 ui-transition cursor-pointer first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ${TRAFFIC_RING[ev.trafficLight]}`}
                      >
                        <MemberPortrait
                          member={member}
                          variant="avatar"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                            {getMemberName(member)}
                          </span>
                          <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                            #{member.number}
                          </span>
                          {isFav && (
                            <span className="text-xs text-[var(--primary)]">♥</span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                          {ev.stationZone} ·{' '}
                          {lang === 'ko' ? ev.directionKo : ev.directionZh} ·{' '}
                          {lang === 'ko'
                            ? ev.orientationLabelKo
                            : ev.orientationLabelZh}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className={`text-sm font-bold tabular-nums ${TRAFFIC_TEXT[ev.trafficLight]}`}
                      >
                        {ev.distanceMeters} m
                      </div>
                      <div className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-[var(--muted-foreground)]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${TRAFFIC_DOT[ev.trafficLight]}`}
                        />
                        <span>
                          {lang === 'ko' ? ev.trafficLabelKo : ev.trafficLabelZh}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* My Favorite Oshi Distance Tracker */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[0_4px_20px_rgba(24,31,68,0.05)]">
            <h3 className="font-display text-base font-bold text-[var(--foreground)]">
              {t('oshiRadarTitle')}
            </h3>
            {oshiEvaluations.length === 0 ? (
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {t('noOshiOnDuty')}
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[var(--border)]">
                {oshiEvaluations.map(({ member, evaluation }) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => onOpenMemberDetail(member)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[var(--content)]/60 ui-transition cursor-pointer first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className={`h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ${
                          evaluation
                            ? TRAFFIC_RING[evaluation.trafficLight]
                            : 'ring-[var(--border)]'
                        }`}
                      >
                        <MemberPortrait
                          member={member}
                          variant="avatar"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {getMemberName(member)}
                        </div>
                        <div className="text-xs text-[var(--muted-foreground)]">
                          {evaluation
                            ? `${evaluation.stationZone} · ${
                                lang === 'ko'
                                  ? evaluation.directionKo
                                  : evaluation.directionZh
                              } · ${
                                lang === 'ko'
                                  ? evaluation.orientationLabelKo
                                  : evaluation.orientationLabelZh
                              }`
                            : t('modalNotAssigned')}
                        </div>
                      </div>
                    </div>
                    {evaluation ? (
                      <span
                        className={`shrink-0 text-sm font-bold tabular-nums ${TRAFFIC_TEXT[evaluation.trafficLight]}`}
                      >
                        {evaluation.distanceMeters} m
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-[var(--muted-foreground)]">
                        —
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Full First-Half Evaluation Table & Unlisted/MC Strip */}
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-[var(--foreground)]">
            {t('allStationListTitle')}（{evaluations.length}）
          </h3>
          <button
            type="button"
            onClick={() => setShowFullTable((v) => !v)}
            className="text-sm font-semibold text-[var(--primary)] hover:text-[var(--foreground)] ui-transition cursor-pointer"
          >
            {showFullTable
              ? lang === 'ko'
                ? '목록 접기'
                : '收合完整評估表'
              : lang === 'ko'
                ? '전체 17명 상세 펼치기'
                : '展開全部站位評估'}
          </button>
        </div>

        {showFullTable && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <tr>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '멤버' : '成員'}
                  </th>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '전반전 구역' : '上半場站位'}
                  </th>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '상대 방향' : '相對方位'}
                  </th>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '시선 각도' : '朝向評估'}
                  </th>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '2D 거리' : '2D 距離'}
                  </th>
                  <th className="pb-2.5 font-medium">
                    {lang === 'ko' ? '장비 신호등' : '器材紅綠燈'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {evaluations.map((ev) => {
                  const member = MEMBER_MAP.get(ev.memberId);
                  if (!member) return null;
                  return (
                    <tr
                      key={ev.memberId}
                      onClick={() => onOpenMemberDetail(member)}
                      className="cursor-pointer hover:bg-[var(--content)]/60 ui-transition"
                    >
                      <td className="py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 overflow-hidden rounded-full">
                            <MemberPortrait
                              member={member}
                              variant="avatar"
                              className="h-full w-full"
                            />
                          </div>
                          <span className="font-medium text-[var(--foreground)]">
                            {getMemberName(member)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 font-display font-semibold text-[var(--primary)]">
                        {ev.stationZone}
                      </td>
                      <td className="py-2.5 text-[var(--foreground)]">
                        {lang === 'ko' ? ev.directionKo : ev.directionZh}
                      </td>
                      <td className="py-2.5 text-[var(--foreground)]">
                        {lang === 'ko'
                          ? ev.orientationLabelKo
                          : ev.orientationLabelZh}
                      </td>
                      <td className="py-2.5 tabular-nums font-medium text-[var(--foreground)]">
                        {ev.distanceMeters} m
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${TRAFFIC_TEXT[ev.trafficLight]}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${TRAFFIC_DOT[ev.trafficLight]}`}
                          />
                          {lang === 'ko' ? ev.trafficLabelKo : ev.trafficLabelZh}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Members not assigned to first-half stations in this match */}
        {unlistedMembers.length > 0 && (
          <div className="mt-4 border-t border-[var(--border)] pt-3.5">
            <div className="text-xs font-medium text-[var(--muted-foreground)]">
              {t('notInFirstHalfTitle')}（{unlistedMembers.length}）
            </div>
            <div className="mt-2.5 flex flex-wrap gap-3">
              {unlistedMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMemberDetail(m)}
                  className="flex items-center gap-2 rounded-lg bg-[var(--content)] px-2.5 py-1.5 text-xs text-[var(--foreground)] hover:bg-[var(--primary)]/10 ui-transition cursor-pointer"
                >
                  <div className="h-6 w-6 overflow-hidden rounded-full">
                    <MemberPortrait
                      member={m}
                      variant="avatar"
                      className="h-full w-full"
                    />
                  </div>
                  <span className="font-medium">{getMemberName(m)}</span>
                  <span className="text-[var(--muted-foreground)]">
                    {m.category === 'mc' ? 'MC' : `#${m.number}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

