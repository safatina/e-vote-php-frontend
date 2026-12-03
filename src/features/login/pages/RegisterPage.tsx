import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { AuthShell, PasswordField } from "../components/AuthShell";
import { authService } from "../services/auth.service";
import { useToast } from "../../../components/toast/useToast";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || "/";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const name = `${firstName} ${lastName}`.trim();
      await authService.register(email, password, name);
      showToast("success", "Akun berhasil dibuat. Selamat datang!");
      navigate(from, { replace: true });
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Registrasi gagal. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Buat akun"
      center
    >
      <form onSubmit={handleSubmit} className="auth2-form">
        <div className="auth2-row">
          <div className="auth2-field">
            <div className="auth2-field-head">
              <span>Nama depan</span>
            </div>
            <div className="auth2-input-wrap">
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                autoComplete="given-name"
                required
              />
            </div>
          </div>

          <div className="auth2-field">
            <div className="auth2-field-head">
              <span>Nama belakang</span>
            </div>
            <div className="auth2-input-wrap">
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                autoComplete="family-name"
              />
            </div>
          </div>
        </div>

        <div className="auth2-field">
          <div className="auth2-field-head">
            <span>Email</span>
          </div>
          <div className="auth2-input-wrap">
            <input
              type="email"
              value={email}
              placeholder="nama@email.com"
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <PasswordField
          label="Buat password"
          value={password}
          placeholder="Minimal 6 karakter"
          minLength={6}
          onChange={setPassword}
        />

        <button className="auth2-submit" disabled={loading}>
          {loading ? "Memproses..." : "Buat akun"}
        </button>
      </form>

      <p className="auth2-switch">
        Sudah punya akun?{" "}
        <Link to="/login" state={location.state}>
          Login di sini
        </Link>
      </p>
    </AuthShell>
  );
}
