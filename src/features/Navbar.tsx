"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import { navItems, profile } from "@/data/portfolio";
import { useScrollSpy } from "@/hooks/useScrollSpy";

const ids = navItems.map((item) => item.id);
const brand = profile.name.toUpperCase();
const initial = profile.name[0].toUpperCase();

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const { active, scrolled } = useScrollSpy(ids);
  const navRef = useRef<HTMLElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);

  // the pill slides behind the hovered link, or the current section's link
  const placeInd = useCallback(() => {
    const ind = indRef.current, links = linksRef.current;
    if (!ind || !links) return;
    const id = hover ?? active;
    const a = id ? links.querySelector<HTMLElement>(`a[href="#${id}"]`) : null;
    if (!a) {
      ind.style.opacity = "0";
      return;
    }
    ind.style.opacity = "1";
    ind.classList.toggle("hov", id !== active);
    ind.style.width = `${a.offsetWidth}px`;
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  }, [hover, active]);

  useEffect(() => {
    placeInd();
    addEventListener("resize", placeInd);
    document.fonts?.ready.then(placeInd);
    return () => removeEventListener("resize", placeInd);
  }, [placeInd]);

  // the nav always stays on screen; the brand gets a solid backing once scrolled
  useEffect(() => {
    const nav = navRef.current!;
    const onScroll = () => nav.classList.toggle("stuck", scrollY > 8);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <nav className="nav" id="nav" ref={navRef} aria-label="Main">
        <div className="wrap nav-in">
          <a className="brand" href="#home" aria-label={`${profile.name}, back to top`}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="9" fill="#F0A24C" />
              <text x="16" y="22.5" textAnchor="middle" fontSize="18" fontWeight="800" fill="#17120b">
                {initial}
              </text>
            </svg>
            <span>
              <em>{brand}</em>
              <em aria-hidden="true">{brand}</em>
            </span>
          </a>
          <div className="nav-links" ref={linksRef} onPointerLeave={() => setHover(null)}>
            {navItems.map(({ label, id }) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id && (!hover || hover === id) ? "on" : undefined}
                aria-current={active === id ? "true" : undefined}
                onPointerEnter={() => setHover(id)}
                onFocus={() => setHover(id)}
                onBlur={() => setHover(null)}
              >
                {label}
              </a>
            ))}
            <span className="nav-ind" ref={indRef} aria-hidden="true" />
          </div>
          <a className="pill talk" href="#contact">
            Let&apos;s talk
            <span aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </a>
          <button
            className="pill menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="m-menu"
            onClick={() => setOpen(!open)}
          >
            Menu
            <b />
          </button>
        </div>
      </nav>
      <div className={`m-menu${open ? " open" : ""}`} id="m-menu" aria-hidden={!open} inert={!open}>
        {navItems.map(({ label, id }) => (
          <a key={id} href={`#${id}`} onClick={close}>
            {label}
          </a>
        ))}
        <a href="#contact" onClick={close}>
          Contact
        </a>
        <small>{profile.email}</small>
      </div>
      <a
        href="#home"
        aria-label="Scroll to top"
        className={`to-top glass fixed right-5 bottom-5 z-40 rounded-full p-3.5 text-primary transition ${scrolled ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      >
        <FiArrowUp size={20} />
      </a>
    </>
  );
}
