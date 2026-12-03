import { useEffect } from "react";
import { Loader2, LogOut } from "lucide-react";

interface LogoutModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function LogoutModal({
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}: LogoutModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) onClose();
    }

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="modal logout-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
      >
        <div className="logout-icon">
          <LogOut size={22} />
        </div>

        <h3 id="logout-title">Logout</h3>
        <p className="modal-note">
            Are you sure you want to logout?
        </p>

        <div className="logout-actions">
          <button
            type="button"
            className="ghost-button"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Batal
          </button>
          <button
            type="button"
            className="danger-button"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="spin" size={17} />
                Memproses...
              </>
            ) : (
              <>
                <LogOut size={16} />
                Logout
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutModal;
