import { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  active: boolean;
  burstKey?: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'rect' | 'circle';
  alpha: number;
}

interface FireworkSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

const COLORS = [
  '#2563EB',
  '#F97316',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#06B6D4',
  '#FDE047',
  '#A855F7',
];

export function ConfettiCanvas({ active, burstKey = 0 }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const confetti: ConfettiParticle[] = [];
    const sparks: FireworkSpark[] = [];
    const rockets: FireworkRocket[] = [];

    const spawnConfettiSalvo = () => {
      const total = 100;
      for (let i = 0; i < total; i++) {
        const fromLeft = i % 2 === 0;
        confetti.push({
          x: fromLeft ? canvas.width * 0.14 : canvas.width * 0.86,
          y: canvas.height * 0.62,
          vx: (fromLeft ? 1 : -1) * (2.5 + Math.random() * 7.5) + (Math.random() - 0.5) * 4,
          vy: -8.5 - Math.random() * 9.5,
          size: 6 + Math.random() * 6,
          color: COLORS[i % COLORS.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          shape: i % 3 === 0 ? 'circle' : 'rect',
          alpha: 1,
        });
      }
    };

    const explodeFirework = (x: number, y: number, primaryColor: string) => {
      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 2.2 + Math.random() * 5.2;
        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? '#FDE047' : primaryColor,
          size: 2.2 + Math.random() * 2.2,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.01,
        });
      }
    };

    const launchRocket = (xRatio: number, targetYRatio: number) => {
      rockets.push({
        x: canvas.width * xRatio,
        y: canvas.height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(11 + Math.random() * 4.5),
        targetY: canvas.height * targetYRatio,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        exploded: false,
      });
    };

    // Initial celebratory salvo + staggered firework waves
    spawnConfettiSalvo();
    explodeFirework(canvas.width * 0.22, canvas.height * 0.24, '#F59E0B');
    explodeFirework(canvas.width * 0.78, canvas.height * 0.22, '#EC4899');

    const timers = [
      window.setTimeout(() => launchRocket(0.16, 0.22), 200),
      window.setTimeout(() => launchRocket(0.84, 0.20), 420),
      window.setTimeout(() => launchRocket(0.50, 0.15), 750),
      window.setTimeout(() => {
        launchRocket(0.24, 0.28);
        launchRocket(0.76, 0.26);
      }, 1250),
      window.setTimeout(() => launchRocket(0.35, 0.18), 1850),
      window.setTimeout(() => launchRocket(0.65, 0.19), 2200),
    ];

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;

        ctx.save();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explodeFirework(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.08;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }

      // Update confetti ribbons
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.99;
        p.rotation += p.vRot;
        if (p.y > canvas.height * 0.85) {
          p.alpha = Math.max(0, p.alpha - 0.024);
        }

        if (p.alpha <= 0.02 || p.y >= canvas.height + 30) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      if (rockets.length > 0 || sparks.length > 0 || confetti.length > 0) {
        animId = requestAnimationFrame(tick);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('resize', resize);
    };
  }, [active, burstKey]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
