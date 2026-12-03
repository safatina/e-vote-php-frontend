import { useEffect, useState } from "react";
import {
  Camera,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";

import { useToast } from "../../../components/toast/useToast";
import {
  authService,
  type AuthResponse,
} from "../../login/services/auth.service";

interface ProfileDrawerProps {
  user: AuthResponse;
  onClose: () => void;
  onSaved: (user: AuthResponse) => void;
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxSize = 360;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Perangkat tidak mendukung pemrosesan foto."));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };

      image.onerror = () => reject(new Error("Gagal memuat foto."));
      image.src = reader.result as string;
    };

    reader.onerror = () => reject(new Error("Gagal membaca foto."));
    reader.readAsDataURL(file);
  });
}

export default function ProfileDrawer({
  user,
  onClose,
  onSaved,
}: ProfileDrawerProps) {
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [image, setImage] = useState<string | null>(user.avatarUrl ?? null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) onClose();
    }

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, saving]);

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Foto harus berformat JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError("Ukuran foto maksimal 8MB.");
      return;
    }

    try {
      setImage(await compressImage(file));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat foto.");
    }
  }

  async function handleSave() {
    setError("");
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Nama wajib diisi.");
      return;
    }

    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        setError("Masukkan password saat ini untuk mengganti password.");
        return;
      }
      if (newPassword.length < 6) {
        setError("Password baru minimal 6 karakter.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Konfirmasi password tidak cocok.");
        return;
      }
    }

    setSaving(true);

    try {
      const updated = await authService.updateProfile({
        name: trimmedName,
        avatarUrl: image ?? "",
        currentPassword: newPassword ? currentPassword : undefined,
        newPassword: newPassword || undefined,
      });

      onSaved(updated);
      showToast("success", "Profil berhasil diperbarui.");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan profil."
      );
    } finally {
      setSaving(false);
    }
  }

  const initials = getInitials(name);
  const roleLabel = user.role === "Admin" ? "Administrator" : "Member";

  return (
    <div className="profile-layer">
      <button
        type="button"
        className="profile-backdrop"
        aria-label="Tutup profil"
        onClick={() => !saving && onClose()}
      />

      <aside
        className="profile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Profil pengguna"
      >
        <button
          type="button"
          className="profile-close"
          onClick={onClose}
          disabled={saving}
          aria-label="Tutup"
        >
          <X size={16} />
        </button>

        <div className="profile-scroll">
          <div className="profile-photo-wrap">
            <div className="profile-photo">
              <div className="profile-photo-circle">
                {image ? (
                  <img src={image} alt={name || "Foto profil"} />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <label
                htmlFor="profile-photo"
                className="profile-photo-btn"
                title="Ganti foto profil"
              >
                <Camera size={16} />
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  disabled={saving}
                  hidden
                />
              </label>
            </div>
          </div>

          <div className="profile-card">
            <input
              className="profile-name-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={saving}
              maxLength={80}
              aria-label="Nama pengguna"
            />
            <p className="profile-role">{roleLabel}</p>
          </div>

          <div className="profile-info-card">
            <div className="profile-info-row">
              <span>Email</span>
              <span>{user.email}</span>
            </div>
            <div className="profile-info-row">
              <span>Peran</span>
              <span>{user.role}</span>
            </div>
          </div>

          <div className="profile-security-card">
            <h3 className="profile-section-title">Keamanan</h3>

            <div className="profile-field">
              <KeyRound size={14} className="profile-field-icon" />
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Password saat ini"
                disabled={saving}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="profile-eye"
                onClick={() => setShowCurrentPassword((value) => !value)}
                aria-label={
                  showCurrentPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
              >
                {showCurrentPassword ? (
                  <EyeOff size={14} />
                ) : (
                  <Eye size={14} />
                )}
              </button>
            </div>

            <div className="profile-field">
              <KeyRound size={14} className="profile-field-icon" />
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Password baru"
                disabled={saving}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="profile-eye"
                onClick={() => setShowNewPassword((value) => !value)}
                aria-label={
                  showNewPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
              >
                {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            <div className="profile-field">
              <KeyRound size={14} className="profile-field-icon" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Konfirmasi password baru"
                disabled={saving}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="profile-eye"
                onClick={() => setShowConfirmPassword((value) => !value)}
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={14} />
                ) : (
                  <Eye size={14} />
                )}
              </button>
            </div>

            <p className="profile-helper">
              Kosongkan jika tidak ingin mengganti password.
            </p>
          </div>

          {error && (
            <div className="profile-message profile-message-error" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="profile-footer">
          <button
            type="button"
            className="profile-btn-cancel"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button
            type="button"
            className="profile-btn-save"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <LoaderCircle className="spin" size={15} />
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={15} />
                Simpan
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
