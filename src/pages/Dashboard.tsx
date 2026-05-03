import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/useAuth';
import { useEmployees } from '../lib/employeeStore';
import { useSettings } from '../lib/settingsStore';
import { FileSignature, Users, Receipt, PieChart, Bell, CalendarClock, Briefcase, FileText, AlertCircle, Plus, ChevronRight, Sparkles, Home, ChevronDown } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { navigate } from '../lib/router';
import { subscribeToActivities, ActivityType, Activity } from '../lib/activityStore';
import { useExpenses } from '../lib/useExpenses';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { useCountry } from '../lib/CountryContext';
import { COUNTRIES } from '../lib/constants';
import { CountryCode, LanguageCode } from '../lib/types';

const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case 'contract': return <FileSignature className="w-5 h-5" />;
    case 'employee': return <Users className="w-5 h-5" />;
    case 'cv': return <Sparkles className="w-5 h-5" />;
    case 'invoice': return <Receipt className="w-5 h-5" />;
    default: return <Bell className="w-5 h-5" />;
  }
};

const formatTimeAgo = (timestamp: any) => {
  if (!timestamp || !timestamp.seconds) return 'Tani';
  const seconds = Math.floor((new Date().getTime() - timestamp.toDate().getTime()) / 1000);
  if (seconds < 60) return 'Tani';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min më parë`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} orë më parë`;
  return `${Math.floor(hours / 24)} ditë më parë`;
};

