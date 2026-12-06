import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter-tight/wght.css";
import "@fontsource-variable/google-sans-flex/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";
import { profile, siteUrl } from "@/data/portfolio";

const title = `${profile.name} | Flutter & Software Developer in Dhaka`;
const description =
  "Mehedi Hasan is a software developer in Dhaka, Bangladesh building production Flutter apps, Spring Boot backends and Linux infrastructure. See shipped apps, experience and contact details.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  keywords: [
    "Mehedi Hasan",
    "Mehedi Hasan portfolio",
    "Mehedi Hasan developer",
    "Flutter developer Bangladesh",
    "Flutter developer Dhaka",
    "Software developer Dhaka",
    "Mobile app developer",
    "Spring Boot",
    "Linux",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title,
    description,
    images: [{ url: "/images/profile.webp", alt: profile.name }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/images/profile.webp"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0a0a0b" };

// tells search engines who this site is about
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl,
  image: `${siteUrl}/images/profile.webp`,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: ["Flutter", "Dart", "Kotlin", "Spring Boot", "Firebase", "Docker", "Linux"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {children}
      </body>
    </html>
  );
}
