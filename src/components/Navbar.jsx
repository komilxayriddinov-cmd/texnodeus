import { useState, useRef, useEffect } from "react";
import {
  Search,
  X,
  ShoppingCart,
  Heart,
  Sun,
  Moon,
  Snowflake,
  Sparkles,
  LayoutGrid,
  User,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import Garland from "./Garland";

const PAGE_KEYS = ["home", "catalog", "deals", "installment", "about"];

export default function Navbar({
  t,
  lang,
  setLang,
  theme,
  toggleTheme,
  snowEnabled,
  toggleSnow,
  garlandEnabled,
  toggleGarland,
  activePage,
  onNavigate,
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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const quickResults = searchQuery.trim()
    ? products.filter((p) => {
        const q = searchQuery.toLowerCase();
        return (
          p.name[lang].toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDesc[lang].toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <header className="site-header">
      <Garland enabled={garlandEnabled} />

      <div className="promo-strip">{t.topPromo}</div>

      <div className="container">
        <div className="navbar-inner">
          <button
            className="brand-logo"
            onClick={() => onNavigate("home")}
            style={{ textAlign: "left" }}
          >
            <div className="brand-mark">T</div>
            <div className="brand-text">
              <span className="brand-name">Texnodeus</span>
              <span className="brand-sub">{t.brandTagline}</span>
            </div>
          </button>

          <button className="catalog-btn" onClick={() => onNavigate("catalog")}>
            <LayoutGrid size={17} />
            <span className="hide-mobile">{t.catalog}</span>
          </button>

          <div className="search-wrap" ref={searchRef}>
            <div className="search-box">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDropdownOpen(true);
                }}
              />
              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {dropdownOpen && searchQuery.trim().length > 0 && (
              <div className="search-dropdown">
                {quickResults.length === 0 ? (
                  <div style={{ padding: "12px", fontSize: "13.5px", color: "var(--text-muted)" }}>
                    {t.noSearchResults}
                  </div>
                ) : (
                  quickResults.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      className="search-result-item"
                      onClick={() => {
                        onSelectProduct(item);
                        setDropdownOpen(false);
                      }}
                    >
                      <img src={item.image} alt={item.name[lang]} />
                      <div className="search-result-info">
                        <div className="search-result-title">{item.name[lang]}</div>
                        <div className="search-result-price">
                          {formatPrice(item.price)} {t.currency}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="nav-actions">
            <div className="lang-switch" role="group" aria-label="Language">
              <button
                className={`lang-btn ${lang === "uz" ? "active" : ""}`}
                onClick={() => setLang("uz")}
              >
                UZ
              </button>
              <button
                className={`lang-btn ${lang === "ru" ? "active" : ""}`}
                onClick={() => setLang("ru")}
              >
                RU
              </button>
            </div>

            <button
              className={`icon-pill-btn ${snowEnabled ? "active" : ""}`}
              onClick={toggleSnow}
              title={t.snowMode}
            >
              <Snowflake size={17} />
              <span className="hide-mobile">{t.snowMode}</span>
            </button>

            <button
              className={`icon-pill-btn ${garlandEnabled ? "active" : ""}`}
              onClick={toggleGarland}
              title={t.garlandMode}
            >
              <Sparkles size={17} />
            </button>

            <button
              className="icon-pill-btn"
              onClick={toggleTheme}
              title={theme === "dark" ? t.lightMode : t.darkMode}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              className={`icon-pill-btn ${showOnlyFavs ? "active" : ""}`}
              onClick={toggleShowFavs}
              title={t.favorites}
            >
              <Heart size={17} />
              {favCount > 0 && <span className="badge-count">{favCount}</span>}
            </button>

            <button className="icon-pill-btn cart-btn" onClick={onOpenCart}>
              <ShoppingCart size={17} />
              <span className="hide-mobile">{t.cart}</span>
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </button>

            {!currentUser ? (
              <button className="icon-pill-btn" onClick={onOpenAuth}>
                <User size={17} />
                <span className="hide-mobile">{t.auth.loginBtnNav}</span>
              </button>
            ) : currentUser.role === "admin" ? (
              <button
                className="icon-pill-btn active"
                onClick={() => onNavigate("admin")}
              >
                <ShieldCheck size={17} />
                <span className="hide-mobile">{t.auth.adminPanelBtn}</span>
              </button>
            ) : (
              <button
                className="icon-pill-btn"
                onClick={onLogout}
                title={t.auth.logout}
              >
                <User size={17} />
                <span className="hide-mobile">{currentUser.name}</span>
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>

        <nav className="subnav-links" aria-label="Pages">
          {PAGE_KEYS.map((key) => (
            <button
              key={key}
              className={`subnav-link ${activePage === key ? "active" : ""}`}
              onClick={() => onNavigate(key)}
            >
              {t.navPages[key]}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
