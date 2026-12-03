import { useEffect, useState } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ChevronDown,
  History,
  Home,
  LogOut,
  Menu,
  Ticket,
  Trophy,
  UserRound,
  Vote,
  X,
} from "lucide-react";

import {
  authService,
  type AuthResponse,
} from "../features/login/services/auth.service";
import LogoutModal from "../features/logout/components/LogoutModal";
import { logoutUser } from "../features/logout/services/logout.services";
import ProfileDrawer from "../features/profile/components/ProfileDrawer";
import {
  BalanceProvider,
  useBalance,
} from "../features/balance/BalanceContext";

function Brand() {
  return (
    <Link to="/" className="brand brand-ajak">
      <span className="brand-mark">A</span>
      <span className="brand-name">
        Ajak
        <span>Main</span>
      </span>
    </Link>
  );
}

function Shell() {
  const navigate = useNavigate();
  const { hash, pathname } = useLocation();
  const { total, loading } = useBalance();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [userData, setUserData] = useState<AuthResponse | null>(() => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  });

  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [hash, pathname]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logoutUser();
    } finally {
      authService.logout();
      setLoggingOut(false);
      setUserOpen(false);
      setLogoutOpen(false);
      navigate("/");
      window.location.reload();
    }
  }

  function handleSectionLink(sectionId: string) {
    setMenuOpen(false);

    if (pathname === "/" && hash === `#${sectionId}`) {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-container">
          <Brand />

          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
            <Link
              to="/"
              className={`nav-item ${pathname === "/" && !hash ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <Home size={17} />
              Beranda
            </Link>

            <Link
              to="/#event-list"
              className={`nav-item ${hash === "#event-list" ? "active" : ""}`}
              onClick={() => handleSectionLink("event-list")}
            >
              <Vote size={17} />
              Event
            </Link>

            <Link
              to="/#leaderboard"
              className={`nav-item ${hash === "#leaderboard" ? "active" : ""}`}
              onClick={() => handleSectionLink("leaderboard")}
            >
              <Trophy size={17} />
              Leaderboard
            </Link>
          </nav>

          <div className="nav-actions">
            {userData && (
              <Link
                to="/riwayat"
                className="balance-chip"
                aria-label="Saldo suara"
              >
                <Ticket size={16} />
                <strong>{loading ? "…" : total.toLocaleString("id-ID")}</strong>
                <span>suara</span>
              </Link>
            )}

            {userData ? (
              <div className="user-menu">
                <button
                  type="button"
                  className="user-chip"
                  onClick={() => setUserOpen(!userOpen)}
                  aria-label="Menu pengguna"
                >
                  <span className="profile-avatar">
                    {userData.avatarUrl ? (
                      <img src={userData.avatarUrl} alt={userData.name} />
                    ) : (
                      userData.name?.charAt(0).toUpperCase() || "U"
                    )}
                  </span>
                  <ChevronDown size={16} />
                </button>

                {userOpen && (
                  <div className="user-dropdown">
                    <span className="user-dropdown-name">
                      {userData.name || userData.email}
                    </span>
                    <button
                      type="button"
                      className="user-dropdown-action"
                      onClick={() => {
                        setUserOpen(false);
                        setProfileOpen(true);
                      }}
                    >
                      <UserRound size={15} />
                      Profile
                    </button>
                    <Link
                      to="/riwayat"
                      className="user-dropdown-link"
                      onClick={() => setUserOpen(false)}
                    >
                      <History size={15} />
                      Riwayat
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setUserOpen(false);
                        setLogoutOpen(true);
                      }}
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="login-nav-button">
                Login
              </Link>
            )}

            <button
              className="mobile-menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Buka menu"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Brand />
            <p>Temukan event, dukung kandidat favoritmu, dan pantau hasilnya.</p>
          </div>

          <nav className="footer-links" aria-label="Navigasi footer">
            <Link
              to="/#event-list"
              onClick={() => handleSectionLink("event-list")}
            >
              Event
            </Link>
            <Link
              to="/#leaderboard"
              onClick={() => handleSectionLink("leaderboard")}
            >
              Leaderboard
            </Link>
          </nav>

          <span>© 2026 Ajak Main. All rights reserved.</span>
        </div>
      </footer>

      <LogoutModal
        isOpen={logoutOpen}
        isSubmitting={loggingOut}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />

      {userData && profileOpen && (
        <ProfileDrawer
          user={userData}
          onClose={() => setProfileOpen(false)}
          onSaved={setUserData}
        />
      )}
    </>
  );
}

export default function MainLayout() {
  return (
    <BalanceProvider>
      <Shell />
    </BalanceProvider>
  );
}
