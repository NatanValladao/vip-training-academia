import { useEffect, useRef } from "react";
import { GYM } from "../data/gym";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
} from "../lib/gsapSetup";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface ImpactParticle {
  id: string;
  shape: "shard" | "streak" | "spark" | "chip";
  fill: "#09090B" | "#F4F4F6" | "#FFE3E5";
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  angle: number;
  spin: number;
  peakScale: number;
  duration: number;
  delay: number;
}

// Deterministic collision-crack debris & sparks biased laterally along the smash seam
const IMPACT_PARTICLES: readonly ImpactParticle[] = [
  // Left-side high-velocity streaks & shards
  { id: "l-streak-1", shape: "streak", fill: "#F4F4F6", originX: -54, originY: -4, dx: -340, dy: -46, angle: -172, spin: -12, peakScale: 1.25, duration: 0.56, delay: 0 },
  { id: "l-streak-2", shape: "streak", fill: "#09090B", originX: -48, originY: 6, dx: -310, dy: 52, angle: 170, spin: 14, peakScale: 1.15, duration: 0.62, delay: 0.01 },
  { id: "l-shard-1", shape: "shard", fill: "#09090B", originX: -72, originY: -10, dx: -270, dy: -115, angle: -150, spin: -220, peakScale: 1.4, duration: 0.72, delay: 0 },
  { id: "l-shard-2", shape: "shard", fill: "#F4F4F6", originX: -66, originY: 12, dx: -250, dy: 128, angle: 148, spin: 260, peakScale: 1.3, duration: 0.76, delay: 0.015 },
  { id: "l-spark-1", shape: "spark", fill: "#F4F4F6", originX: -90, originY: 0, dx: -375, dy: -8, angle: 0, spin: 180, peakScale: 1.35, duration: 0.66, delay: 0.02 },
  { id: "l-chip-1", shape: "chip", fill: "#09090B", originX: -36, originY: -8, dx: -195, dy: -158, angle: -40, spin: -310, peakScale: 1.15, duration: 0.82, delay: 0.01 },
  { id: "l-chip-2", shape: "chip", fill: "#FFE3E5", originX: -40, originY: 10, dx: -180, dy: 165, angle: 35, spin: 280, peakScale: 1.0, duration: 0.78, delay: 0.025 },
  { id: "l-shard-3", shape: "shard", fill: "#09090B", originX: -110, originY: -4, dx: -295, dy: -74, angle: -165, spin: -190, peakScale: 1.05, duration: 0.68, delay: 0.03 },

  // Right-side high-velocity streaks & shards
  { id: "r-streak-1", shape: "streak", fill: "#F4F4F6", originX: 54, originY: -4, dx: 345, dy: -42, angle: -8, spin: 12, peakScale: 1.25, duration: 0.56, delay: 0 },
  { id: "r-streak-2", shape: "streak", fill: "#09090B", originX: 48, originY: 6, dx: 315, dy: 56, angle: 10, spin: -14, peakScale: 1.15, duration: 0.62, delay: 0.01 },
  { id: "r-shard-1", shape: "shard", fill: "#09090B", originX: 72, originY: -10, dx: 275, dy: -118, angle: -28, spin: 230, peakScale: 1.4, duration: 0.72, delay: 0 },
  { id: "r-shard-2", shape: "shard", fill: "#F4F4F6", originX: 66, originY: 12, dx: 255, dy: 124, angle: 32, spin: -250, peakScale: 1.3, duration: 0.76, delay: 0.015 },
  { id: "r-spark-1", shape: "spark", fill: "#F4F4F6", originX: 90, originY: 0, dx: 380, dy: 10, angle: 0, spin: -180, peakScale: 1.35, duration: 0.66, delay: 0.02 },
  { id: "r-chip-1", shape: "chip", fill: "#09090B", originX: 36, originY: -8, dx: 198, dy: -162, angle: 42, spin: 300, peakScale: 1.15, duration: 0.82, delay: 0.01 },
  { id: "r-chip-2", shape: "chip", fill: "#FFE3E5", originX: 40, originY: 10, dx: 185, dy: 160, angle: -35, spin: -270, peakScale: 1.0, duration: 0.78, delay: 0.025 },
  { id: "r-shard-3", shape: "shard", fill: "#09090B", originX: 110, originY: 4, dx: 295, dy: 78, angle: 15, spin: 195, peakScale: 1.05, duration: 0.68, delay: 0.03 },

  // Central crown & bottom crack micro-sparks
  { id: "c-spark-1", shape: "spark", fill: "#F4F4F6", originX: -18, originY: -12, dx: -95, dy: -190, angle: 0, spin: 160, peakScale: 1.2, duration: 0.72, delay: 0.01 },
  { id: "c-spark-2", shape: "spark", fill: "#09090B", originX: 22, originY: -10, dx: 108, dy: -184, angle: 0, spin: -170, peakScale: 1.15, duration: 0.7, delay: 0.02 },
  { id: "c-spark-3", shape: "spark", fill: "#F4F4F6", originX: -20, originY: 12, dx: -102, dy: 188, angle: 0, spin: -150, peakScale: 1.2, duration: 0.74, delay: 0.015 },
  { id: "c-spark-4", shape: "spark", fill: "#09090B", originX: 24, originY: 10, dx: 112, dy: 182, angle: 0, spin: 165, peakScale: 1.15, duration: 0.72, delay: 0.02 },
  { id: "c-chip-1", shape: "chip", fill: "#F4F4F6", originX: -125, originY: 2, dx: -390, dy: 34, angle: 18, spin: -340, peakScale: 0.95, duration: 0.84, delay: 0.02 },
  { id: "c-chip-2", shape: "chip", fill: "#F4F4F6", originX: 125, originY: -2, dx: 390, dy: -32, angle: -18, spin: 340, peakScale: 0.95, duration: 0.84, delay: 0.02 },
];

