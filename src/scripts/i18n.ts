import { CHROME_TRANSLATIONS } from '../data/chromeTranslations';
import {
  resolveInitialSiteLanguage,
  SITE_LANGUAGE_STORAGE_KEY,
} from '../utils/languageDetector';

export function initLanguageSystem() {
  function applyLanguage(lang: string) {
    const dict = CHROME_TRANSLATIONS[lang] || CHROME_TRANSLATIONS.en;
    if (!dict) return;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const selects = document.querySelectorAll<HTMLSelectElement>('.global-lang-select');
    selects.forEach((sel) => {
      if (sel.value !== lang) {
        sel.value = lang;
      }
    });

    const elements = document.querySelectorAll<HTMLElement>('[data-i18n]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-i18n') as keyof typeof dict;
      if (key && dict[key]) {
        el.textContent = dict[key];
      }
    });
  }

  const initialLang = resolveInitialSiteLanguage();
  applyLanguage(initialLang);

  const selects = document.querySelectorAll<HTMLSelectElement>('.global-lang-select');
  selects.forEach((sel) => {
    sel.value = initialLang;
    sel.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      const newLang = target.value;
      try {
        localStorage.setItem(SITE_LANGUAGE_STORAGE_KEY, newLang);
      } catch {
        // Ignore storage errors
      }
      applyLanguage(newLang);
      window.dispatchEvent(new CustomEvent('site-language-changed', { detail: { lang: newLang } }));
    });
  });

  const isLanguageChangeEvent = (e: Event): e is CustomEvent<{ lang?: unknown }> => 'detail' in e;
  window.addEventListener('site-language-changed', (e) => {
    if (!isLanguageChangeEvent(e)) return;
    if (typeof e.detail?.lang === 'string' && e.detail.lang) {
      applyLanguage(e.detail.lang);
    }
  });
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLanguageSystem);
  } else {
    initLanguageSystem();
  }
}
