import React, { useMemo, useState } from 'react';
import {
  MEMBERS,
  getZodiacSign,
  type MemberCategory,
  type PilotsCrewMember,
} from '../data/members';
import {
  MEMBER_TRAITS,
  getMemberTraits,
  getTraitById,
} from '../data/memberTraits';
import {
  getMemberStationZone,
  type FirstHalfStationMatch,
} from '../data/schedule';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';

type RosterFilter = 'all' | MemberCategory | 'favorites' | 'birthday_month';
type SortOption = 'default' | 'number_asc' | 'birthday_asc';

interface RosterSectionProps {
  favoriteIds: string[];
  activeMatch?: FirstHalfStationMatch;
  onToggleFavorite: (id: string) => void;
  onOpenMemberDetail: (member: PilotsCrewMember) => void;
}

export const RosterSection: React.FC<RosterSectionProps> = ({
  favoriteIds,
  activeMatch,
  onToggleFavorite,
  onOpenMemberDetail,
}) => {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [selectedTraitId, setSelectedTraitId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (
    text: string,
    key: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const currentMonth = new Date().getMonth() + 1;

  const counts = useMemo(() => {
    return {
      all: MEMBERS.length,
      mc: MEMBERS.filter((m) => m.category === 'mc').length,
      tw_member: MEMBERS.filter((m) => m.category === 'tw_member').length,
      kr_member: MEMBERS.filter((m) => m.category === 'kr_member').length,
      favorites: favoriteIds.length,
      birthday_month: MEMBERS.filter((m) => m.birthMonth === currentMonth)
        .length,
    };
  }, [favoriteIds, currentMonth]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = MEMBERS.filter((m) => {
      if (filter === 'favorites' && !favoriteIds.includes(m.id)) return false;
      if (filter === 'birthday_month' && m.birthMonth !== currentMonth)
        return false;
      if (
        (filter === 'mc' || filter === 'tw_member' || filter === 'kr_member') &&
        m.category !== filter
      ) {
        return false;
      }
      const memberTraits = getMemberTraits(m.id);
      if (
        selectedTraitId &&
        !memberTraits.some((tr) => tr.id === selectedTraitId)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.nameZh.toLowerCase().includes(q) ||
        (m.nameEn?.toLowerCase().includes(q) ?? false) ||
        m.nameKo.toLowerCase().includes(q) ||
        m.number.toLowerCase().includes(q) ||
        m.igHandle.toLowerCase().includes(q) ||
        memberTraits.some(
          (tr) =>
            tr.labelZh.toLowerCase().includes(q) ||
            tr.labelKo.toLowerCase().includes(q)
        )
      );
    });

    if (sortBy === 'number_asc') {
      return [...list].sort((a, b) => Number(a.number) - Number(b.number));
    }
    if (sortBy === 'birthday_asc') {
      return [...list].sort(
        (a, b) =>
          a.birthMonth * 100 + a.birthDay - (b.birthMonth * 100 + b.birthDay)
      );
    }
    return list;
  }, [filter, selectedTraitId, search, sortBy, favoriteIds, currentMonth]);

  const tabs: { id: RosterFilter; label: string; count: number }[] = [
    { id: 'all', label: t('filterAll'), count: counts.all },
    { id: 'tw_member', label: t('filterTw'), count: counts.tw_member },
    { id: 'kr_member', label: t('filterKr'), count: counts.kr_member },
    { id: 'mc', label: t('filterMc'), count: counts.mc },
    { id: 'favorites', label: t('filterFav'), count: counts.favorites },
    { id: 'birthday_month', label: t('filterBday'), count: counts.birthday_month },
  ];

  return (
    <section
      id="roster-section"
      className="mx-auto max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] border-t border-[var(--border)] px-4 py-14 sm:px-6 lg:px-8 xl:py-16"
    >
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl xl:text-4xl">
          {t('rosterHeading')}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base xl:text-lg">
          {t('rosterLead')}
        </p>
      </div>

      {/* Connected Filter Tabs + Search & Sort */}
      <div className="mt-6 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="成員分類篩選"
          className="no-scrollbar flex overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xs"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 rounded-lg px-3.5 py-2 xl:px-4 xl:py-2.5 text-sm xl:text-base font-medium ui-transition cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {tab.label}
                <span className="ml-1.5 text-xs opacity-80 tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)]/70 focus:border-[var(--primary)] focus:outline-none sm:w-56 ui-transition"
          />
          <select
            aria-label="排序方式"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none ui-transition"
          >
            <option value="default">{t('sortDefault')}</option>
            <option value="number_asc">{t('sortNumber')}</option>
            <option value="birthday_asc">{t('sortBirthday')}</option>
          </select>
        </div>
      </div>

      {/* Attribute Trait Tags Bar (click any tag to show all related members together) */}
      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 p-3 xl:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs xl:text-base">
          <span className="font-semibold text-[var(--foreground)]">
            {lang === 'ko'
              ? '특성·연관 태그 (클릭 시 관련 멤버 동시 표시)'
              : '屬性關聯標籤（點選即可同時顯示有關聯成員）'}
          </span>
          {selectedTraitId && (
            <button
              type="button"
              onClick={() => setSelectedTraitId(null)}
              className="rounded-md bg-[var(--primary)]/12 px-2 py-0.5 xl:px-3 xl:py-1 text-[11px] xl:text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary)]/20 ui-transition cursor-pointer"
            >
              {lang === 'ko' ? '태그 초기화' : '清除標籤篩選'}
            </button>
          )}
        </div>
        <div className="mt-2 xl:mt-3 flex flex-wrap gap-1.5 xl:gap-2">
          {MEMBER_TRAITS.map((trait) => {
            const active = selectedTraitId === trait.id;
            return (
              <button
                key={trait.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setSelectedTraitId((prev) =>
                    prev === trait.id ? null : trait.id
                  )
                }
                className={`rounded-full border px-2.5 py-1 xl:px-4 xl:py-1.5 text-[11px] xl:text-sm font-medium ui-transition cursor-pointer ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs'
                    : 'border-[var(--border)] bg-[var(--content)]/60 text-[var(--foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)]'
                }`}
              >
                #{lang === 'ko' ? trait.labelKo : trait.labelZh}
              </button>
            );
          })}
        </div>
        {selectedTraitId && (() => {
          const activeTrait = getTraitById(selectedTraitId);
          if (!activeTrait) return null;
          return (
            <p className="mt-2 xl:mt-3 text-xs xl:text-base font-medium text-[var(--primary)]">
              {lang === 'ko'
                ? `「${activeTrait.labelKo}」 연관 멤버 ${filteredMembers.length}명 표시 중`
                : `目前同時顯示「${activeTrait.labelZh}」關聯成員（共 ${filteredMembers.length} 位）`}
            </p>
          );
        })()}
      </div>

      {/* Nine-Grid Member Gallery */}
      {filteredMembers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-sm text-[var(--muted-foreground)]">
          {lang === 'ko'
            ? '조건에 맞는 멤버가 없습니다.'
            : '目前沒有符合條件的成員。'}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3.5 lg:gap-4 xl:grid-cols-4 xl:gap-5">
          {filteredMembers.map((member) => {
            const isFav = favoriteIds.includes(member.id);
            const isBday = member.birthMonth === currentMonth;
            const zodiac = getZodiacSign(member.birthMonth, member.birthDay);
            const traits = getMemberTraits(member.id);
            const stationZone = activeMatch
              ? getMemberStationZone(activeMatch, member.id)
              : null;
            const igId = member.igHandle.replace(/^@/, '');
            const zhKey = `${member.id}-zh`;
            const koKey = `${member.id}-ko`;
            const igKey = `${member.id}-ig`;

            return (
              <article
                key={member.id}
                onClick={() => onOpenMemberDetail(member)}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 sm:p-3.5 xl:p-4 shadow-[0_2px_10px_rgba(24,31,68,0.04)] hover:border-[var(--primary)]/60 hover:shadow-[0_6px_20px_rgba(243,111,33,0.1)] ui-transition"
              >
                {/* Top Row: Number/Birthday + Favorite */}
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-display text-[11px] sm:text-xs xl:text-base font-bold text-[var(--primary)] tabular-nums">
                      #{member.number}
                    </span>
                    {isBday && (
                      <span
                        title={t('birthdayBadge')}
                        className="text-[11px] xl:text-base leading-none"
                      >
                        🎂
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={isFav ? t('favoriteRemove') : t('favoriteAdd')}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(member.id);
                    }}
                    className={`flex h-6 w-6 xl:h-9 xl:w-9 shrink-0 items-center justify-center rounded-full text-[11px] xl:text-base ui-transition cursor-pointer ${
                      isFav
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--content)] text-[var(--muted-foreground)] hover:bg-[var(--primary)]/15 hover:text-[var(--primary)]'
                    }`}
                  >
                    {isFav ? '♥' : '♡'}
                  </button>
                </div>

                {/* Center: Crisp Avatar + On-Duty Zone Badge + Names + Zodiac */}
                <div className="mt-1.5 flex flex-col items-center text-center">
                  <div className="relative">
                    <div className="h-14 w-14 sm:h-16 sm:w-16 xl:h-[72px] xl:w-[72px] overflow-hidden rounded-full bg-[var(--content)] ring-2 ring-[var(--primary)]/55 group-hover:scale-105 ui-transition">
                      <MemberPortrait
                        member={member}
                        variant="avatar"
                        className="h-full w-full"
                      />
                    </div>
                    {stationZone && (
                      <img
                        src={`./images/zones/${stationZone.toLowerCase()}.png`}
                        alt={
                          member.category === 'mc'
                            ? lang === 'ko'
                              ? `MC · ${stationZone}구역 앞`
                              : `MC · ${stationZone} 區前`
                            : lang === 'ko'
                              ? `${stationZone}구역 응원`
                              : `${stationZone} 區應援`
                        }
                        title={
                          member.category === 'mc'
                            ? lang === 'ko'
                              ? `전담 MC · ${stationZone}구역 앞 스태프석 (응원 미참여)`
                              : `專任 MC · ${stationZone} 區前工作人員席（不參與應援）`
                            : lang === 'ko'
                              ? `오늘 출근 · ${stationZone}구역`
                              : `當日有班 · ${stationZone} 區應援`
                        }
                        className="absolute -right-1.5 -bottom-1 h-6 w-6 sm:h-7 sm:w-7 xl:h-8 xl:w-8 object-contain drop-shadow-[0_2px_4px_rgba(8,17,38,0.45)]"
                        width={32}
                        height={32}
                      />
                    )}
                  </div>

                  <h3 className="mt-1.5 xl:mt-2.5 w-full truncate font-display text-xs sm:text-base xl:text-xl font-bold text-[var(--foreground)]">
                    {member.nameZh}
                  </h3>
                  <p className="w-full truncate text-[10px] sm:text-xs xl:text-base text-[var(--muted-foreground)]">
                    {member.nameKo}
                  </p>

                  <div className="mt-1 xl:mt-1.5 flex items-center justify-center gap-1 xl:gap-1.5 text-[10px] sm:text-xs xl:text-sm text-[var(--foreground)]/85">
                    <img
                      src={zodiac.iconPath}
                      alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5 shrink-0 object-contain"
                      width={20}
                      height={20}
                    />
                    <span className="truncate">
                      {lang === 'ko' ? zodiac.ko : zodiac.zh}
                    </span>
                  </div>
                </div>

                {/* Attribute Tags (clickable to filter related members) */}
                {traits.length > 0 && (
                  <div className="mt-2 xl:mt-2.5 flex flex-wrap justify-center gap-1 xl:gap-1.5">
                    {traits.slice(0, 2).map((trait) => {
                      const isTagActive = selectedTraitId === trait.id;
                      return (
                        <button
                          key={`${member.id}-tr-${trait.id}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTraitId((prev) =>
                              prev === trait.id ? null : trait.id
                            );
                          }}
                          className={`max-w-full truncate rounded-md border px-1.5 py-0.5 xl:px-2.5 xl:py-1 text-[9px] sm:text-[10px] xl:text-xs font-medium ui-transition cursor-pointer ${
                            isTagActive
                              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                              : 'border-[var(--border)] bg-[var(--content)]/70 text-[var(--muted-foreground)] hover:border-[var(--primary)]/60 hover:text-[var(--primary)]'
                          }`}
                        >
                          {lang === 'ko' ? trait.labelKo : trait.labelZh}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Bottom Row: Copy Chinese / Korean / IG ID */}
                <div className="mt-2 xl:mt-3 grid grid-cols-3 gap-1 xl:gap-1.5 pt-1.5 xl:pt-2.5 border-t border-[var(--border)]/60">
                  <button
                    type="button"
                    aria-label={
                      lang === 'ko' ? '중국어 이름 복사' : '複製中文姓名'
                    }
                    title={lang === 'ko' ? '중국어 이름 복사' : '複製中文姓名'}
                    onClick={(e) => copyText(member.nameZh, zhKey, e)}
                    className={`rounded xl:rounded-md border py-0.5 xl:py-2 text-[10px] sm:text-xs xl:text-base font-medium ui-transition cursor-pointer ${
                      copiedKey === zhKey
                        ? 'border-[var(--status-green)] bg-[#dcfce7] text-[#15803d]'
                        : 'border-[var(--border)] bg-[var(--content)]/60 text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]'
                    }`}
                  >
                    {copiedKey === zhKey ? '✓' : '中'}
                  </button>
                  <button
                    type="button"
                    aria-label={
                      lang === 'ko' ? '한국어 이름 복사' : '複製韓文姓名'
                    }
                    title={lang === 'ko' ? '한국어 이름 복사' : '複製韓文姓名'}
                    onClick={(e) => copyText(member.nameKo, koKey, e)}
                    className={`rounded xl:rounded-md border py-0.5 xl:py-2 text-[10px] sm:text-xs xl:text-base font-medium ui-transition cursor-pointer ${
                      copiedKey === koKey
                        ? 'border-[var(--status-green)] bg-[#dcfce7] text-[#15803d]'
                        : 'border-[var(--border)] bg-[var(--content)]/60 text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]'
                    }`}
                  >
                    {copiedKey === koKey ? '✓' : '韓'}
                  </button>
                  <button
                    type="button"
                    aria-label={lang === 'ko' ? 'IG ID 복사' : '複製 IG ID'}
                    title={lang === 'ko' ? 'IG ID 복사' : '複製 IG ID'}
                    onClick={(e) => copyText(igId, igKey, e)}
                    className={`rounded xl:rounded-md border py-0.5 xl:py-2 text-[10px] sm:text-xs xl:text-base font-medium ui-transition cursor-pointer ${
                      copiedKey === igKey
                        ? 'border-[var(--status-green)] bg-[#dcfce7] text-[#15803d]'
                        : 'border-[var(--border)] bg-[var(--content)]/60 text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]'
                    }`}
                  >
                    {copiedKey === igKey ? '✓' : 'IG'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
