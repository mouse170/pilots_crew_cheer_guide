import React, { useEffect } from 'react';
import type { CheerStationZoneId } from '../data/arena';
import type { PilotsCrewMember } from '../data/members';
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040914]/82 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0f1c38] shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('modalClose')}
          className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#081126]/80 text-[#c4d1e8] hover:bg-[#f36f21] hover:text-white ui-transition cursor-pointer"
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

        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="relative aspect-[4/5] sm:col-span-5 sm:aspect-auto bg-[#081126]">
            <MemberPortrait
              member={member}
              variant="portrait"
              priority
              className="h-full w-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0f1c38] to-transparent sm:hidden" />
          </div>

          <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-bold text-[#ff8a3d] tabular-nums">
                  #{member.number}
                </span>
                <h3
                  id="member-dialog-title"
                  className="font-display text-2xl font-bold text-[#f4f7fc]"
                >
                  {getMemberName(member)}
                </h3>
              </div>

              <p className="mt-1 text-sm text-[#93a7cb]">
                {lang === 'ko'
                  ? `${member.nameZh}${member.nameEn ? ` · ${member.nameEn}` : ''} · ${getCategoryLabel(member.category)}`
                  : `${member.nameEn ? `${member.nameEn} · ` : ''}${member.nameKo} · ${getCategoryLabel(member.category)}`}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#d7e2f4]">
                {lang === 'ko' ? member.bioKo : member.bioZh}
              </p>

              {MEMBER_EXTRAS[member.id] && (
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-[#93a7cb]">
                    {lang === 'ko' ? '경력 및 하이라이트' : '經歷與亮點'}
                  </h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#d7e2f4] marker:text-[#f36f21]">
                    {(lang === 'ko'
                      ? MEMBER_EXTRAS[member.id].ko
                      : MEMBER_EXTRAS[member.id].zh
                    ).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-[#7388ad]">
                    {lang === 'ko' ? '출처' : '資料來源'}：
                    {MEMBER_EXTRAS[member.id].sources.join('、')}
                  </p>
                </div>
              )}

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-[#93a7cb]">{t('modalJoinSeason')}</dt>
                  <dd className="mt-0.5 font-medium text-[#f4f7fc] tabular-nums">
                    {member.joinSeason}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#93a7cb]">{t('modalBirthday')}</dt>
                  <dd className="mt-0.5 font-medium text-[#f4f7fc] tabular-nums">
                    {member.birthday}
                    {isBirthdayMonth && (
                      <span className="ml-1.5 text-xs font-semibold text-[#ff8a3d]">
                        · {t('birthdayBadge')}
                      </span>
                    )}
                  </dd>
                </div>
                {(member.crossLeagueZh || member.crossLeagueKo) && (
                  <div className="col-span-2">
                    <dt className="text-xs text-[#93a7cb]">
                      {t('modalCrossLeague')}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#f4f7fc]">
                      {lang === 'ko' ? member.crossLeagueKo : member.crossLeagueZh}
                    </dd>
                  </div>
                )}
                <div className="col-span-2">
                  <dt className="text-xs text-[#93a7cb]">
                    {t('modalCurrentStation')}
                    {currentMatchLabel ? `（${currentMatchLabel}）` : ''}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#ff8a3d]">
                    {currentStationZone
                      ? `${currentStationZone} ${t('modalZoneSuffix')}`
                      : t('modalNotAssigned')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              <a
                href={member.igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f36f21] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#ff8538] ui-transition"
              >
                <span>{t('openIg')}</span>
                <span className="text-xs opacity-90">{member.igHandle}</span>
              </a>
              <button
                type="button"
                onClick={() => onToggleFavorite(member.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium ui-transition cursor-pointer ${
                  isFavorite
                    ? 'border-[#f36f21] bg-[#f36f21]/15 text-[#ff8a3d]'
                    : 'border-white/15 bg-[#081126] text-[#c4d1e8] hover:border-white/30 hover:text-white'
                }`}
              >
                <span>{isFavorite ? '♥' : '♡'}</span>
                <span>{isFavorite ? t('favoriteRemove') : t('favoriteAdd')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
