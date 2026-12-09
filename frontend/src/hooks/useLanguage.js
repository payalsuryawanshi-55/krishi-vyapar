import { useSelector, useDispatch } from 'react-redux';
import { toggleLanguage } from '../store/uiSlice';
import { translations } from '../utils/i18n';

export const useLanguage = () => {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.ui.language);
  const t = translations[language] || translations.en;

  return {
    language,
    t,
    toggleLanguage: () => dispatch(toggleLanguage()),
  };
};
