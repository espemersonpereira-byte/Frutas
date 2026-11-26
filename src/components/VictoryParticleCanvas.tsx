import React, { useEffect, useRef } from 'react';

interface VictoryParticleCanvasProps {
  starsEarned: number;
  accentColor?: string;
}

type ParticleKind = 'star' | 'spark' | 'ribbon' | 'orb';

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  rotationSpeed: number;
  kind: ParticleKind;
  twinklePhase: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
}

const CELEBRATION_PALETTE = [
  '#fde047', // Golden Star Yellow
  '#f59e0b', // Amber Gold
  '#fffbeb', // Warm Starlight White
  '#fb7185', // Strawberry Rose
  '#34d399', // Kiwi Emerald
  '#38bdf8', // Blueberry Sky
  '#f97316', // Orange Citrus
  '#c084fc', // Grape Violet
];

export const VictoryParticleCanvas: React.FC<VictoryParticleCanvasProps> = ({
  starsEarned,
  accentColor = '#fde047',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const timeouts: number[] = [];

    const particles: CanvasParticle[] = [];
    const rings: ShockwaveRing[] = [];

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const palette = [accentColor, ...CELEBRATION_PALETTE];

    // Spawns a concentrated golden star burst at a specific screen coordinate
    const spawnStarUnlockBurst = (
      cx: number,
      cy: number,
      intensityMultiplier: number
    ) => {
      rings.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: 115 * intensityMultiplier,
        color: '#fde047',
        alpha: 0.95,
        lineWidth: 5,
      });

      rings.push({
        x: cx,
        y: cy,
        radius: 4,
        maxRadius: 75 * intensityMultiplier,
        color: accentColor,
        alpha: 0.8,
        lineWidth: 3,
      });

      const starCount = Math.round(22 * intensityMultiplier);
      for (let i = 0; i < starCount; i++) {
        const angle =
          (Math.PI * 2 * i) / starCount + (Math.random() - 0.5) * 0.25;
        const speed = 3 + Math.random() * 7.5 * intensityMultiplier;
        const isGolden = i % 2 === 0;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 7 + Math.random() * 8,
          color: isGolden
            ? '#fde047'
            : palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.008,
          gravity: 0.12,
          drag: 0.975,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          kind: 'star',
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }

      const sparkCount = Math.round(32 * intensityMultiplier);
      for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 9;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 3.5,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          decay: 0.016 + Math.random() * 0.01,
          gravity: 0.09,
          drag: 0.96,
          rotation: angle,
          rotationSpeed: 0,
          kind: i % 3 === 0 ? 'orb' : 'spark',
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    // Spawns screen-wide celebratory ribbons and side cannons
    const spawnScreenConfettiWave = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ribbonCount = 26 + starsEarned * 14;

      for (let i = 0; i < ribbonCount; i++) {
        const fromLeft = i % 2 === 0;
        const startX = fromLeft ? w * 0.08 : w * 0.92;
        const startY = h * 0.65 + (Math.random() - 0.5) * 80;
        const spreadAngle = fromLeft
          ? -Math.PI * 0.36 + (Math.random() - 0.5) * 0.55
          : -Math.PI * 0.64 + (Math.random() - 0.5) * 0.55;
        const speed = 7 + Math.random() * 9.5;

        particles.push({
          x: startX,
          y: startY,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed,
          size: 6 + Math.random() * 6,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          decay: 0.007 + Math.random() * 0.006,
          gravity: 0.14,
          drag: 0.982,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          kind: i % 4 === 0 ? 'star' : 'ribbon',
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    // Schedule bursts aligned with the 1..3 stars earned
    const w = window.innerWidth;
    const h = window.innerHeight;
    const starOffsets = [-76, 0, 76];

    spawnScreenConfettiWave();

    for (let s = 0; s < Math.min(3, Math.max(1, starsEarned)); s++) {
      const delay = 110 + s * 250;
      const tid = window.setTimeout(() => {
        const starX = w / 2 + starOffsets[s];
        const starY = h / 2 - 35;
        spawnStarUnlockBurst(starX, starY, 1 + s * 0.22);
      }, delay);
      timeouts.push(tid);
    }

    // Extra grand finale firework bursts for 2 or 3 stars
    if (starsEarned >= 2) {
      const finaleTid = window.setTimeout(() => {
        spawnStarUnlockBurst(w * 0.25, h * 0.28, 1.15);
        spawnStarUnlockBurst(w * 0.75, h * 0.28, 1.15);
      }, 950);
      timeouts.push(finaleTid);
    }

    if (starsEarned === 3) {
      const crownTid = window.setTimeout(() => {
        spawnStarUnlockBurst(w * 0.5, h * 0.22, 1.45);
        spawnScreenConfettiWave();
      }, 1350);
      timeouts.push(crownTid);
    }

    // Periodic ambient golden starlight while modal is open
    const ambientInterval = window.setInterval(() => {
      if (particles.length > 260) return;
      const rx = window.innerWidth * (0.18 + Math.random() * 0.64);
      const ry = window.innerHeight * (0.15 + Math.random() * 0.45);
      spawnStarUnlockBurst(rx, ry, 0.75);
    }, 1850);

    const drawFivePointStar = (
      context: CanvasRenderingContext2D,
      radius: number
    ) => {
      const spikes = 5;
      const outerRadius = radius;
      const innerRadius = radius * 0.44;
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;

      context.beginPath();
      context.moveTo(0, -outerRadius);
      for (let i = 0; i < spikes; i++) {
        context.lineTo(
          Math.cos(rot) * outerRadius,
          Math.sin(rot) * outerRadius
        );
        rot += step;
        context.lineTo(
          Math.cos(rot) * innerRadius,
          Math.sin(rot) * innerRadius
        );
        rot += step;
      }
      context.closePath();
      context.fill();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Update & draw shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.14;
        ring.alpha -= 0.032;

        if (ring.alpha <= 0.01) {
          rings.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth * ring.alpha;
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.twinklePhase += 0.18;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01 || p.y > window.innerHeight + 60) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = 0.78 + 0.22 * Math.sin(p.twinklePhase);

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.kind === 'star') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          drawFivePointStar(ctx, p.size);
        } else if (p.kind === 'ribbon') {
          const flutter = Math.cos(p.twinklePhase) * p.size;
          ctx.fillRect(-p.size / 2, -flutter / 2, p.size * 1.35, flutter);
        } else if (p.kind === 'orb') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // spark streak
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-p.size * 1.4, 0);
          ctx.lineTo(p.size * 1.4, 0);
          ctx.stroke();
        }

        ctx.restore();
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.cancelAnimationFrame(animationFrameId);
      window.clearInterval(ambientInterval);
      timeouts.forEach((tid) => window.clearTimeout(tid));
    };
  }, [starsEarned, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
};
