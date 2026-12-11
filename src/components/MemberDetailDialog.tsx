import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { CheerStationZoneId } from '../data/arena';
import { MEMBERS, getZodiacSign, type PilotsCrewMember } from '../data/members';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';
import { MEMBER_EXTRAS } from '../data/memberExtras';

interface MemberDetailDialogProps {
  member: PilotsCrewMember | null;
  members?: PilotsCrewMember[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectMember?: (member: PilotsCrewMember) => void;
  onClose: () => void;
  currentStationZone?: CheerStationZoneId | null;
  currentMatchLabel?: string;
}

export const MemberDetailDialog: React.FC<MemberDetailDialogProps> = ({
  member,
  members = MEMBERS,
  isFavorite,
  onToggleFavorite,
  onSelectMember,
  onClose,
  currentStationZone,
  currentMatchLabel,
}) => {
  const { lang, t, getMemberName, getCategoryLabel } = useLanguage();
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number; lockedAxis: 'x' | 'y' | null } | null>(
    null
  );

  const currentIdx = member ? members.findIndex((m) => m.id === member.id) : -1;
  const hasMultiple = members.length > 1 && currentIdx >= 0 && Boolean(onSelectMember);
  const prevMember = hasMultiple
    ? members[(currentIdx - 1 + members.length) % members.length]
    : null;
  const nextMember = hasMultiple
    ? members[(currentIdx + 1) % members.length]
    : null;

  const goPrev = useCallback(() => {
    if (prevMember && onSelectMember) {
      setDragOffsetX(0);
      onSelectMember(prevMember);
    }
  }, [prevMember, onSelectMember]);

  const goNext = useCallback(() => {
    if (nextMember && onSelectMember) {
      setDragOffsetX(0);
      onSelectMember(nextMember);
    }
  }, [nextMember, onSelectMember]);

