'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from 'react';
import { Aperture, Command, Download, Menu, Search, X } from 'lucide-react';
import { email, links, projects } from '@/data/portfolio';

const sections = [
  ['Work', 'projects'], ['About', 'about'], ['Experience', 'experience'],
  ['Skills', 'skills'], ['Contact', 'contact'],
] as const;

const commands = [
  ...sections.map(([label, id]) => ({ label, href: '#' + id })),
  ...projects.map(project => ({ label: project.name, href: '#project-' + project.theme })),
  { label: 'Ask My Portfolio', href: '#assistant' },
  { label: 'The Playground', href: '#playground' },
  { label: 'Open GitHub', href: links.github },
  { label: 'Open LinkedIn', href: links.linkedin },
  { label: 'View résumé', href: links.resume },
  { label: 'Copy contact email', href: null },
];

function normalizeCommand(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function moveBetweenCommands(event: ReactKeyboardEvent<HTMLUListElement>) {
  const offset = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
  if (!offset) return;
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('a, button')];
  if (!items.length) return;
  event.preventDefault();
  const index = items.indexOf(document.activeElement as HTMLElement);
  items[(index + offset + items.length) % items.length].focus();
}

function magneticMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const link = event.currentTarget;
  const { left, top, width, height } = link.getBoundingClientRect();
  link.style.setProperty('--magnet-x', `${(event.clientX - left - width / 2) * .09}px`);
  link.style.setProperty('--magnet-y', `${(event.clientY - top - height / 2) * .15}px`);
}

function magneticReset(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--magnet-x');
  event.currentTarget.style.removeProperty('--magnet-y');
}

export function Navigation() {
  const [current, setCurrent] = useState('');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState('');
  const [mode, setMode] = useState<'commands' | 'menu'>('commands');
  const dialog = useRef<HTMLDialogElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const open = useCallback((next: 'commands' | 'menu') => {
    setMode(next);
    setQuery('');
    setFeedback('');
    if (!dialog.current?.open) dialog.current?.showModal();
    if (next === 'commands') requestAnimationFrame(() => {
      if (dialog.current?.open) search.current?.focus();
    });
  }, []);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open('commands');
      }
    }

    const landmarks = sections.flatMap(([, id]) => {
      const node = document.getElementById(id);
      return node ? [{ node, id }] : [];
    });
    let frame = 0;
    function update() {
      header.current?.toggleAttribute('data-scrolled', scrollY > 20);
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.current?.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0));
      const active = landmarks
        .filter(({ node }) => node.getBoundingClientRect().top <= innerHeight * .38)
        .sort((a, b) => b.node.getBoundingClientRect().top - a.node.getBoundingClientRect().top)[0];
      setCurrent(active?.id ?? '');
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    document.addEventListener('keydown', shortcut);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    if (window.scrollY > 0) schedule();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', shortcut);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [open]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback('Email address copied.');
    } catch {
      setFeedback(email);
    }
  }

  const searchTerm = normalizeCommand(query);
  const results = commands.filter(command => normalizeCommand(command.label).includes(searchTerm));
  return <>
    <header className="masthead" ref={header}>
      <div className="nav-shell">
        <a className="wordmark" href="#home" aria-label="Suryansh. Portfolio home"><Aperture size={21} aria-hidden="true"/><span>SURYANSH<span className="wordmark-period">.</span></span></a>
        <nav aria-label="Main navigation" className="desktop-nav">
          {sections.map(([label, id]) => <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>{label}</a>)}
        </nav>
        <div className="nav-actions">
          <button className="icon-button command-trigger" onPointerMove={magneticMove} onPointerLeave={magneticReset} onClick={() => open('commands')} aria-label="Open command palette" title="Command palette (Ctrl or Cmd + K)"><Command size={15}/><span>K</span></button>
          <a className="nav-resume" onPointerMove={magneticMove} onPointerLeave={magneticReset} href={links.resume!} download><Download size={15}/> Résumé</a>
          <button className="icon-button menu-trigger" onClick={() => open('menu')} aria-label="Open navigation"><Menu size={21}/></button>
        </div>
      </div>
      <div ref={progress} className="scroll-progress" aria-hidden="true"/>
    </header>
    <dialog className="command-dialog" ref={dialog} aria-labelledby="command-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="dialog-inner">
        <div className="dialog-heading"><h2 id="command-title">{mode === 'commands' ? 'Command palette' : 'Explore the lab'}</h2><button className="icon-button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close navigation"><X size={20}/></button></div>
        {mode === 'commands' ? <>
          <label className="command-search"><Search size={18}/><input ref={search} aria-label="Find a page or action" placeholder="Find a page or action…" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => {
            if (event.key === 'ArrowDown' || (event.key === 'Enter' && results.length === 1)) {
              const first = dialog.current?.querySelector<HTMLElement>('.command-results a, .command-results button');
              if (event.key === 'Enter') first?.click();
              else first?.focus();
            }
          }}/></label>
          <ul className="command-results" onKeyDown={moveBetweenCommands}>{results.map(({ label, href }) => <li key={label}>{href ? <a href={href} onClick={() => dialog.current?.close()}>{label}</a> : <button onClick={copyEmail}>{label}</button>}</li>)}</ul>
          {results.length === 0 && <p>No actions match that search.</p>}
          <p className="command-feedback" role="status">{feedback}</p>
        </> : <nav className="mobile-nav" aria-label="Mobile navigation">
          {sections.map(([label, id]) => <a key={id} href={'#' + id} onClick={() => dialog.current?.close()}>{label}</a>)}
          <a href={links.resume!} download onClick={() => dialog.current?.close()}>Download résumé</a>
          <button onClick={() => open('commands')}>Search the portfolio</button>
        </nav>}
      </div>
    </dialog>
  </>;
}
