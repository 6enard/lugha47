import { useEffect, useState } from 'react';

interface ConfettiProps {
  /** True while the burst should be on screen. */
  active: boolean;
  pieceCount?: number;
}

const COLORS = ['#4aa04a', '#3b6ea5', '#e8b23a', '#d9632b', '#b5533c', '#4a7a8c'];

interface Piece {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  drift: number;
  rotate: number;
}

// Full-screen confetti burst for celebrations, e.g. earning three stars.
export function Confetti({ active, pieceCount = 80 }: ConfettiProps) {
  const [pieces] = useState<Piece[]>(() =>
    Array.from({ length: pieceCount }, (_, i) => ({
      left: (i * 61) % 100,
      delay: ((i * 37) % 20) / 10,
      duration: 2.4 + ((i * 13) % 15) / 10,
      size: 7 + ((i * 7) % 8),
      color: COLORS[i % COLORS.length],
      drift: (((i * 29) % 60) - 30),
      rotate: (i * 47) % 360,
    }))
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 5200);
    return () => clearTimeout(t);
  }, [active]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 block rounded-[2px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.5,
            backgroundColor: p.color,
            animation: `confettiFall ${p.duration}s linear ${p.delay}s both`,
            ['--drift' as string]: `${p.drift}px`,
            ['--spin' as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
