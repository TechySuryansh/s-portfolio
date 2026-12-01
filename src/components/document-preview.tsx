'use client';

import { useState } from 'react';
import { Braces } from 'lucide-react';

const examples = [
  {
    title: 'Employee portal',
    question: 'Which employee portal modules did Suryansh develop?',
    passage: 'Developed Employee Portal modules for expense, performance, and leave management using React.js and Tailwind CSS.',
  },
  {
    title: 'ChurnGuard',
    question: 'What does ChurnGuard combine with churn prediction?',
    passage: 'Customer churn analytics with profiling, ML visualizations, Scikit-Learn predictions, and an agentic RAG workflow using LangGraph and ChromaDB.',
  },
  {
    title: 'Education',
    question: 'What degree is Suryansh pursuing?',
    passage: 'B.Tech in Artificial Intelligence | 2024-2028 | CGPA: 8.0/10',
  },
];

export function DocumentPreview() {
  const [active, setActive] = useState(0);
  const example = examples[active];
  return <figure className="exhibit-frame chat-transcript">
    <div className="frame-bar"><span><i/><i/><i/></span><span>Illustrative document search</span><Braces size={14}/></div>
    <div className="transcript-content">
      <div className="transcript-prompts" role="group" aria-label="Choose a sample document question">
        {examples.map(({ title }, index) => <button key={title} aria-pressed={index === active} onClick={() => setActive(index)}>{title}</button>)}
      </div>
      <div className="transcript-messages" aria-live="polite">
        <div className="transcript-question"><span className="eyebrow">Question</span><p>{example.question}</p></div>
        <div className="transcript-answer"><span className="eyebrow">Résumé excerpt</span><blockquote>{example.passage}</blockquote><a href="/resume.pdf">Source · résumé PDF</a></div>
      </div>
    </div>
  </figure>;
}
