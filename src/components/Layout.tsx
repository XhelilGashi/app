import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileSignature, LayoutDashboard, ChevronDown, Receipt, PieChart, Scale, Users, Settings, FilePlus, Sparkles, LogOut, ChartNoAxesColumn } from 'lucide-react';
import { useAuth } from '../lib/useAuth';
import { useCountry } from '../lib/CountryContext';
import { COUNTRIES } from '../lib/constants';
import { CountryCode, LanguageCode } from '../lib/types';
import { useFormPreview } from '../lib/FormPreviewContext';

const SidebarItem = ({ icon, title, isActive, onClick, href }: any) => {
  const content = (
    <div className={`sidebar-item flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-300 relative overflow-hidden group ${isActive ? 'bg-white/20 text-white font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
      <div className={`transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5 ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'text-white/70'}`}>{icon}</div>
      <span className="text-sm tracking-wide">{title}</span>
    </div>
  );

  if (href) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className="block w-full">{content}</a>;
  }
  return <button onClick={onClick} className="block w-full text-left">{content}</button>;
};

export const Layout: React.FC<{ children: React.ReactNode; currentTab: string; setTab: (t: string) => void }> = ({ children, currentTab, setTab }) => {
  const { t, i18n } = useTranslation();
  const { user, login, logout } = useAuth();
  const { selectedCountry, setSelectedCountry } = useCountry();
  const { setEditingContract } = useFormPreview();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const countryConfig = COUNTRIES[selectedCountry];
  const currentLang = i18n.language as LanguageCode;

  const handleNewContact = () => {
    setEditingContract(null);
    setTab('new');
    setIsMobileMenuOpen(false);
  };

  const handleTabChange = (t: string) => {
    setTab(t);
    setIsMobileMenuOpen(false);
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || t('guest');
  const photo = user?.photoURL;
  const initials = displayName ? displayName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f7fe] dark:bg-[#0B0F19] transition-colors duration-300 font-sans selection:bg-blue-100 selection:text-blue-900 md:p-5 relative">
      {/* Background Subtle Gradient Blobs for Glass Effect */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-blue-300/30 rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob"></div>
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-300/30 rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-[600px] h-[600px] bg-teal-300/30 rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob animation-delay-4000"></div>

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white/50 backdrop-blur-xl border-b border-white/20 z-30 sticky top-0 shadow-[0_4px_20px_rgba(0,0,0,0.03)] relative">
        <div className="font-bold text-lg text-gray-900 flex items-center gap-3">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 -ml-2 bg-gray-100/80 rounded-xl active:scale-95 transition-transform text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}></path></svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366f1] to-[#3b82f6] flex items-center justify-center text-white font-bold shadow-md text-sm">C</div>
            <span className="text-base tracking-tight drop-shadow-sm">Contract App</span>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-[#0B0F19]/60 backdrop-blur-md z-40 transition-opacity duration-300" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar - Made fully floating */}
      <aside className={`fixed md:relative top-0 md:top-5 left-0 md:left-5 bottom-0 md:bottom-5 z-50 w-[280px] md:min-w-[280px] md:max-w-[280px] h-full md:h-[calc(100vh-40px)] overflow-y-auto bg-gradient-to-b from-[#6366f1]/90 to-[#3b82f6]/90 backdrop-blur-3xl flex flex-col shrink-0 md:rounded-[24px] border border-white/30 shadow-[0_0_40px_rgba(99,102,241,0.2)] md:shadow-[inset_1px_1px_0_rgba(255,255,255,0.4),_0_20px_40px_rgba(59,130,246,0.3)] transition-transform duration-400 ease-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="px-6 py-8 flex flex-col items-center gap-3 shrink-0 pt-20 md:pt-8 w-full border-b border-white/10 mb-2 relative">
           {user ? (
            <div className="flex flex-col items-center gap-3 w-full">
              {photo ? (
                <div className="relative group">
                  <div className="absolute inset-0 bg-white/20 rounded-full blur-md scale-110 group-hover:scale-125 transition-transform duration-500"></div>
                  <img src={photo} alt="profile" className="w-16 h-16 rounded-full object-cover border-[3px] border-white/30 shadow-xl relative z-10" />
                </div>
              ) : (
                <div className="relative group">
                  <div className="absolute inset-0 bg-white/20 rounded-full blur-md scale-110 group-hover:scale-125 transition-transform duration-500"></div>
                  <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border-[3px] border-white/30 flex items-center justify-center text-white font-bold text-2xl shrink-0 shadow-xl relative z-10">
                    {initials}
                  </div>
                </div>
              )}
              <div className="flex flex-col text-center w-full mt-2">
                <p className="font-bold text-white truncate text-lg tracking-tight drop-shadow-md">{displayName}</p>
                <p className="text-xs text-blue-100/80 truncate font-medium tracking-wide mt-0.5">{t('welcomeBack')}</p>
              </div>
            </div>
           ) : (
             <div className="flex flex-col items-center gap-3 w-full">
              <div className="w-16 h-16 rounded-full bg-white/10 animate-pulse border border-white/20 shrink-0 shadow-inner" />
              <div className="overflow-hidden flex flex-col items-center gap-2 w-full mt-2">
                <div className="h-4 bg-white/10 rounded animate-pulse w-3/4 shadow-sm" />
                <div className="h-3 bg-white/5 rounded animate-pulse w-1/2 shadow-sm" />
              </div>
             </div>
           )}
        </div>

        <nav className="px-4 flex flex-col gap-1.5 mb-6 shrink-0 overflow-y-auto w-full">
          <div className="px-3 pt-2 pb-1 text-[11px] font-bold text-blue-200/50 uppercase tracking-widest">{t('dashboard')}</div>
          <SidebarItem icon={<LayoutDashboard className="w-5 h-5" />} title={t('home')} onClick={() => handleTabChange('home')} isActive={currentTab === 'home'} />
          <SidebarItem icon={<FilePlus className="w-5 h-5" />} title={t('newContract')} onClick={handleNewContact} isActive={currentTab === 'new'} />
          <SidebarItem icon={<FileSignature className="w-5 h-5" />} title={t('contracts')} onClick={() => handleTabChange('saved')} isActive={currentTab === 'saved'} />
          <SidebarItem icon={<Users className="w-5 h-5" />} title={t('employees')} onClick={() => handleTabChange('employees')} isActive={currentTab === 'employees'} />
          <SidebarItem icon={<Sparkles className="w-5 h-5" />} title={t('cv.title')} onClick={() => handleTabChange('cvGenerator')} isActive={currentTab === 'cvGenerator'} />
          <SidebarItem icon={<Receipt className="w-5 h-5" />} title={t('invoices')} href="https://rechnung.xhelili.live/" />
          
          <div className="px-3 mt-6 mb-1 text-[11px] font-bold text-blue-200/50 uppercase tracking-widest">{t('tools')}</div>
          <SidebarItem icon={<ChartNoAxesColumn className="w-5 h-5" />} title={t('reports')} href="https://xhelili.live/" />
          <SidebarItem icon={<PieChart className="w-5 h-5" />} title={t('expenses')} href="https://xhelili.live/" />
        </nav>

        <div className="mt-auto shrink-0 w-full p-4 border-t border-white/10">
          <SidebarItem icon={<Settings className="w-5 h-5" />} title={t('settings')} onClick={() => handleTabChange('settings')} isActive={currentTab === 'settings'} />
          
          <div className="mt-2 pt-2 border-t border-white/10">
            {user ? (
               <button onClick={logout} className="flex items-center gap-3 px-4 py-3 w-full text-left text-blue-200/70 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                 <LogOut className="w-5 h-5" />
                 <span className="text-sm font-medium">{t('signOut')}</span>
               </button>
            ) : (
              <button onClick={login} className="w-full flex items-center justify-center px-4 py-3 text-sm font-bold text-blue-700 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                {t('signIn')}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full overflow-y-auto px-4 md:px-10 py-6 relative overflow-x-hidden custom-scrollbar">
        <div className="max-w-7xl mx-auto w-full flex-1 relative z-10">
          {children}
        </div>
        
        <footer className="mt-8 mb-4 text-center opacity-40 hover:opacity-100 transition-opacity duration-300 relative z-10 pb-4">
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-1">
            Developed by Xhelil Gashi
          </p>
          <p className="text-[10px] text-gray-400 font-medium tracking-wider">
            &copy; 2026 Xhelil Gashi — All rights reserved
          </p>
        </footer>
      </main>
    </div>
  );
};
