import { ArrowLeft, Home } from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import { AppStep, Language } from '../types/flood';
import { Logo, Wordmark } from './Logo';

interface TopBarProps {
  step: AppStep;
  screenTitle: string;
  language: Language;
  copy: CopyBundle;
  onLanguageChange: (lang: Language) => void;
  onBack: () => void;
  onHome: () => void;
}

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'BM', label: 'BM' },
  { code: 'ZH', label: '中文' },
];

export function TopBar({
  step,
  screenTitle,
  language,
  copy,
  onLanguageChange,
  onBack,
  onHome,
}: TopBarProps) {
  const activeLangIndex = LANGUAGE_OPTIONS.findIndex((o) => o.code === language);

  return (
    <header className="fr-print-hidden fr-container pt-4 pb-2">
      <div className="flex items-center justify-between gap-2 sm:gap-3 min-h-[48px]">
        <div className="shrink-0 flex items-center gap-1.5">
          {step !== 'landing' ? (
            <>
              <button
                type="button"
                onClick={onBack}
                className="glass-sm fr-pressable h-[36px] px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-[#0E1A1F] text-[14px] font-medium cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.backLabel}</span>
              </button>
              <button
                type="button"
                onClick={onHome}
                aria-label={copy.backToHomeCta}
                title={copy.backToHomeCta}
                className="glass-sm fr-pressable h-[36px] px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 text-[#0E1A1F] text-[14px] font-medium cursor-pointer whitespace-nowrap"
              >
                <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">{copy.homeLabel}</span>
              </button>
            </>
          ) : (
            <div className="h-[36px] inline-flex items-center gap-2 text-[20px] whitespace-nowrap">
              <Logo size={28} animated={false} />
              <Wordmark />
            </div>
          )}
        </div>

        {step !== 'landing' && (
          <h1 className="flex-1 min-w-0 text-[clamp(18px,2.8vw,26px)] font-medium text-[#0E1A1F] text-center leading-tight truncate px-1">
            {screenTitle}
          </h1>
        )}

        <div
          role="group"
          aria-label={copy.languageLabel}
          className="glass-sm relative grid grid-cols-3 h-[36px] p-[3px] shrink-0"
        >
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${Math.max(0, activeLangIndex) * 100}%)`,
              width: 'calc((100% - 6px) / 3)',
            }}
            className="absolute top-[3px] bottom-[3px] left-[3px] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] pointer-events-none"
          >
            <div className="w-full h-full rounded-full bg-[#FFFFFF] shadow-[0_2px_8px_rgba(14,26,31,0.12)]" />
          </div>
          {LANGUAGE_OPTIONS.map((option) => {
            const isActive = language === option.code;
            return (
              <button
                key={option.code}
                type="button"
                aria-pressed={isActive}
                onClick={() => onLanguageChange(option.code)}
                className={`relative z-10 h-full px-2.5 rounded-full text-[14px] font-medium leading-none flex items-center justify-center fr-pressable cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-[#0E1A1F]' : 'text-[#3A4C54]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
