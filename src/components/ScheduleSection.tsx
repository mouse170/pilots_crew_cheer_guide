import React, { useMemo, useState } from 'react';
import { MEMBER_MAP, type PilotsCrewMember } from '../data/members';
import { HOME_GAME_SCHEDULES } from '../data/schedule';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';

interface ScheduleSectionProps {
  favoriteIds: string[];
  onJumpToMatchRadar: (matchId: string) => void;
  onOpenMemberDetail: (member: PilotsCrewMember) => void;
}

export const ScheduleSection: React.FC<ScheduleSectionProps> = ({
  favoriteIds,
  onJumpToMatchRadar,
  onOpenMemberDetail,
}) => {
  const { lang, t, getMemberName } = useLanguage();
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const groupedByMonth = useMemo(() => {
    const groups = new Map<string, typeof HOME_GAME_SCHEDULES>();
    for (const game of HOME_GAME_SCHEDULES) {
      if (
        onlyFavorites &&
        !game.attendingMemberIds.some((id) => favoriteIds.includes(id))
      ) {
        continue;
      }
      const arr = groups.get(game.monthGroup) ?? [];
      arr.push(game);
      groups.set(game.monthGroup, arr);
    }
    return Array.from(groups.entries());
  }, [onlyFavorites, favoriteIds]);

  return (
    <section
      id="schedule-section"
      className="mx-auto max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] border-t border-[var(--border)] px-4 py-14 sm:px-6 lg:px-8 xl:py-16"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl xl:text-4xl">
            {t('scheduleHeading')}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base xl:text-lg">
            {t('scheduleLead')}
          </p>
        </div>

        <div
          role="group"
          aria-label="班表篩選"
          className="inline-flex self-start rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 text-sm font-medium shadow-xs"
        >
          <button
            type="button"
            onClick={() => setOnlyFavorites(false)}
            className={`rounded-lg px-3.5 py-1.5 ui-transition cursor-pointer ${
              !onlyFavorites
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {t('scheduleFilterAll')}
          </button>
          <button
            type="button"
            onClick={() => setOnlyFavorites(true)}
            className={`rounded-lg px-3.5 py-1.5 ui-transition cursor-pointer ${
              onlyFavorites
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {t('scheduleFilterFav')}
          </button>
        </div>
      </div>

      {groupedByMonth.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
          {lang === 'ko'
            ? '선택한 최애가 출근하는 경기가 아직 등록되지 않았습니다.'
            : '目前沒有包含您收藏主推的已公布主場班表場次。'}
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groupedByMonth.map(([monthLabel, games]) => (
            <div key={monthLabel}>
              <h3 className="font-display text-lg font-bold text-[var(--primary)]">
                {monthLabel}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {games.map((game) => {
                  const attending = game.attendingMemberIds
                    .map((id) => MEMBER_MAP.get(id))
                    .filter((m): m is PilotsCrewMember => Boolean(m));

                  return (
                    <article
                      key={game.id}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[0_2px_12px_rgba(24,31,68,0.04)]"
                    >
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="font-display text-lg font-bold text-[var(--foreground)] tabular-nums">
                            {game.date}{' '}
                            {game.dayOfWeekZh && (
                              <span className="text-sm font-medium text-[var(--muted-foreground)]">
                                ({lang === 'ko' ? game.dayOfWeekKo : game.dayOfWeekZh})
                              </span>
                            )}{' '}
                            {game.time && (
                              <span className="text-sm font-medium text-[var(--primary)]">
                                {game.time}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-[var(--muted-foreground)] tabular-nums">
                            {attending.length} {t('attendingCountSuffix')}
                          </span>
                        </div>

                        <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
                          {lang === 'ko' ? game.opponentKo : game.opponentZh}
                          {game.themeZh && (
                            <span className="text-[var(--muted-foreground)]">
                              {' '}
                              · {lang === 'ko' ? game.themeKo : game.themeZh}
                            </span>
                          )}
                        </p>

                        {/* Attending Member Avatars */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {attending.map((member) => {
                            const isFav = favoriteIds.includes(member.id);
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => onOpenMemberDetail(member)}
                                className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1 text-xs ui-transition cursor-pointer ${
                                  isFav
                                    ? 'bg-[var(--primary)]/12 text-[var(--primary)] ring-1 ring-[var(--primary)]/50'
                                    : 'bg-[var(--content)] text-[var(--foreground)] hover:bg-[var(--primary)]/10'
                                }`}
                              >
                                <div className="h-6 w-6 overflow-hidden rounded-full">
                                  <MemberPortrait
                                    member={member}
                                    variant="avatar"
                                    className="h-full w-full"
                                  />
                                </div>
                                <span className="font-medium">
                                  {getMemberName(member)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5 text-xs">
                        <a
                          href={game.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] ui-transition"
                        >
                          {t('scheduleSourcePost')} ↗
                        </a>
                        {game.hasFirstHalfStation && (
                          <button
                            type="button"
                            onClick={() => onJumpToMatchRadar(game.id)}
                            className="rounded-lg bg-[var(--primary)] px-3 py-1.5 font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] ui-transition cursor-pointer"
                          >
                            {t('scheduleJumpRadar')}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
