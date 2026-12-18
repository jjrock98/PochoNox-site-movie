// Sin atributo `sandbox`, con allowFullScreen y altura proporcional fija.
export default function Player({ src, title }: { src: string; title: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
      <iframe
        key={src}
        src={src}
        title={title}
        className="h-full w-full border-0"
        allowFullScreen
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        referrerPolicy="origin"
      />
    </div>
  );
}
