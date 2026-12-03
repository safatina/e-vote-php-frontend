import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { AuthShell, PasswordField } from "../components/AuthShell";
import { authService } from "../services/auth.service";
import { useToast } from "../../../components/toast/useToast";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.login(email, password);
      showToast("success", "Login berhasil. Selamat datang kembali!");
      navigate(from, { replace: true });
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Login gagal. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Login"
      center
      topAction={
        <Link to="/" className="auth2-top-back">
          <ArrowLeft size={15} />
          Kembali
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="auth2-form">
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
          label="Password"
          value={password}
          placeholder="Masukkan password"
          onChange={setPassword}
        />

        <button className="auth2-submit" disabled={loading}>
          {loading ? "Memproses..." : "Login"}
        </button>
      </form>

      <p className="auth2-switch">
        Belum punya akun?{" "}
        <Link to="/register" state={location.state}>
          Daftar sekarang
        </Link>
      </p>
    </AuthShell>
  );
}
