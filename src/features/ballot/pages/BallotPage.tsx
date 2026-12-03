import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  ShoppingBag,
  Ticket,
} from "lucide-react";

import Modal from "../../../components/Modal";
import { useToast } from "../../../components/toast/useToast";
import { useBalance } from "../../balance/BalanceContext";
import ProductCard from "../components/ProductCard";
import { ballotService } from "../services/ballot.service";
import { votingService } from "../../voting/services/voting.service";
import { formatPrice } from "../../../utils/format";
import type { BallotProduct } from "../models/ballot.model";
import type { VotingEvent } from "../../voting/models/voting.model";

const BALLOT_PAGE_STYLES = `
.bp .bp-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin: 26px 0 34px;
}

.bp .bp-head h1 {
  margin: 0 0 8px;
  font-family: "Poppins", sans-serif;
  font-size: clamp(30px, 4vw, 42px);
  font-weight: 800;
  letter-spacing: -1.5px;
}

.bp .bp-head p {
  max-width: 520px;
  margin: 0;
  color: #cdbfe0;
  font-size: 15px;
  line-height: 1.6;
}

.bp .bp-balance {
  padding: 12px 18px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--glass);
}

.bp .bp-title {
  margin: 0 0 16px;
  font-family: "Poppins", sans-serif;
  font-size: 20px;
  font-weight: 800;
}

.bp .product-grid {
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}
`;

export default function BallotPage() {
  const { id } = useParams();
  const eventId = Number(id);
  const navigate = useNavigate();
  const { balanceFor, refresh } = useBalance();
  const { showToast } = useToast();
  const balance = balanceFor(eventId);

  const [event, setEvent] = useState<VotingEvent | null>(null);
  const [products, setProducts] = useState<BallotProduct[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([ballotService.getProducts(eventId), votingService.getEvents()])
      .then(([productList, events]) => {
        setProducts(productList);
        setEvent(events.find((item) => item.id === eventId) ?? null);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat produk.")
      )
      .finally(() => setLoading(false));
  }, [eventId]);

  const selectedItems = products.filter(
    (product) => (quantities[product.id] || 0) > 0
  );

  const total = selectedItems.reduce(
    (sum, product) => sum + product.price * quantities[product.id],
    0
  );

  const totalVotes = selectedItems.reduce(
    (sum, product) => sum + product.ballotQty * quantities[product.id],
    0
  );

  const basePerVote = Math.max(
    0,
    ...products.map((product) => product.price / product.ballotQty)
  );

  function savePct(product: BallotProduct) {
    if (basePerVote === 0) return 0;
    const pct = (1 - product.price / product.ballotQty / basePerVote) * 100;
    return Math.round(pct);
  }

  async function handlePay() {
    setProcessing(true);
    setError("");

    try {
      const created = await ballotService.createOrder(
        selectedItems.map((product) => ({
          productId: product.id,
          qty: quantities[product.id],
        }))
      );

      const paid = await ballotService.payOrder(created.id);
      await refresh();

      const gained = paid.tokens.length || totalVotes;

      setQuantities({});
      setConfirmOpen(false);

      showToast(
        "success",
        `Pembelian berhasil! +${gained.toLocaleString(
          "id-ID"
        )} suara. Saldo sekarang ${(balance + gained).toLocaleString(
          "id-ID"
        )} suara.`
      );
      navigate(`/voting/${eventId}`);
    } catch (err) {
      setConfirmOpen(false);
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "Checkout gagal. Coba lagi beberapa saat."
      );
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return <div className="loading-state">Memuat paket suara...</div>;
  }

  return (
    <div className="page-container bp">
      <style>{BALLOT_PAGE_STYLES}</style>
      <Link to={`/voting/${eventId}`} className="back-link">
        <ArrowLeft size={16} />
        Kembali ke Event
      </Link>

      <section className="bp-head">
        <div>
          <h1>Beli suara</h1>
          <p>
            {event ? event.title : "Event voting"} · pilih paket, suara masuk ke
            saldo setelah pembayaran.
          </p>
        </div>

        <div className="vp-balance bp-balance">
          <span className="vp-balance-icon">
            <Ticket size={18} />
          </span>
          <div>
            <small>Saldo suara kamu</small>
            <strong>{balance.toLocaleString("id-ID")} suara</strong>
          </div>
        </div>
      </section>

      <div className="ballot-layout">
        <section>
          <h2 className="bp-title">Pilih paket</h2>

          {error && <div className="alert alert-error">{error}</div>}

          {products.length === 0 ? (
            <div className="empty-state">Belum ada paket suara untuk event ini.</div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  qty={quantities[product.id] || 0}
                  savePct={savePct(product)}
                  onChange={(qty) =>
                    setQuantities((prev) => ({ ...prev, [product.id]: qty }))
                  }
                />
              ))}
            </div>
          )}
        </section>

        <aside className="checkout-card">
          <div className="sidebar-icon">
            <ShoppingBag size={24} />
          </div>

          <h3>Ringkasan pembelian</h3>

          <div className="checkout-lines">
            {selectedItems.length === 0 ? (
              <p className="muted-text">Belum ada paket dipilih.</p>
            ) : (
              selectedItems.map((product) => (
                <div className="checkout-line" key={product.id}>
                  <span>
                    {product.name} × {quantities[product.id]}
                  </span>
                  <strong>
                    {formatPrice(product.price * quantities[product.id])}
                  </strong>
                </div>
              ))
            )}
          </div>

          <div className="checkout-votes">
            <span>Suara yang didapat</span>
            <strong>+{totalVotes} suara</strong>
          </div>

          <div className="checkout-total">
            <span>Total pembayaran</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            className="primary-button full-button"
            disabled={selectedItems.length === 0}
            onClick={() => setConfirmOpen(true)}
          >
            Checkout
            <ArrowRight size={17} />
          </button>

          <p className="helper-text">
            Pembayaran saat ini berupa simulasi: order langsung dianggap lunas.
          </p>
        </aside>
      </div>

      {confirmOpen && (
        <Modal
          title="Konfirmasi pembelian"
          onClose={() => setConfirmOpen(false)}
          locked={processing}
        >
          <dl className="modal-lines">
            {selectedItems.map((product) => (
              <div key={product.id}>
                <dt>
                  {product.name} × {quantities[product.id]}
                </dt>
                <dd>{formatPrice(product.price * quantities[product.id])}</dd>
              </div>
            ))}
            <div>
              <dt>Saldo sekarang</dt>
              <dd>{balance} suara</dd>
            </div>
            <div className="strong">
              <dt>Saldo setelah bayar</dt>
              <dd>{balance + totalVotes} suara</dd>
            </div>
          </dl>

          <div className="modal-total">
            <span>Total pembayaran</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="modal-actions">
            <button
              className="ghost-button"
              onClick={() => setConfirmOpen(false)}
              disabled={processing}
            >
              Batal
            </button>
            <button
              className="primary-button"
              onClick={handlePay}
              disabled={processing}
            >
              {processing ? (
                <>
                  <LoaderCircle className="spin" size={17} />
                  Memproses...
                </>
              ) : (
                <>
                  Bayar {formatPrice(total)}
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
