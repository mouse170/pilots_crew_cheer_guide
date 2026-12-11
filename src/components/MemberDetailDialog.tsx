import React, { useEffect } from 'react';
import type { CheerStationZoneId } from '../data/arena';
import { getZodiacSign, type PilotsCrewMember } from '../data/members';
import { useLanguage } from '../i18n/LanguageContext';
import { MemberPortrait } from './MemberPortrait';
import { MEMBER_EXTRAS } from '../data/memberExtras';

interface MemberDetailDialogProps {
  member: PilotsCrewMember | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  currentStationZone?: CheerStationZoneId | null;
  currentMatchLabel?: string;
}

export const MemberDetailDialog: React.FC<MemberDetailDialogProps> = ({
  member,
  isFavorite,
  onToggleFavorite,
  onClose,
  currentStationZone,
  currentMatchLabel,
}) => {
  const { lang, t, getMemberName, getCategoryLabel } = useLanguage();

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, onClose]);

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
        className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--foreground)] shadow-[0_24px_64px_rgba(24,31,68,0.28)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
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
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--content)] ring-2 ring-[var(--primary)]/70 sm:h-24 sm:w-24">
              <MemberPortrait
                member={member}
                variant="avatar"
                priority
                className="h-full w-full"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl font-bold text-[var(--primary)] tabular-nums sm:text-2xl">
                  #{member.number}
                </span>
                <h3
                  id="member-dialog-title"
                  className="truncate font-display text-xl font-bold text-[var(--foreground)] sm:text-2xl"
                >
                  {getMemberName(member)}
                </h3>
              </div>

              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {lang === 'ko'
                  ? `${member.nameZh}${member.nameEn ? ` · ${member.nameEn}` : ''} · ${getCategoryLabel(member.category)}`
                  : `${member.nameEn ? `${member.nameEn} · ` : ''}${member.nameKo} · ${getCategoryLabel(member.category)}`}
              </p>

              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--foreground)] tabular-nums">
                <img
                  src={zodiac.iconPath}
                  alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                  className="h-4 w-4 shrink-0 object-contain"
                  width={16}
                  height={16}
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

          <p className="mt-4 text-sm leading-relaxed text-[var(--foreground)]/90">
            {lang === 'ko' ? member.bioKo : member.bioZh}
          </p>

          {MEMBER_EXTRAS[member.id] && (
            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                {lang === 'ko' ? '경력 및 하이라이트' : '經歷與亮點'}
              </h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[var(--foreground)]/90 marker:text-[var(--primary)]">
                {(lang === 'ko'
                  ? MEMBER_EXTRAS[member.id].ko
                  : MEMBER_EXTRAS[member.id].zh
                ).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                {lang === 'ko' ? '출처' : '資料來源'}：
                {MEMBER_EXTRAS[member.id].sources.join('、')}
              </p>
            </div>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border)] pt-4 text-sm">
            <div>
              <dt className="text-xs text-[var(--muted-foreground)]">
                {t('modalJoinSeason')}
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--foreground)] tabular-nums">
                {member.joinSeason}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted-foreground)]">
                {lang === 'ko' ? '별자리 · 생일' : '星座 · 生日'}
              </dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[var(--foreground)] tabular-nums">
                <img
                  src={zodiac.iconPath}
                  alt={lang === 'ko' ? zodiac.ko : zodiac.zh}
                  className="h-4 w-4 shrink-0 object-contain"
                  width={16}
                  height={16}
                />
                <span>
                  {lang === 'ko' ? zodiac.ko : zodiac.zh}（{member.birthday}）
                </span>
              </dd>
            </div>
            {(member.crossLeagueZh || member.crossLeagueKo) && (
              <div className="col-span-2">
                <dt className="text-xs text-[var(--muted-foreground)]">
                  {t('modalCrossLeague')}
                </dt>
                <dd className="mt-0.5 font-medium text-[var(--foreground)]">
                  {lang === 'ko' ? member.crossLeagueKo : member.crossLeagueZh}
                </dd>
              </div>
            )}
            <div className="col-span-2">
              <dt className="text-xs text-[var(--muted-foreground)]">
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

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
            <a
              href={member.igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] ui-transition"
            >
              <span>{t('openIg')}</span>
              <span className="text-xs opacity-90">{member.igHandle}</span>
            </a>
            <button
              type="button"
              onClick={() => onToggleFavorite(member.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium ui-transition cursor-pointer ${
                isFavorite
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--content)] text-[var(--foreground)] hover:border-[var(--primary)]/50'
              }`}
            >
              <span>{isFavorite ? '♥' : '♡'}</span>
              <span>{isFavorite ? t('favoriteRemove') : t('favoriteAdd')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
