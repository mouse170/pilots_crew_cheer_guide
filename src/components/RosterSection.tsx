import React, { useMemo, useState } from 'react';
import {
  MEMBERS,
  type MemberCategory,
  type PilotsCrewMember,
} from '../data/members';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';

type RosterFilter = 'all' | MemberCategory | 'favorites' | 'birthday_month';
type SortOption = 'default' | 'number_asc' | 'birthday_asc';

interface RosterSectionProps {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onOpenMemberDetail: (member: PilotsCrewMember) => void;
}

export const RosterSection: React.FC<RosterSectionProps> = ({
  favoriteIds,
  onToggleFavorite,
  onOpenMemberDetail,
}) => {
  const { lang, t, getMemberName, getCategoryLabel } = useLanguage();
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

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
      if (!q) return true;
      return (
        m.nameZh.toLowerCase().includes(q) ||
        (m.nameEn?.toLowerCase().includes(q) ?? false) ||
        m.nameKo.toLowerCase().includes(q) ||
        m.number.toLowerCase().includes(q) ||
        m.igHandle.toLowerCase().includes(q)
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
  }, [filter, search, sortBy, favoriteIds, currentMonth]);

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
      className="mx-auto max-w-7xl border-t border-white/10 px-4 py-14 sm:px-6 lg:px-8"
    >
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#f4f7fc] sm:text-3xl">
          {t('rosterHeading')}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#c4d1e8] sm:text-base">
          {t('rosterLead')}
        </p>
      </div>

      {/* Connected Filter Tabs + Search & Sort */}
      <div className="mt-6 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="成員分類篩選"
          className="no-scrollbar flex overflow-x-auto rounded-xl border border-white/10 bg-[#0f1c38] p-1"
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
                className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium ui-transition cursor-pointer ${
                  active
                    ? 'bg-[#f36f21] text-white'
                    : 'text-[#c4d1e8] hover:text-white'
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
            className="w-full rounded-xl border border-white/12 bg-[#0f1c38] px-3.5 py-2 text-sm text-[#f4f7fc] placeholder-[#7f93b8] focus:border-[#f36f21] focus:outline-none sm:w-56 ui-transition"
          />
          <select
            aria-label="排序方式"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-white/12 bg-[#0f1c38] px-3.5 py-2 text-sm text-[#f4f7fc] focus:border-[#f36f21] focus:outline-none ui-transition"
          >
            <option value="default">{t('sortDefault')}</option>
            <option value="number_asc">{t('sortNumber')}</option>
            <option value="birthday_asc">{t('sortBirthday')}</option>
          </select>
        </div>
      </div>

      {/* Member Grid */}
      {filteredMembers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0f1c38]/60 p-10 text-center text-sm text-[#93a7cb]">
          {lang === 'ko'
            ? '조건에 맞는 멤버가 없습니다.'
            : '目前沒有符合條件的成員。'}
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredMembers.map((member) => {
            const isFav = favoriteIds.includes(member.id);
            const isBday = member.birthMonth === currentMonth;
            return (
              <article
                key={member.id}
                onClick={() => onOpenMemberDetail(member)}
                className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f1c38] hover:border-[#f36f21]/60 hover:-translate-y-0.5 ui-transition"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#081126]">
                  <MemberPortrait
                    member={member}
                    variant="portrait"
                    className="h-full w-full group-hover:scale-[1.03] ui-transition"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0f1c38] via-[#0f1c38]/40 to-transparent" />

                  {/* Favorite interactive toggle */}
                  <button
                    type="button"
                    aria-label={isFav ? t('favoriteRemove') : t('favoriteAdd')}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(member.id);
                    }}
                    className={`absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md ui-transition cursor-pointer ${
                      isFav
                        ? 'bg-[#f36f21] text-white'
                        : 'bg-[#081126]/65 text-[#c4d1e8] hover:bg-[#081126] hover:text-white'
                    }`}
                  >
                    {isFav ? '♥' : '♡'}
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate font-display text-base font-bold text-[#f4f7fc]">
                        {getMemberName(member)}
                      </h3>
                      <span className="shrink-0 font-display text-sm font-bold text-[#ff8a3d] tabular-nums">
                        #{member.number}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-xs text-[#93a7cb]">
                      {lang === 'ko'
                        ? `${member.nameZh} · ${getCategoryLabel(member.category)}`
                        : `${member.nameKo} · ${getCategoryLabel(member.category)}`}
                    </p>

                    <p className="mt-2 text-xs text-[#c4d1e8] tabular-nums">
                      {member.birthday}
                      {isBday && (
                        <span className="ml-1.5 font-semibold text-[#ff8a3d]">
                          · {t('birthdayBadge')}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-xs">
                    <a
                      href={member.igUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="truncate font-medium text-[#ff8a3d] hover:text-white ui-transition"
                    >
                      {member.igHandle}
                    </a>
                    <span className="shrink-0 text-[#93a7cb] group-hover:text-[#f4f7fc] ui-transition">
                      {t('viewDetail')}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
