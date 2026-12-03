import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import AuthArt from "./AuthArt";

interface ShellProps {
  title: string;
  hint?: ReactNode;
  topAction?: ReactNode;
  center?: boolean;
  children: ReactNode;
}

export function AuthShell({
  title,
  hint,
  topAction,
  center,
  children,
}: ShellProps) {
  return (
    <div className="auth2">
      <div className="auth2-frame">
        <aside className="auth2-art">
          <AuthArt />
          <div className="auth2-art-fade" />

          <div className="auth2-hero-top">
            <Link to="/" className="brand brand-ajak">
              <span className="brand-mark">A</span>
              <span className="brand-name">
                Ajak
                <span>Main</span>
              </span>
            </Link>
          </div>

          <div className="auth2-hero-copy">
            <span className="auth2-eyebrow">E-VOTING PLATFORM</span>
            <h2>Suaramu menentukan pemenangnya.</h2>
            <p>
              Login untuk memberi suara dan memantau hasil voting secara
              langsung.
            </p>
          </div>

          <span className="auth2-copyright">© 2026 Ajak Main</span>
        </aside>

        <section className="auth2-panel">
          <div className="auth2-form-wrap">
            <Link to="/" className="brand brand-ajak auth2-mobile-brand">
              <span className="brand-mark">A</span>
              <span className="brand-name">
                Ajak
                <span>Main</span>
              </span>
            </Link>

            {topAction && <div className="auth2-top-action">{topAction}</div>}

            <header
              className={`auth2-header${center ? " auth2-header-center" : ""}`}
            >
              <h1>{title}</h1>
              {hint && <p className="auth2-hint">{hint}</p>}
            </header>

            {children}
          </div>
        </section>
      </div>
    </div>
  );
}

interface PasswordFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  minLength?: number;
  action?: ReactNode;
  onChange: (value: string) => void;
}

export function PasswordField({
  label,
  value,
  placeholder,
  minLength,
  action,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="auth2-field">
      <div className="auth2-field-head">
        <span>{label}</span>
        {action}
      </div>
      <div className="auth2-input-wrap">
        <input
          type={visible ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          minLength={minLength}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={minLength ? "new-password" : "current-password"}
          required
        />
        <button
          type="button"
          className="auth2-eye"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}
