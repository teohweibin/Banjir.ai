import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type ToastType = 'success' | 'progress' | 'error';

export interface ToastOptions {
  type: ToastType;
  message: string;
  done?: number;
  total?: number;
  onRetry?: () => void;
  retryLabel?: string;
  throttleKey?: string;
  throttleMs?: number;
}

export interface ActiveToast extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  activeToast: ActiveToast | null;
  showToast: (options: ToastOptions) => void;
  success: (
    message: string,
    opts?: Omit<ToastOptions, 'type' | 'message'>,
  ) => void;
  progress: (
    message: string,
    done: number,
    total: number,
    opts?: Omit<ToastOptions, 'type' | 'message' | 'done' | 'total'>,
  ) => void;
  error: (
    message: string,
    opts?: Omit<ToastOptions, 'type' | 'message'>,
  ) => void;
  dismissToast: () => void;
}

const AUTO_DISMISS_MS = 2500;
const DEFAULT_THROTTLE_MS = 10000;

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [activeToast, setActiveToast] = useState<ActiveToast | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastThrottleRef = useRef<Record<string, number>>({});

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearTimer();
    setActiveToast(null);
  }, [clearTimer]);

  const showToast = useCallback(
    (options: ToastOptions) => {
      if (options.throttleKey) {
        const now = Date.now();
        const interval = options.throttleMs ?? DEFAULT_THROTTLE_MS;
        const lastShown = lastThrottleRef.current[options.throttleKey] ?? 0;
        if (now - lastShown < interval) {
          return;
        }
        lastThrottleRef.current[options.throttleKey] = now;
      }

      clearTimer();

      const nextToast: ActiveToast = {
        ...options,
        id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      setActiveToast(nextToast);

      if (options.type !== 'error') {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setActiveToast((current) =>
            current?.id === nextToast.id ? null : current,
          );
        }, AUTO_DISMISS_MS);
      }
    },
    [clearTimer],
  );

  const success = useCallback(
    (message: string, opts?: Omit<ToastOptions, 'type' | 'message'>) => {
      showToast({ ...opts, type: 'success', message });
    },
    [showToast],
  );

  const progress = useCallback(
    (
      message: string,
      done: number,
      total: number,
      opts?: Omit<ToastOptions, 'type' | 'message' | 'done' | 'total'>,
    ) => {
      showToast({ ...opts, type: 'progress', message, done, total });
    },
    [showToast],
  );

  const error = useCallback(
    (message: string, opts?: Omit<ToastOptions, 'type' | 'message'>) => {
      showToast({ ...opts, type: 'error', message });
    },
    [showToast],
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const value = useMemo<ToastContextValue>(
    () => ({
      activeToast,
      showToast,
      success,
      progress,
      error,
      dismissToast,
    }),
    [activeToast, showToast, success, progress, error, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
