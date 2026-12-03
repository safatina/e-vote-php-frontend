import { useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import {
  ToastContext,
  type ToastData,
  type ToastOptions,
  type ToastType,
} from "./ToastContextValue";

const MAX_TOASTS = 4;
const DEFAULT_DURATION = 4000;
const ERROR_DURATION = 5500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const nextId = useRef(0);

  const hideToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string, options?: ToastOptions) => {
      const id = nextId.current + 1;
      nextId.current = id;

      const toast: ToastData = {
        id,
        type,
        message,
        duration:
          options?.duration ??
          (type === "error" ? ERROR_DURATION : DEFAULT_DURATION),
      };

      setToasts((current) => [...current, toast].slice(-MAX_TOASTS));

      return id;
    },
    []
  );

  const value = useMemo(
    () => ({ toasts, showToast, hideToast }),
    [toasts, showToast, hideToast]
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}
