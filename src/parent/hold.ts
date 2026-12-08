/** Удержание без React: сработает, только если не отпустить за `ms`. */
export interface Hold {
  start(): void;
  cancel(): void;
}

export const HOLD_MS = 3000;

export function createHold(ms: number, onDone: () => void): Hold {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  return {
    start() {
      cancel();
      timer = setTimeout(() => {
        timer = null;
        onDone();
      }, ms);
    },
    cancel,
  };
}
