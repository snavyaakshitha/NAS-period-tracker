import { useEffect, useRef, useState } from 'react';

/** Drives gentle, breathing animation. Eases `shown` toward `target` day. Throttled to ~30fps. */
export function useGardenClock(target: number, reduceMotion: boolean) {
  const [state, setState] = useState({ t: 0, shown: target });
  const shownRef = useRef(target);
  const targetRef = useRef(target);
  targetRef.current = target;

  useEffect(() => {
    if (reduceMotion) { shownRef.current = target; setState({ t: 0, shown: target }); return; }
    let raf = 0; let last = 0; const start = Date.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;
      const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      const diff = targetRef.current - shownRef.current;
      // exponential ease: never a harsh cut.
      shownRef.current += Math.abs(diff) < 0.002 ? diff : diff * (1 - Math.exp(-dt * 7));
      setState({ t: (Date.now() - start) / 1000, shown: shownRef.current });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (reduceMotion) setState({ t: 0, shown: target }); }, [target, reduceMotion]);
  return state;
}
