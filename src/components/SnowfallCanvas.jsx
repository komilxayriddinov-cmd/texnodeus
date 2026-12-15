import { useEffect, useRef } from "react";

export default function SnowfallCanvas({ enabled, theme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = Math.min(110, Math.floor(width / 13));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3.1 + 1.2,
      speedY: Math.random() * 1.3 + 0.55,
      drift: Math.random() * 0.6 - 0.3,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.55 + 0.35,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += 0.015;
        f.y += f.speedY;
        f.x += Math.sin(f.phase) * 0.45 + f.drift;

        // Respawn at the very top of the navbar
        if (f.y > height + 8) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -6;
        if (f.x < -8) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle =
          theme === "dark"
            ? `rgba(226, 240, 255, ${f.alpha})`
            : `rgba(147, 197, 253, ${Math.min(0.85, f.alpha + 0.15)})`;
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled, theme]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
