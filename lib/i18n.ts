import { useAppStore } from './store';
import { useTranslation as useTrans, Language } from './translations';

export const useI18n = () => {
  const currentLanguage = useAppStore((state) => state.currentLanguage);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const { t } = useTrans(currentLanguage);

  return {
    t,
    language: currentLanguage,
    setLanguage,
    isKn: currentLanguage === 'KN'
  };
};
