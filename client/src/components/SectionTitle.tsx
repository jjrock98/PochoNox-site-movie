export default function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`flex items-center gap-3 text-2xl font-bold ${className}`}>
      <span className="h-7 w-1.5 rounded-full bg-brand-500" />
      {children}
    </h2>
  );
}