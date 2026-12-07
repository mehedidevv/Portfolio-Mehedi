import { FaGithub, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa';
import { FiArrowUpRight, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { navItems, profile } from '@/data/portfolio';
import { ExternalLink } from '@/components/ui';

const socials = [
  { label: 'GitHub', href: profile.github, icon: FaGithub },
  { label: 'LinkedIn', href: profile.linkedin, icon: FaLinkedinIn },
  { label: 'WhatsApp', href: profile.whatsapp, icon: FaWhatsapp },
];

const [first, ...rest] = profile.name.split(' ');
const last = rest.join(' ');

export function Footer() {
  return (
    <footer className="ft">
      <div className="ft-glow" aria-hidden="true" />
      <div className="shell ft-inner">
        <div className="ft-grid">
          <div className="ft-brand">
            <a href="#" className="ft-logo" aria-label="Back to top">
              <span className="ft-mark">{profile.name[0]}</span>
              <span>{profile.name}</span>
            </a>
            <p className="ft-tag">{profile.heroLine}</p>
            <div className="ft-meta">
              <span className="ft-status">
                <span className="ft-dot" aria-hidden="true" />
                Available for new projects
              </span>
              <div className="ft-socials">
                {socials.map(({ label, href, icon: Icon }) => (
                  <ExternalLink key={label} className="social" href={href} aria-label={label}>
                    <Icon />
                  </ExternalLink>
                ))}
                <a className="social" href={`mailto:${profile.email}`} aria-label="Email">
                  <FiMail />
                </a>
              </div>
            </div>
          </div>

          <nav className="ft-col ft-nav" aria-label="Footer">
            <h3 className="ft-head">Navigate</h3>
            <ul>
              {navItems.map((item) => (
                <li key={item.id}>
                  <a className="ft-link" href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col">
            <h3 className="ft-head">Get in touch</h3>
            <ul>
              <li>
                <a className="ft-link" href={`mailto:${profile.email}`}>
                  <FiMail aria-hidden="true" /> {profile.email}
                </a>
              </li>
              <li>
                <a className="ft-link" href={`tel:${profile.phone}`}>
                  <FiPhone aria-hidden="true" /> {profile.phone}
                </a>
              </li>
              <li className="ft-link">
                <FiMapPin aria-hidden="true" /> {profile.location}
              </li>
              <li>
                <ExternalLink className="ft-resume" href={profile.resumeUrl}>
                  View résumé <FiArrowUpRight aria-hidden="true" />
                </ExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <p className="ft-word" aria-hidden="true">
          <span>{first}</span> <span>{last}</span>
        </p>

        <div className="ft-bottom">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <p className="ft-made">Designed &amp; built in Dhaka</p>
        </div>
      </div>
    </footer>
  );
}
