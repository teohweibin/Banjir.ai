import { PointerEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ListChecks,
  RotateCw,
  X,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';

interface ToasterProps {
  closeLabel: string;
  defaultRetryLabel: string;
}

export function Toaster({ closeLabel, defaultRetryLabel }: ToasterProps) {
  const { activeToast, dismissToast } = useToast();
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const startPointRef = useRef<{ x: number; y: number; pointerId: number } | null>(
    null,
  );

  useEffect(() => {
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
    startPointRef.current = null;
  }, [activeToast?.id]);

  if (!activeToast) {
    return null;
  }

  const isError = activeToast.type === 'error';
  const isProgress = activeToast.type === 'progress';
  const total = Math.max(0, activeToast.total ?? 0);
  const done = Math.max(0, Math.min(total || Number.MAX_SAFE_INTEGER, activeToast.done ?? 0));
  const progressPct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const isComplete = isProgress && total > 0 && done >= total;

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    startPointRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!startPointRef.current || startPointRef.current.pointerId !== e.pointerId) {
      return;
    }
    const dx = e.clientX - startPointRef.current.x;
    const dy = e.clientY - startPointRef.current.y;
    setDragOffset({ x: dx, y: dy });
  }

  function handlePointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (!startPointRef.current || startPointRef.current.pointerId !== e.pointerId) {
      return;
    }
    const dx = e.clientX - startPointRef.current.x;
    const dy = e.clientY - startPointRef.current.y;
    startPointRef.current = null;
    setIsDragging(false);

    if (Math.abs(dx) >= 48 || Math.abs(dy) >= 36) {
      dismissToast();
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }

  const Icon = isError
    ? AlertCircle
    : isProgress && !isComplete
      ? ListChecks
      : CheckCircle2;

  const iconColor = isError
    ? 'text-[#C23B3B]'
    : isProgress && !isComplete
      ? 'text-[#1F7A8C]'
      : 'text-[#2E7D5B]';

  const dragDistance = Math.hypot(dragOffset.x, dragOffset.y);
  const dragOpacity = isDragging ? Math.max(0.35, 1 - dragDistance / 140) : 1;

  return (
    <div className="fr-print-hidden fixed z-50 left-1/2 -translate-x-1/2 top-4 sm:top-5 lg:top-auto lg:left-auto lg:translate-x-0 lg:bottom-6 lg:right-6 w-max max-w-[calc(100vw-32px)] sm:max-w-[420px] pointer-events-none">
      <div
        key={activeToast.id}
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        aria-atomic="true"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          transform:
            dragOffset.x !== 0 || dragOffset.y !== 0
              ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`
              : undefined,
          opacity: dragOpacity,
          transition: isDragging ? 'none' : 'transform 160ms ease, opacity 160ms ease',
        }}
        className="glass-sm fr-toast-in pointer-events-auto touch-pan-y select-none pl-3.5 pr-2 py-2 flex items-center gap-2.5"
      >
        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} strokeWidth={1.85} aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-medium text-[#0E1A1F] leading-snug fr-tabular">
            {activeToast.message}
          </p>

          {isProgress && total > 0 && (
            <div
              aria-hidden="true"
              className="mt-1.5 h-[3px] w-full min-w-[140px] rounded-full bg-[#0E1A1F]/12 overflow-hidden"
            >
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-[#1F7A8C] transition-[width] duration-200"
              />
            </div>
          )}
        </div>

        {isError && activeToast.onRetry && (
          <button
            type="button"
            onClick={() => {
              const retry = activeToast.onRetry;
              dismissToast();
              retry?.();
            }}
            className="fr-pressable h-[32px] px-3 rounded-full bg-[#0E1A1F] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>{activeToast.retryLabel || defaultRetryLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={dismissToast}
          aria-label={closeLabel}
          className="fr-pressable w-8 h-8 rounded-full bg-white/65 hover:bg-white/85 text-[#3A4C54] inline-flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
