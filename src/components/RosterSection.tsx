import React, { useMemo, useState } from 'react';
import {
  MEMBERS,
  getZodiacSign,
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
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<RosterFilter>('all');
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
      className="mx-auto max-w-7xl border-t border-[var(--border)] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          {t('rosterHeading')}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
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
                className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium ui-transition cursor-pointer ${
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

      {/* Member Grid */}
      {filteredMembers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-sm text-[var(--muted-foreground)]">
          {lang === 'ko'
            ? '조건에 맞는 멤버가 없습니다.'
            : '目前沒有符合條件的成員。'}
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((member) => {
            const isFav = favoriteIds.includes(member.id);
            const isBday = member.birthMonth === currentMonth;
            const zodiac = getZodiacSign(member.birthMonth, member.birthDay);
            const igId = member.igHandle.replace(/^@/, '');
            const zhKey = `${member.id}-zh`;
            const koKey = `${member.id}-ko`;
            const igKey = `${member.id}-ig`;

            return (
              <article
                key={member.id}
                onClick={() => onOpenMemberDetail(member)}
                className="group flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[0_2px_10px_rgba(24,31,68,0.04)] hover:border-[var(--primary)]/60 hover:shadow-[0_6px_20px_rgba(243,111,33,0.1)] ui-transition"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[var(--content)] ring-2 ring-[var(--primary)]/55">
                  <MemberPortrait
                    member={member}
                    variant="avatar"
                    className="h-full w-full"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <h3 className="font-display text-base font-bold text-[var(--foreground)] whitespace-nowrap">
                      {member.nameZh}
                    </h3>
                    <span className="shrink-0 font-display text-sm font-bold text-[var(--primary)] tabular-nums">
                      #{member.number}
                    </span>
                    {isBday && (
                      <span
                        title={t('birthdayBadge')}
                        className="shrink-0 text-xs font-semibold text-[var(--primary)] whitespace-nowrap"
                      >
                        🎂 {lang === 'ko' ? '생일' : '壽星'}
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                    {member.nameKo}
                  </p>

                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--foreground)]/85">
                    <img
                      src={zodiac.iconPath}
                      alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                      className="h-4 w-4 shrink-0 object-contain"
                      width={16}
                      height={16}
                    />
                    <span className="whitespace-nowrap">
                      {lang === 'ko' ? zodiac.ko : zodiac.zh}
                    </span>
                  </div>

                  <a
                    href={member.igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-0.5 block truncate text-xs font-medium text-[var(--primary)] hover:text-[var(--foreground)] ui-transition"
                  >
                    {member.igHandle}
                  </a>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <button
                    type="button"
                    aria-label={isFav ? t('favoriteRemove') : t('favoriteAdd')}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(member.id);
                    }}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ui-transition cursor-pointer ${
                      isFav
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--content)] text-[var(--muted-foreground)] hover:bg-[var(--primary)]/15 hover:text-[var(--primary)]'
                    }`}
                  >
                    {isFav ? '♥' : '♡'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={
                        lang === 'ko' ? '중국어 이름 복사' : '複製中文姓名'
                      }
                      title={lang === 'ko' ? '중국어 이름 복사' : '複製中文姓名'}
                      onClick={(e) => copyText(member.nameZh, zhKey, e)}
                      className={`rounded-md border px-2 py-0.5 text-xs ui-transition cursor-pointer ${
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
                      className={`rounded-md border px-2 py-0.5 text-xs ui-transition cursor-pointer ${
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
                      className={`rounded-md border px-2 py-0.5 text-xs ui-transition cursor-pointer ${
                        copiedKey === igKey
                          ? 'border-[var(--status-green)] bg-[#dcfce7] text-[#15803d]'
                          : 'border-[var(--border)] bg-[var(--content)]/60 text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]'
                      }`}
                    >
                      {copiedKey === igKey ? '✓' : 'IG'}
                    </button>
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
