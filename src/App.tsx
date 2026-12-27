import React, { useEffect, useMemo, useState } from 'react';
import type { CameraGearId, UserSeatSelection } from './data/arena';
import { TEAM_INFO, type PilotsCrewMember } from './data/members';
import {
  FIRST_HALF_STATION_MATCHES,
  getMemberStationZone,
} from './data/schedule';
import { ArenaParallaxHero } from './components/ArenaParallaxHero';
import { SeatRadarSection } from './components/SeatRadarSection';
import { RosterSection } from './components/RosterSection';
import { ScheduleSection } from './components/ScheduleSection';
import { MemberDetailDialog } from './components/MemberDetailDialog';
import { useLanguage } from './i18n/LanguageContext';

const FAVORITES_KEY = 'pilots_crew_favorites_v1';
const GEAR_KEY = 'pilots_crew_gear_v1';
const SEAT_KEY = 'pilots_crew_seat_v1';

export const App: React.FC = () => {
  const { lang, t } = useLanguage();

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ['seoyoon', 'umia', 'minseo'];
  });

  const [selectedGear, setSelectedGear] = useState<CameraGearId>(() => {
    try {
      const saved = localStorage.getItem(GEAR_KEY);
      if (
        saved === 'iphone_18_pm' ||
        saved === 's25_ultra' ||
        saved === 'dslr_24_70' ||
        saved === 'dslr_70_200'
      ) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'iphone_18_pm';
  });

  const [selectedMatchId, setSelectedMatchId] = useState<string>(
    FIRST_HALF_STATION_MATCHES[0].matchId
  );

  const [seatSelection, setSeatSelection] = useState<UserSeatSelection>(() => {
    try {
      const saved = localStorage.getItem(SEAT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.zoneId && typeof parsed.row === 'number') {
          return parsed as UserSeatSelection;
        }
      }
    } catch {
      // ignore
    }
    return { zoneId: 'O', row: 3, seatRatio: 0 };
  });

  const [selectedMember, setSelectedMember] =
    useState<PilotsCrewMember | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(GEAR_KEY, selectedGear);
    } catch {
      // ignore
    }
  }, [selectedGear]);

  useEffect(() => {
    try {
      localStorage.setItem(SEAT_KEY, JSON.stringify(seatSelection));
    } catch {
      // ignore
    }
  }, [seatSelection]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeMatch = useMemo(
    () =>
      FIRST_HALF_STATION_MATCHES.find((m) => m.matchId === selectedMatchId) ??
      FIRST_HALF_STATION_MATCHES[0],
    [selectedMatchId]
  );

  const scrollToRadar = () => {
    document
      .getElementById('radar-section')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToMatchRadar = (matchId: string) => {
    if (FIRST_HALF_STATION_MATCHES.some((m) => m.matchId === matchId)) {
      setSelectedMatchId(matchId);
    }
    scrollToRadar();
  };

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)]">
      <ArenaParallaxHero onJumpToRadar={scrollToRadar} />

      <main>
        <SeatRadarSection
          favoriteIds={favoriteIds}
          selectedMatchId={selectedMatchId}
          onSelectMatchId={setSelectedMatchId}
          selectedGear={selectedGear}
          onSelectGear={setSelectedGear}
          seatSelection={seatSelection}
          onSeatSelectionChange={setSeatSelection}
          onOpenMemberDetail={setSelectedMember}
        />

        <RosterSection
          favoriteIds={favoriteIds}
          activeMatch={activeMatch}
          onToggleFavorite={toggleFavorite}
          onOpenMemberDetail={setSelectedMember}
        />

        <ScheduleSection
          favoriteIds={favoriteIds}
          onJumpToMatchRadar={handleJumpToMatchRadar}
          onOpenMemberDetail={setSelectedMember}
        />
      </main>

      {/* Fan-made Disclaimer & Official Links Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--accent-navy)] text-white">
        <div className="mx-auto max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8 xl:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="font-display text-lg xl:text-xl font-bold text-white">
                {t('disclaimerHeading')}
              </h2>
              <p className="mt-2.5 max-w-3xl text-sm xl:text-base leading-relaxed text-[#cbd5e8]">
                {t('disclaimerBody')}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 text-sm lg:col-span-4 lg:items-end">
              <a
                href={TEAM_INFO.officialIgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#ff9b59] hover:text-white ui-transition"
              >
                {t('officialPilotsCrew')} ({TEAM_INFO.officialIgHandle}) ↗
              </a>
              <a
                href={TEAM_INFO.teamOfficialIgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#dce4f5] hover:text-white ui-transition"
              >
                {t('officialTeam')} ↗
              </a>
              <a
                href={TEAM_INFO.wikiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a8b6d4] hover:text-white ui-transition"
              >
                {t('wikiSource')} ↗
              </a>
            </div>
          </div>

          <div className="mt-8 border-t border-white/12 pt-6 text-xs text-[#9aa8c7]">
            {lang === 'ko'
              ? 'Pilots Crew 비공식 팬 제작 응원 가이드 · 타오위안 아레나 전반전 좌석 시야 모델'
              : 'Pilots Crew 粉絲自製非官方應援指南 · 桃園巨蛋上半場座位視野模型'}
          </div>
        </div>
      </footer>

      <MemberDetailDialog
        member={selectedMember}
        isFavorite={selectedMember ? favoriteIds.includes(selectedMember.id) : false}
        onToggleFavorite={toggleFavorite}
        onSelectMember={setSelectedMember}
        onClose={() => setSelectedMember(null)}
        currentStationZone={
          selectedMember
            ? getMemberStationZone(activeMatch, selectedMember.id)
            : null
        }
        currentMatchLabel={`${activeMatch.date} ${
          lang === 'ko' ? activeMatch.opponentKo : activeMatch.opponentZh
        }`}
      />
    </div>
  );
};
