import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Trophy } from "lucide-react";

import EventCard from "../components/EventCard";
import Leaderboard from "../components/Leaderboard";
import { useCurrentLeaderboard } from "../hooks/useCurrentLeaderboard";
import { eventState } from "../../../utils/format";
import type { EventState } from "../../../utils/format";

type Filter = "all" | EventState;

const EVENT_FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "open", label: "Aktif" },
  { key: "soon", label: "Segera" },
  { key: "ended", label: "Selesai" },
];

export default function EventListPage() {
  const {
    events,
    leaderboard,
    loading,
    error,
  } = useCurrentLeaderboard();
  const [now] = useState(() => Date.now());
  const [filter, setFilter] = useState<Filter>("all");

  const visibleEvents = events.filter(
    (event) => filter === "all" || eventState(event, now) === filter
  );

  function countEvents(key: Filter) {
    if (key === "all") return events.length;
    return events.filter((event) => eventState(event, now) === key).length;
  }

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

            <p>Suaramu menentukan siapa yang paling layak jadi pemenang!</p>

            <Link to="/#event-list" className="primary-button hero-button">
              Lihat Event
              <ArrowRight size={19} />
            </Link>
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
            <h2>Event </h2>
          </div>

          <Link to="/#event-list" className="ghost-button">
            Lihat Semua
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Status event">
          {EVENT_FILTERS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              className={`filter-tab ${filter === tab.key ? "active" : ""}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
              <em>{countEvents(tab.key)}</em>
            </button>
          ))}
        </div>

        {loading && <div className="loading-state">Memuat event...</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && visibleEvents.length === 0 && (
          <div className="empty-state">Tidak ada event di kategori ini.</div>
        )}

        <div className="event-grid">
          {visibleEvents.slice(0, 4).map((event, index) => (
            <EventCard key={event.id} event={event} index={index} now={now} />
          ))}
        </div>
      </section>

      <section className="home-section leaderboard-section" id="leaderboard">
        <div className="home-section-head">
          <div className="home-section-title">
            <h2>
              <Trophy size={22} />
              Leaderboard Sementara
            </h2>
          </div>

          <Link to="/#event-list" className="ghost-button">
            Lihat Event
            <ArrowRight size={16} />
          </Link>
        </div>

        <Leaderboard results={leaderboard} />
      </section>
    </div>
  );
}
