import { useLang, type Lang } from '../../contexts/LanguageContext';

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  const next: Lang = lang === 'en' ? 'ru' : 'en';

  return (
    <button
      onClick={() => setLang(next)}
      className="btn-ghost px-2.5 py-1.5 rounded-lg text-sm font-semibold tracking-wide"
      aria-label="Switch language"
    >
      {lang === 'en' ? 'RU' : 'EN'}
    </button>
  );
}
