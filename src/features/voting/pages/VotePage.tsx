import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  LoaderCircle,
  Minus,
  Plus,
  Ticket,
  Users,
} from "lucide-react";

import Modal from "../../../components/Modal";
import { useToast } from "../../../components/toast/useToast";
import { useBalance } from "../../balance/BalanceContext";
import CandidateCard from "../components/CandidateCard";
import { votingService } from "../services/voting.service";
import {
  eventState,
  formatDateRange,
  timeLeft,
} from "../../../utils/format";
import type {
  Candidate,
  VoteResult,
  VotingEvent,
} from "../models/voting.model";

export default function VotePage() {
  const { id } = useParams();
  const eventId = Number(id);
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = !!localStorage.getItem("token");
  const { balanceFor, tokensFor, refresh } = useBalance();
  const { showToast } = useToast();
  const warnedEventId = useRef<number | null>(null);
  const balance = balanceFor(eventId);

  const [event, setEvent] = useState<VotingEvent | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [results, setResults] = useState<VoteResult[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    try {
      setResults(await votingService.getResults(eventId));
    } catch {
      /* hasil sementara gagal dimuat: abaikan, coba lagi di polling berikutnya */
    }
  }, [eventId]);

  useEffect(() => {
    let active = true;

    Promise.all([
      votingService.getEvents(),
      votingService.getCandidates(eventId),
      votingService.getResults(eventId),
    ])
      .then(([events, candidateList, resultList]) => {
        if (!active) return;

        const currentEvent =
          events.find((item) => item.id === eventId) ?? null;

        setEvent(currentEvent);
        setCandidates(candidateList);
        setResults(resultList);

        const remaining = currentEvent
          ? new Date(currentEvent.endDate).getTime() - Date.now()
          : 0;

        if (
          currentEvent &&
          currentEvent.isActive &&
          remaining > 0 &&
          remaining <= 24 * 60 * 60 * 1000 &&
          warnedEventId.current !== currentEvent.id
        ) {
          warnedEventId.current = currentEvent.id;
          showToast(
            "warning",
            "Voting akan segera berakhir. Pastikan pilihanmu sebelum waktu habis."
          );
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat data.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId, showToast]);

  useEffect(() => {
    const poll = setInterval(loadResults, 15_000);
    const clock = setInterval(() => setNow(Date.now()), 60_000);

    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [loadResults]);

  const voteQty = Math.min(Math.max(qty, 1), Math.max(balance, 1));
  const selectedCandidate = candidates.find((c) => c.id === selected);
  const state = event ? eventState(event, now) : "ended";
  const canVote = state === "open";

  async function handleConfirm() {
    if (!selected || !selectedCandidate) return;

    const codes = tokensFor(eventId)
      .slice(0, voteQty)
      .map((token) => token.code);

    setSubmitting(true);
    setError("");

    const outcome = await votingService.castVotes(codes, selected);
    await Promise.all([refresh(), loadResults()]);

    setSubmitting(false);
    setConfirmOpen(false);

    if (outcome.succeeded > 0) {
      setSelected(null);
      setQty(1);

      if (outcome.error) {
        showToast(
          "warning",
          `Sebagian suara belum terkirim: ${outcome.error}`
        );
      } else {
        showToast(
          "success",
          `${outcome.succeeded} suara berhasil dikirim untuk ${selectedCandidate.name}.`
        );
      }
    } else {
      showToast("error", outcome.error ?? "Vote gagal. Coba lagi.");
    }
  }

  function handleMainAction() {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location } });
    } else if (balance === 0) {
      navigate(`/ballot/${eventId}`);
    } else {
      setConfirmOpen(true);
    }
  }

  if (loading) {
    return <div className="loading-state">Memuat data voting...</div>;
  }

  if (!event) {
    return (
      <div className="page-container">
        <div className="empty-state">
          {error || "Event tidak ditemukan."}
        </div>
      </div>
    );
  }

  const actionLabel = !isLoggedIn
    ? "Login untuk memberi suara"
    : balance === 0
      ? "Beli suara"
      : "Konfirmasi Pilihan";

  return (
    <div className="page-container vp">
      <section className="vp-top">
        <div className={`vp-poster theme-${eventId % 4}`}>
          <span
            className={`status-pill ${
              state === "open"
                ? "status-open"
                : state === "soon"
                  ? "status-soon"
                  : "status-ended"
            }`}
          >
            <span className="status-dot" />
            {state === "open" ? "Aktif" : state === "soon" ? "Segera" : "Selesai"}
          </span>
          <strong>{event.title}</strong>
        </div>

        <div className="vp-head">
          <div className="vp-head-row">
            <Link to="/" className="back-link">
              <ArrowLeft size={16} />
              Kembali ke Event
            </Link>

            <span className="vp-countdown">
              <Clock size={16} />
              {timeLeft(event.endDate, now)}
            </span>
          </div>

          <h1>{event.title}</h1>
          <p>{event.description}</p>

          <div className="vp-chips">
            <span>
              <CalendarDays size={15} />
              {formatDateRange(event.startDate, event.endDate)}
            </span>
            <span>
              <Users size={15} />
              {candidates.length} Kandidat
            </span>
          </div>
        </div>
      </section>

      <section className="vp-candidates">
        <h2>Daftar Kandidat</h2>

        <div className="candidate-grid">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              result={results.find((r) => r.candidateId === candidate.id)}
              selected={selected === candidate.id}
              disabled={!canVote}
              onSelect={() => {
                setSelected(candidate.id);
                setError("");
              }}
            />
          ))}
        </div>
      </section>

      <section className="vp-action">
        <div className="vp-balance">
          <span className="vp-balance-icon">
            <Ticket size={18} />
          </span>
          <div>
            <small>Saldo suara</small>
            <strong>
              {isLoggedIn ? balance.toLocaleString("id-ID") : "–"} suara
            </strong>
          </div>
          <Link to={isLoggedIn ? `/ballot/${eventId}` : "/login"} className="vp-topup">
            <Plus size={14} />
            Tambah
          </Link>
        </div>

        {isLoggedIn && balance > 0 && canVote && (
          <div className="vp-qty" aria-label="Jumlah suara yang dipakai">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, voteQty - 1))}
              disabled={voteQty <= 1}
              aria-label="Kurangi suara"
            >
              <Minus size={15} />
            </button>
            <span>
              <strong>{voteQty}</strong> suara
            </span>
            <button
              type="button"
              onClick={() => setQty(Math.min(balance, voteQty + 1))}
              disabled={voteQty >= balance}
              aria-label="Tambah suara"
            >
              <Plus size={15} />
            </button>
          </div>
        )}

        <button
          className="primary-button vp-confirm"
          onClick={handleMainAction}
          disabled={
            !canVote || (isLoggedIn && balance > 0 && selected === null)
          }
        >
          {actionLabel}
          <ArrowRight size={17} />
        </button>
      </section>

      {error && <div className="alert alert-error vp-error">{error}</div>}

      {!canVote && (
        <p className="vp-note">
          {state === "soon"
            ? "Voting belum dibuka untuk event ini."
            : "Voting untuk event ini sudah ditutup."}
        </p>
      )}

      {isLoggedIn && balance > 0 && canVote && selected === null && (
        <p className="vp-note">Pilih satu kandidat untuk mulai memberi suara.</p>
      )}

      {confirmOpen && selectedCandidate && (
        <Modal
          title="Konfirmasi pilihanmu"
          onClose={() => setConfirmOpen(false)}
          locked={submitting}
        >
          <div className="modal-candidate">
            <img
              src={
                selectedCandidate.photo ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  selectedCandidate.name
                )}&background=492078&color=fff`
              }
              alt=""
            />
            <div>
              <small>Kamu memilih</small>
              <strong>{selectedCandidate.name}</strong>
            </div>
          </div>

          <dl className="modal-lines">
            <div>
              <dt>Suara yang dipakai</dt>
              <dd>{voteQty} suara</dd>
            </div>
            <div>
              <dt>Saldo sekarang</dt>
              <dd>{balance} suara</dd>
            </div>
            <div className="strong">
              <dt>Saldo setelah vote</dt>
              <dd>{balance - voteQty} suara</dd>
            </div>
          </dl>

          <p className="modal-note">
            Suara yang sudah diberikan tidak bisa dibatalkan atau dipindahkan.
          </p>

          <div className="modal-actions">
            <button
              className="ghost-button"
              onClick={() => setConfirmOpen(false)}
              disabled={submitting}
            >
              Batal
            </button>
            <button
              className="primary-button"
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle className="spin" size={17} />
                  Memproses suara...
                </>
              ) : (
                <>
                  Berikan {voteQty} Suara
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
