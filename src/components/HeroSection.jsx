import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${current}`}
                className="hero-content"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="hero-badge">
                  <Sparkles size={14} />
                  <span>{activeSlide.badge}</span>
                </div>
                <h1 className="hero-title">{activeSlide.title}</h1>
                <p className="hero-subtitle">{activeSlide.subtitle}</p>
                <div className="hero-actions">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    className="hero-link-btn primary"
                    onClick={() => onSelectCategory(activeSlide.category)}
                  >
                    <span>{t.heroLearnMore}</span>
                    <ChevronRight size={17} strokeWidth={2} />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    className="hero-link-btn"
                    onClick={() => onNavigate("catalog")}
                  >
                    <span>{t.heroBuyNow}</span>
                    <ChevronRight size={17} strokeWidth={2} />
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`visual-${current}`}
                className="hero-visual"
                initial={{ opacity: 0, scale: 0.88, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  y: { repeat: Infinity, duration: 4.2, ease: "easeInOut" },
                }}
              >
                <img src={SLIDE_IMAGES[current]} alt={activeSlide.title} />
              </motion.div>
            </AnimatePresence>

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
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="hero-arrow-btn"
                onClick={() =>
                  setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="Previous slide"
              >
                <ChevronLeft size={18} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="hero-arrow-btn"
                onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
                aria-label="Next slide"
              >
                <ChevronRight size={18} />
              </motion.button>
            </div>
          </div>

          <div className="hero-side-cards">
            {t.sideDeals.map((deal, idx) => (
              <motion.button
                key={idx}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="side-deal-card"
                style={{ textAlign: "left" }}
                onClick={() => onNavigate(deal.page || "catalog")}
              >
                <div>
                  <span className="side-deal-tag">{deal.tag}</span>
                  <h3 className="side-deal-title">{deal.title}</h3>
                </div>
                <p className="side-deal-desc">{deal.desc}</p>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
