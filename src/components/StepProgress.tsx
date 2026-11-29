import { Check } from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import { AppStep } from '../types/flood';

interface StepProgressProps {
  currentStep: Exclude<AppStep, 'landing'>;
  copy: CopyBundle;
  onSelectStep?: (step: Exclude<AppStep, 'landing'>) => void;
}

const STEP_ORDER: Exclude<AppStep, 'landing'>[] = ['scan', 'review', 'claim'];

export function StepProgress({ currentStep, copy, onSelectStep }: StepProgressProps) {
  const currentIndex = STEP_ORDER.indexOf(currentStep);

  const steps: {
    key: Exclude<AppStep, 'landing'>;
    num: number;
    label: string;
  }[] = [
    { key: 'scan', num: 1, label: copy.steps.scan },
    { key: 'review', num: 2, label: copy.steps.review },
    { key: 'claim', num: 3, label: copy.steps.claim },
  ];

  return (
    <nav aria-label="Claim progress" className="w-full max-w-[560px] mx-auto py-2">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((step, index) => {
          const isCurrent = step.key === currentStep;
          const isDone = index < currentIndex;
          const canNavigate = isDone && Boolean(onSelectStep);

          const dot = isDone ? (
            <span className="w-9 h-9 rounded-full bg-[#0E1A1F] text-[#FFFFFF] inline-flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
          ) : isCurrent ? (
            <span className="glass-sm w-9 h-9 inline-flex items-center justify-center shrink-0 ring-2 ring-[#1F7A8C] text-[#0E1A1F] text-[15px] font-medium fr-tabular">
              {step.num}
            </span>
          ) : (
            <span className="glass-sm w-9 h-9 inline-flex items-center justify-center shrink-0 text-[#3A4C54] text-[15px] font-normal fr-tabular">
              {step.num}
            </span>
          );

          const inner = (
            <div className="flex flex-col items-center text-center gap-1.5">
              {dot}
              <span
                className={`text-[13px] leading-tight ${
                  isCurrent
                    ? 'font-medium text-[#0E1A1F]'
                    : isDone
                      ? 'font-medium text-[#0E1A1F]'
                      : 'font-normal text-[#3A4C54]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );

          return (
            <li key={step.key} className="flex justify-center">
              {canNavigate ? (
                <button
                  type="button"
                  onClick={() => onSelectStep?.(step.key)}
                  className="fr-pressable px-2 py-1 rounded-[16px] cursor-pointer"
                >
                  {inner}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? 'step' : undefined}
                  className="px-2 py-1"
                >
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
