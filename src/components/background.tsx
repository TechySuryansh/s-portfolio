import { ArrowUpRight, GraduationCap, Trophy, UsersRound } from 'lucide-react';
import { education, links } from '@/data/portfolio';
import { AchievementNumber } from './achievement-number';

export function Background() {
  return <section id="about" className="chapter about" aria-labelledby="about-title">
    <div className="chapter-line"><span>01 / THE MIND</span></div>
    <div className="about-layout">
      <h2 id="about-title">More than code. <br/><em>A mind that never stops asking why.</em></h2>
      <div className="about-copy">
        <p>I’m Suryansh, an Artificial Intelligence undergraduate at Newton School of Technology, Rishihood University.</p>
        <p>I’m interested in what happens between a model and the person using it. Lately that has meant exploring agentic AI, building practical applications, and working through the software engineering problems that come with making them usable.</p>
        <a className="resource-link" href="#experience">Explore my experience <ArrowUpRight size={16}/></a>
      </div>
    </div>
  </section>;
}

export function Achievements() {
  return <section id="achievements" className="chapter human" aria-labelledby="human-title">
    <div className="chapter-line"><span>05 / THE HUMAN</span></div>
    <div className="chapter-heading"><h2 id="human-title">Outside the <em>build.</em></h2><p>Problem-solving, teamwork, and the work of getting better at both.</p></div>
    <div className="achievement-grid">
      <a className="achievement-leetcode" href={links.leetcode!} target="_blank" rel="noreferrer">
        <span className="eyebrow">LeetCode <ArrowUpRight size={17}/></span>
        <div><strong><AchievementNumber value={350}/><em>+</em></strong><p>Problems solved</p></div>
        <div><strong><AchievementNumber value={1500}/><em>+</em></strong><p>LeetCode rating</p></div>
      </a>
      <div className="achievement-note"><Trophy size={23}/><h3>Smart India Hackathon</h3><p>Participant</p></div>
      <div className="achievement-note cricket"><UsersRound size={23}/><h3>District-level cricket</h3><p>Team representative</p></div>
      <div className="credentials" id="education"><p className="eyebrow"><GraduationCap size={19}/> Education</p>
        <dl>{education.map(({ school, degree, dates, result }) => <div key={degree}>
          <dt>{degree}<span>{school}</span></dt><dd>{result}<span>{dates}</span></dd>
        </div>)}</dl>
      </div>
    </div>
  </section>;
}
