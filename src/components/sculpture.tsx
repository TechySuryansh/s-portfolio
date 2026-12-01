'use client';

import { useEffect, useRef, useState } from 'react';
import { Focus, Pause, Play } from 'lucide-react';
import { preload } from 'react-dom';

const states = ['Intelligence', 'Engineering', 'Creation'];
const posters = ['/neural-field.webp', '/neural-engineering.webp', '/neural-creation.webp'];
const brainSources = '/neural-field-small.webp 600w, /neural-field.webp 1080w';
const brainAvif = '/neural-field-small.avif 600w, /neural-field.avif 1080w';
const imageSizes = '(max-width: 700px) 80vw, (max-width: 1600px) 53vw, 840px';

export function Sculpture() {
  preload('/neural-field.avif', {
    as: 'image', type: 'image/avif', imageSrcSet: brainAvif, imageSizes, fetchPriority: 'high',
  });
  const host = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(false);
  const selection = useRef<number | null>(null);
  const skipped = useRef(false);
  const controls = useRef<{ pause: (value: boolean) => void; skip: () => void; refresh: () => void }>(null);

  useEffect(() => {
    const target = host.current;
    const canvas = target?.querySelector('canvas');
    if (!target || !canvas) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 750px), (pointer: coarse)').matches;
    let active = true;
    let attempted = false;
    let seen = false;
    let interacted = !compact;
    let assemble = false;
    let dispose: (() => void) | undefined;
    let introTimer: number | undefined;
    let startTimer: number | undefined;
    let idleTask: number | undefined;

    function startScene() {
      if (!active || attempted || motion.matches || !seen || !interacted) return;
      attempted = true;
      const context = canvas!.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!context) return;
      import('./neural-scene').then(({ mountNeuralScene }) => {
        if (!active) return;
        const scene = mountNeuralScene(target!, context, selection, setPhase, setReady, motion.matches, assemble && !skipped.current);
        controls.current = scene;
        dispose = scene.dispose;
      }).catch(() => setReady(false));
    }

    function schedule() {
      if (!seen || attempted || motion.matches || !interacted) return;
      clearTimeout(startTimer);
      startTimer = window.setTimeout(() => {
        if ('requestIdleCallback' in window) idleTask = window.requestIdleCallback(startScene, { timeout: 1500 });
        else startScene();
      }, compact ? 120 : 650);
    }

    function updateMotion() {
      setPaused(motion.matches);
      controls.current?.pause(motion.matches);
      if (motion.matches) setIntro(false);
      else schedule();
    }

    function activate() {
      if (interacted) return;
      const rect = target!.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      interacted = true;
      schedule();
    }

    updateMotion();
    motion.addEventListener('change', updateMotion);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen = true;
      observer.disconnect();
      if (!motion.matches && !location.hash) {
        try {
          if (!sessionStorage.getItem('lab-intro')) {
            sessionStorage.setItem('lab-intro', 'seen');
            assemble = !compact;
            setIntro(true);
            introTimer = window.setTimeout(() => setIntro(false), 1150);
          }
        } catch { /* The neural field remains available with storage disabled. */ }
      }
      schedule();
    });
    observer.observe(target);
    const view = target.parentElement;
    if (compact) {
      view?.addEventListener('pointerdown', activate, { passive: true });
      view?.addEventListener('focusin', activate);
      window.addEventListener('scroll', activate, { passive: true });
    }
    return () => {
      active = false;
      observer.disconnect();
      view?.removeEventListener('pointerdown', activate);
      view?.removeEventListener('focusin', activate);
      window.removeEventListener('scroll', activate);
      motion.removeEventListener('change', updateMotion);
      clearTimeout(introTimer);
      clearTimeout(startTimer);
      if (idleTask !== undefined) cancelIdleCallback(idleTask);
      dispose?.();
      controls.current = null;
    };
  }, []);

  function select(index: number) {
    selection.current = index;
    setPhase(index);
    controls.current?.refresh();
  }

  const imageState = ready ? 0 : phase;
  return <div className="sculpture-view" data-ready={ready} data-intro={intro} data-phase={phase}>
    <div className="sculpture-stage" ref={host}>
      <div className="field-orbits" aria-hidden="true"><i/><i/><i/><b/><b/></div>
      <picture>
        {imageState === 0 && <source type="image/avif" srcSet={brainAvif} sizes={imageSizes}/>}
        {/* Native srcSet selects from precompressed assets in the static export. */}
        <img className="field-image" src={posters[imageState]} srcSet={imageState === 0 ? brainSources : undefined} sizes={imageState === 0 ? imageSizes : undefined} width="1080" height="1080" fetchPriority="high" alt=""/>
      </picture>
      <canvas className="field-canvas" aria-hidden="true"/>
      <div className="field-seed" aria-hidden="true"/>
      <div className="field-corner top-left"/><div className="field-corner top-right"/><div className="field-corner bottom-left"/><div className="field-corner bottom-right"/>
      <span className="field-title"><Focus size={14}/> NEURAL FIELD</span>
      <span className="field-index">FIG. 01</span>
      {intro && <button className="skip-intro" onClick={() => { skipped.current = true; setIntro(false); controls.current?.skip(); }}>Skip intro</button>}
    </div>
    <div className="field-controls">
      <div role="group" aria-label="Neural sculpture state">
        {states.map((label, index) => <button key={label} aria-pressed={phase === index} onClick={() => select(index)}><i/>{label}</button>)}
      </div>
      {ready && <button className="icon-button" aria-label={paused ? 'Play neural animation' : 'Pause neural animation'} onClick={() => { controls.current?.pause(!paused); setPaused(!paused); }}>{paused ? <Play size={15}/> : <Pause size={15}/>}</button>}
    </div>
  </div>;
}
