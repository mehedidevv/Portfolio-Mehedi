"use client";
import { useEffect, useRef, type PointerEvent } from "react";
import { skillCategories } from "@/data/portfolio";

const total = skillCategories.length;
const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const pad2 = (n: number) => String(n).padStart(2, "0");

function trackGlow(e: PointerEvent<HTMLDivElement>) {
  const card = (e.target as HTMLElement).closest<HTMLElement>(".ex-card");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - r.left}px`);
  card.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Pinned while you scroll down; the cards travel sideways instead. */
export function Skills() {
  const trackRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = trackRef.current!, row = rowRef.current!, count = countRef.current!;
    let dist = 0, target = 0, p = 0, raf = 0;
    const size = () => {
      dist = Math.max(0, row.scrollWidth - innerWidth + Math.max(20, (innerWidth - 1240) / 2 + 20));
      track.style.height = `${innerHeight + dist * 1.1}px`;
    };
    const read = () => {
      const r = track.getBoundingClientRect();
      target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    };
    const onResize = () => {
      size();
      read();
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (Math.abs(target - p) <= 0.0002) return;
      p += (target - p) * 0.12;
      row.style.transform = `translate3d(${-p * dist}px,0,0)`;
      count.textContent = String(Math.min(total, 1 + Math.floor(p * total * 0.999)));
    };
    onResize();
    document.fonts?.ready.then(onResize);
    addEventListener("resize", onResize);
    addEventListener("scroll", read, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      removeEventListener("scroll", read);
    };
  }, []);

  return (
    <section id="skills">
      <div className="ex-track" ref={trackRef}>
        <div className="ex-stage">
          <div className="wrap ex-head">
            <div>
              <p className="r-eyebrow">What I do</p>
              <h2 className="r-h2">
                {words[total] ?? total} disciplines,
                <br />
                one delivery pipeline.
              </h2>
            </div>
            <div className="ex-count" aria-hidden="true">
              <b ref={countRef}>1</b> of {total}
            </div>
          </div>
          <div className="ex-row" ref={rowRef} onPointerMove={trackGlow}>
            {skillCategories.map((category, i) => (
              <article key={category.title} className="ex-card">
                <span className="ex-num" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
                <ul className="ex-tech">
                  {category.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
