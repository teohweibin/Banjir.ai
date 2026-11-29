import { FormEvent, useState } from 'react';
import { AlertTriangle, Check, FileCheck2 } from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import {
  AppStep,
  CLAIM_ROUTE_OPTIONS,
  ClaimFormData,
  ClaimRouteOption,
  MALAYSIAN_STATES,
  MalaysianState,
  OUTPUT_LANGUAGES,
  OutputLanguage,
} from '../types/flood';
import { StepProgress } from './StepProgress';

interface ClaimFormScreenProps {
  copy: CopyBundle;
  form: ClaimFormData;
  isSubmitting: boolean;
  onChangeForm: (next: ClaimFormData) => void;
  onSubmitForm: () => void;
  onNavigateStep: (step: Exclude<AppStep, 'landing'>) => void;
}

export function ClaimFormScreen({
  copy,
  form,
  isSubmitting,
  onChangeForm,
  onSubmitForm,
  onNavigateStep,
}: ClaimFormScreenProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  function toggleRoute(route: ClaimRouteOption) {
    const exists = form.claimRoutes.includes(route);
    const nextRoutes = exists
      ? form.claimRoutes.filter((r) => r !== route)
      : [...form.claimRoutes, route];
    onChangeForm({ ...form, claimRoutes: nextRoutes });
    if (validationError) setValidationError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    if (
      !form.claimantName.trim() ||
      !form.address.trim() ||
      !form.state ||
      !form.floodDate ||
      !form.phone.trim()
    ) {
      setValidationError(copy.claim.validationMissingFields);
      return;
    }

    if (form.claimRoutes.length === 0) {
      setValidationError(copy.claim.validationMissingRoutes);
      return;
    }

    setValidationError(null);
    onSubmitForm();
  }

  const activeOutLangIndex = OUTPUT_LANGUAGES.indexOf(form.outputLanguage);

  return (
    <div className="flex-1 flex flex-col">
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <main className="flex-1 fr-container pt-2 pb-32 lg:pb-12 space-y-4">
          <StepProgress
            currentStep="claim"
            copy={copy}
            onSelectStep={(step) => {
              if (step === 'scan' || step === 'review') {
                onNavigateStep(step);
              }
            }}
          />

          <div className="max-w-[720px] mx-auto space-y-4">
            <section aria-labelledby="claim-form-title" className="px-1">
              <h2
                id="claim-form-title"
                className="text-[clamp(18px,2.2vw,22px)] font-medium leading-[1.35] text-[#0E1A1F]"
              >
                {copy.claim.formTitle}
              </h2>
              <p className="mt-1 text-[15px] text-[#3A4C54] leading-[1.5]">
                {copy.claim.formSubtitle}
              </p>
            </section>

            {validationError && (
              <div
                role="alert"
                className="rounded-[24px] bg-[#C23B3B] text-[#FFFFFF] p-4 flex items-start gap-2.5"
              >
                <AlertTriangle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="text-[15px] font-medium">{validationError}</p>
              </div>
            )}

          <div className="glass fr-fade-up p-5 space-y-4">
            <div>
              <label
                htmlFor="claim-name"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.claim.nameLabel}
              </label>
              <input
                id="claim-name"
                type="text"
                autoComplete="name"
                value={form.claimantName}
                onChange={(e) =>
                  onChangeForm({ ...form, claimantName: e.target.value })
                }
                placeholder={copy.claim.namePlaceholder}
                className="w-full h-[56px] px-5 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] focus:border-[#0E1A1F]"
              />
            </div>

            <div>
              <label
                htmlFor="claim-address"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.claim.addressLabel}
              </label>
              <textarea
                id="claim-address"
                rows={2}
                autoComplete="street-address"
                value={form.address}
                onChange={(e) =>
                  onChangeForm({ ...form, address: e.target.value })
                }
                placeholder={copy.claim.addressPlaceholder}
                className="w-full px-5 py-3.5 rounded-[22px] bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] focus:border-[#0E1A1F]"
              />
            </div>

            <div>
              <label
                htmlFor="claim-state"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.claim.stateLabel}
              </label>
              <select
                id="claim-state"
                value={form.state}
                onChange={(e) =>
                  onChangeForm({
                    ...form,
                    state: e.target.value as MalaysianState,
                  })
                }
                className="w-full h-[56px] px-5 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] focus:border-[#0E1A1F]"
              >
                {MALAYSIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="claim-date"
                  className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
                >
                  {copy.claim.floodDateLabel}
                </label>
                <input
                  id="claim-date"
                  type="date"
                  value={form.floodDate}
                  onChange={(e) =>
                    onChangeForm({ ...form, floodDate: e.target.value })
                  }
                  className="w-full h-[56px] px-4 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] fr-tabular focus:border-[#0E1A1F]"
                />
              </div>

              <div>
                <label
                  htmlFor="claim-phone"
                  className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
                >
                  {copy.claim.phoneLabel}
                </label>
                <input
                  id="claim-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) =>
                    onChangeForm({ ...form, phone: e.target.value })
                  }
                  placeholder={copy.claim.phonePlaceholder}
                  className="w-full h-[56px] px-5 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] fr-tabular focus:border-[#0E1A1F]"
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <span className="text-[15px] font-medium text-[#3A4C54]">
                  {copy.claim.routesLabel}
                </span>
                <span className="text-[13px] text-[#3A4C54]">
                  {copy.claim.routesHint}
                </span>
              </div>
              <div role="group" aria-label={copy.claim.routesLabel} className="flex flex-wrap gap-2">
                {CLAIM_ROUTE_OPTIONS.map((route) => {
                  const isSelected = form.claimRoutes.includes(route);
                  return (
                    <button
                      key={route}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleRoute(route)}
                      className={`fr-pressable min-h-[44px] px-4 py-2 rounded-full text-[15px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0E1A1F] text-[#FFFFFF]'
                          : 'bg-white/65 border border-white/85 text-[#0E1A1F]'
                      }`}
                    >
                      {isSelected && (
                        <Check className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{route}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="claim-insurer"
                  className="text-[15px] font-medium text-[#3A4C54]"
                >
                  {copy.claim.insurerLabel}
                </label>
                <span className="text-[13px] text-[#3A4C54]">
                  {copy.claim.insurerOptionalTag}
                </span>
              </div>
              <input
                id="claim-insurer"
                type="text"
                value={form.insurerName}
                onChange={(e) =>
                  onChangeForm({ ...form, insurerName: e.target.value })
                }
                placeholder={copy.claim.insurerPlaceholder}
                className="w-full h-[56px] px-5 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] focus:border-[#0E1A1F]"
              />
            </div>

            <div>
              <span className="block text-[15px] font-medium text-[#3A4C54] mb-2">
                {copy.claim.outputLanguageLabel}
              </span>
              <div
                role="group"
                aria-label={copy.claim.outputLanguageLabel}
                className="relative grid grid-cols-3 p-1 rounded-full bg-white/55 border border-white/80"
              >
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${Math.max(0, activeOutLangIndex) * 100}%)`,
                    width: 'calc(100% / 3)',
                  }}
                  className="absolute top-1 bottom-1 left-0 px-1 transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] pointer-events-none"
                >
                  <div className="w-full h-full rounded-full bg-[#FFFFFF] shadow-[0_2px_8px_rgba(14,26,31,0.12)]" />
                </div>
                {OUTPUT_LANGUAGES.map((langOption: OutputLanguage) => {
                  const isSelected = form.outputLanguage === langOption;
                  return (
                    <button
                      key={langOption}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        onChangeForm({ ...form, outputLanguage: langOption })
                      }
                      className={`relative z-10 min-h-[44px] rounded-full text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected ? 'text-[#0E1A1F]' : 'text-[#3A4C54]'
                      }`}
                    >
                      {langOption}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="hidden lg:block pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                  isSubmitting
                    ? 'bg-[#0E1A1F]/25 text-[#3A4C54] cursor-not-allowed'
                    : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
                }`}
              >
                <FileCheck2 className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.claim.submitCta.replace(/\s*→$/, '')}</span>
              </button>
            </div>
          </div>
          </div>
        </main>

        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30 pointer-events-none">
          <div className="glass max-w-[448px] sm:max-w-[656px] mx-auto p-2 pointer-events-auto">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`fr-pressable w-full h-[56px] px-6 rounded-full text-[17px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                isSubmitting
                  ? 'bg-[#0E1A1F]/25 text-[#3A4C54] cursor-not-allowed'
                  : 'bg-[#0E1A1F] text-[#FFFFFF] cursor-pointer'
              }`}
            >
              <FileCheck2 className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.claim.submitCta.replace(/\s*→$/, '')}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
