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
      className="rounded-lg px-2 py-1 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
      title={lang === 'ar' ? 'English' : 'العربية'}
    >
      {lang === 'ar' ? 'EN' : 'ع'}
    </button>
  );
}
