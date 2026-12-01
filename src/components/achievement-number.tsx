'use client';
import { useEffect, useRef } from 'react';

export function AchievementNumber({ value }: { value: number }) {
  const element = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = element.current;
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let start: number | undefined;
      function animate(now: number) {
        start ??= now;
        const t = Math.min(1, (now - start) / 650);
        node!.textContent = String(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }, { threshold: .55 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);

  return <><span className="sr-only">{value}</span><span aria-hidden="true" ref={element}>{value}</span></>;
}