  useEffect(() => {
    setDragOffsetX(0);
  }, [member?.id]);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, onClose, goPrev, goNext]);

  if (!member) return null;

  const isBirthdayMonth = member.birthMonth === new Date().getMonth() + 1;
  const zodiac = getZodiacSign(member.birthMonth, member.birthDay);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--accent-navy)]/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-xl xl:max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--foreground)] shadow-[0_24px_64px_rgba(24,31,68,0.28)] sm:p-6 xl:p-8"
        style={{
          touchAction: 'pan-y',
          transform: dragOffsetX !== 0 ? `translateX(${dragOffsetX * 0.45}px)` : undefined,
          transition: dragOffsetX === 0 ? 'transform 180ms ease-out' : 'none',
        }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          if (!hasMultiple || e.touches.length !== 1) return;
          touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            lockedAxis: null,
          };
        }}
        onTouchMove={(e) => {
          const st = touchStartRef.current;
          if (!st || !hasMultiple || e.touches.length !== 1) return;
          const dx = e.touches[0].clientX - st.x;
          const dy = e.touches[0].clientY - st.y;
          if (!st.lockedAxis) {
            if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
              st.lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
          }
          if (st.lockedAxis === 'x') {
            setDragOffsetX(Math.max(-140, Math.min(140, dx)));
          }
        }}
        onTouchEnd={(e) => {
          const st = touchStartRef.current;
          touchStartRef.current = null;
          if (!st || !hasMultiple || st.lockedAxis !== 'x') {
            setDragOffsetX(0);
            return;
          }
          const dx = e.changedTouches[0].clientX - st.x;
          setDragOffsetX(0);
          if (dx <= -52) {
            goNext();
          } else if (dx >= 52) {
            goPrev();
          }
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('modalClose')}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--content)] text-[var(--foreground)] hover:bg-[var(--primary)] hover:text-white ui-transition cursor-pointer"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M6 6l12 12M18 6L6 18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div>
          {/* Compact crisp avatar header */}
          <div className="flex items-center gap-4 pr-10">
            <div className="h-16 w-16 xl:h-20 xl:w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--content)] ring-2 ring-[var(--primary)]/70">
              <MemberPortrait
                member={member}
                variant="avatar"
                priority
                className="h-full w-full"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl font-bold text-[var(--primary)] tabular-nums sm:text-2xl xl:text-3xl">
                  #{member.number}
                </span>
                <h3
                  id="member-dialog-title"
                  className="truncate font-display text-xl font-bold text-[var(--foreground)] sm:text-2xl xl:text-3xl"
                >
                  {getMemberName(member)}
                </h3>
              </div>

              <p className="mt-1 text-sm xl:text-base text-[var(--muted-foreground)]">
                {lang === 'ko'
                  ? `${member.nameZh}${member.nameEn ? ` · ${member.nameEn}` : ''} · ${getCategoryLabel(member.category)}`
                  : `${member.nameEn ? `${member.nameEn} · ` : ''}${member.nameKo} · ${getCategoryLabel(member.category)}`}
              </p>

              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs xl:text-sm font-medium text-[var(--foreground)] tabular-nums">
                <img
                  src={zodiac.iconPath}
                  alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                  className="h-4 w-4 xl:h-5 xl:w-5 shrink-0 object-contain"
                  width={20}
                  height={20}
                />
                <span>{lang === 'ko' ? zodiac.ko : zodiac.zh}</span>
                <span>· {member.birthday}</span>
                {isBirthdayMonth && (
                  <span className="font-semibold text-[var(--primary)]">
                    · {t('birthdayBadge')}
                  </span>
                )}
              </p>
            </div>
          </div>

          <p className="mt-4 xl:mt-5 text-sm xl:text-base leading-relaxed text-[var(--foreground)]/90">
            {lang === 'ko' ? member.bioKo : member.bioZh}
          </p>

          {MEMBER_EXTRAS[member.id] && (
            <div className="mt-4 xl:mt-5 border-t border-[var(--border)] pt-4 xl:pt-5">
              <h4 className="text-xs xl:text-sm font-semibold text-[var(--muted-foreground)]">
                {lang === 'ko' ? '경력 및 하이라이트' : '經歷與亮點'}
              </h4>
              <ul className="mt-2 list-disc space-y-1.5 xl:space-y-2 pl-4 xl:pl-5 text-sm xl:text-base leading-relaxed text-[var(--foreground)]/90 marker:text-[var(--primary)]">
                {(lang === 'ko'
                  ? MEMBER_EXTRAS[member.id].ko
                  : MEMBER_EXTRAS[member.id].zh
                ).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-2 xl:mt-2.5 text-xs xl:text-sm text-[var(--muted-foreground)]">
                {lang === 'ko' ? '출처' : '資料來源'}：
                {MEMBER_EXTRAS[member.id].sources.join('、')}
              </p>
            </div>
          )}

          <dl className="mt-4 xl:mt-5 grid grid-cols-2 gap-x-4 gap-y-3 xl:gap-y-4 border-t border-[var(--border)] pt-4 xl:pt-5 text-sm xl:text-base">
            <div>
              <dt className="text-xs xl:text-sm text-[var(--muted-foreground)]">
                {t('modalJoinSeason')}
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--foreground)] tabular-nums">
                {member.joinSeason}
              </dd>
            </div>
            <div>
              <dt className="text-xs xl:text-sm text-[var(--muted-foreground)]">
                {lang === 'ko' ? '별자리 · 생일' : '星座 · 生日'}
              </dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[var(--foreground)] tabular-nums">
                <img
                  src={zodiac.iconPath}
                  alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                  className="h-4 w-4 xl:h-5 xl:w-5 shrink-0 object-contain"
                  width={20}
                  height={20}
                />
                <span>
                  {lang === 'ko' ? zodiac.ko : zodiac.zh}（{member.birthday}）
                </span>
              </dd>
            </div>
            {(member.crossLeagueZh || member.crossLeagueKo) && (
              <div className="col-span-2">
                <dt className="text-xs xl:text-sm text-[var(--muted-foreground)]">
                  {t('modalCrossLeague')}
                </dt>
                <dd className="mt-0.5 font-medium text-[var(--foreground)]">
                  {lang === 'ko' ? member.crossLeagueKo : member.crossLeagueZh}
                </dd>
              </div>
            )}
            <div className="col-span-2">
              <dt className="text-xs xl:text-sm text-[var(--muted-foreground)]">
                {t('modalCurrentStation')}
                {currentMatchLabel ? `（${currentMatchLabel}）` : ''}
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--primary)]">
                {currentStationZone
                  ? `${currentStationZone} ${t('modalZoneSuffix')}`
                  : t('modalNotAssigned')}
              </dd>
            </div>
          </dl>

          <div className="mt-5 xl:mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4 xl:pt-5">
            <a
              href={member.igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 xl:py-3 text-sm xl:text-base font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] ui-transition"
            >
              <span>{t('openIg')}</span>
              <span className="text-xs xl:text-sm opacity-90">{member.igHandle}</span>
            </a>
            <button
              type="button"
              onClick={() => onToggleFavorite(member.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 xl:py-3 text-sm xl:text-base font-medium ui-transition cursor-pointer ${
                isFavorite
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--content)] text-[var(--foreground)] hover:border-[var(--primary)]/50'
              }`}
            >
              <span>{isFavorite ? '♥' : '♡'}</span>
              <span>{isFavorite ? t('favoriteRemove') : t('favoriteAdd')}</span>
            </button>
          </div>

          {hasMultiple && prevMember && nextMember && (
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs xl:text-sm">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--content)]/60 px-2.5 py-1.5 xl:px-3.5 xl:py-2 font-medium text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] ui-transition cursor-pointer"
              >
                <span aria-hidden="true">‹</span>
                <span className="truncate max-w-[5.5rem] xl:max-w-[8rem]">
                  {getMemberName(prevMember)}
                </span>
              </button>
              <span className="text-[11px] xl:text-xs text-[var(--muted-foreground)] tabular-nums">
                {lang === 'ko'
                  ? `좌우 스와이프 · ${currentIdx + 1} / ${members.length}`
                  : `左右滑動切換 · ${currentIdx + 1} / ${members.length}`}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--content)]/60 px-2.5 py-1.5 xl:px-3.5 xl:py-2 font-medium text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] ui-transition cursor-pointer"
              >
                <span className="truncate max-w-[5.5rem] xl:max-w-[8rem]">
                  {getMemberName(nextMember)}
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
