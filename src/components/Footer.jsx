import { Phone, MapPin, Clock } from "lucide-react";

export default function Footer({ t, onSelectCategory }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo">
              <div className="brand-mark">T</div>
              <div className="brand-text">
                <span className="brand-name">Texnodeus</span>
                <span className="brand-sub">{t.brandTagline}</span>
              </div>
            </div>
            <p className="footer-desc">{t.footerDesc}</p>
          </div>

          <div className="footer-col">
            <h4>{t.footerLinksTitle}</h4>
            <ul className="footer-list">
              <li>
                <button onClick={() => onSelectCategory("smartphones")}>
                  {t.categories.smartphones}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory("fridges")}>
                  {t.categories.fridges}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory("washing")}>
                  {t.categories.washing}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory("tv")}>
                  {t.categories.tv}
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t.footerHelpTitle}</h4>
            <ul className="footer-list">
              <li>{t.benefits[0].title}</li>
              <li>{t.benefits[1].title}</li>
              <li>{t.benefits[2].title}</li>
              <li>{t.benefits[3].title}</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t.footerContactTitle}</h4>
            <ul className="footer-list">
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Phone size={15} color="var(--accent)" />
                <strong>+998 71 200 70 70</strong>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <MapPin size={15} color="var(--accent)" />
                <span>{t.footerAddress}</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Clock size={15} color="var(--accent)" />
                <span>{t.footerHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.copyright}</span>
          <span>Uzcard • Humo • Visa • Mastercard</span>
        </div>
      </div>
    </footer>
  );
}
