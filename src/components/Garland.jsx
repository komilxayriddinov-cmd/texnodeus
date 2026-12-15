const COLORS = ["c-red", "c-gold", "c-green", "c-blue", "c-purple"];

export default function Garland({ enabled }) {
  if (!enabled) return null;

  const bulbs = Array.from({ length: 28 }, (_, i) => COLORS[i % COLORS.length]);

  return (
    <div className="garland-wrapper" aria-hidden="true">
      <div className="garland-wire" />
      <div className="garland-bulbs">
        {bulbs.map((colorClass, idx) => (
          <div key={idx} className="garland-bulb-item">
            <span className="garland-socket" />
            <span className={`garland-bulb ${colorClass}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
