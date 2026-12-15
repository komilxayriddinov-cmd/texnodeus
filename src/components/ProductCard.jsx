import { Heart, ShoppingCart, Star, Check } from "lucide-react";

export default function ProductCard({
  product,
  lang,
  t,
  isFav,
  inCart,
  onToggleFav,
  onAddToCart,
  onOpenDetail,
  formatPrice,
}) {
  const monthlyPrice = Math.round(product.price / 12);
  const isSale = product.badge && product.badge.startsWith("-");

  return (
    <article className="product-card">
      <div className="product-img-box" onClick={() => onOpenDetail(product)}>
        <img src={product.image} alt={product.name[lang]} loading="lazy" />

        {product.badge && (
          <span className={`product-badge ${isSale ? "sale" : ""}`}>
            {product.badge}
          </span>
        )}

        <button
          className={`fav-btn ${isFav ? "active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav(product.id);
          }}
          aria-label={t.favorites}
        >
          <Heart size={16} fill={isFav ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="product-meta">
        <span>{product.brand}</span>
        <span className="product-rating">
          <Star size={13} fill="#f59e0b" color="#f59e0b" />
          {product.rating} ({product.reviews})
        </span>
      </div>

      <h3 className="product-title" onClick={() => onOpenDetail(product)}>
        {product.name[lang]}
      </h3>

      <p className="product-desc">{product.shortDesc[lang]}</p>

      <div className="installment-pill">
        <span>
          {formatPrice(monthlyPrice)} {t.currency} / {t.perMonth}
        </span>
      </div>

      <div className="product-footer">
        <div>
          {product.oldPrice && (
            <div className="price-old">
              {formatPrice(product.oldPrice)} {t.currency}
            </div>
          )}
          <div className="price-current">
            {formatPrice(product.price)} {t.currency}
          </div>
        </div>

        <button
          className={`add-cart-btn ${inCart ? "in-cart" : ""}`}
          onClick={() => onAddToCart(product)}
        >
          {inCart ? <Check size={16} /> : <ShoppingCart size={16} />}
          <span>{inCart ? t.addedToCart : t.addToCart}</span>
        </button>
      </div>
    </article>
  );
}
