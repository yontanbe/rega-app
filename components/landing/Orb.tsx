"use client";

import { useEffect, useRef } from "react";

// A living 3D sphere of light. It breathes on the app's 4 in, 6 out rhythm and turns toward the pointer.
const IN = 4000;
const OUT = 6000;
const ease = (x: number) => x * x * (3 - 2 * x);

type P = { x: number; y: number; z: number; s: number };

export default function Orb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 700;
    const N = small ? 650 : 1100;
    const pts: P[] = [];
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const th = g * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, s: Math.random() });
    }
    const ringPts = (tilt: number, n: number, rad: number) =>
      Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2, tilt, rad }));
    const rings = [ringPts(0.5, 140, 1.38), ringPts(-0.9, 120, 1.62)];

    let w = 0;
    let h = 0;
    let dpr = 1;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0 });
    io.observe(cv);

    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible && !reduce) return;
      const t = reduce ? 0 : now - t0;
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      const c = (t % (IN + OUT)) / 1000;
      const ph = (t % (IN + OUT));
      const e = ph < IN ? ease(ph / IN) : 1 - ease((ph - IN) / OUT);
      const breath = 0.8 + 0.2 * e;
      const cx = (w * dpr) / 2;
      const cy = (h * dpr) / 2;
      const R = Math.min(w, h) * dpr * 0.3 * breath;
      ctx.clearRect(0, 0, cv.width, cv.height);

      const glow = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 2.3);
      glow.addColorStop(0, `rgba(255,190,160,${0.22 + 0.18 * e})`);
      glow.addColorStop(0.5, "rgba(140,120,255,0.10)");
      glow.addColorStop(1, "rgba(18,18,42,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, cv.width, cv.height);

      ctx.globalCompositeOperation = "lighter";
      const a = t * 0.00022 + px * 0.9;
      const b = 0.3 + py * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const proj = (x: number, y: number, z: number) => {
        const x1 = x * ca + z * sa;
        const z1 = -x * sa + z * ca;
        const y2 = y * cb - z1 * sb;
        const z2 = y * sb + z1 * cb;
        const f = 3.4 / (3.4 - z2);
        return { sx: cx + x1 * R * f, sy: cy + y2 * R * f, z: z2, f };
      };
      for (const p of pts) {
        const wob = 1 + 0.035 * Math.sin(t * 0.0011 + p.y * 6 + p.s * 6) * (0.4 + e);
        const q = proj(p.x * wob, p.y * wob, p.z * wob);
        const d = (q.z + 1) / 2;
        const m = (p.y + 1) / 2;
        const r = 255 - m * 95;
        const gg = 205 - m * 55;
        const bb = 185 + m * 70;
        ctx.fillStyle = `rgba(${r | 0},${gg | 0},${bb | 0},${0.12 + 0.78 * d})`;
        const sz = (0.7 + d * 1.7 + p.s * 0.6) * dpr * q.f;
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, sz, 0, 6.2832);
        ctx.fill();
      }
      for (const ring of rings) {
        for (const p of ring) {
          const aa = p.a + t * 0.0004 * (p.tilt > 0 ? 1 : -1);
          const x = Math.cos(aa) * p.rad;
          const z0 = Math.sin(aa) * p.rad;
          const y = z0 * Math.sin(p.tilt);
          const z = z0 * Math.cos(p.tilt);
          const q = proj(x, y, z);
          const d = (q.z + 1.7) / 3.4;
          ctx.fillStyle = `rgba(200,190,255,${0.08 + 0.5 * d})`;
          ctx.beginPath();
          ctx.arc(q.sx, q.sy, (0.6 + d * 1.3) * dpr, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      void c;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="lp-orb" aria-hidden />;
}
