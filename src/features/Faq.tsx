"use client";
import { FaWhatsapp } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { faqs, profile } from "@/data/portfolio";
import { ExternalLink, Section } from "@/components/ui";

const columns = [
  faqs.slice(0, Math.ceil(faqs.length / 2)),
  faqs.slice(Math.ceil(faqs.length / 2)),
];

export function Faq() {
  return (
    <Section
      id="faq"
      eyebrow="Answers & Details"
      title="Frequently Asked Questions"
      subtitle="Everything you need to know about my software engineering, Clean Architecture, mobile development, and collaboration process."
    >
      <div className="grid items-start gap-4 md:grid-cols-2">
        {columns.map((column, c) => (
          <div key={c} className="space-y-4">
            {column.map((faq, i) => (
              <details
                key={faq.question}
                data-reveal
                className="card faq"
                open={c === 0 && i === 0}
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 font-medium">
                  {faq.question}
                  <FiPlus
                    className="faq-icon shrink-0 text-primary"
                    size={20}
                  />
                </summary>
                <p className="px-5 pb-5 text-sm text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 md:justify-end">
        <span className="text-muted">Have a question?</span>
        <ExternalLink href={profile.whatsapp} className="btn btn-primary">
          <FaWhatsapp size={18} /> Chat on WhatsApp
        </ExternalLink>
      </div>
    </Section>
  );
}
