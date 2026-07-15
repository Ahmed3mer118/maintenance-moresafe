import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';

export default function LanguageSwitcher() {
  const { i18n: i18nInstance } = useTranslation();
  const lang = i18nInstance.language;

  const toggle = () => {
    const next = lang === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-xl border border-[#e3e9f2] px-2.5 py-1.5 text-xs font-bold text-navy hover:bg-[#f9fbfe] dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
      aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      {lang === 'ar' ? 'EN' : 'ع'}
    </button>
  );
}
