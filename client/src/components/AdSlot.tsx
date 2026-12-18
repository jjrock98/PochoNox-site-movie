import { useEffect, useRef } from 'react';

type Position = 'home-inline' | 'below-player' | 'sidebar';

const ENABLED = import.meta.env.VITE_ADS_ENABLED === 'true';
const SRC: Record<Position, string | undefined> = {
  'home-inline': import.meta.env.VITE_AD_SRC_HOME_INLINE,
  'below-player': import.meta.env.VITE_AD_SRC_BELOW_PLAYER,
  sidebar: import.meta.env.VITE_AD_SRC_SIDEBAR,
};
const SIZE: Record<Position, string> = {
  'home-inline': 'min-h-[90px] w-full',
  'below-player': 'min-h-[90px] w-full',
  sidebar: 'min-h-[250px] w-[300px]',
};

export default function AdSlot({ position, className = '' }: { position: Position; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const src = SRC[position];
  const ok = ENABLED && !!src && src.startsWith('https://'); // solo scripts por HTTPS

  useEffect(() => {
    const el = ref.current;
    if (!ok || !src || !el) return;
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    el.appendChild(s);
    return () => { el.innerHTML = ''; };
  }, [ok, src]);

  if (!ok) return null;

  // relative + overflow-hidden + isolate: el anuncio nunca se superpone al <iframe>
  return (
    <div role="complementary" aria-label="Publicidad"
      className={`relative isolate z-0 mx-auto flex items-center justify-center overflow-hidden ${SIZE[position]} ${className}`}>
      <div ref={ref} />
    </div>
  );
}
