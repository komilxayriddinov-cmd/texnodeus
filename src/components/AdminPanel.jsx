import { useState, useMemo } from "react";
import {
  BarChart3,
  Package,
  PlusCircle,
  LogOut,
  ArrowLeft,
  Pencil,
  Trash2,
  Search,
  Upload,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Layers,
  Star,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import MagneticButton from "./MagneticButton";

const CATEGORIES = [
  "smartphones",
  "laptops",
  "fridges",
  "washing",
  "tv",
  "climate",
  "kitchen",
  "audio",
];

const EMPTY_FORM = {
  id: "",
  nameUz: "",
  nameRu: "",
  brand: "",
  category: "smartphones",
  price: "",
  oldPrice: "",
  badge: "NEW",
  colorUz: "Qora",
  colorRu: "Чёрный",
  warrantyUz: "1 yil rasmiy kafolat",
  warrantyRu: "1 год официальной гарантии",
  descUz: "",
  descRu: "",
  image: "",
};

function WeeklyRevenueChart({ t, ordersRevenue }) {
  const baseSeries = [14, 21, 18, 31, 37, 48, 62];
  const bonus = Math.round(ordersRevenue / 1000000);
  const series = baseSeries.map((v, i) => (i === 6 ? v + bonus : v));
  const maxVal = Math.max(70, Math.ceil(Math.max(...series) / 10) * 10);
  const yTicks = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal];

  const W = 540;
  const H = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const points = series.map((val, idx) => ({
    x: padL + (idx / (series.length - 1)) * plotW,
    y: padT + plotH - (val / maxVal) * plotH,
    val,
  }));

  // Smooth Catmull-Rom / cubic bezier path
  const linePath = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padT + plotH} L ${points[0].x} ${padT + plotH} Z`;

  return (
    <div className="calc-card">
      <h3 style={{ fontSize: "19px", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "4px" }}>
        {t.admin.weeklyRevenueTitle}
      </h3>
      <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "14px" }}>
        {t.admin.weeklyRevenueSub}
      </p>

      <svg viewBox={`0 0 ${W} ${H}`} className="admin-chart-svg" role="img" aria-label={t.admin.weeklyRevenueTitle}>
        {yTicks.map((tick, idx) => {
          const yPos = padT + plotH - (tick / maxVal) * plotH;
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={yPos}
                x2={W - padR}
                y2={yPos}
                stroke="var(--border-strong)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={yPos + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--text-muted)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {points.map((pt, idx) => (
          <g key={idx}>
            <line
              x1={pt.x}
              y1={padT}
              x2={pt.x}
              y2={padT + plotH}
              stroke="var(--border-color)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={pt.x}
              y={H - 6}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-muted)"
            >
              {t.admin.days[idx]}
            </text>
          </g>
        ))}

        <motion.path
          d={areaPath}
          fill="rgba(245, 158, 11, 0.14)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />

        <motion.path
          d={linePath}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        />

        {points.map((pt, idx) => (
          <motion.circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="4.2"
            fill="var(--bg-surface)"
            stroke="#f59e0b"
            strokeWidth="2.5"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15 + idx * 0.08 }}
          />
        ))}
      </svg>
    </div>
  );
}

function OrdersDonutChart({ t, totalOrders }) {
  const confirmed = Math.max(2, totalOrders);
  const pending = 1;
  const cancelled = 1;
  const total = confirmed + pending + cancelled;

  const segments = [
    { label: t.admin.statusConfirmed, count: confirmed, color: "#10b981" },
    { label: t.admin.statusPending, count: pending, color: "#f59e0b" },
    { label: t.admin.statusCancelled, count: cancelled, color: "#f43f5e" },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="calc-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <h3 style={{ fontSize: "19px", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "4px" }}>
          {t.admin.ordersStatusTitle}
        </h3>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "14px" }}>
          {t.admin.ordersStatusSub}
        </p>
      </div>

      <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 18px" }}>
        <svg width="156" height="156" viewBox="0 0 156 156">
          {segments.map((seg, idx) => {
            const segLen = (seg.count / total) * circumference;
            const dashArray = `${Math.max(0, segLen - 6)} ${circumference}`;
            const dashOffset = -offsetAcc;
            offsetAcc += segLen;

            return (
              <motion.circle
                key={idx}
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="22"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 78 78)"
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: 1, pathLength: 1 }}
                transition={{ duration: 0.7, delay: idx * 0.14 }}
              />
            );
          })}
          <text
            x="78"
            y="74"
            textAnchor="middle"
            fontSize="22"
            fontWeight="800"
            fill="var(--text-primary)"
          >
            {total}
          </text>
          <text
            x="78"
            y="92"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--text-muted)"
          >
            {t.admin.kpiOrders}
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {segments.map((seg, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "13.5px",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)", fontWeight: 500 }}>
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background: seg.color,
                }}
              />
              {seg.label}
            </span>
            <strong style={{ fontWeight: 800 }}>
              {seg.count} {t.admin.unitCount}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPanel({
  t,
  lang,
  products,
  orders,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetProducts,
  onBackToStore,
  onLogout,
  formatPrice,
  supabaseConnected,
}) {
  const [tab, setTab] = useState("stats"); // 'stats' | 'products' | 'form'
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [savedNotice, setSavedNotice] = useState("");

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalValue = products.reduce((s, p) => s + p.price, 0);
    const avgPrice = totalProducts ? Math.round(totalValue / totalProducts) : 0;
    const avgRating = totalProducts
      ? (products.reduce((s, p) => s + p.rating, 0) / totalProducts).toFixed(1)
      : "0.0";
    const totalOrders = orders.length;
    const ordersRevenue = orders.reduce((s, o) => s + o.total, 0);

    const byCategory = CATEGORIES.map((cat) => {
      const count = products.filter((p) => p.category === cat).length;
      return {
        cat,
        label: t.categories[cat],
        count,
        pct: totalProducts ? Math.round((count / totalProducts) * 100) : 0,
      };
    }).sort((a, b) => b.count - a.count);

    return {
      totalProducts,
      avgPrice,
      avgRating,
      totalOrders,
      ordersRevenue,
      byCategory,
    };
  }, [products, orders, t.categories]);

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name[lang].toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search, lang]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setTab("form");
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      nameUz: product.name.uz,
      nameRu: product.name.ru,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : "",
      badge: product.badge || "",
      colorUz: product.color?.uz || "",
      colorRu: product.color?.ru || "",
      warrantyUz: product.warranty?.uz || "",
      warrantyRu: product.warranty?.ru || "",
      descUz: product.shortDesc.uz,
      descRu: product.shortDesc.ru,
      image: product.image,
    });
    setTab("form");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const priceNum = Number(form.price) || 0;
    const oldPriceNum = form.oldPrice ? Number(form.oldPrice) : null;

    const existing = editingId ? products.find((p) => p.id === editingId) : null;

    const productObj = {
      id: editingId || `prod-${Date.now()}`,
      category: form.category,
      brand: form.brand.trim() || "Texnodeus",
      image: form.image.trim() || "/images/iphone-16-pro-max.jpg",
      price: priceNum,
      oldPrice: oldPriceNum && oldPriceNum > priceNum ? oldPriceNum : null,
      rating: existing?.rating || 4.9,
      reviews: existing?.reviews || 1,
      badge: form.badge.trim(),
      warranty: {
        uz: form.warrantyUz.trim() || "1 yil rasmiy kafolat",
        ru: form.warrantyRu.trim() || "1 год официальной гарантии",
      },
      color: {
        uz: form.colorUz.trim() || "Qora",
        ru: form.colorRu.trim() || "Чёрный",
      },
      name: {
        uz: form.nameUz.trim(),
        ru: form.nameRu.trim() || form.nameUz.trim(),
      },
      shortDesc: {
        uz: form.descUz.trim(),
        ru: form.descRu.trim() || form.descUz.trim(),
      },
      specs: existing?.specs || [
        { label: { uz: "Brend", ru: "Бренд" }, value: form.brand.trim() || "Texnodeus" },
        { label: { uz: "Kafolat", ru: "Гарантия" }, value: form.warrantyUz.trim() || "1 yil" },
      ],
    };

    if (editingId) {
      onUpdateProduct(productObj);
      setSavedNotice(t.admin.updatedMsg);
    } else {
      onAddProduct(productObj);
      setSavedNotice(t.admin.addedMsg);
    }

    setTimeout(() => setSavedNotice(""), 3000);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setTab("products");
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="brand-mark" style={{ width: "36px", height: "36px", fontSize: "16px" }}>
            T
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "16px" }}>Texnodeus</div>
            <div style={{ fontSize: "11.5px", color: "var(--accent)", fontWeight: 700 }}>
              {t.admin.panelTitle}
            </div>
            <div
              style={{
                fontSize: "10.5px",
                fontWeight: 700,
                marginTop: "2px",
                color: supabaseConnected ? "var(--success)" : "var(--warning)",
              }}
            >
              {supabaseConnected ? "● Supabase Online" : "● Local Mode (.env)"}
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          <MagneticButton
            strength={0.18}
            className={`admin-nav-item ${tab === "stats" ? "active" : ""}`}
            onClick={() => setTab("stats")}
          >
            <BarChart3 size={18} />
            <span>{t.admin.statsTab}</span>
          </MagneticButton>

          <MagneticButton
            strength={0.18}
            className={`admin-nav-item ${tab === "products" ? "active" : ""}`}
            onClick={() => setTab("products")}
          >
            <Package size={18} />
            <span>{t.admin.productsTab}</span>
            <span className="admin-pill">{products.length}</span>
          </MagneticButton>

          <MagneticButton
            strength={0.18}
            className={`admin-nav-item ${tab === "form" ? "active" : ""}`}
            onClick={openAddForm}
          >
            <PlusCircle size={18} />
            <span>{t.admin.addTab}</span>
          </MagneticButton>
        </nav>

        <div className="admin-sidebar-footer">
          <MagneticButton strength={0.18} className="admin-nav-item" onClick={onBackToStore}>
            <ArrowLeft size={18} />
            <span>{t.admin.backToStore}</span>
          </MagneticButton>
          <MagneticButton
            strength={0.18}
            className="admin-nav-item"
            style={{ color: "var(--danger)" }}
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>{t.admin.logout}</span>
          </MagneticButton>
        </div>
      </aside>

      <div className="admin-main">
        <AnimatePresence>
          {savedNotice && (
            <motion.div
              className="admin-toast"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              {savedNotice}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {tab === "stats" && (
            <motion.div
              key="admin-stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="admin-header-row">
                <div>
                  <h1 className="admin-title">{t.admin.statsTitle}</h1>
                  <p className="section-subtitle">{t.admin.statsSubtitle}</p>
                </div>
                <MagneticButton className="catalog-btn" onClick={openAddForm}>
                  <PlusCircle size={17} />
                  <span>{t.admin.addTab}</span>
                </MagneticButton>
              </div>

              <div className="admin-kpi-grid">
                {[
                  { icon: Package, label: t.admin.kpiProducts, val: stats.totalProducts },
                  {
                    icon: TrendingUp,
                    label: t.admin.kpiAvgPrice,
                    val: `${formatPrice(stats.avgPrice)} ${t.currency}`,
                  },
                  {
                    icon: ShoppingBag,
                    label: t.admin.kpiOrders,
                    val: `${stats.totalOrders} (${formatPrice(stats.ordersRevenue)} ${t.currency})`,
                  },
                  { icon: Star, label: t.admin.kpiRating, val: `${stats.avgRating} / 5.0` },
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ y: -3 }}
                      className="admin-kpi-card"
                    >
                      <div className="benefit-icon">
                        <Icon size={22} />
                      </div>
                      <div>
                        <div className="admin-kpi-label">{kpi.label}</div>
                        <div className="admin-kpi-val">{kpi.val}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="admin-charts-row">
                <WeeklyRevenueChart t={t} ordersRevenue={stats.ordersRevenue} />
                <OrdersDonutChart t={t} totalOrders={stats.totalOrders} />
              </div>

              <div className="admin-stats-split" style={{ marginTop: "20px" }}>
                <div className="calc-card">
                  <h3 style={{ fontSize: "17px", fontWeight: 800, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Layers size={18} color="var(--accent)" />
                    {t.admin.categoryBreakdown}
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {stats.byCategory.map((item) => (
                      <div key={item.cat}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
                          <span>{item.label}</span>
                          <span>
                            {item.count} ({item.pct}%)
                          </span>
                        </div>
                        <div className="admin-bar-track">
                          <motion.div
                            className="admin-bar-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${item.pct}%` }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="calc-card">
                  <h3 style={{ fontSize: "17px", fontWeight: 800, marginBottom: "16px" }}>
                    {t.admin.recentOrders}
                  </h3>
                  {orders.length === 0 ? (
                    <p style={{ fontSize: "13.5px", color: "var(--text-muted)" }}>
                      {t.admin.noOrders}
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {orders.slice(0, 6).map((ord) => (
                        <div key={ord.id} className="step-card" style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "13.5px" }}>
                            <span>{ord.customerName}</span>
                            <span style={{ color: "var(--success)" }}>
                              {formatPrice(ord.total)} {t.currency}
                            </span>
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
                            {ord.phone} • {ord.itemsCount} {t.productsCount} • {ord.date}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "products" && (
            <motion.div
              key="admin-products"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="admin-header-row">
                <div>
                  <h1 className="admin-title">{t.admin.productsTab}</h1>
                  <p className="section-subtitle">
                    {products.length} {t.productsCount}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <MagneticButton className="icon-pill-btn" onClick={onResetProducts} title={t.admin.resetCatalog}>
                    <RotateCcw size={16} />
                    <span>{t.admin.resetCatalog}</span>
                  </MagneticButton>
                  <MagneticButton className="catalog-btn" onClick={openAddForm}>
                    <PlusCircle size={17} />
                    <span>{t.admin.addTab}</span>
                  </MagneticButton>
                </div>
              </div>

              <div className="search-box" style={{ maxWidth: "420px", marginBottom: "18px" }}>
                <Search size={17} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder={t.searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t.admin.colImage}</th>
                      <th>{t.admin.colName}</th>
                      <th>{t.admin.colCategory}</th>
                      <th>{t.admin.colPrice}</th>
                      <th>{t.admin.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <img src={p.image} alt={p.name[lang]} className="admin-thumb" />
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{p.name[lang]}</div>
                          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{p.brand}</div>
                        </td>
                        <td>
                          <span className="side-deal-tag" style={{ margin: 0 }}>
                            {t.categories[p.category]}
                          </span>
                        </td>
                        <td style={{ fontWeight: 800 }}>
                          {formatPrice(p.price)} {t.currency}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <MagneticButton
                              className="icon-pill-btn"
                              onClick={() => openEditForm(p)}
                              title={t.admin.editBtn}
                            >
                              <Pencil size={15} />
                              <span>{t.admin.editBtn}</span>
                            </MagneticButton>
                            {confirmDeleteId === p.id ? (
                              <MagneticButton
                                className="icon-pill-btn"
                                style={{ background: "var(--danger)", color: "#fff", borderColor: "transparent" }}
                                onClick={() => {
                                  onDeleteProduct(p.id);
                                  setConfirmDeleteId(null);
                                }}
                              >
                                {t.admin.confirmDelete}
                              </MagneticButton>
                            ) : (
                              <MagneticButton
                                className="icon-pill-btn"
                                style={{ color: "var(--danger)" }}
                                onClick={() => setConfirmDeleteId(p.id)}
                                title={t.admin.deleteBtn}
                              >
                                <Trash2 size={15} />
                              </MagneticButton>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {tab === "form" && (
            <motion.div
              key="admin-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="admin-header-row">
                <div>
                  <h1 className="admin-title">
                    {editingId ? t.admin.editTitle : t.admin.addTitle}
                  </h1>
                </div>
                <MagneticButton className="icon-pill-btn" onClick={() => setTab("products")}>
                  <ArrowLeft size={16} />
                  <span>{t.admin.productsTab}</span>
                </MagneticButton>
              </div>

              <form className="calc-card admin-form-grid" onSubmit={handleSubmit}>
                <div className="admin-form-col">
                  <label className="admin-label">{t.admin.nameUz} *</label>
                  <input
                    required
                    className="form-field"
                    value={form.nameUz}
                    onChange={(e) => setForm({ ...form, nameUz: e.target.value })}
                    placeholder="Masalan: iPhone 16 Pro 256GB"
                  />

                  <label className="admin-label">{t.admin.nameRu}</label>
                  <input
                    className="form-field"
                    value={form.nameRu}
                    onChange={(e) => setForm({ ...form, nameRu: e.target.value })}
                    placeholder="Например: iPhone 16 Pro 256GB"
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label className="admin-label">{t.admin.brand} *</label>
                      <input
                        required
                        className="form-field"
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                        placeholder="Apple / Samsung / LG"
                      />
                    </div>
                    <div>
                      <label className="admin-label">{t.admin.colCategory} *</label>
                      <select
                        className="form-field"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {t.categories[c]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                    <div>
                      <label className="admin-label">{t.admin.colPrice} *</label>
                      <input
                        required
                        type="number"
                        min="1000"
                        className="form-field"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        placeholder="12500000"
                      />
                    </div>
                    <div>
                      <label className="admin-label">{t.admin.oldPrice}</label>
                      <input
                        type="number"
                        className="form-field"
                        value={form.oldPrice}
                        onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                        placeholder="14000000"
                      />
                    </div>
                    <div>
                      <label className="admin-label">{t.admin.badge}</label>
                      <input
                        className="form-field"
                        value={form.badge}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        placeholder="HIT / NEW / -15%"
                      />
                    </div>
                  </div>

                  <label className="admin-label">{t.admin.descUz} *</label>
                  <input
                    required
                    className="form-field"
                    value={form.descUz}
                    onChange={(e) => setForm({ ...form, descUz: e.target.value })}
                    placeholder="Qisqacha texnik tavsif (UZ)"
                  />

                  <label className="admin-label">{t.admin.descRu}</label>
                  <input
                    className="form-field"
                    value={form.descRu}
                    onChange={(e) => setForm({ ...form, descRu: e.target.value })}
                    placeholder="Краткое описание (RU)"
                  />
                </div>

                <div className="admin-form-col">
                  <label className="admin-label">{t.admin.imageUrlOrUpload}</label>
                  <input
                    className="form-field"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/iphone-16-pro-max.jpg yoki https://..."
                  />

                  <label className="admin-upload-box">
                    <Upload size={20} color="var(--accent)" />
                    <span>{t.admin.uploadFromDevice}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleImageUpload}
                    />
                  </label>

                  <div className="admin-preview-box">
                    {form.image ? (
                      <img src={form.image} alt="Preview" />
                    ) : (
                      <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                        {t.admin.imagePreview}
                      </span>
                    )}
                  </div>

                  <MagneticButton type="submit" className="primary-full-btn" style={{ marginTop: "14px" }}>
                    {editingId ? t.admin.saveChanges : t.admin.createProduct}
                  </MagneticButton>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
