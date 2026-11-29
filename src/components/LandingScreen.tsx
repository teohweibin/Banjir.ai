import {
  BookmarkCheck,
  Camera,
  ClipboardList,
  FileCheck2,
  FolderOpen,
  Images,
  Loader2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import { SavedClaimPack } from '../types/flood';
import { Logo } from './Logo';

interface LandingScreenProps {
  copy: CopyBundle;
  isLoadingSamples: boolean;
  sampleError: string | null;
  savedPacks: SavedClaimPack[];
  onStartScanning: () => void;
  onTrySamplePhotos: () => void;
  onOpenSavedPack: (pack: SavedClaimPack) => void;
  onDeleteSavedPack: (id: string) => void;
}

export function LandingScreen({
  copy,
  isLoadingSamples,
  sampleError,
  savedPacks,
  onStartScanning,
  onTrySamplePhotos,
  onOpenSavedPack,
  onDeleteSavedPack,
}: LandingScreenProps) {
  const steps = [
    {
      num: '1',
      title: copy.landing.strip.snapTitle,
      desc: copy.landing.strip.snapDesc,
      Icon: Camera,
    },
    {
      num: '2',
      title: copy.landing.strip.reviewTitle,
      desc: copy.landing.strip.reviewDesc,
      Icon: ClipboardList,
    },
    {
      num: '3',
      title: copy.landing.strip.claimTitle,
      desc: copy.landing.strip.claimDesc,
      Icon: FileCheck2,
    },
  ];

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 fr-container pt-4 pb-44 lg:py-10">
        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-start">
          {/* Left column on desktop: Hero card with inline buttons */}
          <section
            aria-labelledby="landing-headline"
            className="glass fr-fade-up p-6 lg:p-8 lg:col-span-7"
          >
            <div className="mb-5 inline-block fr-logo-glow">
              <Logo size={72} animated />
            </div>

            <h1
              id="landing-headline"
              className="text-[clamp(28px,4vw,44px)] font-medium leading-[1.2] tracking-[-0.02em] text-[#0E1A1F] [text-wrap:balance]"
            >
              {copy.landing.headline}
            </h1>

            <p className="mt-3 text-[clamp(17px,1.8vw,19px)] leading-[1.5] text-[#3A4C54]">
              {copy.landing.subhead}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-[#0E1A1F]">
              <ShieldCheck
                className="w-4 h-4 text-[#2E7D5B] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{copy.landing.trustLine}</span>
            </div>

            {/* Desktop inline CTAs (>=1024px) */}
            <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:gap-3 mt-7">
              <button
                type="button"
                disabled={isLoadingSamples}
                onClick={onStartScanning}
                className="fr-pressable h-[56px] px-7 rounded-full bg-[#0E1A1F] text-[#FFFFFF] text-[17px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Camera className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.landing.startCta}</span>
              </button>

              <button
                type="button"
                disabled={isLoadingSamples}
                onClick={onTrySamplePhotos}
                className={`glass-sm fr-pressable h-[56px] px-6 text-[#0E1A1F] text-[16px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                  isLoadingSamples ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                {isLoadingSamples ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.landing.loadingSamplesCta}</span>
                  </>
                ) : (
                  <>
                    <Images className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.landing.trySamplesCta}</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Right column on desktop: How-it-works card (3 cols on tablet, stacked on mobile & desktop) */}
          <section
            aria-labelledby="how-it-works-title"
            style={{ animationDelay: '60ms' }}
            className="glass fr-fade-up p-6 lg:p-7 space-y-4 lg:col-span-5"
          >
            <h2
              id="how-it-works-title"
              className="text-[clamp(18px,2.2vw,22px)] font-medium text-[#0E1A1F]"
            >
              {copy.landing.stripTitle}
            </h2>

            <ol className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4 sm:gap-3 lg:gap-4">
              {steps.map((item) => (
                <li
                  key={item.num}
                  className="flex items-center sm:flex-col sm:items-start lg:flex-row lg:items-center gap-3 min-w-0"
                >
                  <span className="w-11 h-11 rounded-[14px] bg-white/75 flex items-center justify-center shrink-0 text-[#0E1A1F]">
                    <item.Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[17px] font-medium text-[#0E1A1F] leading-snug">
                      {item.num}. {item.title}
                    </p>
                    <p className="text-[15px] text-[#3A4C54] leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {sampleError && (
          <div
            role="alert"
            className="mt-4 rounded-[24px] bg-[#C23B3B] text-[#FFFFFF] px-4 py-3 text-[15px] font-medium"
          >
            {sampleError}
          </div>
        )}

        {savedPacks.length > 0 && (
          <section
            aria-labelledby="saved-packs-title"
            style={{ animationDelay: '120ms' }}
            className="mt-4 lg:mt-6 glass fr-fade-up p-5 lg:p-6 space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <BookmarkCheck
                className="w-5 h-5 text-[#1F7A8C] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2
                id="saved-packs-title"
                className="text-[clamp(18px,2.2vw,22px)] font-medium text-[#0E1A1F]"
              >
                {copy.landing.savedPacksTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedPacks.map((pack) => {
                const totalMin = pack.analysis.items.reduce(
                  (sum, it) => sum + it.estimatedMinRM,
                  0,
                );
                const totalMax = pack.analysis.items.reduce(
                  (sum, it) => sum + it.estimatedMaxRM,
                  0,
                );
                const savedDate = pack.savedAt.slice(0, 10);

                return (
                  <article
                    key={pack.id}
                    className="rounded-[22px] bg-white/60 border border-white/80 p-4 flex flex-col justify-between gap-3 min-w-0"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-[17px] font-medium text-[#0E1A1F] truncate">
                        {pack.form.claimantName || pack.form.state}
                      </p>
                      <p className="text-[14px] text-[#3A4C54] truncate">
                        {pack.form.state} · {pack.form.floodDate}
                      </p>
                      <p className="text-[15px] font-medium text-[#0E1A1F] fr-tabular">
                        RM {totalMin.toLocaleString('en-MY')} – RM {totalMax.toLocaleString('en-MY')}
                      </p>
                      <p className="text-[13px] text-[#3A4C54] fr-tabular">
                        {copy.review.totalsItemCount(pack.analysis.items.length)} ·{' '}
                        {copy.landing.savedPackSavedOn(savedDate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenSavedPack(pack)}
                        className="fr-pressable flex-1 h-[44px] px-4 rounded-full bg-[#0E1A1F] text-[#FFFFFF] text-[15px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FolderOpen className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.landing.savedPackOpen}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSavedPack(pack.id)}
                        aria-label={`${copy.landing.savedPackDelete} ${pack.form.claimantName || pack.form.state}`}
                        title={copy.landing.savedPackDelete}
                        className="fr-pressable w-[44px] h-[44px] rounded-full bg-white/75 border border-white/85 text-[#C23B3B] inline-flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Mobile & Tablet sticky floating bottom bar (<1024px) */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30 pointer-events-none">
        <div className="glass max-w-[448px] sm:max-w-[656px] mx-auto p-2 space-y-2 pointer-events-auto">
          <button
            type="button"
            disabled={isLoadingSamples}
            onClick={onTrySamplePhotos}
            className={`glass-sm fr-pressable w-full h-[50px] px-5 text-[#0E1A1F] text-[16px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              isLoadingSamples ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            {isLoadingSamples ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.landing.loadingSamplesCta}</span>
              </>
            ) : (
              <>
                <Images className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.landing.trySamplesCta}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isLoadingSamples}
            onClick={onStartScanning}
            className="fr-pressable w-full h-[56px] px-6 rounded-full bg-[#0E1A1F] text-[#FFFFFF] text-[17px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Camera className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.landing.startCta}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
