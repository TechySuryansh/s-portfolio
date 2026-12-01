'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, MessageSquare, Send } from 'lucide-react';
import { education, email, links, projects } from '@/data/portfolio';

const topics = [
  { label: 'Projects', question: 'What projects has Suryansh built?', terms: /\b(projects?|work|build|built|portfolio|demos?)\b/, answer: projects.map(project => project.name).join(', ') + '. Each project has a workflow, case study, and source link in the exhibition.', href: '#projects', action: 'Explore the projects' },
  { label: 'Experience', question: 'What internship experience does he have?', terms: /\b(experience|alphavima|frontend|redux|employee|interned)\b/, answer: 'Suryansh interned remotely at Alphavima Technologies from May to July 2025. He developed expense, performance, and leave management modules using React, Tailwind CSS, and Redux Toolkit, and collaborated on API integration and testing.', href: '#experience', action: 'Read about the internship' },
  { label: 'AI stack', question: 'Which AI technologies does he use?', terms: /\b(ai|models|tools|technolog\w*|skills|stack|python|agent\w*|ml)\b/, answer: 'His projects use Python, scikit-learn, LangChain, and LangGraph. ChurnGuard uses ChromaDB for strategy retrieval. The chatbot repository uses FAISS for PDF search and SQLite for conversation checkpoints.', href: '#skills', action: 'Explore the technology constellation' },
  { label: 'Internships', question: 'What makes him suitable for an internship?', terms: /\b(internships?|suitable|available|availability|hiring|recruit\w*)\b/, answer: 'Suryansh is seeking AI/ML or software engineering internships. He has frontend internship experience with an employee portal and has built projects that pair prediction models and agents with practical interfaces.', href: '#experience', action: 'See previous experience' },
  { label: 'Contact', question: 'How can I contact him?', terms: /\b(email|contact|reach|linkedin|collaborat\w*)\b/, answer: 'You can reach Suryansh at ' + email + '.', href: 'mailto:' + email, action: 'Open an email draft' },
  { label: 'Résumé', question: 'Where can I download his résumé?', terms: /\b(résumé|resume|cv|download)\b/iu, answer: 'Suryansh’s résumé includes his projects, internship, education, and achievements.', href: links.resume!, action: 'Download the résumé' },
  { label: 'Education', question: 'Where does he study?', terms: /\b(stud\w*|degree|education|university|college|cgpa)\b/, answer: `${education[0].degree} at ${education[0].school}, ${education[0].dates}. The résumé reports ${education[0].result}.`, href: '#education', action: 'See academic details' },
];

function matchAnswer(question: string) {
  const normalized = question.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const project = projects.find(project => normalized.includes(project.name.toLowerCase()) || normalized.includes(project.theme === 'mental' ? 'mental health' : project.theme === 'chat' ? 'chatbot' : 'churnguard'));
  if (project) return { answer: project.description, href: '#project-' + project.theme, action: 'Explore ' + project.name };
  return [...topics].reverse().find(topic => topic.terms.test(normalized));
}

export function PortfolioAssistant() {
  const [input, setInput] = useState('');
  const [question, setQuestion] = useState('');
  const response = question ? topics.find(topic => topic.question === question) ?? matchAnswer(question) : undefined;

  function ask(event: FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    setQuestion(input.trim());
    setInput('');
  }

  return <section id="assistant" className="assistant" aria-labelledby="assistant-title">
    <details>
      <summary><span className="assistant-icon"><MessageSquare size={22}/></span><span><strong id="assistant-title">Ask My Portfolio</strong><small>Find quick answers about my projects, experience, and résumé.</small></span></summary>
      <div className="assistant-content">
        <p className="assistant-note">Local knowledge assistant. It matches questions to verified portfolio topics and doesn’t generate new answers.</p>
        <div className="assistant-suggestions" role="group" aria-label="Suggested questions">{topics.map(topic => <button key={topic.label} onClick={() => setQuestion(topic.question)}>{topic.label}</button>)}</div>
        <div className="assistant-response" role="log" aria-live="polite" aria-atomic="true">{question && <>
          <p className="assistant-question">{question}</p>
          <p>{response?.answer ?? 'I couldn’t match that question to a portfolio topic. Try asking about a project by name, experience, skills, education, or contact details.'}</p>
          {response && <a className="resource-link" href={response.href} download={response.href === links.resume || undefined}>{response.action} <ArrowUpRight size={15}/></a>}
        </>}</div>
        <form className="assistant-form" onSubmit={ask}>
          <label className="sr-only" htmlFor="assistant-question">Your portfolio question</label>
          <input id="assistant-question" value={input} onChange={event => setInput(event.target.value)} maxLength={200} placeholder="Ask about my projects…" required/>
          <button className="button primary" type="submit"><Send size={15}/> Ask</button>
        </form>
      </div>
    </details>
  </section>;
}
