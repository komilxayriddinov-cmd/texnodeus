import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Tag,
} from "lucide-react";
import { translations } from "./i18n/translations";
import { products as initialProducts } from "./data/products";
import {
  supabase,
  isSupabaseConfigured,
  mapRowToProduct,
  mapProductToRow,
} from "./lib/supabase";
import SnowfallCanvas from "./components/SnowfallCanvas";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CategoriesBar from "./components/CategoriesBar";
import ProductCard from "./components/ProductCard";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import AuthModal from "./components/AuthModal";
import AdminPanel from "./components/AdminPanel";
import Footer from "./components/Footer";

const BENEFIT_ICONS = [ShieldCheck, Truck, CreditCard, Headphones];
const ITEMS_PER_PAGE = 12;

export function formatPrice(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function App() {
  const [lang, setLang] = useState("uz");
  const [theme, setTheme] = useState("dark");
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [garlandEnabled, setGarlandEnabled] = useState(true);

  const [activePage, setActivePage] = useState("home");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeBrand, setActiveBrand] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlyFavs, setShowOnlyFavs] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [calcAmount, setCalcAmount] = useState(12000000);
  const [calcMonths, setCalcMonths] = useState(12);

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("texnodeus_products_v1");
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("texnodeus_orders_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("texnodeus_session_v1");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authOpen, setAuthOpen] = useState(false);

  const [favorites, setFavorites] = useState(["iphone-16-pro-max", "macbook-pro-14", "lg-instaview-fridge"]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const catalogRef = useRef(null);
  const t = translations[lang];

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const loadFromSupabase = async () => {
      const { data: prodRows, error: prodErr } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (!prodErr && prodRows) {
        if (prodRows.length === 0) {
          const rowsToSeed = initialProducts.map(mapProductToRow);
          await supabase.from("products").upsert(rowsToSeed);
          setProducts(initialProducts);
        } else {
          setProducts(prodRows.map(mapRowToProduct));
        }
      }

      const { data: ordRows, error: ordErr } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (!ordErr && ordRows) {
        setOrders(
          ordRows.map((o) => ({
            id: o.id,
            customerName: o.customer_name,
            phone: o.phone,
            address: o.address,
            total: Number(o.total),
            itemsCount: Number(o.items_count),
            date: o.date,
          }))
        );
      }
    };

    loadFromSupabase();
  }, []);

  useEffect(() => {
    localStorage.setItem("texnodeus_products_v1", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("texnodeus_orders_v1", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("texnodeus_session_v1", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("texnodeus_session_v1");
    }
  }, [currentUser]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === "admin") {
      setActivePage("admin");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    if (activePage === "admin") {
      setActivePage("home");
    }
  };

  const handleAddProduct = async (newProd) => {
    setProducts((prev) => [newProd, ...prev]);
    if (isSupabaseConfigured) {
      await supabase.from("products").insert(mapProductToRow(newProd));
    }
  };

  const handleUpdateProduct = async (updatedProd) => {
    setProducts((prev) => prev.map((p) => (p.id === updatedProd.id ? updatedProd : p)));
    if (isSupabaseConfigured) {
      await supabase
        .from("products")
        .update(mapProductToRow(updatedProd))
        .eq("id", updatedProd.id);
    }
  };

  const handleDeleteProduct = async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseConfigured) {
      await supabase.from("products").delete().eq("id", id);
    }
  };

  const handleResetProducts = async () => {
    setProducts(initialProducts);
    if (isSupabaseConfigured) {
      await supabase.from("products").delete().neq("id", "");
      await supabase.from("products").upsert(initialProducts.map(mapProductToRow));
    }
  };

  const handleOrderPlaced = async (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    if (isSupabaseConfigured) {
      await supabase.from("orders").insert({
        id: newOrder.id,
        customer_name: newOrder.customerName,
        phone: newOrder.phone,
        address: newOrder.address,
        total: newOrder.total,
        items_count: newOrder.itemsCount,
        date: newOrder.date,
      });
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeBrand, sortBy, searchQuery, showOnlyFavs, activePage]);

  const handleNavigate = (page) => {
    setActivePage(page);
    setShowOnlyFavs(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    setActiveBrand("all");
    setShowOnlyFavs(false);
    if (activePage !== "home" && activePage !== "catalog") {
      setActivePage("catalog");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      catalogRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const availableBrands = useMemo(() => {
    const base =
      activeCategory === "all"
        ? products
        : products.filter((p) => p.category === activeCategory);
    return ["all", ...Array.from(new Set(base.map((p) => p.brand)))];
  }, [activeCategory]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activePage === "deals") {
      list = list.filter((p) => p.oldPrice && p.oldPrice > p.price);
    }

    if (showOnlyFavs) {
      list = list.filter((p) => favorites.includes(p.id));
    } else if (activeCategory !== "all" && (activePage === "home" || activePage === "catalog")) {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (activeBrand !== "all") {
      list = list.filter((p) => p.brand === activeBrand);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name[lang].toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDesc[lang].toLowerCase().includes(q)
      );
    }

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => b.reviews - a.reviews);

    return list;
  }, [activePage, activeCategory, activeBrand, sortBy, searchQuery, showOnlyFavs, favorites, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const changePage = (pageNum) => {
    setCurrentPage(pageNum);
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleFav = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  if (activePage === "admin" && currentUser?.role === "admin") {
    return (
      <AdminPanel
        t={t}
        lang={lang}
        products={products}
        orders={orders}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetProducts={handleResetProducts}
        onBackToStore={() => setActivePage("home")}
        onLogout={handleLogout}
        formatPrice={formatPrice}
        supabaseConnected={isSupabaseConfigured}
      />
    );
  }

  const renderCatalogBlock = () => (
    <section className="catalog-section" ref={catalogRef}>
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              {showOnlyFavs ? t.favorites : t.categories[activeCategory]}
            </h2>
            <p className="section-subtitle">{t.catalogSubtitle}</p>
          </div>
          <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-muted)" }}>
            {filteredProducts.length} {t.productsCount} • {t.pageLabel} {currentPage}/{totalPages}
          </span>
        </div>

        <div className="filters-bar">
          <div className="brand-chips">
            <span className="filter-label">{t.filterBrand}</span>
            {availableBrands.map((brand) => (
              <button
                key={brand}
                className={`brand-chip ${activeBrand === brand ? "active" : ""}`}
                onClick={() => setActiveBrand(brand)}
              >
                {brand === "all" ? t.allBrands : brand}
              </button>
            ))}
          </div>

          <div className="sort-controls">
            <span className="filter-label">{t.sortBy}</span>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">{t.sortPopular}</option>
              <option value="price-asc">{t.sortPriceAsc}</option>
              <option value="price-desc">{t.sortPriceDesc}</option>
              <option value="rating">{t.sortRating}</option>
            </select>
          </div>
        </div>

        {paginatedProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
            <h3>{t.noSearchResults}</h3>
          </div>
        ) : (
          <>
            <div className="products-grid">
              {paginatedProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  index={idx}
                  product={product}
                  lang={lang}
                  t={t}
                  isFav={favorites.includes(product.id)}
                  inCart={cart.some((c) => c.id === product.id)}
                  onToggleFav={toggleFav}
                  onAddToCart={addToCart}
                  onOpenDetail={setSelectedProduct}
                  formatPrice={formatPrice}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination-bar" role="navigation" aria-label="Pagination">
                <button
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => changePage(currentPage - 1)}
                >
                  <ChevronLeft size={16} />
                  <span>{t.prevPage}</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    className={`page-btn ${currentPage === pageNum ? "active" : ""}`}
                    onClick={() => changePage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => changePage(currentPage + 1)}
                >
                  <span>{t.nextPage}</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );

  return (
    <div className="app-root">
      <SnowfallCanvas enabled={snowEnabled} theme={theme} />

      <Navbar
        t={t}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        snowEnabled={snowEnabled}
        toggleSnow={() => setSnowEnabled((prev) => !prev)}
        garlandEnabled={garlandEnabled}
        toggleGarland={() => setGarlandEnabled((prev) => !prev)}
        activePage={activePage}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        products={products}
        onSelectProduct={setSelectedProduct}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        favCount={favorites.length}
        showOnlyFavs={showOnlyFavs}
        toggleShowFavs={() => {
          setShowOnlyFavs((prev) => !prev);
          if (activePage !== "home" && activePage !== "catalog") {
            setActivePage("catalog");
          }
          catalogRef.current?.scrollIntoView({ behavior: "smooth" });
        }}
        formatPrice={formatPrice}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main>
        <AnimatePresence mode="wait">
          {activePage === "home" && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <HeroSection
                t={t}
                onSelectCategory={handleSelectCategory}
                onNavigate={handleNavigate}
              />
              <CategoriesBar
                t={t}
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
              />
              {renderCatalogBlock()}
            </motion.div>
          )}

          {activePage === "catalog" && (
            <motion.div
              key="page-catalog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <CategoriesBar
                t={t}
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
              />
              {renderCatalogBlock()}
            </motion.div>
          )}

          {activePage === "deals" && (
            <motion.section
              key="page-deals"
              className="page-section"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="container">
                <div className="page-banner">
                  <h1>{t.dealsPage.title}</h1>
                  <p>{t.dealsPage.subtitle}</p>
                </div>

                <div className="promo-highlight-box">
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <Tag size={28} color="var(--accent)" />
                    <div>
                      <h3 style={{ fontSize: "17px", fontWeight: 800 }}>
                        {t.dealsPage.promoBannerTitle}
                      </h3>
                      <p style={{ fontSize: "13.5px", color: "var(--text-secondary)" }}>
                        {t.dealsPage.promoBannerDesc}
                      </p>
                    </div>
                  </div>
                  <span className="side-deal-tag" style={{ margin: 0, fontSize: "14px" }}>
                    TEXNO2026
                  </span>
                </div>

                {renderCatalogBlock()}
              </div>
            </motion.section>
          )}

          {activePage === "installment" && (
            <motion.section
              key="page-installment"
              className="page-section"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="container">
                <div className="page-banner">
                  <h1>{t.installmentPage.title}</h1>
                  <p>{t.installmentPage.subtitle}</p>
                </div>

                <div className="calc-grid">
                  <div className="calc-card">
                    <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "16px" }}>
                      {t.installmentPage.calcTitle}
                    </h3>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>
                      {t.installmentPage.amountLabel}: {formatPrice(calcAmount)} {t.currency}
                    </label>
                    <input
                      type="range"
                      min="1500000"
                      max="25000000"
                      step="500000"
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(Number(e.target.value))}
                      style={{ width: "100%", marginBottom: "18px", accentColor: "var(--accent)" }}
                    />

                    <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "8px" }}>
                      {t.installmentPage.periodLabel}
                    </div>
                    <div className="installment-tabs" style={{ marginBottom: "20px" }}>
                      {[3, 6, 12].map((m) => (
                        <button
                          key={m}
                          className={`installment-tab ${calcMonths === m ? "active" : ""}`}
                          onClick={() => setCalcMonths(m)}
                        >
                          {m} {t.monthLabel}
                        </button>
                      ))}
                    </div>

                    <div style={{ background: "var(--bg-surface-2)", padding: "18px", borderRadius: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 700 }}>{t.installmentPage.monthlyResult}:</span>
                      <span style={{ fontSize: "22px", fontWeight: 800, color: "var(--success)" }}>
                        {formatPrice(Math.round(calcAmount / calcMonths))} {t.currency}
                      </span>
                    </div>
                  </div>

                  <div className="steps-stack">
                    {t.installmentPage.steps.map((st, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ x: 4 }}
                        className="step-card"
                      >
                        <h4 style={{ fontSize: "16px", fontWeight: 800, marginBottom: "4px" }}>
                          {st.title}
                        </h4>
                        <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>{st.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {activePage === "about" && (
            <motion.section
              key="page-about"
              className="page-section"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="container">
                <div className="page-banner">
                  <h1>{t.aboutPage.title}</h1>
                  <p>{t.aboutPage.subtitle}</p>
                </div>

                <div className="calc-card" style={{ marginBottom: "24px" }}>
                  <p style={{ fontSize: "16px", lineHeight: 1.7 }}>{t.aboutPage.story}</p>
                </div>

                <div className="about-stats-grid">
                  {t.aboutPage.stats.map((st, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -4 }}
                      className="stat-card"
                    >
                      <div className="stat-val">{st.value}</div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)" }}>
                        {st.label}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <h3 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "16px" }}>
                  {t.aboutPage.branchesTitle}
                </h3>
                <div className="branches-grid">
                  {t.aboutPage.branches.map((br, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -4 }}
                      className="step-card"
                    >
                      <h4 style={{ fontSize: "16px", fontWeight: 800, marginBottom: "8px" }}>
                        {br.city}
                      </h4>
                      <p style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13.5px", color: "var(--text-secondary)", marginBottom: "4px" }}>
                        <MapPin size={15} color="var(--accent)" />
                        {br.addr}
                      </p>
                      <p style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13.5px", color: "var(--text-secondary)" }}>
                        <Clock size={15} color="var(--accent)" />
                        {br.hours}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <section className="benefits-section">
          <div className="container">
            <div className="benefits-grid">
              {t.benefits.map((b, idx) => {
                const Icon = BENEFIT_ICONS[idx];
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="benefit-card"
                  >
                    <div className="benefit-icon">
                      <Icon size={22} />
                    </div>
                    <div>
                      <h4 className="benefit-title">{b.title}</h4>
                      <p className="benefit-desc">{b.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer t={t} onSelectCategory={handleSelectCategory} />

      <ProductModal
        product={selectedProduct}
        lang={lang}
        t={t}
        inCart={selectedProduct ? cart.some((c) => c.id === selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        formatPrice={formatPrice}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        lang={lang}
        t={t}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCart([])}
        onOrderPlaced={handleOrderPlaced}
        formatPrice={formatPrice}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        t={t}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
