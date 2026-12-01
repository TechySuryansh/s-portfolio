'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const columns = 12;
const rows = 8;
const start = 25;
const goal = 70;
const original = [4, 16, 28, 40, 52, 64, 56, 68, 80, 30, 31, 32, 33, 46, 58];
const grid = Array.from({ length: columns * rows }, (_, index) => index);

function adjacent(cell: number) {
  const x = cell % columns;
  return [cell - columns, cell + columns, x > 0 ? cell - 1 : -1, x < columns - 1 ? cell + 1 : -1]
    .filter(index => index >= 0 && index < grid.length);
}

function estimate(cell: number) {
  return Math.abs(cell % columns - goal % columns) + Math.abs(Math.floor(cell / columns) - Math.floor(goal / columns));
}

function search(walls: Set<number>, heuristic: boolean) {
  const frontier = [start];
  const cost = new Map([[start, 0]]);
  const previous = new Map<number, number>();
  const explored: number[] = [];
  while (frontier.length) {
    frontier.sort((a, b) => cost.get(a)! - cost.get(b)! + (heuristic ? estimate(a) - estimate(b) : 0));
    const cell = frontier.shift()!;
    explored.push(cell);
    if (cell === goal) {
      const path = [goal];
      while (path.at(-1) !== start) path.push(previous.get(path.at(-1)!)!);
      return { explored, path: path.reverse() };
    }
    for (const next of adjacent(cell)) {
      const nextCost = cost.get(cell)! + 1;
      if (walls.has(next) || nextCost >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, nextCost);
      previous.set(next, cell);
      if (!frontier.includes(next)) frontier.push(next);
    }
  }
  return { explored, path: [] };
}

export function Playground() {
  const [walls, setWalls] = useState(new Set(original));
  const [algorithm, setAlgorithm] = useState('astar');
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState<ReturnType<typeof search> | null>(null);
  const [step, setStep] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!run || step >= run.explored.length) return;
    const timer = window.setTimeout(() => setStep(value => value + 1), 20);
    return () => clearTimeout(timer);
  }, [run, step]);

  const complete = !!run && step >= run.explored.length;
  const path = new Set(complete ? run.path : []);
  const explored = new Set(run?.explored.slice(0, step));
  function toggle(cell: number) {
    if (cell === start || cell === goal) return;
    setRun(null);
    setWalls(current => {
      const next = new Set(current);
      if (next.has(cell)) next.delete(cell);
      else next.add(cell);
      return next;
    });
  }
  function navigate(event: KeyboardEvent, cell: number) {
    const offsets: Record<string, number> = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = cell + offset;
    if (!adjacent(cell).includes(next)) return;
    setSelected(next);
    board.current?.querySelector<HTMLElement>('[data-cell="' + next + '"]')?.focus();
  }

  return <div className="playground-layout">
    <div className="playground-copy">
      <h4>Find a route.</h4><p>Click a cell to place or remove a wall. Run both algorithms on the same grid to compare how many cells each one visits.</p>
      <label htmlFor="algorithm">Search algorithm</label>
      <select id="algorithm" value={algorithm} onChange={event => { setAlgorithm(event.target.value); setRun(null); }}><option value="astar">A* search</option><option value="dijkstra">Dijkstra’s algorithm</option></select>
      <p className="algorithm-note">{algorithm === 'astar' ? 'A* uses Manhattan distance to prioritize cells nearer the goal.' : 'Dijkstra explores by distance from the start. Each move on this grid has equal cost.'}</p>
      <div className="playground-actions">
        <button className="button primary" onClick={() => {
          const result = search(walls, algorithm === 'astar');
          setStep(matchMedia('(prefers-reduced-motion: reduce)').matches ? result.explored.length : 0);
          setRun(result);
        }}><Play size={16}/> Run search</button>
        <button className="button secondary" onClick={() => { setWalls(new Set(original)); setRun(null); }}><RotateCcw size={16}/> Reset</button>
      </div>
      <p className="search-result" role="status">{complete ? (run.path.length ? `${run.path.length - 1} moves · ${run.explored.length} cells visited` : `No route found · ${run.explored.length} cells visited`) : run ? 'Searching…' : 'Ready to search.'}</p>
    </div>
    <div>
      <p className="sr-only" id="grid-help">Use the arrow keys to move and Enter or Space to edit a wall.</p>
      <div className="path-grid" ref={board} role="group" aria-label="Editable pathfinding grid" aria-describedby="grid-help">
        {grid.map(cell => {
          const state = cell === start ? 'start' : cell === goal ? 'goal' : walls.has(cell) ? 'wall' : path.has(cell) ? 'path' : explored.has(cell) ? 'visited' : 'open';
          return <button key={cell} data-cell={cell} data-state={state} tabIndex={selected === cell ? 0 : -1} onKeyDown={event => navigate(event, cell)} onFocus={() => setSelected(cell)} onClick={() => toggle(cell)} aria-disabled={cell === start || cell === goal} aria-pressed={state === 'wall'} aria-label={`Row ${Math.floor(cell / columns) + 1}, column ${cell % columns + 1}: ${state}`}>{state === 'start' ? 'S' : state === 'goal' ? 'G' : ''}</button>;
        })}
      </div>
      <ul className="path-legend" aria-label="Map legend">{['Start', 'Goal', 'Wall', 'Visited', 'Path'].map(label => <li key={label}><i data-state={label.toLowerCase()}/>{label}</li>)}</ul>
    </div>
  </div>;
}
