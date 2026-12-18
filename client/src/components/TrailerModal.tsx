import { useEffect } from 'react';

export default function TrailerModal({ ytKey, onClose }: { ytKey: string; onClose: () => void }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', fn);
    return () => removeEventListener('keydown', fn);
  }, [onClose]);

  if (!/^[\w-]{5,20}$/.test(ytKey)) return null; // clave de YouTube válida

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Cerrar" className="absolute -top-9 right-0 text-2xl text-white">✕</button>
        <div className="aspect-video overflow-hidden rounded-lg bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${ytKey}?autoplay=1&rel=0`}
            title="Tráiler"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
