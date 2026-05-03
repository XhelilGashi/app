import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

export interface AppSettings {
  companyName: string;
  representative: string;
  address: string;
  cityZip: string;
  country: string;
  email: string;
  phone: string;
  logo?: string;
  role: 'Employer' | 'Employee';
  language: string;
  dateFormat: string;
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
  pushNotifications: boolean;
  twoFactorAuth: boolean;
  pdfLogo: boolean;
  pdfStyle: string;
  aiAutoFill: boolean;
}

const defaultSettings: AppSettings = {
  companyName: '',
  representative: '',
  address: '',
  cityZip: '',
  country: '',
  email: '',
  phone: '',
  role: 'Employer',
  language: 'en',
  dateFormat: 'DD.MM.YYYY',
  theme: 'light',
  emailNotifications: true,
  pushNotifications: false,
  twoFactorAuth: false,
  pdfLogo: true,
  pdfStyle: 'modern',
  aiAutoFill: true,
};

let currentUserEmail: string | null = null;
let currentSettings: AppSettings = { ...defaultSettings };
const listeners = new Set<() => void>();

const loadFromStorage = () => {
  if (currentUserEmail) {
    const saved = localStorage.getItem("company_" + currentUserEmail);
    if (saved) {
      try {
        currentSettings = { ...defaultSettings, ...JSON.parse(saved) };
      } catch (e) {
        currentSettings = { ...defaultSettings };
      }
    } else {
      currentSettings = { ...defaultSettings };
    }
  } else {
    currentSettings = { ...defaultSettings };
  }
  listeners.forEach(l => l());
};

const saveToStorage = () => {
  if (currentUserEmail) {
    localStorage.setItem("company_" + currentUserEmail, JSON.stringify(currentSettings));
  }
};

if (auth) {
  onAuthStateChanged(auth, (user) => {
    currentUserEmail = user?.email || null;
    loadFromStorage();
  });
}

export const settingsStore = {
  getSettings: () => currentSettings,
  updateSettings: (newSettings: Partial<AppSettings>) => {
    currentSettings = { ...currentSettings, ...newSettings };
    saveToStorage();
    listeners.forEach(l => l());
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

// Exporting CompanySettings as alias for backwards compatibility
export type CompanySettings = AppSettings;

export function useSettings() {
  const [data, setData] = useState(settingsStore.getSettings());
  
  useEffect(() => {
    const unsubscribe = settingsStore.subscribe(() => {
      setData(settingsStore.getSettings());
    });
    return () => {
      unsubscribe();
    };
  }, []);
  
  return {
    settings: data,
    updateSettings: settingsStore.updateSettings
  };
}
