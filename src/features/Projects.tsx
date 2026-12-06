"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FaAppStoreIos, FaGithub, FaGooglePlay } from "react-icons/fa";
import { profile, projects, type LinkType } from "@/data/portfolio";
import { asset } from "@/components/asset";
import { ExternalLink } from "@/components/ui";
import { initRibbon, storeLabel } from "./projects/ribbon";

const linkIcon = { playStore: FaGooglePlay, appStore: FaAppStoreIos, github: FaGithub } satisfies Record<LinkType, unknown>;
const total = projects.length;

function ProjectSheet({ index, onChange, onClose }: { index: number; onChange: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const P = projects[index];
  const go = (d: number) => onChange((index + d + total) % total);

  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("pd-lock");
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.classList.remove("pd-lock");
      last?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // keep focus inside the sheet
        const f = [...ref.current!.querySelectorAll<HTMLElement>("a[href],button")];
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <div
      className="pd"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pd-title"
      style={{ "--pd-acc": P.accent } as CSSProperties}
    >
      <div className="pd-bar">
        <span className="pd-count">
          Project {index + 1} of {total}
        </span>
        <div className="pd-nav">
          <button className="pd-arrow" type="button" aria-label="Previous project" onClick={() => go(-1)}>
            ←
          </button>
          <button className="pd-arrow" type="button" aria-label="Next project" onClick={() => go(1)}>
            →
          </button>
          <button className="pill" type="button" ref={closeRef} onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
      </div>
      {/* keyed so the entrance replays for every project */}
      <div className="pd-body" key={index}>
        <div className="pd-media">
          <img src={asset(P.image)} alt={`${P.title} screens`} width={1200} height={800} />
        </div>
        <div className="pd-text">
          <div className="pd-stores">
            {P.links.map((l) => (
              <span key={l.url}>{storeLabel[l.type]}</span>
            ))}
          </div>
          <h2 className="pd-title" id="pd-title">
            {P.title}
          </h2>
          <p className="pd-tag">{P.tagline}</p>
          <p className="pd-desc">{P.description}</p>
          <h3 className="pd-h">Built with</h3>
          <ul className="pd-stack">
            {P.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="pd-act">
            {P.links.map(({ type, url }) => {
              const Icon = linkIcon[type];
              return (
                <ExternalLink key={url} href={url} className="rbtn glow">
                  <Icon /> {storeLabel[type]}
                </ExternalLink>
              );
            })}
            <a className="rbtn" href={`mailto:${profile.email}?subject=${encodeURIComponent(`A project like ${P.title}`)}`}>
              Start a similar project
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Selected work: cards ride a 3D ribbon while the section is pinned, then settle in a grid. */
export function Projects() {
  const [open, setOpen] = useState<number | null>(null);
  const [fallback, setFallback] = useState(false);
  const r = {
    track: useRef<HTMLDivElement>(null),
    stage: useRef<HTMLDivElement>(null),
    canvas: useRef<HTMLCanvasElement>(null),
    name: useRef<HTMLDivElement>(null),
    l1: useRef<HTMLDivElement>(null),
    l2: useRef<HTMLDivElement>(null),
    cap: useRef<HTMLDivElement>(null),
    rule: useRef<HTMLDivElement>(null),
    hint: useRef<HTMLDivElement>(null),
    cross: useRef<HTMLDivElement>(null),
    glow: useRef<HTMLDivElement>(null),
  };

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | null = null;
    const shots = projects.map((p) => {
      const img = new Image();
      img.src = asset(p.image);
      return img;
    });
    import("three").then(
      (T) => {
        if (cancelled) return;
        cleanup = initRibbon(
          T,
          {
            track: r.track.current!,
            stage: r.stage.current!,
            canvas: r.canvas.current!,
            name: r.name.current!,
            l1: r.l1.current!,
            l2: r.l2.current!,
            cap: r.cap.current!,
            rule: r.rule.current!,
            intros: [r.hint.current!, r.cross.current!, r.glow.current!],
          },
          projects,
          shots,
          setOpen,
        );
        if (!cleanup) setFallback(true);
      },
      () => setFallback(true),
    );
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <section id="projects" className={fallback ? "w-fallback" : undefined}>
      <div className="w-track" ref={r.track}>
        <div className="w-stage" ref={r.stage}>
          <h2 className="w-hl-wrap" aria-label="Shipped to the stores">
            <div className="w-hl w-l1" ref={r.l1} aria-hidden="true">
              <span>SHIPPED TO</span>
            </div>
            <div className="w-hl w-l2" ref={r.l2} aria-hidden="true">
              <span>THE STORES</span>
            </div>
          </h2>
          <div className="w-cap" ref={r.cap}>
            {total} products, real users, live on the stores.
          </div>
          <div className="w-glow" ref={r.glow} />
          <div className="w-cross" ref={r.cross}>
            <i>+</i>
          </div>
          <div className="w-rule" ref={r.rule} />
          <canvas className="w-gl" ref={r.canvas} aria-hidden="true" />
          <div className="w-hint" ref={r.hint}>
            Keep scrolling ↓
          </div>
          <div className="w-top">
            <div className="w-mark">
              Selected work <b>{total} apps</b>
            </div>
            <nav className="w-acts" aria-label="Work actions">
              <ExternalLink className="gh" href={profile.github}>
                GitHub
              </ExternalLink>
              <a href="#contact">
                <i />
                Start a project
              </a>
            </nav>
          </div>
          <div className="w-bot">
            <p>Flutter and native apps on Firebase and REST backends, taken from architecture to store release.</p>
            <span className="r">Tap any card for details</span>
          </div>
          <div className="w-name" ref={r.name}>
            <b>Project</b>
            <span>View details →</span>
          </div>
          {/* keyboard and screen-reader access to the canvas cards; a plain grid without WebGL */}
          <div className="w-list">
            {projects.map((p, i) => (
              <button key={p.title} type="button" className="sr-only-x" onClick={() => setOpen(i)}>
                {fallback && <img src={asset(p.image)} alt="" width={1200} height={800} loading="lazy" />}
                <span>{p.title} details</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {open !== null && <ProjectSheet index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
