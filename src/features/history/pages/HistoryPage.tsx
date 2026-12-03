import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ShoppingBag,
  Ticket,
  Trophy,
} from "lucide-react";

import { ballotService } from "../../ballot/services/ballot.service";
import { votingService } from "../../voting/services/voting.service";
import type { OrderResponse } from "../../ballot/models/ballot.model";
import type { VoteHistory } from "../../voting/models/voting.model";

export default function HistoryPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [votes, setVotes] = useState<VoteHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([ballotService.getMyOrders(), votingService.getMyVotes()])
      .then(([orderList, voteList]) => {
        setOrders(orderList);
        setVotes(voteList);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat riwayat.")
      )
      .finally(() => setLoading(false));
  }, []);

  function formatPrice(price: number) {
    return price.toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    });
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="page-container">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Kembali ke event
      </Link>

      <section className="page-title">
        <h1>Riwayat pembelian & voting</h1>
        <p>
          Pantau semua pembelian ballot dan suara yang sudah kamu berikan.
        </p>
      </section>

      {loading && <div className="loading-state">Memuat riwayat...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <>
          <section className="history-section">
            <div className="home-section-title">
              <h2>
                <ShoppingBag size={22} />
                Riwayat Pembelian
              </h2>
            </div>

            {orders.length === 0 ? (
              <div className="empty-state">
                Belum ada pembelian. <Link to="/">Lihat event</Link> untuk
                membeli ballot.
              </div>
            ) : (
              <div className="history-list">
                {orders.map((order) => (
                  <article className="history-card" key={order.id}>
                    <div className="history-card-head">
                      <div className="history-card-title">
                        <strong>Order #{order.id}</strong>
                        <span
                          className={`order-status status-${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <span className="history-date">
                        <CalendarDays size={15} />
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="history-lines">
                      {order.items.map((item) => (
                        <div
                          className="history-line"
                          key={`${order.id}-${item.productId}`}
                        >
                          <span>
                            {item.productName} × {item.qty}
                          </span>
                          <strong>
                            {formatPrice(item.unitPrice * item.qty)}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="history-total">
                      <span>Total pembayaran</span>
                      <strong>{formatPrice(order.totalPrice)}</strong>
                    </div>

                    {order.tokens.length > 0 && (
                      <div className="history-tokens">
                        {order.tokens.map((token) => (
                          <span
                            className={`token-chip ${
                              token.isUsed ? "used" : ""
                            }`}
                            key={token.code}
                          >
                            <Ticket size={13} />
                            {token.code}
                            <em>
                              {token.isUsed ? "terpakai" : "tersedia"}
                            </em>
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="history-section">
            <div className="home-section-title">
              <h2>
                <Trophy size={22} />
                Riwayat Voting
              </h2>
            </div>

            {votes.length === 0 ? (
              <div className="empty-state">
                Belum ada suara yang kamu berikan.
              </div>
            ) : (
              <div className="history-list">
                {votes.map((vote) => (
                  <article
                    className="history-card history-vote-card"
                    key={vote.id}
                  >
                    <img
                      className="lb-avatar"
                      src={
                        vote.candidatePhoto ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          vote.candidateName
                        )}&background=492078&color=fff`
                      }
                      alt={vote.candidateName}
                    />

                    <div className="history-vote-info">
                      <strong>{vote.candidateName}</strong>
                      <span>{vote.eventTitle}</span>
                    </div>

                    <div className="history-vote-meta">
                      <span className="history-date">
                        <CalendarDays size={15} />
                        {formatDate(vote.createdAt)}
                      </span>
                      <span className="token-chip">
                        <Ticket size={13} />
                        {vote.tokenCode}
                      </span>
                    </div>

                    <Link
                      to={`/hasil/${vote.eventId}`}
                      className="ghost-button"
                    >
                      Lihat hasil
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
