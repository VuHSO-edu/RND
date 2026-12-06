import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import viTranslation from './locales/vi.json';
import enTranslation from './locales/en.json';

type LocaleModule = {
  default?: Record<string, unknown>;
};

const optionalNamespaceFiles = import.meta.glob<LocaleModule>('./locales/{vi,en}-*.json', {
  eager: true,
});

function pickNamespaceResource(lang: 'vi' | 'en', namespace: string): Record<string, unknown> {
  const key = `./locales/${lang}-${namespace}.json`;
  const mod = optionalNamespaceFiles[key];
  return mod?.default ? mod.default : {};
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      vi: {
        translation: viTranslation,
        discovery: pickNamespaceResource('vi', 'discovery'),
        commerce: pickNamespaceResource('vi', 'commerce'),
        portals: pickNamespaceResource('vi', 'portals'),
      },
      en: {
        translation: enTranslation,
        discovery: pickNamespaceResource('en', 'discovery'),
        commerce: pickNamespaceResource('en', 'commerce'),
        portals: pickNamespaceResource('en', 'portals'),
      },
    },
    ns: ['translation', 'discovery', 'commerce', 'portals'],
    defaultNS: 'translation',
    fallbackNS: 'translation',
    lng: 'vi',
    fallbackLng: 'vi',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