export const Dashboard: React.FC<{ setTab: (t: string) => void }> = ({ setTab }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { employees } = useEmployees();
  const { settings } = useSettings();
  const [contractsCount, setContractsCount] = useState(0);
  const [expiringContractsCount, setExpiringContractsCount] = useState<number>(0);
  const [unpaidInvoicesCount, setUnpaidInvoicesCount] = useState<number>(0);
  const [probationCount, setProbationCount] = useState<number>(0);
  const [activities, setActivities] = useState<Activity[]>([]);
  const { totalExpense } = useExpenses();
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      const unsubscribe = subscribeToActivities(user.uid, (data) => {
        setActivities(data);
      });
      
      const q = query(collection(db, 'contracts'), where('userId', '==', user.uid));
      getDocs(q).then(snap => {
        setContractsCount(snap.size);
        let expiringCount = 0;
        let probation = 0;
        const now = new Date();
        
        snap.forEach(doc => {
          const data = doc.data();
          if (data.jobDetails?.startDate) {
            const startStr = data.jobDetails.startDate;
            let start: Date;
            if (startStr.includes('-')) {
              start = new Date(startStr);
            } else {
              const parts = startStr.split('.');
              if (parts.length === 3) start = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
              else start = new Date(startStr);
            }

            if (!isNaN(start.getTime())) {
              const diffTime = Math.abs(now.getTime() - start.getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays <= 90) probation++;

              if (data.jobDetails.contractType === '1-year') {
                const expire = new Date(start);
                expire.setFullYear(expire.getFullYear() + 1);
                const diffExp = (expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                if (diffExp >= 0 && diffExp <= 3) expiringCount++;
              } else if (data.jobDetails.contractType === '2-year') {
                const expire = new Date(start);
                expire.setFullYear(expire.getFullYear() + 2);
                const diffExp = (expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                if (diffExp >= 0 && diffExp <= 3) expiringCount++;
              }
            }
          }
        });
        setExpiringContractsCount(expiringCount);
        setProbationCount(probation);
      }).catch(console.error);

      // Invoices
      const iq = query(collection(db, 'invoices'), where('userId', '==', user.uid), where('status', '==', 'unpaid'));
      getDocs(iq).then(snap => setUnpaidInvoicesCount(snap.size)).catch(() => setUnpaidInvoicesCount(0));
      
      return () => unsubscribe();
    } else {
      setContractsCount(0);
      setExpiringContractsCount(0);
      setProbationCount(0);
      setUnpaidInvoicesCount(0);
    }
  }, [user]);

  const handleAction = (tab: string) => {
    setTab(tab);
  };

  const activeRoutes = ['/', '/contracts', '/new-contract', '/termination', '/employees', '/settings', '/cv-generator', '/ai'];

  const handleNavigate = (path: string) => {
    if (activeRoutes.includes(path) || path.startsWith('/employees/')) {
      navigate(path);
    } else {
      alert('Faqja po përgatitet');
    }
  };

  const { selectedCountry, setSelectedCountry } = useCountry();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const countryConfig = COUNTRIES[selectedCountry];
  const { i18n } = useTranslation();
  const currentLang = i18n.language as LanguageCode;

  const displayName = user?.email?.split('@')[0] || settings.companyName || settings.representative || 'User';

  return (
    <div className="max-w-7xl mx-auto md:px-0 animate-in fade-in duration-300">
      <div className="flex justify-between items-start md:items-center mb-6 gap-2">
        <div className="pr-2">
          <h1 className="text-xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {t('dashboardGreeting', { user: displayName })} <span className="inline-block animate-wave text-lg md:text-3xl">👋</span>
          </h1>
          <p className="hidden md:block text-base text-gray-500 mt-2 font-medium">{t('dashboardDesc')}</p>
        </div>
        
        {/* Compact Right Row (Country + Notification) */}
        <div className="flex items-center gap-2 shrink-0 relative z-50">
          <div className="relative">
             <button 
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="premium-glass-panel flex items-center justify-center w-10 h-10 md:w-auto md:px-4 text-sm font-semibold text-gray-700 bg-white/60 hover:bg-white/80 shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all duration-300 rounded-2xl"
            >
              <span className="text-lg md:text-xl leading-none filter drop-shadow-sm">{countryConfig.flag}</span>
              <span className="hidden md:inline ml-2">{countryConfig.name[currentLang] || countryConfig.name.en}</span>
              <ChevronDown className={`hidden md:block w-4 h-4 text-gray-400 ml-1 transition-transform duration-300 ${isLangOpen ? 'rotate-180' : ''}`} />
            </button>

            {isLangOpen && (
               <div className="absolute right-0 mt-3 w-48 md:w-56 premium-glass-panel border-white/60 shadow-2xl py-2 transform origin-top-right transition-all animate-stagger-1 z-50">
                {(Object.keys(COUNTRIES) as CountryCode[]).map((code) => {
                  const c = COUNTRIES[code];
                  return (
                    <button
                      key={code}
                      onClick={() => {
                        setSelectedCountry(code);
                         setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors ${selectedCountry === code ? 'bg-indigo-50/60 text-indigo-700 font-bold' : 'text-gray-600 hover:bg-gray-50/50 hover:text-gray-900 font-medium'}`}
                    >
                      <span className="text-xl leading-none filter drop-shadow-sm transition-transform group-hover:scale-110">{c.flag}</span>
                      {c.name[currentLang] || c.name.en}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button className="relative w-10 h-10 md:w-auto flex items-center justify-center md:px-3 text-gray-400 hover:text-indigo-600 bg-white/80 backdrop-blur-xl rounded-2xl border border-white/60 premium-button shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
            <Bell className="w-5 h-5 premium-icon-hover" />
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white -mt-0.5 -mr-0.5 animate-pulse-glow"></span>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6 mb-8 w-full">
        <div 
          onClick={() => handleAction('new')}
          className="premium-card p-4 md:p-5 cursor-pointer flex flex-col justify-center items-start gap-4 group block animate-stagger-1 w-full relative hover:bg-white/70"
        >
          <div className="absolute top-4 right-4 text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100/80 to-blue-50 text-blue-600 shadow-[0_4px_12px_rgba(59,130,246,0.15)] group-hover:shadow-[0_8px_20px_rgba(59,130,246,0.25)] group-hover:scale-110 transition-all duration-300">
             <FileSignature className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight text-sm md:text-base">{t('newContract')}</h3>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">{t('createNewDesc')}</p>
          </div>
        </div>

        <div 
          onClick={() => handleAction('termination')}
          className="premium-card p-4 md:p-5 cursor-pointer flex flex-col justify-center items-start gap-4 group block animate-stagger-1 w-full relative hover:bg-white/70"
        >
          <div className="absolute top-4 right-4 text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-rose-100/80 to-rose-50 text-rose-600 shadow-[0_4px_12px_rgba(244,63,94,0.15)] group-hover:shadow-[0_8px_20px_rgba(244,63,94,0.25)] group-hover:scale-110 transition-all duration-300">
             <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight text-sm md:text-base">{t('terminationTitle')}</h3>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">{t('terminationDesc')}</p>
          </div>
        </div>

        <a 
          href="https://rechnung.xhelili.live/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            try {
              import('../lib/activityStore').then(({ logActivity }) => {
                logActivity('invoice', 'Krijoi faturë (Shkoi te platforma)');
              });
            } catch (e) {}
          }}
          className="premium-card p-4 md:p-5 cursor-pointer flex flex-col justify-center items-start gap-4 group block animate-stagger-2 w-full relative hover:bg-white/70"
        >
          <div className="absolute top-4 right-4 text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-purple-100/80 to-purple-50 text-purple-600 shadow-[0_4px_12px_rgba(168,85,247,0.15)] group-hover:shadow-[0_8px_20px_rgba(168,85,247,0.25)] group-hover:scale-110 transition-all duration-300">
             <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight text-sm md:text-base">{t('invoiceTitle')}</h3>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">{t('createInvoice')}</p>
          </div>
        </a>

        <div 
          onClick={() => handleAction('employees')}
          className="premium-card p-4 md:p-5 cursor-pointer flex flex-col justify-center items-start gap-4 group block animate-stagger-2 w-full relative hover:bg-white/70"
        >
          <div className="absolute top-4 right-4 text-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100/80 to-emerald-50 text-emerald-600 shadow-[0_4px_12px_rgba(16,185,129,0.15)] group-hover:shadow-[0_8px_20px_rgba(16,185,129,0.25)] group-hover:scale-110 transition-all duration-300">
             <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight text-sm md:text-base">{t('employees')}</h3>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">{t('employeesDesc')}</p>
          </div>
        </div>

        <div 
          onClick={() => handleAction('cvGenerator')}
          className="premium-card p-4 md:p-5 cursor-pointer flex flex-col justify-center items-start gap-4 group block animate-stagger-3 w-full relative hover:bg-white/70"
        >
          <div className="absolute top-4 right-4 text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100/80 to-indigo-50 text-indigo-600 shadow-[0_4px_12px_rgba(99,102,241,0.15)] group-hover:shadow-[0_8px_20px_rgba(99,102,241,0.25)] group-hover:scale-110 transition-all duration-300">
             <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 tracking-tight text-sm md:text-base">{t('cv.title')}</h3>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">{t('cv.dashboardDesc')}</p>
          </div>
        </div>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-8 w-full">
        <div className="stat-card-blue p-5 md:p-6 rounded-[20px] md:rounded-3xl flex flex-col justify-between animate-stagger-2">
          <div className="flex items-start justify-between mb-3 md:mb-4 relative z-10">
            <div className="p-2.5 md:p-3 bg-white/20 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.1)] rounded-xl md:rounded-2xl ring-1 ring-white/40">
              <FileSignature className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md text-white">{contractsCount}</h2>
          </div>
          <div className="relative z-10">
            <p className="font-bold text-base md:text-lg text-white">{t('totalContractsTitle')}</p>
            <p className="text-xs md:text-sm font-medium text-white/80">{t('totalContractsDesc')}</p>
          </div>
        </div>
        
        <div className="stat-card-green p-5 md:p-6 rounded-[20px] md:rounded-3xl flex flex-col justify-between animate-stagger-2">
          <div className="flex items-start justify-between mb-3 md:mb-4 relative z-10">
            <div className="p-2.5 md:p-3 bg-white/20 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.1)] rounded-xl md:rounded-2xl ring-1 ring-white/40">
              <Users className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md text-white">{employees.length}</h2>
          </div>
          <div className="relative z-10">
            <p className="font-bold text-base md:text-lg text-white">{t('totalEmployeesTitle')}</p>
            <p className="text-xs md:text-sm font-medium text-white/80">{t('totalEmployeesDesc')}</p>
          </div>
        </div>

        <div className="stat-card-purple p-5 md:p-6 rounded-[20px] md:rounded-3xl flex flex-col justify-between animate-stagger-3">
          <div className="flex items-start justify-between mb-3 md:mb-4 relative z-10">
            <div className="p-2.5 md:p-3 bg-white/20 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.1)] rounded-xl md:rounded-2xl ring-1 ring-white/40">
              <Receipt className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md text-white">0</h2>
          </div>
          <div className="relative z-10">
            <p className="font-bold text-base md:text-lg text-white">{t('totalInvoicesTitle')}</p>
            <p className="text-xs md:text-sm font-medium text-white/80">{t('totalInvoicesDesc')}</p>
          </div>
        </div>

        <div 
          onClick={() => setShowExpenseModal(true)}
          className="stat-card-orange p-5 md:p-6 rounded-[20px] md:rounded-3xl flex flex-col justify-between cursor-pointer animate-stagger-3 group"
        >
          <div className="flex items-start justify-between mb-3 md:mb-4 relative z-10">
            <div className="p-2.5 md:p-3 bg-white/20 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.1)] rounded-xl md:rounded-2xl ring-1 ring-white/40 premium-icon-hover">
              <Plus className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight drop-shadow-md text-white">{totalExpense.toFixed(2)} €</h2>
          </div>
          <div className="relative z-10">
            <p className="font-bold text-base md:text-lg text-white">{t('totalExpensesTitle')}</p>
            <p className="text-xs md:text-sm font-medium text-white/80">{t('totalExpensesDesc')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 w-full mt-4 md:mt-6">
        {/* Left Side: Recent Activity */}
        <div className="premium-card min-h-[200px] flex flex-col p-5 md:p-6 animate-stagger-4 bg-white/60 relative overflow-hidden h-full">
          <div className="flex justify-between items-center mb-4 md:mb-5 relative z-10">
            <h3 className="text-base md:text-lg font-bold text-gray-900 drop-shadow-sm">{t('recentActivity')}</h3>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-200/20 rounded-full blur-3xl pointer-events-none"></div>
          {activities.length === 0 ? (
            <div className="flex-1 text-center text-gray-400 flex flex-col justify-center items-center relative z-10 py-6">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3 shadow-[0_4px_15px_rgba(0,0,0,0.05)] border border-white/60">
                <CalendarClock className="w-6 h-6 md:w-7 md:h-7 text-gray-400" />
              </div>
              <p className="font-medium text-sm text-gray-500">{t('noRecentActivity')}</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2 relative z-10 custom-scrollbar pr-1 -mr-1">
              {activities.slice(0, 5).map(activity => (
                <div key={activity.id} className="px-3 py-2.5 md:px-4 md:py-3 hover:bg-white/80 rounded-[14px] md:rounded-2xl cursor-pointer flex items-center justify-between transition-colors group border border-transparent hover:border-white/60 shadow-sm hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl shadow-sm transition-transform group-hover:scale-105 bg-white ${
                      activity.type === 'contract' ? 'text-blue-600 border border-blue-100/50' :
                      activity.type === 'employee' ? 'text-emerald-600 border border-emerald-100/50' :
                      activity.type === 'invoice' ? 'text-purple-600 border border-purple-100/50' :
                      'text-indigo-600 border border-indigo-100/50'
                    }`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 leading-tight group-hover:text-gray-900 transition-colors">{activity.message}</p>
                      <p className="text-[11px] md:text-xs text-gray-400 mt-0.5">{formatTimeAgo(activity.timestamp)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Alerts */}
        <div className="premium-card min-h-[200px] flex flex-col p-5 md:p-6 animate-stagger-4 bg-white/60 relative overflow-hidden h-full">
          <div className="flex justify-between items-center mb-4 md:mb-5 relative z-10">
            <h3 className="text-base md:text-lg font-bold text-gray-900 drop-shadow-sm">{t('alerts') || 'Njoftime & Alarme'}</h3>
            {(expiringContractsCount > 0 || unpaidInvoicesCount > 0 || probationCount > 0) && (
              <button 
                onClick={() => handleNavigate('/notifications')}
                className="text-xs md:text-sm text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-1 group cursor-pointer transition-colors bg-blue-50/50 hover:bg-blue-50 px-2.5 py-1 rounded-lg"
              >
                {t('viewAll')}
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>
          
          <div className="flex-1 flex flex-col relative z-10 justify-start">
            {expiringContractsCount === 0 && unpaidInvoicesCount === 0 && probationCount === 0 ? (
              <div className="flex flex-col items-center justify-center text-center h-full py-6">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-50/80 rounded-full flex items-center justify-center mb-3 shadow-[0_4px_15px_rgba(0,0,0,0.05)] border border-blue-100/50 relative z-10">
                  <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-blue-500" />
                </div>
                <p className="text-gray-900 font-bold text-sm md:text-base mb-0.5 relative z-10">Nuk ka njoftime 🎉</p>
                <p className="text-gray-500 text-xs relative z-10">Gjithçka duket në rregull.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 md:gap-3 overflow-y-auto custom-scrollbar pr-1 -mr-1">
                <div className="absolute top-0 right-0 w-40 h-40 bg-red-300/10 rounded-full blur-3xl pointer-events-none"></div>
                
                {probationCount > 0 && (
                  <div 
                    onClick={() => handleNavigate('/employees')}
                    className="bg-red-50/40 hover:bg-white/80 border border-red-100/40 p-3 md:p-4 rounded-[14px] md:rounded-2xl flex items-start gap-3 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-[0_4px_12px_rgba(239,68,68,0.08)] hover:-translate-y-0.5 group relative z-10 backdrop-blur-md"
                  >
                    <div className="p-2 md:p-2.5 bg-white text-red-600 rounded-xl shrink-0 mt-0.5 shadow-sm border border-red-50 premium-icon-hover transition-transform group-hover:scale-105">
                      <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-red-900 text-sm md:text-base group-hover:text-red-700 transition-colors leading-tight">{t('probationEmployees')}</h4>
                      <p className="text-xs text-red-700/80 mt-1 font-medium">{t('probationEmployeesDesc')}</p>
                    </div>
                  </div>
                )}
                
                {expiringContractsCount > 0 && (
                  <div 
                    onClick={() => handleNavigate('/contracts')}
                    className="bg-orange-50/40 hover:bg-white/80 border border-orange-100/40 p-3 md:p-4 rounded-[14px] md:rounded-2xl flex items-start gap-3 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-[0_4px_12px_rgba(249,115,22,0.08)] hover:-translate-y-0.5 group relative z-10 backdrop-blur-md"
                  >
                    <div className="p-2 md:p-2.5 bg-white text-orange-600 rounded-xl shrink-0 mt-0.5 shadow-sm border border-orange-50 premium-icon-hover transition-transform group-hover:scale-105">
                      <FileText className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-orange-900 text-sm md:text-base group-hover:text-orange-700 transition-colors leading-tight">{t('expiringContracts')}</h4>
                      <p className="text-xs text-orange-700/80 mt-1 font-medium">{t('expiringContractsDesc')}</p>
                    </div>
                  </div>
                )}

                {unpaidInvoicesCount > 0 && (
                  <div 
                    onClick={() => handleNavigate('/invoices')}
                    className="bg-purple-50/40 hover:bg-white/80 border border-purple-100/40 p-3 md:p-4 rounded-[14px] md:rounded-2xl flex items-start gap-3 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-[0_4px_12px_rgba(168,85,247,0.08)] hover:-translate-y-0.5 group relative z-10 backdrop-blur-md"
                  >
                    <div className="p-2 md:p-2.5 bg-white text-purple-600 rounded-xl shrink-0 mt-0.5 shadow-sm border border-purple-50 premium-icon-hover transition-transform group-hover:scale-105">
                      <Receipt className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-purple-900 text-sm md:text-base group-hover:text-purple-700 transition-colors leading-tight">{t('unpaidInvoices')}</h4>
                      <p className="text-xs text-purple-700/80 mt-1 font-medium">{t('unpaidInvoicesDesc')}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showExpenseModal && <AddExpenseModal onClose={() => setShowExpenseModal(false)} />}
    </div>
  );
};

