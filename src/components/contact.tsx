import Image from 'next/image';
import Link from 'next/link';
import { Aperture, ArrowUp, ArrowUpRight, Download, Github, Linkedin } from 'lucide-react';
import { email, links } from '@/data/portfolio';
import { ContactForm } from './contact-form';
import { CopyEmail } from './copy-email';

export function Contact() {
  return <section id="contact" className="chapter closing" aria-labelledby="contact-title">
    <div className="chapter-line"><span>06 / THE CONNECTION</span></div>
    <div className="closing-title">
      <div className="closing-art" aria-hidden="true"><Image src="/neural-field-small.webp" width="600" height="600" loading="lazy" alt=""/></div>
      <p className="eyebrow">Great things begin with a conversation.</p>
      <h2 id="contact-title">LET’S <br/>BUILD <br/><em>SOMETHING.</em></h2>
    </div>
    <div className="contact-section">
      <div>
        <a className="email-link" href={'mailto:' + email}>{email} <ArrowUpRight size={17}/></a>
        <CopyEmail/>
        <div className="social">
          <a href={links.github!}><Github size={17}/> GitHub</a>
          <a href={links.linkedin!}><Linkedin size={17}/> LinkedIn</a>
          <a href={links.resume!} download><Download size={17}/> Résumé</a>
        </div>
      </div>
      <ContactForm/>
    </div>
  </section>;
}

export function Footer() {
  return <footer className="site-footer"><span><Aperture size={19}/> © {new Date().getFullYear()} Suryansh Singh</span><Link href="/#home" prefetch={false}>Back to top <ArrowUp size={16}/></Link></footer>;
}
