import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, translator } from './i18n.js';

export const I18nContext = createContext(translator(DEFAULT_LOCALE));

export const useT = () => useContext(I18nContext);