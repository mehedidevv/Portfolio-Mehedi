import type { AnchorHTMLAttributes, PointerEvent, ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="shell py-12 md:py-16">
      <header
        data-reveal
        className="mx-auto mb-8 max-w-2xl text-center md:mb-10"
      >
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
          {title}
        </h2>
        {subtitle && <p className="mt-4 text-muted">{subtitle}</p>}
      </header>
      {children}
    </section>
  );
}

// Moves a soft light under the cursor without causing React re-renders.
export function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

export function ExternalLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}
