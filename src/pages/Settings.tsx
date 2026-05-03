import React, { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../lib/settingsStore';
import { useEmployees } from '../lib/employeeStore';
import { settingsTranslations } from '../lib/settingsTranslations';
import { 
  Building2, Save, Upload, User, MapPin, Mail, Phone, 
  Globe, Calendar, Palette, Bell, Shield, Download, UploadCloud, 
  FileText, Wand2, Info, CheckCircle2, ChevronRight
} from 'lucide-react';
import { LANGUAGES } from '../lib/constants';

const Toggle = ({ active, onChange }: { active: boolean, onChange: (v: boolean) => void }) => (
  <button 
    onClick={() => onChange(!active)} 
    className={`w-12 h-6 rounded-full transition-all duration-300 relative flex items-center shrink-0 border outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${active ? 'bg-blue-600 border-blue-600' : 'bg-gray-200 border-gray-200'}`}
  >
    <div className={`w-5 h-5 bg-white rounded-full shadow-[0_2px_5px_rgba(0,0,0,0.2)] transition-all duration-300 absolute ${active ? 'translate-x-6' : 'translate-x-0.5'}`} />
  </button>
);

export const SettingsPage: React.FC = () => {
  const { i18n } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const { employees, setEmployees } = useEmployees();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const currentLang = i18n.language?.substring(0, 2) || 'en';
  const t = (key: string) => settingsTranslations[currentLang]?.[key] || settingsTranslations['en'][key] || key;

  // Apply theme class to document
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      updateSettings({ logo: reader.result as string });
      showFeedback('Logo updated');
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    updateSettings({ [e.target.name]: e.target.value } as any);
  };

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleSaveSettings = () => {
    showFeedback('Saved successfully');
  };

  const handleDownloadBackup = () => {
    const data = {
      settings,
      employees,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showFeedback('Backup downloaded');
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.settings) updateSettings(data.settings);
        if (data.employees) setEmployees(data.employees);
        showFeedback('Data restored successfully');
      } catch (err) {
        alert("Invalid backup file");
      }
    };
    reader.readAsText(file);
    if (restoreInputRef.current) restoreInputRef.current.value = '';
  };

  const GroupTitle = ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-4 mb-4">{children}</h2>
  );

  const SectionBlock = ({ title, icon: Icon, description, children, noBorder }: any) => (
    <div className={`p-6 sm:p-10 ${noBorder ? '' : 'border-b border-gray-100/60'}`}>
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
        <div className="lg:w-1/3 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 text-gray-700 rounded-xl shadow-sm">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg md:text-xl font-bold text-gray-900">{title}</h3>
          </div>
          <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
        </div>
        <div className="lg:w-2/3 flex-1 w-full">
          {children}
        </div>
      </div>
    </div>
  );

  const inputBaseClasses = "w-full bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-4 min-h-[48px] transition-all duration-200 outline-none";
  const selectBaseClasses = `${inputBaseClasses} appearance-none`;

  return (
    <div className="max-w-6xl mx-auto pb-16 animate-in fade-in duration-300 md:px-4">
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">{t('settingsTitle')}</h1>
          <p className="text-gray-500 text-base md:text-lg">{t('settingsDesc')}</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-5 w-full md:w-auto">
           <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80">
             <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden shadow-inner">
               {settings.logo ? <img src={settings.logo} className="w-full h-full object-cover" alt="Profile" /> : (settings.representative?.charAt(0) || settings.companyName?.charAt(0) || 'U')}
             </div>
             <div className="text-sm pr-2">
               <p className="font-semibold text-gray-900 leading-tight">{settings.representative || 'Administrator'}</p>
               <p className="text-xs text-gray-500 leading-tight">{settings.companyName || 'Company'}</p>
             </div>
           </div>

           <div className="relative w-full md:w-auto">
             <button 
               onClick={handleSaveSettings}
               className="flex w-full justify-center items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3.5 sm:py-3 rounded-xl font-medium transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] active:scale-[0.98] outline-none"
             >
               <Save className="w-5 h-5 sm:w-4 sm:h-4" />
               <span>{t('saveSettings')}</span>
             </button>
             {feedbackMsg && (
               <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-top-2">
                 {feedbackMsg}
               </div>
             )}
           </div>
        </div>
      </div>

      <div className="space-y-12">
        
        {/* GROUP 1: ACCOUNT */}
        <div>
          <GroupTitle>Account</GroupTitle>
          <div className="bg-white/80 backdrop-blur-md rounded-[24px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden transition-all duration-300">
            
            {/* 1. Profile / Company */}
            <SectionBlock title={t('profileCompany')} description={t('profileDesc')} icon={Building2}>
              <div className="flex flex-col gap-8">
                <div className="flex items-start gap-6">
                  <div 
                    className="w-24 h-24 shrink-0 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-gray-400 transition-all overflow-hidden relative group shadow-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {settings.logo ? (
                      <img src={settings.logo} className="w-full h-full object-cover" alt="Company Logo" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-gray-400 mb-1 group-hover:text-gray-500 transition-colors" />
                        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{t('uploadLogo')}</span>
                      </>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs font-semibold px-2 py-1 bg-black/60 rounded backdrop-blur-sm">{t('change')}</span>
                    </div>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t('roleLabel')}</label>
                    <div className="relative">
                      <select name="role" value={settings.role} onChange={handleChange} className={selectBaseClasses + " pl-4"}>
                        <option value="Employer">{t('employerRole')}</option>
                        <option value="Employee">{t('employeeRole')}</option>
                      </select>
                      <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-4 pointer-events-none rotate-90" />
                    </div>
                  </div>
                </div>

                {settings.role === 'Employer' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t('companyName')}</label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                        <input type="text" name="companyName" value={settings.companyName} onChange={handleChange} className={inputBaseClasses + " pl-11"} placeholder="Acme Inc." />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t('legalRep')}</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                        <input type="text" name="representative" value={settings.representative} onChange={handleChange} className={inputBaseClasses + " pl-11"} placeholder="John Doe" />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t('address')}</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                        <input type="text" name="address" value={settings.address} onChange={handleChange} className={inputBaseClasses + " pl-11"} placeholder="123 Business Rd, City, Country" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t('emailLabel')}</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                        <input type="email" name="email" value={settings.email} onChange={handleChange} className={inputBaseClasses + " pl-11"} placeholder="contact@acme.com" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">{t('phoneLabel')}</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                        <input type="text" name="phone" value={settings.phone} onChange={handleChange} className={inputBaseClasses + " pl-11"} placeholder="+1 234 567 890" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </SectionBlock>

            {/* 2. Security */}
            <SectionBlock title={t('security')} description={t('secDesc')} icon={Shield} noBorder>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl gap-4 hover:shadow-sm transition-shadow">
                  <div className="w-full">
                    <p className="font-semibold text-gray-900">{t('changePassword')}</p>
                    <p className="text-sm text-gray-500 mt-0.5">Secure your account with a strong password</p>
                  </div>
                  <button onClick={() => alert('Password reset link sent to your email.')} className="whitespace-nowrap px-5 py-2.5 bg-white border border-gray-200 shadow-sm text-gray-700 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all font-medium w-full sm:w-auto active:scale-[0.98]">
                    {t('changePassword')}
                  </button>
                </div>
                <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl hover:shadow-sm transition-shadow">
                  <div className="pr-4">
                    <p className="font-semibold text-gray-900">{t('enable2fa')}</p>
                    <p className="text-sm text-gray-500 mt-0.5">Add an extra layer of security</p>
                  </div>
                  <Toggle active={settings.twoFactorAuth} onChange={v => updateSettings({ twoFactorAuth: v })} />
                </div>
              </div>
            </SectionBlock>

          </div>
        </div>

        {/* GROUP 2: PREFERENCES */}
        <div>
          <GroupTitle>Preferences</GroupTitle>
          <div className="bg-white/80 backdrop-blur-md rounded-[24px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden transition-all duration-300">
            
            {/* 3. Language & Region */}
            <SectionBlock title={t('langRegion')} description={t('langDesc')} icon={Globe}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('appLanguage')}</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                    <select name="language" value={settings.language} onChange={(e) => { handleChange(e); i18n.changeLanguage(e.target.value); showFeedback('Language updated'); }} className={selectBaseClasses + " pl-11"}>
                      {Object.keys(LANGUAGES).map(lang => (
                        <option key={lang} value={lang}>{LANGUAGES[lang as keyof typeof LANGUAGES]}</option>
                      ))}
                    </select>
                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-4 pointer-events-none rotate-90" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('dateFormat')}</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-gray-400 absolute left-4 top-4" />
                    <select name="dateFormat" value={settings.dateFormat} onChange={handleChange} className={selectBaseClasses + " pl-11"}>
                      <option value="DD.MM.YYYY">DD.MM.YYYY (31.12.2026)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
                    </select>
                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-4 pointer-events-none rotate-90" />
                  </div>
                </div>
              </div>
            </SectionBlock>

            {/* 4. Theme */}
            <SectionBlock title={t('theme')} description={t('themeDesc')} icon={Palette}>
              <div className="flex gap-4 p-1.5 bg-gray-100/50 rounded-2xl border border-gray-100">
                {(['light', 'dark', 'system'] as const).map(th => (
                  <button 
                    key={th}
                    onClick={() => { updateSettings({ theme: th }); showFeedback('Theme updated'); }}
                    className={`flex-1 flex justify-center py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${settings.theme === th ? 'bg-white text-gray-900 shadow-[0_2px_8px_rgba(0,0,0,0.06)]' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'}`}
                  >
                    {t(`${th}Theme`)}
                  </button>
                ))}
              </div>
            </SectionBlock>

            {/* 5. Notifications */}
            <SectionBlock title={t('notifications')} description={t('notifDesc')} icon={Bell} noBorder>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl hover:shadow-sm transition-shadow">
                  <div className="pr-4">
                    <p className="font-semibold text-gray-900">{t('emailNotif')}</p>
                    <p className="text-sm text-gray-500 mt-0.5">Receive updates via email</p>
                  </div>
                  <Toggle active={settings.emailNotifications} onChange={v => updateSettings({ emailNotifications: v })} />
                </div>
                <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl hover:shadow-sm transition-shadow">
                  <div className="pr-4">
                    <p className="font-semibold text-gray-900">{t('pushNotif')}</p>
                    <p className="text-sm text-gray-500 mt-0.5">Receive browser push notifications</p>
                  </div>
                  <Toggle active={settings.pushNotifications} onChange={v => updateSettings({ pushNotifications: v })} />
                </div>
              </div>
            </SectionBlock>

          </div>
        </div>

        {/* GROUP 3: SYSTEM */}
        <div>
          <GroupTitle>System</GroupTitle>
          <div className="bg-white/80 backdrop-blur-md rounded-[24px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden transition-all duration-300">
            
            {/* 6. Backup */}
            <SectionBlock title={t('backup')} description={t('backupDesc')} icon={Download}>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={handleDownloadBackup} className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-white border border-gray-200 shadow-sm text-gray-700 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all font-medium active:scale-[0.98]">
                  <Download className="w-5 h-5 text-gray-400" /> {t('backupData')}
                </button>
                <div className="flex-1">
                  <input type="file" ref={restoreInputRef} onChange={handleRestoreBackup} accept=".json" className="hidden" />
                  <button onClick={() => restoreInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 py-3.5 bg-white border border-gray-200 shadow-sm text-gray-700 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all font-medium active:scale-[0.98]">
                    <UploadCloud className="w-5 h-5 text-gray-400" /> {t('restoreData')}
                  </button>
                </div>
              </div>
            </SectionBlock>

            {/* 7. PDF Settings */}
            <SectionBlock title={t('pdfSettings')} description={t('pdfDesc')} icon={FileText}>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl hover:shadow-sm transition-shadow">
                  <div className="pr-4">
                    <p className="font-semibold text-gray-900">{t('showLogoPdf')}</p>
                    <p className="text-sm text-gray-500 mt-0.5">Include company logo in generated PDFs</p>
                  </div>
                  <Toggle active={settings.pdfLogo} onChange={v => updateSettings({ pdfLogo: v })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('defaultStyle')}</label>
                  <div className="relative">
                    <select name="pdfStyle" value={settings.pdfStyle} onChange={handleChange} className={selectBaseClasses}>
                      <option value="modern">{t('styleModern')}</option>
                      <option value="classic">{t('styleClassic')}</option>
                    </select>
                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-4 pointer-events-none rotate-90" />
                  </div>
                </div>
              </div>
            </SectionBlock>

            {/* 8. AI Settings */}
            <SectionBlock title={t('aiSettings')} description={t('aiDesc')} icon={Wand2}>
              <div className="flex items-center justify-between p-5 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 border border-blue-100/60 rounded-2xl hover:shadow-sm transition-shadow">
                <div className="pr-4">
                  <p className="font-semibold text-gray-900">{t('aiAutoFill')}</p>
                  <p className="text-sm text-blue-600/70 mt-0.5">Automate inputs with AI assistance</p>
                </div>
                <Toggle active={settings.aiAutoFill} onChange={v => updateSettings({ aiAutoFill: v })} />
              </div>
            </SectionBlock>

            {/* 9. App Info */}
            <SectionBlock title={t('appInfo')} description={t('appDesc')} icon={Info} noBorder>
              <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-2">
                <div className="flex justify-between items-center p-4 text-sm hover:bg-white rounded-xl transition-colors">
                  <span className="text-gray-500 font-medium">{t('version')}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-900 bg-gray-200/50 px-2.5 py-1 rounded-md text-xs font-semibold">1.0.0</span>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                </div>
                <div className="flex justify-between items-center p-4 text-sm border-t border-gray-100 hover:bg-white rounded-xl transition-colors">
                  <span className="text-gray-500 font-medium">{t('support')}</span>
                  <a href="mailto:Gashi.sc24@gmail.com" className="font-medium text-blue-600 hover:text-blue-700 transition-colors">Gashi.sc24@gmail.com</a>
                </div>
                <div className="flex justify-between items-center p-4 text-sm border-t border-gray-100 hover:bg-white rounded-xl transition-colors">
                  <span className="text-gray-500 font-medium">{t('privacy')}</span>
                  <button className="font-medium text-gray-400 cursor-not-allowed transition-colors" disabled>View Policy (Coming Soon)</button>
                </div>
              </div>
            </SectionBlock>

          </div>
        </div>

      </div>
    </div>
  );
};


