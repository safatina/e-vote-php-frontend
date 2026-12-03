import { useEffect } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";

import { useToast } from "./useToast";
import type { ToastData, ToastType } from "./ToastContextValue";

const ICONS: Record<ToastType, typeof CircleCheck> = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleAlert,
  info: Info,
};

function ToastItem({ toast }: { toast: ToastData }) {
  const { hideToast } = useToast();
  const Icon = ICONS[toast.type];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      hideToast(toast.id);
    }, toast.duration);

    return () => window.clearTimeout(timer);
  }, [toast.id, toast.duration, hideToast]);

  return (
    <div
      className={`toast toast-${toast.type}`}
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
    >
      <span className="toast-icon" aria-hidden="true">
        <Icon size={14} strokeWidth={2.6} />
      </span>

      <p className="toast-message">{toast.message}</p>
    </div>
  );
}

export default function Toast() {
  const { toasts } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-viewport">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
