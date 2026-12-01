'use client';

import { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';

export type FlowStep = { title: string; body: string; tech: string };

export function Flow({ steps, label }: { steps: FlowStep[]; label: string }) {
  const [selected, setSelected] = useState(0);
  const step = steps[selected];
  return <div className="flow">
    <ol className="flow-nodes" aria-label={label} style={{ '--nodes': steps.length } as React.CSSProperties}>
      {steps.map(({ title }, index) => <li key={title} data-selected={selected === index}>
        <button type="button" onClick={() => setSelected(index)} onFocus={() => setSelected(index)} onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index); }} aria-pressed={selected === index}>
          <span>0{index + 1}</span>{title}
        </button>
        {index < steps.length - 1 && <span className="flow-link" aria-hidden="true"><ChevronRight size={13}/></span>}
      </li>)}
    </ol>
    <div className="flow-readout" aria-live="polite" aria-atomic="true">
      <ArrowRight aria-hidden="true" size={21}/>
      <div><strong>{step.title}</strong><p>{step.body}</p></div>
      <span className="stack">{step.tech}</span>
    </div>
  </div>;
}
