import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { profile } from '@/data/portfolio';
import { ExternalLink } from '@/components/ui';

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-9">
      <div className="shell flex flex-col-reverse items-center justify-between gap-4 md:flex-row">
        <p className="text-center text-sm text-muted" suppressHydrationWarning>© {new Date().getFullYear()} {profile.name}. Crafted with Software Developer</p>
        <div className="flex gap-3">
          <ExternalLink className="social" href={profile.github} aria-label="GitHub"><FaGithub /></ExternalLink>
          <ExternalLink className="social" href={profile.linkedin} aria-label="LinkedIn"><FaLinkedinIn /></ExternalLink>
          <a className="social" href={`mailto:${profile.email}`} aria-label="Email"><FiMail /></a>
        </div>
      </div>
    </footer>
  );
}
