import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, Share2, Trophy, Users } from "lucide-react";
import { useState } from "react";

import { eventState, formatShortDate } from "../../../utils/format";
import type { VotingEvent } from "../models/voting.model";

interface Props {
  event: VotingEvent;
  index: number;
  now: number;
}

const eventImages: Record<string, string> = {
  "Pemilihan Duta Ajak Main 2026": "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
  "Turnamen Esports Ajak Main Cup": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80",
  "Duta Kampus Ajak Main 2026": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
  "Pemilihan Ketua BEM 2026": "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
  "Voting Band Favorit 2025": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80",
};

export default function EventCard({ event, index, now }: Props) {
  const state = eventState(event, now);
  const [shareMessage, setShareMessage] = useState("");
  const statusClass = state === "open" ? "status-open" : state === "soon" ? "status-soon" : "status-ended";
  const image = eventImages[event.title] ?? "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80";

  async function shareEvent() {
    const url = `${window.location.origin}/voting/${event.id}`;
    const shareData = {
      title: event.title,
      text: `Ikut voting ${event.title} di Ajak Main!`,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(url);
      setShareMessage("Link tersalin");
      window.setTimeout(() => setShareMessage(""), 2_000);
    } catch (error) {
      // Menutup dialog share bukan kegagalan yang perlu ditampilkan.
      if ((error as DOMException).name !== "AbortError") {
        setShareMessage("Gagal dibagikan");
        window.setTimeout(() => setShareMessage(""), 2_000);
      }
    }
  }

  return (
    <article className={`event-card event-card-v2 theme-${index % 4}`}>
      <div className="event-banner">
        <img className="event-banner-image" src={image} alt="" />
        <span
          className={`status-pill ${statusClass}`}
        >
          <span className="status-dot" />
          {state === "open" ? "Aktif" : state === "soon" ? "Segera" : "Selesai"}
        </span>

        <span className="event-banner-title">{event.title}</span>
      </div>

      <div className="event-card-body">
        <div className="event-meta-row">
          <span>
            <CalendarDays size={15} />
            {formatShortDate(event.startDate)} – {formatShortDate(event.endDate)}
          </span>

          <span>
            <Users size={15} />
            {event.candidateCount} Kandidat
          </span>
        </div>

        <h3>{event.title}</h3>

        <div className="event-actions">
          {state === "open" ? (
            <Link
              to={`/voting/${event.id}`}
              className="primary-button card-button"
            >
              Vote Sekarang
              <ArrowRight size={17} />
            </Link>
          ) : state === "soon" ? (
            <span className="coming-soon">
              <Clock size={16} />
              Coming Soon
            </span>
          ) : (
            <Link
              to={`/hasil/${event.id}`}
              className="coming-soon coming-soon-link"
            >
              <Trophy size={16} />
              Lihat Hasil
            </Link>
          )}

          <button
            type="button"
            className="event-share"
            onClick={shareEvent}
            aria-label={shareMessage || `Bagikan ${event.title}`}
            title={shareMessage || "Bagikan event"}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
