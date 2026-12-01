import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, ClipboardList, Github, Images, Workflow } from 'lucide-react';
import { projects } from '@/data/portfolio';
import { Flow, type FlowStep } from './flow';
import { DocumentPreview } from './document-preview';
import { ResourceLink } from './ui';

const exhibits = [
  {
    theme: 'Predictive intelligence', image: '/churnguard-ui.webp', original: '/churnguard-ui.png', width: 1280, height: 865,
    alt: 'ChurnGuard prediction results for a sample customer, showing a 26.8% model estimate.',
    caption: 'ChurnGuard AI · Sample prediction screen',
    problem: 'A customer churn score identifies risk. The next decision is what to do with it.',
    approach: 'A scikit-learn model estimates risk. LangGraph uses the customer context to retrieve guidance from ChromaDB and turn it into an actionable retention plan. Keeping the two stages separate preserves the original risk estimate during follow-up questions.',
    tech: ['Streamlit', 'Scikit-Learn', 'ChromaDB', 'LangGraph'],
    explanations: [
      'Enter contract, tenure, and billing details for a sample customer.',
      'The classifier estimates churn risk independently of the language model.',
      'Retrieve relevant retention guidance using the profile and risk context.',
      'Generate a plan, ask follow-up questions, or export the plan as a PDF.',
    ],
  },
  {
    theme: 'Human-centered intelligence', image: '/mental-assessment.webp', width: 1250, height: 810,
    alt: 'The Lifestyle step of the Mental Health Tracker assessment, with sliders for sleep, activity, and study time.',
    caption: 'Mental Health Tracker · Live assessment interface',
    problem: 'Explore how student habits can serve as inputs to a prediction model through a usable assessment.',
    approach: 'A React questionnaire sends assessment fields to a Python prediction API. The model returns an estimated score for each submission. The API processes one assessment at a time and keeps no score history.',
    tech: ['React', 'TypeScript', 'Python / Pandas', 'Prediction API'],
    explanations: [
      'The assessment asks about sleep, activity, study, social-media use, and stress.',
      'The interface structures the questionnaire answers for the prediction request.',
      'The Python API passes the input features into the prediction model.',
      'The interface presents the returned estimate for educational exploration.',
    ],
  },
  {
    theme: 'Conversational intelligence', image: '', width: 1250, height: 810,
    alt: 'Conversational AI Chatbot project interface.',
    caption: 'Conversational AI Chatbot · Hosted interface',
    problem: 'A follow-up should be able to use earlier messages and search an uploaded document for relevant context.',
    approach: 'The current repository uses LangGraph and SQLite checkpoints to persist threads. The agent can select web search or search PDF passages with FAISS. Source instructions ask it to identify the document filename. Features available in the hosted demo can vary from the repository.',
    tech: ['Python', 'LangGraph / SQLite', 'Web search / FAISS', 'LangChain'],
    explanations: [
      'The user asks a new question or follows up in an existing thread.',
      'LangGraph restores thread context from SQLite checkpoints.',
      'The agent can use web search or retrieve relevant PDF passages with FAISS.',
      'The agent generates a contextual answer and can identify the source document.',
    ],
  },
];

export function Projects() {
  return <section className="chapter work" id="projects" aria-labelledby="work-title">
    <div className="chapter-line"><span>02 / THE WORK</span></div>
    <div className="chapter-heading">
      <h2 id="work-title">Selected <em>work.</em></h2>
      <p>Three applications that turn models, data, and tools into something you can use.</p>
    </div>
    <div className="exhibits">{projects.map((project, index) => {
      const exhibit = exhibits[index];
      const steps: FlowStep[] = project.workflow.map((title, step) => ({ title, body: exhibit.explanations[step], tech: exhibit.tech[step] }));
      return <article className={'exhibit ' + project.theme} id={'project-' + project.theme} key={project.name}>
        <div className="exhibit-header">
          <p className="eyebrow"><span>{project.number}</span> / {exhibit.theme}</p>
          <div className="project-links"><ResourceLink href={project.demo}>Live demo <ArrowUpRight size={16}/></ResourceLink><ResourceLink href={project.github}><Github size={16}/> GitHub</ResourceLink></div>
        </div>
        <div className="exhibit-grid">
          <div className="exhibit-copy">
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            {project.theme === 'mental' && <p className="project-note">Educational wellness prototype. For learning purposes only.</p>}
            <ul className="tags" aria-label="Technology stack">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            <details className="project-case">
              <summary><BookOpen size={16}/> Read the case study</summary>
              <div><h4>Problem</h4><p>{exhibit.problem}</p><h4>Engineering approach</h4><p>{exhibit.approach}</p><p>{project.tryIt}</p>
              {project.caseStudy && <Link href={project.caseStudy} prefetch={false}>Full case study and model evaluation <ArrowUpRight size={15}/></Link>}</div>
            </details>
          </div>
          {exhibit.image ? <figure className="exhibit-frame">
            <div className="frame-bar"><span><i/><i/><i/></span><span>{exhibit.caption}</span><Images size={14}/></div>
            <a href={exhibit.original ?? exhibit.image} aria-label={'Enlarge ' + project.name + ' screenshot'}>
              <Image src={exhibit.image} width={exhibit.width} height={exhibit.height} loading="lazy" decoding="async" alt={exhibit.alt}/>
            </a>
          </figure> : <DocumentPreview/>}
        </div>
        <div className="exhibit-flow"><p className="eyebrow"><Workflow size={16}/> Explore the workflow</p><Flow label={project.name + ' architecture'} steps={steps}/></div>
      </article>;
    })}</div>
  </section>;
}

const contributions = [
  { name: 'Expense management', description: 'Built responsive screens for employee expense workflows.', icon: ClipboardList },
  { name: 'Performance reviews', description: 'Implemented interfaces for employee performance management.', icon: ChartNoAxesCombined },
  { name: 'Leave management', description: 'Displayed leave balances and request status together, with separate Redux Toolkit requests and error handling.', icon: Workflow },
];

export function Experience() {
  return <section className="chapter experience" id="experience" aria-labelledby="experience-title">
    <div className="chapter-line"><span>04 / THE JOURNEY</span></div>
    <div className="chapter-heading"><h2 id="experience-title">Built in <em>practice.</em></h2></div>
    <div className="timeline">
      <div className="timeline-date"><p className="eyebrow">May – July 2025</p><p>Remote · Internship</p></div>
      <div className="timeline-body">
        <h3>Frontend Developer Intern</h3><p className="employer">Alphavima Technologies</p>
        <p>I built employee portal modules in React and Tailwind CSS, managed application state with Redux Toolkit, and collaborated on API integration and testing.</p>
        <ul className="contributions">{contributions.map(({ name, description, icon: Icon }) => <li key={name}><Icon size={20}/><h4>{name}</h4><p>{description}</p></li>)}</ul>
        <p className="timeline-lesson">Working with independent API calls made loading and error states part of the interface design, especially when a leave balance and its request history arrived at different times.</p>
        <ul className="tags" aria-label="Internship technologies">{['React', 'Tailwind CSS', 'Redux Toolkit', 'API integration'].map(tag => <li key={tag}>{tag}</li>)}</ul>
      </div>
    </div>
  </section>;
}
