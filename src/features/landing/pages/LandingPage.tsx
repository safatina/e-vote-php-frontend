import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Ticket,
  Trophy,
  UserPlus,
  Vote,
} from "lucide-react";

import EventCard from "../../voting/components/EventCard";
import Leaderboard from "../../voting/components/Leaderboard";
import { useCurrentLeaderboard } from "../../voting/hooks/useCurrentLeaderboard";

const STEPS = [
  {
    icon: UserPlus,
    title: "Buat akun",
    text: "Daftar dengan email, gratis dan cuma satu menit.",
  },
  {
    icon: Ticket,
    title: "Beli paket suara",
    text: "Pilih paket, bayar, dan saldo suaramu langsung bertambah.",
  },
  {
    icon: Vote,
    title: "Pilih kandidat",
    text: "Gunakan saldo suaramu untuk mendukung kandidat favorit.",
  },
  {
    icon: Trophy,
    title: "Pantau hasil",
    text: "Lihat perolehan suara naik langsung di leaderboard.",
  },
];

export default function LandingPage() {
  const {
    events,
    leaderboard,
    loading,
    error,
  } = useCurrentLeaderboard();
  const [now] = useState(() => Date.now());

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <h1>
              Voting Event
              <br />
              <span>Ajak Main</span>
            </h1>

            <p>
              Suaramu menentukan siapa yang paling layak jadi pemenang!
            </p>

            <div className="hero-actions">
              <Link to="/#event-list" className="primary-button hero-button">
                Lihat Event
                <ArrowRight size={19} />
              </Link>
              <Link to="/register" className="ghost-button hero-ghost">
                Daftar gratis
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <span className="hero-glow" />
            <span className="hero-star star-1">✦</span>
            <span className="hero-star star-2">✦</span>
            <span className="hero-star star-3">✦</span>
            <span className="hero-star star-4">✦</span>

            <div className="ballot-box">
              <div className="ballot-paper">
                <Check size={30} strokeWidth={3} />
              </div>
              <div className="ballot-body">
                <span className="ballot-slot" />
                <span className="ballot-badge">
                  <Check size={34} strokeWidth={3} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section" id="event-list">
        <div className="home-section-head">
          <div className="home-section-title">
            <h2>Event</h2>
          </div>

          <Link to="/#event-list" className="ghost-button">
            Lihat Semua
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading && <div className="loading-state">Memuat event...</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && events.length === 0 && (
          <div className="empty-state">Belum ada event yang berjalan.</div>
        )}
        {events.length > 0 && (
          <div className="event-grid">
            {events.slice(0, 3).map((event, index) => (
              <EventCard key={event.id} event={event} index={index} now={now} />
            ))}
          </div>
        )}
      </section>

      <section className="home-section leaderboard-section" id="leaderboard">
        <div className="home-section-head">
          <div className="home-section-title">
            <h2>
              <Trophy size={22} />
              Leaderboard Sementara
            </h2>
          </div>

          <Link to="/voting" className="ghost-button">
            Lihat Event
            <ArrowRight size={16} />
          </Link>
        </div>

        <Leaderboard results={leaderboard} />
      </section>

      <section className="cta-band">
        <div>
          <h2>Siap memberi suara?</h2>
          <p>Buat akun, isi saldo suara, dan dukung kandidat pilihanmu.</p>
        </div>

        <div className="hero-actions">
          <Link to="/login" className="primary-button">
            Login
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="how" id="how-it-works">
        <h2>Cara kerja</h2>

        <div className="how-grid">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <div className="how-card" key={step.title}>
                <div className="how-top">
                  <span className="how-icon">
                    <Icon size={22} />
                  </span>
                  <span className="how-step">{index + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
