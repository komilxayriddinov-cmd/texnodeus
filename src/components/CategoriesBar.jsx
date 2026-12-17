import {
  LayoutGrid,
  Smartphone,
  Laptop,
  Refrigerator,
  WashingMachine,
  Tv,
  Wind,
  Coffee,
  Headphones,
} from "lucide-react";
import { motion } from "framer-motion";

const CATEGORY_ITEMS = [
  { id: "all", icon: LayoutGrid },
  { id: "smartphones", icon: Smartphone },
  { id: "laptops", icon: Laptop },
  { id: "fridges", icon: Refrigerator },
  { id: "washing", icon: WashingMachine },
  { id: "tv", icon: Tv },
  { id: "climate", icon: Wind },
  { id: "kitchen", icon: Coffee },
  { id: "audio", icon: Headphones },
];

export default function CategoriesBar({ t, activeCategory, onSelectCategory }) {
  return (
    <section className="categories-section">
      <div className="container">
        <div className="categories-grid categories-grid-9">
          {CATEGORY_ITEMS.map(({ id, icon: Icon }, idx) => (
            <motion.button
              key={id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className={`category-card ${activeCategory === id ? "active" : ""}`}
              onClick={() => onSelectCategory(id)}
            >
              <div className="category-icon-wrap">
                <Icon size={20} />
              </div>
              <span className="category-name">{t.categories[id]}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
