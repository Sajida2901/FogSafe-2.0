import { Globe } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

export default function LanguageSelector({ light = false }) {
  const { language, setLanguage, options } = useLanguage();

  return (
    <label className={`lang-selector ${light ? 'light-surface' : ''}`} aria-label="Select language">
      <Globe size={15} aria-hidden="true" />
      <select
        className="lang-select"
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label="Language"
      >
        {options.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
