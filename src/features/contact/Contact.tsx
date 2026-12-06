"use client";
import { FaGithub, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { FiMail, FiSend } from "react-icons/fi";
import { profile } from "@/data/portfolio";
import { ExternalLink } from "@/components/ui";
import { useContactForm } from "./useContactForm";

const channels = [
  {
    title: "Email",
    text: profile.email,
    href: `mailto:${profile.email}`,
    Icon: FiMail,
  },
  // Same behaviour as the Flutter site: this card opens the phone dialer.
  {
    title: "WhatsApp",
    text: `WhatsApp: ${profile.phone}`,
    href: `tel:${profile.phone}`,
    Icon: FaWhatsapp,
  },
  {
    title: "GitHub",
    text: profile.githubLabel,
    href: profile.github,
    Icon: FaGithub,
  },
  {
    title: "LinkedIn",
    text: "LinkedIn Profile",
    href: profile.linkedin,
    Icon: FaLinkedinIn,
  },
];

export function Contact() {
  const { status, submit } = useContactForm();

  return (
    <section
      id="contact"
      className="shell grid gap-10 py-12 md:py-16 lg:grid-cols-2"
    >
      <div data-reveal>
        <span className="eyebrow">Get in touch</span>
        <h2 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">
          Have a good idea?
          <span className="gradient-text block">Let&apos;s make it real.</span>
        </h2>
        <p className="mt-5 max-w-md text-muted">
          Whether you&apos;re building a product, exploring an app idea, or need
          a mobile engineering partner, I&apos;d love to hear from you.
        </p>
        <h3 className="mt-9 text-lg font-semibold">Direct Contact Channels</h3>
        <p className="mt-1 max-w-md text-sm text-muted">
          Reach out directly for rapid technical consultations, timelines, and
          project estimates.
        </p>
        <div className="mt-6 grid gap-3">
          {channels.map(({ title, text, href, Icon }) => {
            const Anchor = href.startsWith("http") ? ExternalLink : "a";
            return (
              <Anchor
                key={title}
                href={href}
                className="card flex items-center gap-4 p-4"
              >
                <span className="icon-box">
                  <Icon size={18} />
                </span>
                <span className="min-w-0">
                  <b className="block text-sm">{title}</b>
                  <span className="block truncate text-sm text-muted">
                    {text}
                  </span>
                </span>
              </Anchor>
            );
          })}
        </div>
      </div>

      <form
        data-reveal
        onSubmit={submit}
        className="card h-fit space-y-5 p-6 md:p-9"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="field">
            Name
            <input
              name="name"
              required
              autoComplete="name"
              placeholder="Jane Smith"
            />
          </label>
          <label className="field">
            Mail
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="jane@company.com"
            />
          </label>
        </div>
        <label className="field">
          Subject
          <input
            name="subject"
            required
            placeholder="Project inquiry / Mobile app development"
          />
        </label>
        <label className="field">
          Details
          <textarea
            name="message"
            required
            rows={6}
            placeholder="Tell me about your project, goals, key requirements, or questions..."
          />
        </label>
        <button
          type="submit"
          disabled={status.type === "sending"}
          className="btn btn-primary w-full disabled:opacity-60"
        >
          <FiSend />{" "}
          {status.type === "sending" ? "Sending message..." : "Send Message"}
        </button>
        <p
          role="status"
          className={
            status.type === "error"
              ? "text-sm text-red-400"
              : "text-sm text-primary"
          }
        >
          {"message" in status ? status.message : ""}
        </p>
      </form>
    </section>
  );
}
