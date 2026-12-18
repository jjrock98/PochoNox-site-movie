import { LANGS, useLang } from '../hooks/useLang';

export default function LangSelect() {
  const { lang, setLang } = useLang();
  return (
    <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Idioma"
      className="rounded border border-zinc-300 bg-transparent px-1 py-0.5 text-sm dark:border-zinc-700">
      {LANGS.map((l) => <option key={l.code} value={l.code} className="text-black">{l.label}</option>)}
    </select>
  );
}
