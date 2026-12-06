"use client";
import { useEffect, useRef, useState } from "react";
import { heroChips, profile, stats, techBand } from "@/data/portfolio";
import { asset } from "@/components/asset";
import { ExternalLink, trackSpotlight } from "@/components/ui";
import { initPortrait } from "./hero/heroGl";

const reversedBand = [...techBand].reverse();

function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const target = parseFloat(value);
    const decimals = value.split(".")[1]?.length ?? 0;
    const suffix = value.endsWith("+") ? "+" : "";
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1400, 1);
        el.textContent =
          t === 1
            ? value
            : (target * (1 - (1 - t) ** 3)).toFixed(decimals) + suffix;
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const firstName = profile.name.split(" ")[0].toUpperCase();
const lastName = profile.name.split(" ").slice(1).join(" ").toUpperCase();
const statYears = stats[0];
const statProjects = stats[1];

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const DocIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
);

/** Scroll scenes: the name drifts left and fades on desktop (slide apart on mobile), the text fades, and the tech band speeds up while you scroll. */
function useHeroScenes() {
  const trackRef = useRef<HTMLDivElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const mq1Ref = useRef<HTMLDivElement>(null);
  const mq2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current!, l1 = l1Ref.current!, l2 = l2Ref.current!, glow = glowRef.current!;
    const mq1 = mq1Ref.current!, mq2 = mq2Ref.current!;
    const ui = [...track.querySelectorAll<HTMLElement>(".h-ui")];
    const wide = matchMedia("(min-width: 861px)");
    let target = 0, p = -1, m1 = 0, m2 = 0, lastY = scrollY, vel = 0, raf = 0;
    const read = () => {
      const r = track.getBoundingClientRect();
      target = clamp01(-r.top / Math.max(1, r.height - innerHeight));
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (p < 0 || Math.abs(target - p) > 0.0002) {
        p = p < 0 ? target : p + (target - p) * 0.12;
        const run = out3(p);
        if (wide.matches) {
          l1.style.transform = l2.style.transform = `translate3d(${-run * 14}vw,0,0)`;
          l1.style.opacity = l2.style.opacity = String(1 - clamp01(p / 0.6));
        } else {
          l1.style.transform = `translate3d(${-run * 38}vw,0,0)`;
          l2.style.transform = `translate3d(${run * 38}vw,0,0)`;
          l1.style.opacity = l2.style.opacity = "";
        }
        const a = 1 - clamp01(p / 0.45);
        for (const el of ui) el.style.opacity = String(a);
        glow.style.opacity = String(1 - 0.6 * p);
      }
      const dy = scrollY - lastY;
      lastY = scrollY;
      vel += (dy - vel) * 0.1;
      const sp = 0.6 + Math.min(14, Math.abs(vel) * 0.35), skew = `skewX(${(-vel * 0.06).toFixed(2)}deg)`;
      const w1 = mq1.scrollWidth / 2, w2 = mq2.scrollWidth / 2;
      if (w1 > 0) {
        m1 = (m1 - sp) % w1;
        mq1.style.transform = `translate3d(${m1}px,0,0) ${skew}`;
      }
      if (w2 > 0) {
        m2 = (m2 + sp) % w2;
        mq2.style.transform = `translate3d(${m2 - w2}px,0,0) ${skew}`;
      }
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);

  return { trackRef, l1Ref, l2Ref, glowRef, mq1Ref, mq2Ref };
}

/** Loads three.js lazily and starts the portrait point cloud. */
function useHeroGl() {
  const stageRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cleanups: Array<() => void> = [];
    import("three").then((T) => {
      if (cancelled) return;
      const portrait = initPortrait(T, stageRef.current!, portraitRef.current!, asset(profile.image));
      if (portrait) cleanups.push(portrait);
      else setFallback(true);
    }, () => setFallback(true));
    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return { stageRef, portraitRef, fallback };
}

export function Hero() {
  const scenes = useHeroScenes();
  const gl = useHeroGl();

  return (
    <>
      <header className="hero" id="home">
        <div className="h-track" ref={scenes.trackRef}>
          <div className="h-stage">
            <div className="h-grid" aria-hidden="true" />
            <div className="h-glow" ref={scenes.glowRef} aria-hidden="true" />
            <h1 className="sr-only-x">
              {profile.name}, {profile.role}
            </h1>
            <div className="stage" ref={gl.stageRef} aria-hidden="true">
              {gl.fallback ? (
                <img src={asset(profile.image)} alt="" width={900} height={1200} />
              ) : (
                <canvas ref={gl.portraitRef} />
              )}
            </div>
            <div className="h-fade" aria-hidden="true" />

            {/* one text column on desktop; on mobile its children are placed on their own (display: contents) */}
            <div className="h-col">
              <div className="h-name" aria-hidden="true">
                <div className="h-l h-l1" ref={scenes.l1Ref}>
                  <small className="h-kick">
                    Hello, I&apos;m <i />
                  </small>
                  <span>{firstName}</span>
                </div>
                <div className="h-l h-l2" ref={scenes.l2Ref}>
                  <span>{lastName}</span>
                </div>
              </div>
              <div className="h-ui h-left">
                <div className="h-status">
                  <span className="pulse" />
                  Available for new projects
                </div>
                <p>{profile.heroLine}</p>
                <div className="cta-row">
                  <a className="rbtn glow" href="#projects">
                    See the work <Arrow />
                  </a>
                  <a className="rbtn" href="#contact">
                    Start a project
                  </a>
                  <ExternalLink className="rbtn" href={profile.resumeUrl}>
                    Resume <DocIcon />
                  </ExternalLink>
                </div>
              </div>
              <div className="h-ui h-right">
                <div className="h-stats">
                  <div className="h-stat">
                    <b>{statYears.value}</b>
                    <span>Years</span>
                  </div>
                  <div className="h-stat">
                    <b>{statProjects.value}</b>
                    <span>Projects</span>
                  </div>
                </div>
                <div className="h-chips">
                  <small>What I build with</small>
                  <div>
                    {heroChips.map((chip) => (
                      <b key={chip}>{chip}</b>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="h-ui h-mid" aria-hidden="true">
              <i />
              Scroll
            </div>
          </div>
        </div>
      </header>

      <div className="band" aria-label="Technologies">
        <div className="mq" ref={scenes.mq1Ref}>
          {[...techBand, ...techBand].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
        <div className="mq alt" ref={scenes.mq2Ref} aria-hidden="true">
          {[...reversedBand, ...reversedBand].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <section id="about" className="overflow-x-clip">
        <div className="shell pt-12 md:pt-14">
          <div
            data-reveal
            className="card p-7 md:p-12"
            onPointerMove={trackSpotlight}
          >
            <span className="eyebrow">About Me</span>
            <h2 className="mt-5 text-2xl font-bold tracking-tight md:text-4xl">
              Turning ideas into real mobile products.
            </h2>
            <p className="mt-4 max-w-3xl text-muted">{profile.summary}</p>
            <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col-reverse rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center"
                >
                  <dt className="mt-2 text-sm whitespace-pre-line text-muted">
                    {stat.label}
                  </dt>
                  <dd className="gradient-text font-display text-4xl font-bold">
                    <CountUp value={stat.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
