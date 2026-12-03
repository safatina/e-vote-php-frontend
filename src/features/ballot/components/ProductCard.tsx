import { Minus, Plus, Ticket } from "lucide-react";
import type { BallotProduct } from "../models/ballot.model";
import { formatPrice } from "../../../utils/format";

interface Props {
  product: BallotProduct;
  qty: number;
  savePct: number;
  onChange: (qty: number) => void;
}

export default function ProductCard({ product, qty, savePct, onChange }: Props) {
  return (
    <article className={`product-card ${qty > 0 ? "product-selected" : ""}`}>
      <div className="product-top">
        <div className="product-icon">
          <Ticket size={26} />
        </div>
        {savePct > 0 && <span className="product-save">Hemat {savePct}%</span>}
      </div>

      <div className="product-votes">
        +{product.ballotQty} <small>suara</small>
      </div>

      <h3>{product.name}</h3>

      <div className="product-price">{formatPrice(product.price)}</div>
      <span className="product-per">
        {formatPrice(Math.round(product.price / product.ballotQty))} / suara
      </span>

      <div className="quantity-control">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, qty - 1))}
          disabled={qty === 0}
          aria-label="Kurangi jumlah"
        >
          <Minus size={16} />
        </button>

        <strong>{qty}</strong>

        <button
          type="button"
          onClick={() => onChange(qty + 1)}
          aria-label="Tambah jumlah"
        >
          <Plus size={16} />
        </button>
      </div>
    </article>
  );
}
