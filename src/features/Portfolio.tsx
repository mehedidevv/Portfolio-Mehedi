'use client';
import { useReveal } from '@/hooks/useReveal';
import { Navbar } from './Navbar';
import { Hero } from './Hero';
import { Skills } from './Skills';
import { Education, Experience } from './Journey';
import { Projects } from './Projects';
import { Blog } from './Blog';
import { Faq } from './Faq';
import { Contact } from './contact/Contact';
import { Footer } from './Footer';

export function Portfolio() {
  useReveal();
  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <Skills />
        <Experience />
        <Education />
        <Projects />
        <Blog />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
