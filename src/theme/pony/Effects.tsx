/** Лучи звезды: чередование дальних и ближних вершин вокруг центра (50, 50). */
function starPoints(rays: number, outer: number, inner: number): string {
  return Array.from({ length: rays * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / rays - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Мультяшная звёздочка удара — вместо звука «бум» (§3.2). */
export function ImpactStar({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <polygon points={starPoints(8, 46, 22)} fill="#fde047" stroke="#f97316" strokeWidth={4} strokeLinejoin="round" />
      <polygon points={starPoints(8, 24, 12)} fill="#fff" />
    </g>
  );
}

/** Облачко «пуф» над концом дорожки — дорожка кончилась раньше замка (§3.3). */
export function Puff({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <path
        d="M58 34 C 52 34 50 27 55 24 C 54 17 62 13 67 17 C 70 9 82 9 84 17 C 91 16 95 24 90 29 C 92 33 89 36 85 35 Z"
        fill="#f8fafc"
        stroke="#94a3b8"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path d="M62 22 C 64 19 67 18 70 19" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M52 38 l -6 4 M56 42 l -4 6" stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}
