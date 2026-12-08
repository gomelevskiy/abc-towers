import { useCallback, useEffect, useRef, useState } from 'react';

/** Короткая анимация-вспышка. n растёт при каждом запуске: элемент с key={n} перемонтируется, и анимация идёт заново. */
export interface Flash<T> {
  value: T;
  n: number;
}

/** Вспышка, которая сама гаснет через ms. Возвращает текущую вспышку (или null) и функцию запуска. */
export function useFlash<T>(ms: number): [Flash<T> | null, (value: T) => void] {
  const [flash, setFlash] = useState<Flash<T> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fire = useCallback(
    (value: T) => {
      setFlash((prev) => ({ value, n: (prev?.n ?? 0) + 1 }));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFlash(null), ms);
    },
    [ms],
  );
  return [flash, fire];
}
