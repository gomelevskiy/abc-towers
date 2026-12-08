import { createContext, useCallback, useEffect, useRef } from 'react';

type Jingle = 'level' | 'game';
const NOTES: Record<Jingle, readonly number[]> = {
  level: [523.25, 659.25, 783.99, 1046.5],
  game: [587.33, 739.99, 880],
};

export const JingleContext = createContext<(kind: Jingle) => void>(() => {});

export function useJingles(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);

  // Unlock browser audio from a user gesture before asynchronous victory animations.
  useEffect(() => {
    if (!enabled || typeof AudioContext === 'undefined') return;
    function unlock() {
      try {
        audio.current ??= new AudioContext();
        if (audio.current.state !== 'running') void audio.current.resume().catch(() => {});
      } catch {
        // Browsers can disable audio independently of the game.
      }
    }
    document.addEventListener('click', unlock, true);
    document.addEventListener('keydown', unlock, true);
    return () => {
      document.removeEventListener('click', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      const context = audio.current;
      audio.current = null;
      if (context) void context.close().catch(() => {});
    };
  }, [enabled]);

  return useCallback((kind: Jingle) => {
    const context = audio.current;
    if (!enabled || context?.state !== 'running') return;
    const now = context.currentTime;
    NOTES[kind].forEach((frequency, i) => {
      const start = now + i * 0.105;
      const end = start + 0.23;
      const note = context.createOscillator();
      const volume = context.createGain();
      note.type = 'sine';
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.001, start);
      volume.gain.exponentialRampToValueAtTime(0.065, start + 0.018);
      volume.gain.exponentialRampToValueAtTime(0.001, end);
      note.connect(volume).connect(context.destination);
      note.start(start);
      note.stop(end);
      note.onended = () => { note.disconnect(); volume.disconnect(); };
    });
  }, [enabled]);
}