function ParticleGlyph({ particle }: { particle: ImpactParticle }) {
  switch (particle.shape) {
    case "shard":
      return <polygon points="0,-9 5,0 0,9 -5,0" fill={particle.fill} />;
    case "streak":
      return (
        <rect
          x="-22"
          y="-2.5"
          width="44"
          height="5"
          rx="2.5"
          fill={particle.fill}
        />
      );
    case "spark":
      return (
        <polygon
          points="0,-8 2.4,-2.4 8,0 2.4,2.4 0,8 -2.4,2.4 -8,0 -2.4,-2.4"
          fill={particle.fill}
        />
      );
    case "chip":
      return <rect x="-4.5" y="-4.5" width="9" height="9" fill={particle.fill} />;
  }
}

export function BoldTakeoverSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const impactStageRef = useRef<HTMLDivElement>(null);
  const stageShakeRef = useRef<HTMLDivElement>(null);
  const treinoRef = useRef<HTMLSpanElement>(null);
  const vemRef = useRef<HTMLSpanElement>(null);
  const forteRef = useRef<HTMLSpanElement>(null);
  const bleedWrapRef = useRef<HTMLDivElement>(null);
  const bleedImgRef = useRef<HTMLImageElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add("all", () => {
      const stage = impactStageRef.current;
      const shakeRig = stageShakeRef.current;
      const treino = treinoRef.current;
      const vem = vemRef.current;
      const forte = forteRef.current;

      if (stage && shakeRig && treino && vem && forte) {
        const flashEl = stage.querySelector<SVGElement>(".impact-flash");
        const ringPrimary = stage.querySelector<SVGElement>(".impact-ring-primary");
        const ringSecondary = stage.querySelector<SVGElement>(".impact-ring-secondary");
        const particleNodes = gsap.utils.toArray<SVGGElement>(
          ".impact-particle",
          stage,
        );

        // Coiled pre-impact stance
        gsap.set(treino, {
          yPercent: -64,
          scaleX: 0.94,
          scaleY: 1.06,
          rotation: 0,
          opacity: 0,
          transformOrigin: "50% 100%",
        });
        gsap.set(forte, {
          yPercent: 64,
          scaleX: 0.94,
          scaleY: 1.06,
          rotation: 0,
          opacity: 0,
          transformOrigin: "50% 0%",
        });
        gsap.set(vem, {
          scale: 0.22,
          rotation: -22,
          y: 14,
          opacity: 0,
          transformOrigin: "50% 50%",
        });
        gsap.set(shakeRig, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 50%" });

        if (flashEl) {
          gsap.set(flashEl, {
            scaleX: 0.08,
            scaleY: 0.4,
            opacity: 0,
            transformOrigin: "50% 50%",
          });
        }
        if (ringPrimary) {
          gsap.set(ringPrimary, {
            scaleX: 0.14,
            scaleY: 0.1,
            opacity: 0,
            transformOrigin: "50% 50%",
          });
        }
        if (ringSecondary) {
          gsap.set(ringSecondary, {
            scaleX: 0.1,
            scaleY: 0.08,
            opacity: 0,
            transformOrigin: "50% 50%",
          });
        }
        particleNodes.forEach((node, index) => {
          const p = IMPACT_PARTICLES[index];
          gsap.set(node, {
            x: p.originX,
            y: p.originY,
            scale: 0.15,
            rotation: p.angle,
            opacity: 0,
            // Rotate/scale each shard around its own local center rather than the SVG origin.
            transformOrigin: "50% 50%",
          });
        });

        // Master choreographed impact timeline (plays in real time when entering viewport; resets cleanly above)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top 58%",
            end: "bottom top",
            // Avoid `once: true` so toggling motion mid-page never splices `_triggers` mid-refresh.
            toggleActions: "play complete none reset",
          },
        });

        // 1. POISE — both heavy words lock onto the crimson canvas
        tl.addLabel("poise", 0)
          .to(
            treino,
            { yPercent: -34, opacity: 1, duration: 0.22, ease: "power3.out" },
            "poise",
          )
          .to(
            forte,
            { yPercent: 34, opacity: 1, duration: 0.22, ease: "power3.out" },
            "poise",
          );

        // 2. ANTICIPATION — wind back apart & coil-squash to build kinetic tension
        tl.addLabel("anticipation", 0.2)
          .to(
            treino,
            {
              yPercent: -58,
              scaleX: 1.1,
              scaleY: 0.84,
              rotation: -1.8,
              duration: 0.28,
              ease: "power2.inOut",
            },
            "anticipation",
          )
          .to(
            forte,
            {
              yPercent: 58,
              scaleX: 1.1,
              scaleY: 0.84,
              rotation: 1.8,
              duration: 0.28,
              ease: "power2.inOut",
            },
            "anticipation",
          );

        // 3. ACCELERATION + STRETCH — violent exponential ease-in smash toward the collision seam
        tl.addLabel("launch", 0.48)
          .to(
            treino,
            {
              yPercent: 9,
              scaleX: 0.74,
              scaleY: 1.44,
              rotation: 0,
              duration: 0.19,
              ease: "power4.in",
            },
            "launch",
          )
          .to(
            forte,
            {
              yPercent: -9,
              scaleX: 0.74,
              scaleY: 1.44,
              rotation: 0,
              duration: 0.19,
              ease: "power4.in",
            },
            "launch",
          );

        // 4. IMPACT — exaggerated crush squash + sub-bass camera rumble + SVG burst + "Vem" pop
        tl.addLabel("impact", 0.67)
          .to(
            treino,
            {
              yPercent: 15,
              scaleX: 1.3,
              scaleY: 0.6,
              duration: 0.08,
              ease: "power4.out",
            },
            "impact",
          )
          .to(
            forte,
            {
              yPercent: -15,
              scaleX: 1.3,
              scaleY: 0.6,
              duration: 0.08,
              ease: "power4.out",
            },
            "impact",
          )
          // High-frequency decaying multi-axis earthquake rumble on the whole stage
          .to(
            shakeRig,
            {
              keyframes: [
                { x: -14, y: 11, rotation: -1.15, duration: 0.042 },
                { x: 16, y: -12, rotation: 1.25, duration: 0.044 },
                { x: -12, y: -8, rotation: -0.8, duration: 0.046 },
                { x: 11, y: 8, rotation: 0.65, duration: 0.05 },
                { x: -7, y: 5, rotation: -0.38, duration: 0.054 },
                { x: 5, y: -4, rotation: 0.24, duration: 0.058 },
                { x: -2.5, y: 2, rotation: -0.1, duration: 0.06 },
                { x: 0, y: 0, rotation: 0, duration: 0.065 },
              ],
              ease: "none",
            },
            "impact",
          );

        if (flashEl) {
          tl.to(
            flashEl,
            {
              keyframes: [
                { scaleX: 1.15, scaleY: 2.3, opacity: 0.98, duration: 0.055, ease: "power4.out" },
                { scaleX: 1.55, scaleY: 0.12, opacity: 0, duration: 0.24, ease: "power3.out" },
              ],
            },
            "impact",
          );
        }

        if (ringPrimary) {
          tl.to(
            ringPrimary,
            {
              keyframes: [
                { scaleX: 0.65, scaleY: 0.36, opacity: 0.95, duration: 0.06, ease: "power3.out" },
                { scaleX: 2.4, scaleY: 1.2, opacity: 0, duration: 0.5, ease: "power3.out" },
              ],
            },
            "impact",
          );
        }

        if (ringSecondary) {
          tl.to(
            ringSecondary,
            {
              keyframes: [
                { scaleX: 0.5, scaleY: 0.28, opacity: 0.78, duration: 0.07, ease: "power3.out" },
                { scaleX: 1.98, scaleY: 0.96, opacity: 0, duration: 0.54, ease: "power3.out" },
              ],
            },
            "impact+=0.045",
          );
        }

        // Ballistic SVG impact particles flying out of the collision crack
        particleNodes.forEach((node, index) => {
          const p = IMPACT_PARTICLES[index];
          const at = `impact+=${p.delay}`;
          tl.to(
            node,
            {
              x: p.originX + p.dx,
              y: p.originY + p.dy,
              rotation: p.angle + p.spin,
              duration: p.duration,
              ease: "power4.out",
            },
            at,
          ).to(
            node,
            {
              keyframes: [
                { opacity: 1, scale: p.peakScale, duration: 0.06, ease: "power3.out" },
                { opacity: 0.95, scale: p.peakScale * 0.75, duration: p.duration * 0.45, ease: "power2.out" },
                { opacity: 0, scale: 0.1, duration: p.duration * 0.49, ease: "power2.in" },
              ],
            },
            at,
          );
        });

        // "Vem" script badge punches straight out of the impact energy 35ms after smash
        tl.to(
          vem,
          {
            scale: 1.34,
            rotation: -11,
            y: -4,
            opacity: 1,
            duration: 0.14,
            ease: "power4.out",
          },
          "impact+=0.035",
        ).to(
          vem,
          {
            scale: 1,
            rotation: -6,
            y: 0,
            duration: 0.58,
            ease: "elastic.out(1.05, 0.42)",
          },
          "impact+=0.175",
        );

        // 5. FOLLOW-THROUGH & ELASTIC SETTLE — rebound stretch then heavy damped lockup
        tl.addLabel("rebound", "impact+=0.08")
          .to(
            treino,
            {
              yPercent: -9,
              scaleX: 0.9,
              scaleY: 1.13,
              duration: 0.14,
              ease: "power2.out",
            },
            "rebound",
          )
          .to(
            forte,
            {
              yPercent: 9,
              scaleX: 0.9,
              scaleY: 1.13,
              duration: 0.14,
              ease: "power2.out",
            },
            "rebound",
          )
          .to(
            treino,
            {
              yPercent: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 0.64,
              ease: "elastic.out(0.95, 0.38)",
            },
            "rebound+=0.14",
          )
          .to(
            forte,
            {
              yPercent: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 0.64,
              ease: "elastic.out(0.95, 0.38)",
            },
            "rebound+=0.14",
          );
      }

      if (bleedWrapRef.current && bleedImgRef.current) {
        gsap.fromTo(
          bleedImgRef.current,
          { scale: 1.14, yPercent: -6 },
          {
            scale: 1,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: bleedWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip bg-[var(--surface-crimson)] text-[var(--ink-obsidian)]"
    >
      {/* Crimson smash impact typography stage */}
      <div
        ref={impactStageRef}
        data-dock-band="crimson"
        className="relative flex min-h-[80svh] w-full items-center justify-center overflow-hidden px-4 py-20 sm:px-8 lg:min-h-[94svh] lg:py-24"
      >
        <div
          ref={stageShakeRef}
          className="relative mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center"
        >
          {/* Decorative SVG collision shockwaves, seam flash & ballistic particles */}
          <svg
            aria-hidden="true"
            focusable="false"
            data-testid="impact-particles-svg"
            viewBox="-420 -260 840 520"
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 h-[min(78svh,560px)] w-[min(96vw,920px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          >
            <rect
              className="impact-flash"
              x="-190"
              y="-4"
              width="380"
              height="8"
              rx="4"
              fill="#F4F4F6"
              opacity={0}
            />
            <ellipse
              className="impact-ring-primary"
              cx="0"
              cy="0"
              rx="150"
              ry="72"
              fill="none"
              stroke="#F4F4F6"
              strokeWidth="4"
              opacity={0}
            />
            <ellipse
              className="impact-ring-secondary"
              cx="0"
              cy="0"
              rx="132"
              ry="64"
              fill="none"
              stroke="#09090B"
              strokeWidth="3.5"
              opacity={0}
            />
            {IMPACT_PARTICLES.map((particle) => (
              <g
                key={particle.id}
                className="impact-particle"
                opacity={0}
              >
                <ParticleGlyph particle={particle} />
              </g>
            ))}
          </svg>

          <span
            ref={treinoRef}
            className="font-display relative z-10 block select-none text-center text-[clamp(5.8rem,22vw,18rem)] font-black leading-[0.76] tracking-[-0.03em] text-[var(--ink-obsidian)]"
          >
            TREINO
          </span>

          <span
            ref={vemRef}
            className="font-script pointer-events-none relative z-30 -my-6 -rotate-6 select-none text-[clamp(3.6rem,11vw,8.6rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_8px_28px_rgba(9,9,11,0.42)] sm:-my-10"
          >
            Vem
          </span>

          <span
            ref={forteRef}
            className="font-display relative z-10 block select-none text-center text-[clamp(5.4rem,20.5vw,17rem)] font-black leading-[0.76] tracking-[-0.03em] text-[var(--ink-obsidian)]"
          >
            FORTE
          </span>
        </div>
      </div>

      {/* Full-bleed dark athletic exit bridges crimson back to obsidian */}
      <div
        ref={bleedWrapRef}
        data-dock-band="obsidian"
        className="relative h-[44svh] min-h-[260px] w-full overflow-hidden sm:h-[58svh]"
      >
        <picture>
          <source srcSet={GYM.images.takeoverBleed.webp} type="image/webp" />
          <img
            ref={bleedImgRef}
            src={GYM.images.takeoverBleed.src}
            alt={GYM.images.takeoverBleed.alt}
            width={GYM.images.takeoverBleed.width}
            height={GYM.images.takeoverBleed.height}
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
        </picture>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(212,10,24,0.42) 0%, rgba(9,9,11,0.28) 38%, rgba(9,9,11,1) 100%)",
          }}
        />
      </div>
    </section>
  );
}
