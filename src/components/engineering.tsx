import { Boxes, Network, Route } from 'lucide-react';
import { Flow } from './flow';
import { Skills } from './skills';
import { Playground } from './playground';

const agentSteps = [
  { title: 'User input', body: 'A question arrives with a thread identifier so the application can associate it with an ongoing conversation.', tech: 'Streamlit / Python' },
  { title: 'AI agent', body: 'An agent interprets the question and decides whether it has enough information to answer.', tech: 'LangGraph / LangChain' },
  { title: 'Memory', body: 'A saved checkpoint restores conversation context. The chatbot stores checkpoints in SQLite.', tech: 'LangGraph / SQLite' },
  { title: 'Tool selection', body: 'The chatbot agent can request web search or look for relevant passages in an uploaded PDF.', tech: 'LangChain tools' },
  { title: 'Retrieval', body: 'A retriever passes relevant excerpts into the agent’s context. The chatbot uses FAISS for PDF search and ChurnGuard uses ChromaDB for retention guidance.', tech: 'FAISS / ChromaDB' },
  { title: 'Response', body: 'The agent turns the available context into an answer. Document-source guidance asks the chatbot to name the file it used.', tech: 'Language model' },
];

export function Engineering() {
  return <section className="chapter engineering" id="engineering" aria-labelledby="engineering-title">
    <div className="chapter-line"><span>03 / THE ENGINEERING</span></div>
    <div className="chapter-heading"><h2 id="engineering-title">Beyond the <em>interface.</em></h2><p>See how a question travels through an agent, its memory, and a retrieval tool before it becomes a response.</p></div>
    <div className="lab-panel">
      <div className="panel-title"><h3><Network size={20}/> Anatomy of an AI agent</h3><span className="eyebrow">Interactive system diagram</span></div>
      <Flow steps={agentSteps} label="Representative agentic AI workflow"/>
      <p className="lab-caption">Representative workflow based on the chatbot and ChurnGuard implementations.</p>
    </div>
    <div id="skills" className="lab-subchapter">
      <div className="panel-title"><h3><Boxes size={22}/> Technology constellation</h3></div>
      <Skills/>
    </div>
    <div id="playground" className="lab-subchapter">
      <div className="panel-title"><h3><Route size={22}/> The Playground</h3></div>
      <Playground/>
    </div>
  </section>;
}
