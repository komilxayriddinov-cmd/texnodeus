import { useState, useRef, useEffect } from "react";
import {
  Search,
  X,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Snowflake,
  User,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PAGE_KEYS = ["home", "catalog", "deals", "installment", "about"];

const MEGA_MENU_CATEGORIES = [
  "smartphones",
  "laptops",
  "fridges",
  "washing",
  "tv",
  "climate",
  "kitchen",
  "audio",
];

export default function Navbar({
  t,
  lang,
  setLang,
  theme,
  toggleTheme,
  snowEnabled,
  toggleSnow,
  activePage,
  onNavigate,
  onSelectCategory,
  searchQuery,
  setSearchQuery,
  products,
  onSelectProduct,
  cartCount,
  onOpenCart,
  favCount,
  showOnlyFavs,
  toggleShowFavs,
  formatPrice,
  currentUser,
  onOpenAuth,
  onLogout,
}) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMegaOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 80);
    }
  }, [searchOpen]);

  const quickResults = searchQuery.trim()
    ? products.filter((p) => {
        const q = searchQuery.toLowerCase();
        return (
          p.name[lang].toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDesc[lang].toLowerCase().includes(q)
        );
      })
    : products.slice(0, 4);

  const featuredProducts =
    hoveredMenu === "deals"
      ? products.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 4)
      : products.slice(0, 4);

  const handleNavHover = (key) => {
    if (key === "catalog" || key === "deals") {
      setHoveredMenu(key);
      setMegaOpen(true);
      setSearchOpen(false);
    } else {
      setMegaOpen(false);
      setHoveredMenu(null);
    }
  };

  return (
    <header
      className="apple-header"
      ref={headerRef}
      onMouseLeave={() => {
        setMegaOpen(false);
        setHoveredMenu(null);
      }}
    >
      <div className="container">
        <div className="apple-navbar">
          <button
            className="apple-brand"
            onClick={() => {
              onNavigate("home");
              setMegaOpen(false);
            }}
          >
            <span className="apple-brand-dot" />
            <span className="apple-brand-name">Texnodeus</span>
          </button>

          <nav className="apple-nav-center" aria-label="Main Navigation">
            {PAGE_KEYS.map((key) => (
              <button
                key={key}
                className={`apple-nav-link ${activePage === key ? "active" : ""}`}
                onMouseEnter={() => handleNavHover(key)}
                onClick={() => {
                  onNavigate(key);
                  setMegaOpen(false);
                }}
              >
                {t.navPages[key]}
              </button>
            ))}
          </nav>

          <div className="apple-nav-actions">
            <button
              className={`apple-icon-btn ${searchOpen ? "active" : ""}`}
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMegaOpen(false);
              }}
              title={t.searchPlaceholder}
              aria-label="Search"
            >
              <Search size={16} strokeWidth={1.6} />
            </button>

            <button
              className="apple-lang-pill"
              onClick={() => setLang(lang === "uz" ? "ru" : "uz")}
              title="UZ / RU"
            >
              {lang.toUpperCase()}
            </button>

            <button
              className={`apple-icon-btn ${snowEnabled ? "active" : ""}`}
              onClick={toggleSnow}
              title={t.snowMode}
              aria-label={t.snowMode}
            >
              <Snowflake size={16} strokeWidth={1.6} />
            </button>

            <button
              className="apple-icon-btn"
              onClick={toggleTheme}
              title={theme === "dark" ? t.lightMode : t.darkMode}
              aria-label="Theme"
            >
              {theme === "dark" ? (
                <Sun size={16} strokeWidth={1.6} />
              ) : (
                <Moon size={16} strokeWidth={1.6} />
              )}
            </button>

            <button
              className={`apple-icon-btn ${showOnlyFavs ? "active" : ""}`}
              onClick={toggleShowFavs}
              title={t.favorites}
              aria-label={t.favorites}
            >
              <Heart size={16} strokeWidth={1.6} />
              {favCount > 0 && <span className="apple-badge">{favCount}</span>}
            </button>

            <button
              className="apple-icon-btn"
              onClick={onOpenCart}
              title={t.cart}
              aria-label={t.cart}
            >
              <ShoppingBag size={16} strokeWidth={1.6} />
              {cartCount > 0 && <span className="apple-badge">{cartCount}</span>}
            </button>

            {!currentUser ? (
              <button
                className="apple-icon-btn"
                onClick={onOpenAuth}
                title={t.auth.loginBtnNav}
                aria-label={t.auth.loginBtnNav}
              >
                <User size={16} strokeWidth={1.6} />
              </button>
            ) : currentUser.role === "admin" ? (
              <button
                className="apple-icon-btn active"
                onClick={() => onNavigate("admin")}
                title={t.auth.adminPanelBtn}
                aria-label={t.auth.adminPanelBtn}
              >
                <ShieldCheck size={16} strokeWidth={1.7} />
              </button>
            ) : (
              <button
                className="apple-icon-btn"
                onClick={onLogout}
                title={t.auth.logout}
                aria-label={t.auth.logout}
              >
                <LogOut size={15} strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {megaOpen && (
          <motion.div
            className="apple-megamenu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container">
              <div className="apple-mega-grid">
                <div>
                  <div className="apple-mega-label">{t.catalog}</div>
                  <div className="apple-mega-links">
                    {MEGA_MENU_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        className="apple-mega-link"
                        onClick={() => {
                          onSelectCategory(cat);
                          setMegaOpen(false);
                        }}
                      >
                        <span>{t.categories[cat]}</span>
                        <ChevronRight size={14} strokeWidth={1.6} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="apple-mega-label">
                    {hoveredMenu === "deals" ? t.navPages.deals : t.catalogTitle}
                  </div>
                  <div className="apple-mega-products">
                    {featuredProducts.map((item) => (
                      <button
                        key={item.id}
                        className="apple-mega-product"
                        onClick={() => {
                          onSelectProduct(item);
                          setMegaOpen(false);
                        }}
                      >
                        <img src={item.image} alt={item.name[lang]} />
                        <div style={{ minWidth: 0 }}>
                          <div className="apple-mega-prod-name">{item.name[lang]}</div>
                          <div className="apple-mega-prod-price">
                            {formatPrice(item.price)} {t.currency}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="apple-mega-label">{t.footerHelpTitle}</div>
                  <div className="apple-mega-links">
                    <button
                      className="apple-mega-link"
                      onClick={() => {
                        onNavigate("installment");
                        setMegaOpen(false);
                      }}
                    >
                      <span>{t.navPages.installment}</span>
                      <ChevronRight size={14} strokeWidth={1.6} />
                    </button>
                    <button
                      className="apple-mega-link"
                      onClick={() => {
                        onNavigate("deals");
                        setMegaOpen(false);
                      }}
                    >
                      <span>{t.navPages.deals}</span>
                      <ChevronRight size={14} strokeWidth={1.6} />
                    </button>
                    <button
                      className="apple-mega-link"
                      onClick={() => {
                        onNavigate("about");
                        setMegaOpen(false);
                      }}
                    >
                      <span>{t.navPages.about}</span>
                      <ChevronRight size={14} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="apple-megamenu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container">
              <div className="apple-search-panel">
                <div className="apple-search-row">
                  <Search size={18} strokeWidth={1.6} style={{ color: "var(--text-muted)" }} />
                  <input
                    ref={searchInputRef}
                    type="text"
                    className="apple-search-input"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    className="apple-icon-btn"
                    onClick={() => {
                      if (searchQuery) setSearchQuery("");
                      else setSearchOpen(false);
                    }}
                    aria-label={t.close}
                  >
                    <X size={16} strokeWidth={1.6} />
                  </button>
                </div>

                <div className="apple-mega-products" style={{ marginTop: "14px" }}>
                  {quickResults.length === 0 ? (
                    <div style={{ fontSize: "13.5px", color: "var(--text-muted)", padding: "8px 0" }}>
                      {t.noSearchResults}
                    </div>
                  ) : (
                    quickResults.slice(0, 6).map((item) => (
                      <button
                        key={item.id}
                        className="apple-mega-product"
                        onClick={() => {
                          onSelectProduct(item);
                          setSearchOpen(false);
                        }}
                      >
                        <img src={item.image} alt={item.name[lang]} />
                        <div style={{ minWidth: 0 }}>
                          <div className="apple-mega-prod-name">{item.name[lang]}</div>
                          <div className="apple-mega-prod-price">
                            {formatPrice(item.price)} {t.currency}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
