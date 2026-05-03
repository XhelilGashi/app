import React, { createContext, useContext, useState, useEffect } from 'react';
import { CountryCode } from './types';
import { useTranslation } from 'react-i18next';
import { COUNTRIES } from './constants';

interface CountryContextType {
  selectedCountry: CountryCode;
  setSelectedCountry: (country: CountryCode) => void;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export const CountryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>('XK');
  const { i18n } = useTranslation();

  useEffect(() => {
    const config = COUNTRIES[selectedCountry];
    if (config) {
      if (i18n.language !== config.language) {
        i18n.changeLanguage(config.language);
      }
    }
  }, [selectedCountry, i18n]);

  return (
    <CountryContext.Provider value={{ selectedCountry, setSelectedCountry }}>
      {children}
    </CountryContext.Provider>
  );
};

export const useCountry = () => {
  const context = useContext(CountryContext);
  if (!context) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
};
