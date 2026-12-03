import { createContext } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastData {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
}

export interface ToastOptions {
  duration?: number;
}

export interface ToastContextValue {
  toasts: ToastData[];
  showToast: (
    type: ToastType,
    message: string,
    options?: ToastOptions
  ) => number;
  hideToast: (id: number) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(
  undefined
);
