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
          <button
            className={`admin-nav-item ${tab === "stats" ? "active" : ""}`}
            onClick={() => setTab("stats")}
          >
            <BarChart3 size={18} />
            <span>{t.admin.statsTab}</span>
          </button>

          <button
            className={`admin-nav-item ${tab === "products" ? "active" : ""}`}
            onClick={() => setTab("products")}
          >
            <Package size={18} />
            <span>{t.admin.productsTab}</span>
            <span className="admin-pill">{products.length}</span>
          </button>

          <button
            className={`admin-nav-item ${tab === "form" ? "active" : ""}`}
            onClick={openAddForm}
          >
            <PlusCircle size={18} />
            <span>{t.admin.addTab}</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-nav-item" onClick={onBackToStore}>
            <ArrowLeft size={18} />
            <span>{t.admin.backToStore}</span>
          </button>
          <button
            className="admin-nav-item"
            style={{ color: "var(--danger)" }}
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>{t.admin.logout}</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        {savedNotice && <div className="admin-toast">{savedNotice}</div>}

        {tab === "stats" && (
          <div>
            <div className="admin-header-row">
              <div>
                <h1 className="admin-title">{t.admin.statsTitle}</h1>
                <p className="section-subtitle">{t.admin.statsSubtitle}</p>
              </div>
              <button className="catalog-btn" onClick={openAddForm}>
                <PlusCircle size={17} />
                <span>{t.admin.addTab}</span>
              </button>
            </div>

            <div className="admin-kpi-grid">
              <div className="admin-kpi-card">
                <div className="benefit-icon">
                  <Package size={22} />
                </div>
                <div>
                  <div className="admin-kpi-label">{t.admin.kpiProducts}</div>
                  <div className="admin-kpi-val">{stats.totalProducts}</div>
                </div>
              </div>

              <div className="admin-kpi-card">
                <div className="benefit-icon">
                  <TrendingUp size={22} />
                </div>
                <div>
                  <div className="admin-kpi-label">{t.admin.kpiAvgPrice}</div>
                  <div className="admin-kpi-val">
                    {formatPrice(stats.avgPrice)} <small>{t.currency}</small>
                  </div>
                </div>
              </div>

              <div className="admin-kpi-card">
                <div className="benefit-icon">
                  <ShoppingBag size={22} />
                </div>
                <div>
                  <div className="admin-kpi-label">{t.admin.kpiOrders}</div>
                  <div className="admin-kpi-val">
                    {stats.totalOrders} ({formatPrice(stats.ordersRevenue)} {t.currency})
                  </div>
                </div>
              </div>

              <div className="admin-kpi-card">
                <div className="benefit-icon">
                  <Star size={22} />
                </div>
                <div>
                  <div className="admin-kpi-label">{t.admin.kpiRating}</div>
                  <div className="admin-kpi-val">{stats.avgRating} / 5.0</div>
                </div>
              </div>
            </div>

            <div className="admin-stats-split">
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
                        <div className="admin-bar-fill" style={{ width: `${item.pct}%` }} />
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
          </div>
        )}

        {tab === "products" && (
          <div>
            <div className="admin-header-row">
              <div>
                <h1 className="admin-title">{t.admin.productsTab}</h1>
                <p className="section-subtitle">
                  {products.length} {t.productsCount}
                </p>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button className="icon-pill-btn" onClick={onResetProducts} title={t.admin.resetCatalog}>
                  <RotateCcw size={16} />
                  <span>{t.admin.resetCatalog}</span>
                </button>
                <button className="catalog-btn" onClick={openAddForm}>
                  <PlusCircle size={17} />
                  <span>{t.admin.addTab}</span>
                </button>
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
                          <button
                            className="icon-pill-btn"
                            onClick={() => openEditForm(p)}
                            title={t.admin.editBtn}
                          >
                            <Pencil size={15} />
                            <span>{t.admin.editBtn}</span>
                          </button>
                          {confirmDeleteId === p.id ? (
                            <button
                              className="icon-pill-btn"
                              style={{ background: "var(--danger)", color: "#fff", borderColor: "transparent" }}
                              onClick={() => {
                                onDeleteProduct(p.id);
                                setConfirmDeleteId(null);
                              }}
                            >
                              {t.admin.confirmDelete}
                            </button>
                          ) : (
                            <button
                              className="icon-pill-btn"
                              style={{ color: "var(--danger)" }}
                              onClick={() => setConfirmDeleteId(p.id)}
                              title={t.admin.deleteBtn}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "form" && (
          <div>
            <div className="admin-header-row">
              <div>
                <h1 className="admin-title">
                  {editingId ? t.admin.editTitle : t.admin.addTitle}
                </h1>
              </div>
              <button className="icon-pill-btn" onClick={() => setTab("products")}>
                <ArrowLeft size={16} />
                <span>{t.admin.productsTab}</span>
              </button>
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

                <button type="submit" className="primary-full-btn" style={{ marginTop: "14px" }}>
                  {editingId ? t.admin.saveChanges : t.admin.createProduct}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
