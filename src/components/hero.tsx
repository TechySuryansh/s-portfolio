import { ArrowDown, ArrowUpRight, Download, ScanLine } from 'lucide-react';
import { links } from '@/data/portfolio';
import { Sculpture } from './sculpture';

export function Hero() {
  return <section className="hero" aria-labelledby="intro-title">
    <div className="hero-main">
      <div className="hero-copy">
        <p className="eyebrow hero-label"><span/> THE INTELLIGENCE LAB</p>
        <h1 id="intro-title">SURYANSH <br/><em>SINGH<span>.</span></em></h1>
        <p className="hero-identity">AI Engineer. <b>Software Developer.</b> Curious Human.</p>
        <h2>I build intelligence into experiences.</h2>
        <p className="hero-description">Building intelligent applications, agentic AI systems, and digital experiences where engineering meets imagination.</p>
        <div className="hero-actions">
          <a className="button primary" href="#projects">Explore My Work <ArrowUpRight size={17}/></a>
          <a className="button secondary" href={links.resume!} download><Download size={16}/> Download Résumé</a>
        </div>
        <p className="availability"><i/> Open to AI/ML &amp; software engineering internships</p>
      </div>
      <Sculpture/>
    </div>
    <div className="hero-rail">
      <a href="#about"><ArrowDown size={15}/> Scroll to explore</a>
      <span>Where curiosity becomes intelligence.</span>
      <span><ScanLine size={15}/> Interactive neural field</span>
    </div>
  </section>;
}
