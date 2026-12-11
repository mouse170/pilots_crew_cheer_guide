import React, { useEffect, useState } from 'react';
import { TEAM_INFO } from '../data/members';
import { useLanguage } from '../i18n/LanguageContext';

interface ArenaParallaxHeroProps {
  onJumpToRadar: () => void;
}

export const ArenaParallaxHero: React.FC<ArenaParallaxHeroProps> = ({
  onJumpToRadar,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const [scrollY, setScrollY] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 900));
        rafId = 0;
      });
    };

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const onPointerMove = (e: MouseEvent) => {
      if (!isFinePointer || mq.matches) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointer({ x: nx, y: ny });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    if (isFinePointer) {
      window.addEventListener('mousemove', onPointerMove, { passive: true });
    }

    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isScrolled = scrollY > 64;
  const p = reducedMotion ? 0 : Math.min(scrollY / 680, 1);

  const sceneTransform = reducedMotion
    ? 'scale(1.06)'
    : `translate3d(${(-pointer.x * 10).toFixed(1)}px, ${(p * 48 - pointer.y * 8).toFixed(1)}px, 0) scale(${(1.08 + p * 0.05).toFixed(3)})`;

  const ribbonsTransform = reducedMotion
    ? 'scale(1.02)'
    : `translate3d(${(pointer.x * 22).toFixed(1)}px, ${(-p * 64 + pointer.y * 14).toFixed(1)}px, 0) scale(${(1.04 + p * 0.08).toFixed(3)})`;

  const titleTransform = reducedMotion
    ? 'none'
    : `translate3d(0, ${(p * 28).toFixed(1)}px, 0)`;

  return (
    <>
      {/* Single-line navigation: borderless over hero, crisp surface once scrolled */}
      <header
        className={`fixed inset-x-0 top-0 z-40 ui-transition ${
          isScrolled
            ? 'bg-[#081126]/92 backdrop-blur-md border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2 text-[#f4f7fc] hover:text-[#ff8a3d] ui-transition whitespace-nowrap"
          >
            <img
              src="./images/icons/radar-emblem.png"
              alt="Pilots Crew"
              className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
              width={32}
              height={32}
            />
            <span className="font-display text-base font-bold tracking-tight sm:text-xl">
              Pilots Crew
            </span>
          </a>

          <nav
            aria-label="主導覽"
            className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium"
          >
            <a
              href="#radar-section"
              className="text-[#c4d1e8] hover:text-[#ff8a3d] ui-transition whitespace-nowrap"
            >
              <span className="sm:hidden">{lang === 'ko' ? '레이더' : '雷達'}</span>
              <span className="hidden sm:inline">{t('navRadar')}</span>
            </a>
            <a
              href="#roster-section"
              className="text-[#c4d1e8] hover:text-[#ff8a3d] ui-transition whitespace-nowrap"
            >
              <span className="sm:hidden">{lang === 'ko' ? '도감' : '圖鑑'}</span>
              <span className="hidden sm:inline">{t('navRoster')}</span>
            </a>
            <a
              href="#schedule-section"
              className="hidden sm:inline text-[#c4d1e8] hover:text-[#ff8a3d] ui-transition whitespace-nowrap"
            >
              {t('navSchedule')}
            </a>

            {/* Segmented language switch */}
            <div
              role="group"
              aria-label="語言切換"
              className="inline-flex shrink-0 rounded-lg border border-white/15 bg-[#0f1c38]/80 p-0.5 text-xs font-medium whitespace-nowrap"
            >
              <button
                type="button"
                onClick={() => lang !== 'zh-TW' && toggleLang()}
                className={`rounded-md px-2 py-1 sm:px-2.5 ui-transition cursor-pointer whitespace-nowrap ${
                  lang === 'zh-TW'
                    ? 'bg-[#f36f21] text-white'
                    : 'text-[#c4d1e8] hover:text-white'
                }`}
              >
                繁中
              </button>
              <button
                type="button"
                onClick={() => lang !== 'ko' && toggleLang()}
                className={`rounded-md px-2 py-1 sm:px-2.5 ui-transition cursor-pointer whitespace-nowrap ${
                  lang === 'ko'
                    ? 'bg-[#f36f21] text-white'
                    : 'text-[#c4d1e8] hover:text-white'
                }`}
              >
                한국어
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Full-bleed 2.5D multi-plane parallax opening hero */}
      <section
        id="top"
        className="relative isolate flex min-h-[82dvh] sm:min-h-[86dvh] w-full items-center overflow-hidden bg-[#081126] pt-20 pb-14"
      >
        {/* Plane 1: z-scene (Taoyuan Arena nocturnal wide plate) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-30 overflow-hidden"
        >
          <img
            src="./images/parallax/arena-scene.webp"
            alt=""
            className="h-full w-full object-cover object-center will-change-transform"
            style={{ transform: sceneTransform }}
          />
          {/* Focused top/bottom gradient clearing for WCAG AA contrast without muddy scrim */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,17,38,0.72) 0%, rgba(8,17,38,0.44) 44%, rgba(8,17,38,0.82) 84%, #081126 100%)',
            }}
          />
        </div>

        {/* Plane 2: z-mid (Monumental centered title & single primary CTA) */}
        <div
          className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-5 text-center sm:px-8"
          style={{ transform: titleTransform }}
        >
          <h1
            className="font-display font-bold tracking-[-0.03em] text-[#f4f7fc] leading-[1.06]"
            style={{ fontSize: 'clamp(2.4rem, 6.2vw, 4.9rem)' }}
          >
            {t('heroTitle')}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#d7e2f4] sm:text-lg">
            {t('heroSubtitle')}
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={onJumpToRadar}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#f36f21] px-7 py-3.5 text-base font-semibold text-white shadow-[0_10px_32px_rgba(243,111,33,0.38)] hover:bg-[#ff8538] active:scale-[0.98] ui-transition cursor-pointer"
            >
              <span>{t('heroCta')}</span>
              <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path
                  d="M10 4v12m0 0l-5-5m5 5l5-5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <p className="mt-6 text-sm text-[#93a7cb]">
            {lang === 'ko'
              ? `${TEAM_INFO.teamNameKo} · ${TEAM_INFO.venueKo} · ${TEAM_INFO.season}`
              : `${TEAM_INFO.teamNameZh} · ${TEAM_INFO.venueZh} · ${TEAM_INFO.season}`}
          </p>
        </div>

        {/* Plane 3: z-near (Foreground luminous orange flight ribbons, opposing parallax) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-80"
        >
          <img
            src="./images/parallax/arena-ribbons.webp"
            alt=""
            className="h-full w-full object-cover object-center will-change-transform"
            style={{ transform: ribbonsTransform }}
          />
        </div>
      </section>
    </>
  );
};
