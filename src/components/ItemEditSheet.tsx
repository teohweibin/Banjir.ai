import { FormEvent, useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { CopyBundle } from '../i18n/copy';
import {
  DAMAGE_LEVELS,
  DamageLevel,
  DamagedItem,
  ITEM_CATEGORIES,
  ItemCategory,
  ROOM_OPTIONS,
} from '../types/flood';

interface ItemEditSheetProps {
  isOpen: boolean;
  item: DamagedItem | null;
  defaultRoom: string;
  defaultPhotoIndex?: number | null;
  copy: CopyBundle;
  onClose: () => void;
  onSave: (item: DamagedItem) => void;
  onDelete?: (id: string) => void;
}

export function ItemEditSheet({
  isOpen,
  item,
  defaultRoom,
  defaultPhotoIndex = null,
  copy,
  onClose,
  onSave,
  onDelete,
}: ItemEditSheetProps) {
  const isEditing = item !== null;

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Other');
  const [room, setRoom] = useState<string>(defaultRoom);
  const [damageLevel, setDamageLevel] = useState<DamageLevel>('Repairable');
  const [quantityText, setQuantityText] = useState('1');
  const [minRmText, setMinRmText] = useState('0');
  const [maxRmText, setMaxRmText] = useState('0');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (item) {
      setName(item.name);
      setCategory(item.category);
      setRoom(item.room);
      setDamageLevel(item.damageLevel);
      setQuantityText(String(item.quantity ?? 1));
      setMinRmText(String(item.estimatedMinRM));
      setMaxRmText(String(item.estimatedMaxRM));
    } else {
      setName('');
      setCategory('Other');
      setRoom(defaultRoom || 'Living room');
      setDamageLevel('Total loss');
      setQuantityText('1');
      setMinRmText('');
      setMaxRmText('');
    }
    setFormError(null);
  }, [isOpen, item, defaultRoom]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError(copy.review.sheet.validationName);
      return;
    }

    const parsedMin = Number(minRmText === '' ? 0 : minRmText);
    const parsedMax = Number(maxRmText === '' ? parsedMin : maxRmText);
    const parsedQty = Math.max(1, Math.round(Number(quantityText || 1)));

    if (
      !Number.isFinite(parsedMin) ||
      !Number.isFinite(parsedMax) ||
      parsedMin < 0 ||
      parsedMax < parsedMin
    ) {
      setFormError(copy.review.sheet.validationAmounts);
      return;
    }

    const savedItem: DamagedItem = item
      ? {
          ...item,
          name: trimmedName,
          category,
          room,
          damageLevel,
          quantity: Number.isFinite(parsedQty) ? parsedQty : 1,
          estimatedMinRM: Math.round(parsedMin),
          estimatedMaxRM: Math.round(parsedMax),
          confidence: 'High',
          confirmed: true,
        }
      : {
          id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: trimmedName,
          category,
          room,
          photoIndex: defaultPhotoIndex,
          boundingBox: null,
          damageLevel,
          visualEvidence: '',
          quantity: Number.isFinite(parsedQty) ? parsedQty : 1,
          estimatedMinRM: Math.round(parsedMin),
          estimatedMaxRM: Math.round(parsedMax),
          confidence: 'High',
          confirmed: true,
        };

    onSave(savedItem);
  }

  function getDamageIcon(level: DamageLevel) {
    if (level === 'Total loss') return AlertOctagon;
    if (level === 'Repairable') return Wrench;
    return CheckCircle2;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center lg:p-6 bg-[#0E1A1F]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="glass fr-sheet-up w-full max-w-[480px] max-h-[90dvh] rounded-t-[28px] rounded-b-none lg:rounded-[28px] flex flex-col">
        <div className="pt-3 pb-3 px-5 flex flex-col items-center">
          <div className="lg:hidden w-10 h-1 rounded-full bg-[#0E1A1F]/20 mb-3" aria-hidden="true" />
          <div className="w-full flex items-center justify-between gap-3">
            <h2 id="item-sheet-title" className="text-[20px] font-medium text-[#0E1A1F]">
              {isEditing ? copy.review.sheet.editTitle : copy.review.sheet.addTitle}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="glass-sm fr-pressable h-[42px] px-3.5 text-[#0E1A1F] text-[15px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.review.sheet.closeLabel}</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 pb-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-[20px] bg-[#C23B3B] text-[#FFFFFF] p-3.5 flex items-start gap-2"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-[15px] font-medium">{formError}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="sheet-item-name"
              className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
            >
              {copy.review.sheet.nameLabel}
            </label>
            <input
              id="sheet-item-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={copy.review.sheet.namePlaceholder}
              className="w-full h-[56px] px-5 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] focus:border-[#0E1A1F]"
            />
          </div>

          <div>
            <span className="block text-[15px] font-medium text-[#3A4C54] mb-2">
              {copy.review.sheet.damageLevelLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DAMAGE_LEVELS.map((level) => {
                const isSelected = damageLevel === level;
                const Icon = getDamageIcon(level);
                const selectedClasses =
                  level === 'Total loss'
                    ? 'bg-[#C23B3B] text-[#FFFFFF]'
                    : level === 'Repairable'
                      ? 'bg-[#B7791F] text-[#FFFFFF]'
                      : 'bg-[#2E7D5B] text-[#FFFFFF]';

                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setDamageLevel(level)}
                    className={`fr-pressable min-h-[48px] px-2.5 rounded-full font-medium text-[14px] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? selectedClasses
                        : 'bg-white/70 border border-white/85 text-[#0E1A1F]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.review.damageLevels[level]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sheet-min-rm"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.review.sheet.minRmLabel}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-[15px] font-medium text-[#3A4C54] pointer-events-none">
                  RM
                </span>
                <input
                  id="sheet-min-rm"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={minRmText}
                  onChange={(e) => setMinRmText(e.target.value)}
                  className="w-full h-[56px] pl-12 pr-4 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] fr-tabular focus:border-[#0E1A1F]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sheet-max-rm"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.review.sheet.maxRmLabel}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-[15px] font-medium text-[#3A4C54] pointer-events-none">
                  RM
                </span>
                <input
                  id="sheet-max-rm"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={maxRmText}
                  onChange={(e) => setMaxRmText(e.target.value)}
                  className="w-full h-[56px] pl-12 pr-4 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] fr-tabular focus:border-[#0E1A1F]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="sheet-qty"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                Qty
              </label>
              <input
                id="sheet-qty"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={quantityText}
                onChange={(e) => setQuantityText(e.target.value)}
                className="w-full h-[56px] px-4 rounded-full bg-white/75 border border-white/85 text-[17px] text-[#0E1A1F] fr-tabular"
              />
            </div>

            <div>
              <label
                htmlFor="sheet-room"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.review.sheet.roomLabel}
              </label>
              <select
                id="sheet-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full h-[56px] px-3.5 rounded-full bg-white/75 border border-white/85 text-[16px] text-[#0E1A1F]"
              >
                {ROOM_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {copy.scan.rooms[r]}
                  </option>
                ))}
                {!ROOM_OPTIONS.includes(room as (typeof ROOM_OPTIONS)[number]) && (
                  <option value={room}>{room}</option>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="sheet-category"
                className="block text-[15px] font-medium text-[#3A4C54] mb-1.5"
              >
                {copy.review.sheet.categoryLabel}
              </label>
              <select
                id="sheet-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full h-[56px] px-3.5 rounded-full bg-white/75 border border-white/85 text-[16px] text-[#0E1A1F]"
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {copy.review.categories[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="fr-pressable h-[56px] px-4 rounded-full bg-white/70 border border-white/85 text-[#0E1A1F] font-medium text-[17px] cursor-pointer"
              >
                {copy.review.sheet.cancelCta}
              </button>
              <button
                type="submit"
                className="fr-pressable h-[56px] px-4 rounded-full bg-[#0E1A1F] text-[#FFFFFF] font-medium text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.review.sheet.saveCta}</span>
              </button>
            </div>

            {isEditing && item && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="fr-pressable w-full h-[52px] px-4 rounded-full bg-[#C23B3B]/10 text-[#C23B3B] font-medium text-[16px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.review.sheet.deleteCta}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
