"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { blogPosts, type BlogPost } from "@/data/blog";
import { profile } from "@/data/portfolio";

const pad2 = (n: number) => String(n).padStart(2, "0");
const glowX = [78, 22, 70, 30];

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Card cover code: text inside <i>…</i> is highlighted. */
function Cover({ code }: { code: string }) {
  return (
    <code>
      {code.split(/(<i>.*?<\/i>)/g).map((part, i) =>
        part.startsWith("<i>") ? <i key={i}>{part.slice(3, -4)}</i> : part,
      )}
    </code>
  );
}

function Meta({ post }: { post: BlogPost }) {
  return (
    <div className="bl-meta">
      <b>{post.tag}</b>
      <span>{post.date}</span>
      <span>{post.minutes} min read</span>
    </div>
  );
}

function Paragraph({ text }: { text: string }): ReactNode {
  if (text.startsWith("## ")) return <h4>{text.slice(3)}</h4>;
  if (text.startsWith("```"))
    return (
      <pre>
        <code>{text.replace(/^```|```$/g, "")}</code>
      </pre>
    );
  return <p>{text}</p>;
}

function Reader({ index, onClose }: { index: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const post = blogPosts[index];

  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("pd-lock");
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // keep focus inside the reader
      const f = [...ref.current!.querySelectorAll<HTMLElement>("button,a")];
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("pd-lock");
      last?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className="bl-read"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bl-title"
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <article className="bl-art">
        <div className="bl-rbar">
          <small>
            Blog · {pad2(index + 1)} of {pad2(blogPosts.length)}
          </small>
          <button className="bl-x" type="button" ref={closeRef} onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
        <Meta post={post} />
        <h2 id="bl-title">{post.title}</h2>
        <div className="bl-txt">
          {post.body.map((text, i) => (
            <Paragraph key={i} text={text} />
          ))}
        </div>
        <div className="bl-end">
          <span>Have a question about this?</span>
          <a href={`mailto:${profile.email}?subject=${encodeURIComponent(post.title)}`}>Email me</a>
        </div>
      </article>
    </div>
  );
}

/** Notes from the build: cards stack as you scroll; each opens in a full-screen reader. */
export function Blog() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const stackRef = useRef<HTMLDivElement>(null);

  // as the next card slides over, the one underneath shrinks back and dims
  useEffect(() => {
    const cards = [...stackRef.current!.querySelectorAll<HTMLElement>(".bl-card")];
    const shades = cards.map((c) => c.querySelector<HTMLElement>(".bl-shade")!);
    let raf = 0;
    const fx = () => {
      raf = 0;
      for (let i = 0; i < cards.length - 1; i++) {
        const a = cards[i].getBoundingClientRect(), n = cards[i + 1].getBoundingClientRect();
        const k = Math.max(0, Math.min(1, (a.bottom - n.top) / a.height));
        cards[i].style.transform = `scale(${(1 - k * 0.06).toFixed(4)})`;
        shades[i].style.opacity = (k * 0.55).toFixed(3);
      }
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(fx);
    };
    fx();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="blog" className="bl">
      <div className="wrap">
        <div className="bl-head" data-reveal>
          <div>
            <p className="r-eyebrow">Blog</p>
            <h2 className="r-h2">
              Notes from
              <br />
              the build.
            </h2>
          </div>
          <p className="sub">
            Short write-ups on Flutter, real-time apps, Docker and Linux: the things I had to figure out the hard way.
          </p>
        </div>
        <div className="bl-stack" ref={stackRef}>
          {blogPosts.map((post, i) => (
            <button
              key={post.title}
              className="bl-card"
              type="button"
              onClick={() => setOpen(i)}
              style={{ "--i": i, "--gx": `${glowX[i % 4]}%` } as CSSProperties}
            >
              <div className="bl-txtc">
                <span className="bl-num" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <Meta post={post} />
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <span className="bl-more">
                  <i>
                    <Arrow />
                  </i>
                  Read the post
                </span>
              </div>
              <div className="bl-art2" aria-hidden="true">
                <span className="tg">{post.tag}</span>
                <Cover code={post.cover} />
              </div>
              <span className="bl-shade" />
            </button>
          ))}
        </div>
      </div>
      {open !== null && <Reader index={open} onClose={close} />}
    </section>
  );
}
