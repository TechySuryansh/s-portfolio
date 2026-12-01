import { Navigation } from '@/components/navigation';
import { Hero } from '@/components/hero';
import { Experience, Projects } from '@/components/work';
import { Achievements, Background } from '@/components/background';
import { Engineering } from '@/components/engineering';
import { PortfolioAssistant } from '@/components/portfolio-assistant';
import { Contact, Footer } from '@/components/contact';

export default function Home() {
  return <div className="container site" id="home">
    <Navigation/>
    <main id="main" tabIndex={-1}>
      <Hero/>
      <Background/>
      <Projects/>
      <Engineering/>
      <Experience/>
      <Achievements/>
      <PortfolioAssistant/>
      <Contact/>
    </main>
    <Footer/>
  </div>;
}
