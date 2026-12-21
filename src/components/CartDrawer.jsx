import { useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  lang,
  t,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderPlaced,
  formatPrice,
}) {
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", address: "" });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal - discount;

  const handlePromo = () => {
    if (promoInput.trim().toUpperCase() === "TEXNO2026") {
      setPromoApplied(true);
      setPromoError(false);
    } else {
      setPromoApplied(false);
      setPromoError(true);
    }
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (onOrderPlaced) {
      onOrderPlaced({
        id: `ord-${Date.now()}`,
        customerName: formData.name,
        phone: formData.phone,
        address: formData.address,
        total,
        itemsCount: cart.reduce((s, i) => s + i.qty, 0),
        items: cart.map((i) => ({
          id: i.id,
          name: i.name[lang] || i.name.uz,
          qty: i.qty,
          price: i.price,
        })),
        date: new Date().toLocaleString(),
      });
    }
    setOrderDone(true);
    onClearCart();
  };

  const handleResetAndClose = () => {
    setCheckoutMode(false);
    setOrderDone(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleResetAndClose}
        >
          <motion.div
            className="drawer-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
        <div className="drawer-header">
          <h3 style={{ fontSize: "19px", fontWeight: 800 }}>{t.cartTitle}</h3>
          <button
            className="modal-close"
            style={{ position: "static" }}
            onClick={handleResetAndClose}
          >
            <X size={18} />
          </button>
        </div>

        {orderDone ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: "12px" }}>
            <CheckCircle2 size={56} color="var(--success)" />
            <h3 style={{ fontSize: "20px", fontWeight: 800 }}>{t.orderSuccessTitle}</h3>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              {t.orderSuccessDesc}
            </p>
            <button
              className="primary-full-btn"
              style={{ marginTop: "12px" }}
              onClick={handleResetAndClose}
            >
              {t.close}
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: "10px", color: "var(--text-muted)" }}>
            <ShoppingBag size={48} strokeWidth={1.5} />
            <h4 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-primary)" }}>
              {t.cartEmpty}
            </h4>
            <p style={{ fontSize: "13.5px", maxWidth: "260px" }}>{t.cartEmptyHint}</p>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name[lang]} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "13.5px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.name[lang]}
                    </div>
                    <div style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--accent)", marginTop: "2px" }}>
                      {formatPrice(item.price * item.qty)} {t.currency}
                    </div>
                    <div className="qty-controls">
                      <button onClick={() => onUpdateQty(item.id, -1)} aria-label="Decrease">
                        <Minus size={13} />
                      </button>
                      <span style={{ fontSize: "13px", fontWeight: 700 }}>{item.qty}</span>
                      <button onClick={() => onUpdateQty(item.id, 1)} aria-label="Increase">
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(item.id)}
                    style={{ color: "var(--danger)", padding: "6px" }}
                    aria-label="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="drawer-footer">
              {!checkoutMode ? (
                <>
                  <div className="promo-row">
                    <input
                      type="text"
                      placeholder={t.promoPlaceholder}
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <button onClick={handlePromo}>{t.applyPromo}</button>
                  </div>
                  {promoApplied && (
                    <div style={{ fontSize: "12.5px", color: "var(--success)", fontWeight: 600, marginBottom: "8px" }}>
                      {t.promoApplied}
                    </div>
                  )}
                  {promoError && (
                    <div style={{ fontSize: "12.5px", color: "var(--danger)", fontWeight: 600, marginBottom: "8px" }}>
                      {t.promoInvalid}
                    </div>
                  )}

                  <div className="summary-line">
                    <span>{t.subtotal}</span>
                    <span>
                      {formatPrice(subtotal)} {t.currency}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-line" style={{ color: "var(--success)" }}>
                      <span>{t.discount}</span>
                      <span>
                        -{formatPrice(discount)} {t.currency}
                      </span>
                    </div>
                  )}
                  <div className="summary-line">
                    <span>{t.delivery}</span>
                    <span style={{ color: "var(--success)", fontWeight: 700 }}>{t.free}</span>
                  </div>
                  <div className="summary-total">
                    <span>{t.total}</span>
                    <span>
                      {formatPrice(total)} {t.currency}
                    </span>
                  </div>

                  <button
                    className="primary-full-btn"
                    onClick={() => setCheckoutMode(true)}
                  >
                    {t.checkoutBtn}
                  </button>
                </>
              ) : (
                <form onSubmit={handleConfirmOrder}>
                  <h4 style={{ fontSize: "15px", fontWeight: 800, marginBottom: "10px" }}>
                    {t.orderFormTitle}
                  </h4>
                  <input
                    required
                    type="text"
                    className="form-field"
                    placeholder={t.fullName}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <input
                    required
                    type="tel"
                    className="form-field"
                    placeholder={t.phone}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  <input
                    required
                    type="text"
                    className="form-field"
                    placeholder={t.address}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                  <button type="submit" className="primary-full-btn">
                    {t.confirmOrder} • {formatPrice(total)} {t.currency}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
