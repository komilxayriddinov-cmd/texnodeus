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
          {CATEGORY_ITEMS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              className={`category-card ${activeCategory === id ? "active" : ""}`}
              onClick={() => onSelectCategory(id)}
            >
              <div className="category-icon-wrap">
                <Icon size={20} />
              </div>
              <span className="category-name">{t.categories[id]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
