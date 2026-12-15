import { useState, useEffect } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

const SLIDE_IMAGES = [
  "/images/iphone-16-pro-max.jpg",
  "/images/lg-instaview-fridge.jpg",
  "/images/macbook-pro-14.webp",
];

export default function HeroSection({ t, onSelectCategory, onNavigate }) {
  const [current, setCurrent] = useState(0);
  const slides = t.heroSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[current];

  return (
    <section className="hero-section" id="top">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-slider">
            <div className="hero-content">
              <div className="hero-badge">
                <Sparkles size={14} />
                <span>{activeSlide.badge}</span>
              </div>
              <h1 className="hero-title">{activeSlide.title}</h1>
              <p className="hero-subtitle">{activeSlide.subtitle}</p>
              <button
                className="hero-cta"
                onClick={() => onSelectCategory(activeSlide.category)}
              >
                <span>{activeSlide.cta}</span>
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="hero-visual">
              <img src={SLIDE_IMAGES[current]} alt={activeSlide.title} />
            </div>

            <div className="hero-dots">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  className={`hero-dot ${idx === current ? "active" : ""}`}
                  onClick={() => setCurrent(idx)}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>

            <div className="hero-arrows">
              <button
                className="hero-arrow-btn"
                onClick={() =>
                  setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="Previous slide"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="hero-arrow-btn"
                onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
                aria-label="Next slide"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="hero-side-cards">
            {t.sideDeals.map((deal, idx) => (
              <button
                key={idx}
                className="side-deal-card"
                style={{ textAlign: "left" }}
                onClick={() => onNavigate(deal.page || "catalog")}
              >
                <div>
                  <span className="side-deal-tag">{deal.tag}</span>
                  <h3 className="side-deal-title">{deal.title}</h3>
                </div>
                <p className="side-deal-desc">{deal.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
