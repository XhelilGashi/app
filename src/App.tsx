import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './i18n';
import { Layout } from './components/Layout';
import { ContractForm } from './components/ContractForm';
import { SavedContracts } from './pages/SavedContracts';
import { TerminationPage } from './pages/TerminationPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { EmployeeProfilePage } from './pages/EmployeeProfilePage';
import { useCountry } from './lib/CountryContext';
import { COUNTRIES } from './lib/constants';
import { BookOpen } from 'lucide-react';
import { LanguageCode } from './lib/types';
import { usePathname, navigate } from './lib/router';
import { Dashboard } from './pages/Dashboard';
import { SettingsPage } from './pages/Settings';
import { CvGenerator } from './pages/CvGenerator';
import { AIChatBot } from './components/AIChatBot';
import { AIChatPage } from './pages/AIChatPage';
import { CookieConsent } from './components/CookieConsent';

export default function App() {
  const path = usePathname();
  const [tab, setTab] = useState(() => {
    if (window.location.pathname === '/ai') return 'ai';
    if (window.location.pathname.startsWith('/employees/')) return 'employee-profile';
    if (window.location.pathname === '/employees') return 'employees';
    if (window.location.pathname === '/settings') return 'settings';
    if (window.location.pathname === '/contracts') return 'saved';
    if (window.location.pathname === '/new-contract') return 'new';
    if (window.location.pathname === '/termination') return 'termination';
    if (window.location.pathname === '/cv-generator') return 'cvGenerator';
    return 'home';
  });
  
  useEffect(() => {
    if (path === '/ai') {
      setTab('ai');
    } else if (path.startsWith('/employees/')) {
      setTab('employees'); // keep employees tab active in layout
    } else if (path === '/employees') {
      setTab('employees');
    } else if (path === '/settings') {
      setTab('settings');
    } else if (path === '/contracts') {
      setTab('saved');
    } else if (path === '/new-contract') {
      setTab('new');
    } else if (path === '/termination') {
      setTab('termination');
    } else if (path === '/cv-generator') {
      setTab('cvGenerator');
    } else if (path === '/') {
      setTab('home');
    }
  }, [path]);

  const { t, i18n } = useTranslation();
  const { selectedCountry } = useCountry();
  const countryConfig = COUNTRIES[selectedCountry];
  const currentLang = i18n.language as LanguageCode;

  const handleTabChange = (newTab: string) => {
    setTab(newTab);
    if (newTab === 'ai') {
      navigate('/ai');
    } else if (newTab === 'employees') {
      navigate('/employees');
    } else if (newTab === 'settings') {
      navigate('/settings');
    } else if (newTab === 'saved') {
      navigate('/contracts');
    } else if (newTab === 'new') {
      navigate('/new-contract');
    } else if (newTab === 'termination') {
      navigate('/termination');
    } else if (newTab === 'cvGenerator') {
      navigate('/cv-generator');
    } else if (newTab === 'home') {
      navigate('/');
    }
  };

  const isProfileRoute = path.startsWith('/employees/') && path !== '/employees' && path !== '/employees/new';

  if (path === '/ai') {
    return (
      <>
        <AIChatPage />
        <AIChatBot />
      </>
    );
  }

  return (
    <>
    <Layout currentTab={tab} setTab={handleTabChange}>
      <div className={tab === 'home' ? 'block' : 'hidden'}>
        <Dashboard setTab={handleTabChange} />
      </div>
      <div className={tab === 'new' ? 'block' : 'hidden'}>
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">{t('createNew')}</h2>
          <p className="text-gray-500">{t('createNewDesc')}</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <ContractForm />
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-6">
            <div className="bg-blue-50/50 border-b border-gray-100 px-6 py-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-800">{t('appliedLaws')}</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <span className="text-3xl leading-none">{countryConfig.flag}</span>
                <span className="font-medium text-gray-900 text-lg">{countryConfig.name[currentLang] || countryConfig.name.en}</span>
              </div>
              
              <ul className="space-y-4">
                {(countryConfig.laws[currentLang] || countryConfig.laws.en).map((law, idx) => (
                  <li key={idx} className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                    <span className="text-gray-600 text-sm">{law}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className={tab === 'saved' ? 'block' : 'hidden'}>
        <SavedContracts setTab={handleTabChange} />
      </div>
      <div className={tab === 'termination' ? 'block' : 'hidden'}>
        <TerminationPage />
      </div>
      {(path === '/employees' || tab === 'employees') && !isProfileRoute && (
        <div className="block">
          <EmployeesPage />
        </div>
      )}
      {isProfileRoute && (
        <div className="block">
          <EmployeeProfilePage />
        </div>
      )}
      <div className={tab === 'settings' ? 'block' : 'hidden'}>
        <SettingsPage />
      </div>
      <div className={tab === 'cvGenerator' ? 'block' : 'hidden'}>
        <CvGenerator />
      </div>
    </Layout>
    <CookieConsent />
    <AIChatBot />
    </>
  );
}

