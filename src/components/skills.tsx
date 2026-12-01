'use client';

import { useState } from 'react';
import { ArrowUpRight, Binary, Braces, Database, GitBranch, Layers3, Network, Server, Terminal } from 'lucide-react';
import { projects, skillGroups } from '@/data/portfolio';

const [programming, frontend, backend, ai, databases, tools] = skillGroups;
const clusters = [
  ['Programming Languages', programming[1], Braces],
  ['Frontend Engineering', frontend[1], Layers3],
  ['Backend Engineering', backend[1], Server],
  ['Artificial Intelligence', ai[1].slice(1, 4), Network],
  ['Machine Learning', [ai[1][0], ...ai[1].slice(4)], Binary],
  ['Databases', databases[1], Database],
  ['Development Tools', tools[1], GitBranch],
] as const;

const skillNotes: Record<string, string> = {
  Python: 'Build prediction pipelines, API logic, and agent workflows.',
  Java: 'Practice object-oriented programming and data structures.',
  JavaScript: 'Implement interactions in web interfaces.',
  TypeScript: 'Catch mismatched data shapes and component props during development.',
  SQL: 'Practice querying and organizing relational data.',
  HTML: 'Structure web content and form controls.',
  CSS: 'Style responsive layouts and interaction states.',
  React: 'Build reusable interfaces for forms and employee portal modules.',
  'Redux Toolkit': 'Manage shared state and asynchronous API requests in the employee portal.',
  'Tailwind CSS': 'Style responsive React interfaces, including the employee portal.',
  'Node.js': 'Explore running application logic in the JavaScript server runtime.',
  'Express.js': 'Explore request routing and API design.',
  'Prisma ORM': 'Explore type-safe access to relational data in TypeScript.',
  LangChain: 'Connect model calls and tools, including retrieval components.',
  LangGraph: 'Coordinate agent steps and checkpoint conversation state.',
  LLMs: 'Generate contextual answers and retention guidance through agent workflows.',
  'Machine Learning': 'Build and evaluate prediction models for structured data.',
  Pandas: 'Prepare and inspect tabular data for prediction workflows.',
  Matplotlib: 'Plot data and investigate model behavior.',
  MongoDB: 'Explore document-based storage.',
  MySQL: 'Explore relational schemas and queries.',
  Git: 'Track changes and manage project history.',
  GitHub: 'Host projects and share implementation details.',
  Figma: 'Explore interface layouts and design ideas.',
  n8n: 'Explore workflows that connect tools and services.',
  'OAuth 2.0': 'Study delegated access in application integrations.',
};

export function Skills() {
  const [cluster, setCluster] = useState(0);
  const [skill, setSkill] = useState<string>('Python');
  const related = projects.filter(project => project.tags.includes(skill) || (skill === 'Machine Learning' && project.theme !== 'chat'));
  return <div className="constellation">
    <div className="constellation-map" role="group" aria-label="Technology categories">
      <svg viewBox="0 0 500 350" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="250" cy="173" rx="203" ry="120"/><ellipse cx="250" cy="173" rx="150" ry="106"/>
        {[[250, 30], [415, 68], [410, 239], [317, 310], [159, 304], [62, 216], [95, 70]].map(([x,y], index) => <line key={index} x1="250" y1="173" x2={x} y2={y} data-active={cluster === index}/>)}
      </svg>
      <span className="constellation-center" aria-hidden="true"><Terminal size={29}/></span>
      {clusters.map(([label, items, Icon], index) => <button key={label} className={'cluster cluster-' + index} aria-pressed={cluster === index} onClick={() => { setCluster(index); setSkill(items[0]); }}><Icon size={17}/>{label}</button>)}
    </div>
    <div className="constellation-info">
      <p className="eyebrow">{clusters[cluster][0]}</p>
      <div className="skill-buttons" role="group" aria-label="Choose a technology">
        {clusters[cluster][1].map(item => <button key={item} aria-pressed={skill === item} onClick={() => setSkill(item)}>{item}</button>)}
      </div>
      <div className="skill-readout" aria-live="polite">
        <h4>{skill}</h4><p>{skillNotes[skill]}</p>
        {related.map(project => <a href={'#project-' + project.theme} className="resource-link" key={project.name}>{project.name} <ArrowUpRight size={14}/></a>)}
        {['Redux Toolkit', 'Tailwind CSS', 'React'].includes(skill) && <a className="resource-link" href="#experience">Alphavima employee portal <ArrowUpRight size={14}/></a>}
      </div>
    </div>
  </div>;
}
