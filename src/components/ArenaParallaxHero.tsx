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
  const [showThemeVideo, setShowThemeVideo] = useState(false);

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
            ? 'bg-[var(--card)]/92 backdrop-blur-md border-b border-[var(--border)] shadow-[0_8px_28px_rgba(24,31,68,0.08)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 xl:h-20 max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 text-[var(--foreground)] hover:text-[var(--primary)] ui-transition whitespace-nowrap"
          >
            <img
              src="./images/icons/radar-emblem.png"
              alt="Pilots Crew"
              className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8 xl:h-9 xl:w-9"
              width={36}
              height={36}
            />
            <span className="font-display text-base font-bold tracking-tight sm:text-xl xl:text-2xl">
              Pilots Crew
            </span>
          </a>

          <nav
            aria-label="主導覽"
            className="flex items-center gap-3 sm:gap-7 xl:gap-9 text-xs sm:text-sm xl:text-base font-medium"
          >
            <a
              href="#radar-section"
              className="text-[var(--foreground)] hover:text-[var(--primary)] ui-transition whitespace-nowrap"
            >
              <span className="sm:hidden">{lang === 'ko' ? '레이더' : '雷達'}</span>
              <span className="hidden sm:inline">{t('navRadar')}</span>
            </a>
            <a
              href="#roster-section"
              className="text-[var(--foreground)] hover:text-[var(--primary)] ui-transition whitespace-nowrap"
            >
              <span className="sm:hidden">{lang === 'ko' ? '도감' : '圖鑑'}</span>
              <span className="hidden sm:inline">{t('navRoster')}</span>
            </a>
            <a
              href="#schedule-section"
              className="hidden sm:inline text-[var(--foreground)] hover:text-[var(--primary)] ui-transition whitespace-nowrap"
            >
              {t('navSchedule')}
            </a>

            {/* Segmented language switch */}
            <div
              role="group"
              aria-label="語言切換"
              className="inline-flex shrink-0 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 p-0.5 text-xs font-medium whitespace-nowrap shadow-sm"
            >
              <button
                type="button"
                onClick={() => lang !== 'zh-TW' && toggleLang()}
                className={`rounded-md px-2 py-1 sm:px-2.5 ui-transition cursor-pointer whitespace-nowrap ${
                  lang === 'zh-TW'
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                繁中
              </button>
              <button
                type="button"
                onClick={() => lang !== 'ko' && toggleLang()}
                className={`rounded-md px-2 py-1 sm:px-2.5 ui-transition cursor-pointer whitespace-nowrap ${
                  lang === 'ko'
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                한국어
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Full-bleed 2.5D multi-plane parallax opening hero (Daylit Aviation Terminal) */}
      <section
        id="top"
        className="relative isolate flex min-h-[78dvh] sm:min-h-[82dvh] w-full items-center overflow-hidden bg-[var(--sky-tint)] pt-20 pb-14"
      >
        {/* Top-to-bottom Aviation Runway Accent Strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1.5"
          style={{
            background:
              'linear-gradient(90deg, #1d224e 0%, #f36f21 48%, #ec6fa3 100%)',
          }}
        />

        {/* Plane 1: z-scene (Sunlit Airport Terminal Plate) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-30 overflow-hidden"
        >
          <img
            src="./images/parallax/arena-scene.webp"
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover object-center will-change-transform"
            style={{ transform: sceneTransform }}
          />
          {/* Airy daylight wash keeping Aviation Navy typography ultra-crisp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(235,245,255,0.72) 0%, rgba(255,248,240,0.52) 48%, rgba(246,248,252,0.88) 88%, #f6f8fc 100%)',
            }}
          />
        </div>

        {/* Plane 2: z-mid (Monumental centered title & single primary CTA) */}
        <div
          className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8"
          style={{ transform: titleTransform }}
        >
          <h1
            className="font-display font-extrabold tracking-[-0.02em] text-[var(--accent-navy)] leading-[1.12] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.05rem, 4.5vw, 4.15rem)' }}
          >
            {lang === 'ko' ? (
              t('heroTitle')
            ) : (
              <>
                <span className="inline-block">Pilots Crew</span>{' '}
                <span className="inline-block">桃園巨蛋應援指南</span>
              </>
            )}
          </h1>

          <p className="mt-5 max-w-3xl [text-wrap:balance] text-base font-medium leading-relaxed text-[#2c365e] sm:text-lg">
            {t('heroSubtitle')}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onJumpToRadar}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[var(--primary)] px-7 py-3.5 text-base font-semibold text-[var(--primary-foreground)] shadow-[0_12px_28px_rgba(243,111,33,0.34)] hover:bg-[var(--primary-hover)] active:scale-[0.98] ui-transition cursor-pointer"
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

            <button
              type="button"
              aria-expanded={showThemeVideo}
              onClick={() => setShowThemeVideo((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-navy)]/25 bg-white/85 px-5 py-3.5 text-base font-semibold text-[var(--accent-navy)] shadow-sm backdrop-blur-sm hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-[0.98] ui-transition cursor-pointer"
            >
              <svg
                className="h-4 w-4 fill-current text-[var(--primary)]"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M6.5 4.75a1 1 0 0 1 1.52-.85l8.25 5.25a1 1 0 0 1 0 1.7l-8.25 5.25a1 1 0 0 1-1.52-.85V4.75Z" />
              </svg>
              <span>
                {showThemeVideo
                  ? lang === 'ko'
                    ? '테마송 닫기'
                    : '收合年度主題曲'
                  : lang === 'ko'
                    ? '연간 테마송 재생'
                    : '播放年度主題曲'}
              </span>
            </button>
          </div>

          {showThemeVideo && (
            <div className="mt-6 w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[#081126] p-2.5 shadow-[0_20px_48px_rgba(24,31,68,0.28)]">
              <div className="mb-2 flex items-center justify-between px-1 text-xs text-slate-200">
                <span className="font-semibold text-[#ff9e5e]">
                  {lang === 'ko'
                    ? 'Pilots Crew 연간 테마송'
                    : 'Pilots Crew 年度主題曲'}
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href="https://youtu.be/cSoyh7lPSCQ"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-slate-300 hover:text-white underline"
                  >
                    YouTube ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowThemeVideo(false)}
                    className="rounded px-1.5 py-0.5 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    {lang === 'ko' ? '닫기' : '關閉'}
                  </button>
                </div>
              </div>
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/cSoyh7lPSCQ?autoplay=1&rel=0"
                  title="Pilots Crew 年度主題曲"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          )}

          <p className="mt-6 text-sm font-medium text-[var(--muted-foreground)]">
            {lang === 'ko'
              ? `${TEAM_INFO.teamNameKo} · ${TEAM_INFO.venueKo} · ${TEAM_INFO.season}`
              : `${TEAM_INFO.teamNameZh} · ${TEAM_INFO.venueZh} · ${TEAM_INFO.season}`}
          </p>
        </div>

        {/* Plane 3: z-near (Foreground stylized aviation stripes & clouds, opposing parallax) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-90"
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
