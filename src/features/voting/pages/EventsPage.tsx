import { useEffect, useState } from "react";

import EventCard from "../components/EventCard";
import { votingService } from "../services/voting.service";
import { eventState } from "../../../utils/format";
import type { EventState } from "../../../utils/format";
import type { VotingEvent } from "../models/voting.model";

type Filter = "all" | EventState;

const TABS: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "open", label: "Aktif" },
  { key: "soon", label: "Segera" },
  { key: "ended", label: "Selesai" },
];

export default function EventsPage() {
  const [events, setEvents] = useState<VotingEvent[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now());

  useEffect(() => {
    votingService
      .getEvents()
      .then(setEvents)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat event.")
      )
      .finally(() => setLoading(false));
  }, []);

  function count(key: Filter) {
    if (key === "all") return events.length;
    return events.filter((event) => eventState(event, now) === key).length;
  }

  const visible = events.filter(
    (event) => filter === "all" || eventState(event, now) === filter
  );

  return (
    <div className="page-container">
      <section className="page-title">
        <h1>Event voting</h1>
        <p>Pilih event, beli suara, lalu dukung kandidat favoritmu.</p>
      </section>

      <div className="filter-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`filter-tab ${filter === tab.key ? "active" : ""}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
            <em>{count(tab.key)}</em>
          </button>
        ))}
      </div>

      {loading && <div className="loading-state">Memuat event...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && visible.length === 0 && (
        <div className="empty-state">Tidak ada event di kategori ini.</div>
      )}

      <div className="event-grid">
        {visible.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            index={events.indexOf(event)}
            now={now}
          />
        ))}
      </div>
    </div>
  );
}