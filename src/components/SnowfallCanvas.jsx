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

    // 3 depth layers for realistic parallax snowfall
    const totalFlakes = Math.min(140, Math.floor(width / 10));
    const flakes = Array.from({ length: totalFlakes }, () => {
      const layer = Math.random();
      const depth = layer < 0.5 ? 0 : layer < 0.85 ? 1 : 2;
      const radius =
        depth === 0
          ? Math.random() * 1.3 + 0.8
          : depth === 1
          ? Math.random() * 1.8 + 1.8
          : Math.random() * 2.2 + 3.0;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: radius,
        depth,
        speedY:
          depth === 0
            ? Math.random() * 0.45 + 0.35
            : depth === 1
            ? Math.random() * 0.7 + 0.75
            : Math.random() * 0.9 + 1.25,
        windFactor: depth === 0 ? 0.25 : depth === 1 ? 0.5 : 0.8,
        swayAmp: Math.random() * 0.65 + 0.25,
        swayFreq: Math.random() * 0.015 + 0.008,
        phase: Math.random() * Math.PI * 2,
        opacity:
          depth === 0
            ? Math.random() * 0.3 + 0.25
            : depth === 1
            ? Math.random() * 0.35 + 0.45
            : Math.random() * 0.25 + 0.65,
      };
    });

    let globalTime = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      globalTime += 0.005;
      const wind = Math.sin(globalTime) * 0.38;

      for (const f of flakes) {
        f.phase += f.swayFreq;
        f.y += f.speedY;
        f.x += Math.sin(f.phase) * f.swayAmp + wind * f.windFactor;

        if (f.y > height + f.r * 2) {
          f.y = -f.r * 2 - Math.random() * 20;
          f.x = Math.random() * width;
        }
        if (f.x > width + 12) f.x = -12;
        if (f.x < -12) f.x = width + 12;

        // Soft feathered radial flake for natural depth blur
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.45);
        if (theme === "dark") {
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.opacity})`);
          grad.addColorStop(0.55, `rgba(240, 246, 255, ${f.opacity * 0.65})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, f.opacity + 0.2)})`);
          grad.addColorStop(0.55, `rgba(203, 213, 225, ${f.opacity * 0.7})`);
          grad.addColorStop(1, "rgba(203, 213, 225, 0)");
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.45, 0, Math.PI * 2);
        ctx.fillStyle = grad;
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
