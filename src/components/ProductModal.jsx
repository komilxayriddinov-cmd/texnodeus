import { useState } from "react";
import { X, Star, ShieldCheck, ShoppingCart, Check } from "lucide-react";

export default function ProductModal({
  product,
  lang,
  t,
  inCart,
  onClose,
  onAddToCart,
  formatPrice,
}) {
  const [months, setMonths] = useState(12);

  if (!product) return null;

  const monthly = Math.round(product.price / months);

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label={t.close}>
          <X size={19} />
        </button>

        <div className="modal-grid">
          <div className="modal-img-wrap">
            <img src={product.image} alt={product.name[lang]} />
          </div>

          <div>
            <div className="product-meta" style={{ marginBottom: "8px" }}>
              <span style={{ fontWeight: 700, color: "var(--accent)" }}>
                {product.brand} • {t.inStock}
              </span>
              <span className="product-rating">
                <Star size={14} fill="#f59e0b" color="#f59e0b" />
                {product.rating} ({product.reviews})
              </span>
            </div>

            <h2 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "8px" }}>
              {product.name[lang]}
            </h2>

            <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "14px" }}>
              {product.shortDesc[lang]}
            </p>

            <div style={{ display: "flex", gap: "16px", fontSize: "13px", marginBottom: "12px" }}>
              <span>
                <strong>{t.colorLabel}:</strong> {product.color[lang]}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "var(--success)", fontWeight: 600 }}>
                <ShieldCheck size={15} />
                {product.warranty[lang]}
              </span>
            </div>

            <h4 style={{ fontSize: "14px", fontWeight: 700 }}>{t.specsTitle}</h4>
            <table className="specs-table">
              <tbody>
                {product.specs.map((spec, idx) => (
                  <tr key={idx}>
                    <td>{spec.label[lang]}</td>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="installment-box">
              <div style={{ fontSize: "13px", fontWeight: 700 }}>
                {t.installmentTitle}
              </div>
              <div className="installment-tabs">
                {[3, 6, 12].map((m) => (
                  <button
                    key={m}
                    className={`installment-tab ${months === m ? "active" : ""}`}
                    onClick={() => setMonths(m)}
                  >
                    {m} {t.monthLabel}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: "15px", fontWeight: 800, color: "var(--success)" }}>
                {formatPrice(monthly)} {t.currency} / {t.perMonth} (0%)
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
              <div>
                {product.oldPrice && (
                  <div className="price-old">
                    {formatPrice(product.oldPrice)} {t.currency}
                  </div>
                )}
                <div style={{ fontSize: "24px", fontWeight: 800 }}>
                  {formatPrice(product.price)} {t.currency}
                </div>
              </div>

              <button
                className={`add-cart-btn ${inCart ? "in-cart" : ""}`}
                style={{ padding: "14px 24px", fontSize: "15px" }}
                onClick={() => onAddToCart(product)}
              >
                {inCart ? <Check size={18} /> : <ShoppingCart size={18} />}
                <span>{inCart ? t.addedToCart : t.addToCart}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
