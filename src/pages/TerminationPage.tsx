import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useCountry } from '../lib/CountryContext';
import { getCountryRules } from '../lib/types';
import { jsPDF } from 'jspdf';
import { format, differenceInMonths, differenceInYears } from 'date-fns';
import { useSettings } from '../lib/settingsStore';

export const TerminationPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { selectedCountry } = useCountry();
  const { settings } = useSettings();

  const [role, setRole] = useState<'employer' | 'employee'>(settings.role === 'Employee' ? 'employee' : 'employer');
  const [personalData, setPersonalData] = useState({ firstName: '', lastName: '', address: '', birthdate: '' });
  const [companyData, setCompanyData] = useState({ name: settings.companyName, address: settings.address, repName: settings.representative });
  const [employmentDetails, setEmploymentDetails] = useState({ startDate: '', isProbation: 'no', contractType: 'permanent' });
  const [terminationDetails, setTerminationDetails] = useState({ terminationDate: '', reason: '', noticePeriod: '' });
  const [autoNoticePeriod, setAutoNoticePeriod] = useState<string>('');

  const [showPreview, setShowPreview] = useState(false);

  // Auto-calculate notice period
  useEffect(() => {
    const rules = getCountryRules(selectedCountry);
    let calculated = rules.noticePeriod;
    
    if (employmentDetails.startDate) {
      const start = new Date(employmentDetails.startDate);
      const end = terminationDetails.terminationDate ? new Date(terminationDetails.terminationDate) : new Date();
      const years = differenceInYears(end, start);
      const months = differenceInMonths(end, start);

      if (employmentDetails.isProbation === 'yes') {
        if (selectedCountry === 'DE') calculated = '2 weeks (Probation)';
        else if (selectedCountry === 'GB') calculated = '1 week (Probation)';
        else if (selectedCountry === 'AL' || selectedCountry === 'XK') calculated = '7 days (Probation)';
        else if (selectedCountry === 'IT') calculated = 'Immediate (Probation)';
        else if (selectedCountry === 'RU') calculated = '3 days (Probation)';
        else calculated = '14 days (Probation)';
      } else {
        if (selectedCountry === 'DE') {
           if (years >= 20) calculated = '7 months to the end of a calendar month';
           else if (years >= 15) calculated = '6 months to the end of a calendar month';
           else if (years >= 12) calculated = '5 months to the end of a calendar month';
           else if (years >= 10) calculated = '4 months to the end of a calendar month';
           else if (years >= 8) calculated = '3 months to the end of a calendar month';
           else if (years >= 5) calculated = '2 months to the end of a calendar month';
           else if (years >= 2) calculated = '1 month to the end of a calendar month';
           else calculated = '4 weeks to the 15th or end of a calendar month';
        } else if (selectedCountry === 'GB') {
           if (years > 1 && years < 12) calculated = `${years} weeks`;
           else if (years >= 12) calculated = '12 weeks';
           else calculated = '1 week';
        } else if (selectedCountry === 'XK') {
           if (years > 10) calculated = '60 days';
           else if (years > 2) calculated = '45 days';
           else calculated = '30 days';
        }
      }
    }
    
    setAutoNoticePeriod(calculated);
  }, [selectedCountry, employmentDetails.isProbation, employmentDetails.startDate, terminationDetails.terminationDate]);

  const generateTerminationText = () => {
    const finalNoticePeriod = terminationDetails.noticePeriod || autoNoticePeriod;
    const rules = getCountryRules(selectedCountry);

    let text = '';
    if (role === 'employer') {
      text = `${t('termSubjEmployer')}

${t('termBodyEmployer1')} ${personalData.lastName},

${t('termBodyEmployer2')} ${employmentDetails.startDate} ${t('termBodyEmployer3')} ${terminationDetails.terminationDate}.

${t('termBodyEmployer4')} ${rules.law} ${t('termBodyEmployer5')} ${finalNoticePeriod}.
${terminationDetails.reason ? `\n${t('termReason')} ${terminationDetails.reason}` : ''}

${t('termBodyEmployer6')}

${t('termBodyEmployer7')}

${t('termSincerely')}

${companyData.name}
${companyData.repName}`;
    } else {
      text = `${t('termSubjEmployee')}

${t('termBodyEmployee1')} ${companyData.repName},

${t('termBodyEmployee2')} ${companyData.name}. 

${t('termBodyEmployee3')} ${finalNoticePeriod} ${t('termBodyEmployee4')} ${rules.law}, ${t('termBodyEmployee5')} ${terminationDetails.terminationDate}.
${terminationDetails.reason ? `\n${t('termReasonEmployee')} ${terminationDetails.reason}` : ''}

${t('termBodyEmployee6')}

${t('termSincerely')}

${personalData.firstName} ${personalData.lastName}`;
    }
    return text;
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "normal");
    
    let sender = '';
    let receiver = '';
    if (role === 'employer') {
      sender = `${companyData.name}\n${companyData.address}`;
      receiver = `${personalData.firstName} ${personalData.lastName}\n${personalData.address}`;
    } else {
      sender = `${personalData.firstName} ${personalData.lastName}\n${personalData.address}`;
      receiver = `${companyData.name}\n${companyData.address}`;
    }

    doc.setFontSize(10);
    doc.text(sender, 20, 20);
    doc.text(receiver, 20, 60);

    const dateStr = format(new Date(), 'dd.MM.yyyy');
    doc.text(`Date: ${dateStr}`, 150, 20);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(t('terminationTitle'), 20, 90);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    
    const text = generateTerminationText();

    const lines = doc.splitTextToSize(text, 170);
    doc.text(lines, 20, 110, { lineHeightFactor: 1.5 });

    const yStart = 110 + (lines.length * 7) + 20;
    
    doc.line(20, yStart, 80, yStart);
    doc.text(t('signatureWord'), 20, yStart + 5);
    doc.setFontSize(10);
    if (role === 'employer') {
        doc.text(companyData.repName || 'Employer Representative', 20, yStart + 10);
    } else {
        doc.text(`${personalData.firstName} ${personalData.lastName}`.trim() || 'Employee Name', 20, yStart + 10);
    }

    doc.save('Termination.pdf');
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">{t('terminationTitle')}</h2>
        <p className="text-gray-500">{t('terminationDesc')}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 transition-all hover:shadow-md mb-8">
        <h3 className="text-xl font-bold text-gray-900 mb-6">{t('roleSelectionHeading')}</h3>
        <div className="flex gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input type="radio" className="peer w-5 h-5 opacity-0 absolute" checked={role === 'employer'} onChange={() => setRole('employer')} />
              <div className="w-5 h-5 rounded-full border-2 border-gray-300 peer-checked:border-blue-600 peer-checked:bg-blue-600 transition-all"></div>
              <div className="absolute w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100 transition-all"></div>
            </div>
            <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">{t('employerTerminates')}</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input type="radio" className="peer w-5 h-5 opacity-0 absolute" checked={role === 'employee'} onChange={() => setRole('employee')} />
              <div className="w-5 h-5 rounded-full border-2 border-gray-300 peer-checked:border-blue-600 peer-checked:bg-blue-600 transition-all"></div>
              <div className="absolute w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100 transition-all"></div>
            </div>
            <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">{t('employeeTerminates')}</span>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6">
           <h3 className="text-xl font-bold text-gray-900">{t('employeeData')}</h3>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('firstName')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" placeholder={t('firstName')} value={personalData.firstName} onChange={e => setPersonalData(x => ({...x, firstName: e.target.value}))} />
          </div>
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('lastName')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" placeholder={t('lastName')} value={personalData.lastName} onChange={e => setPersonalData(x => ({...x, lastName: e.target.value}))} />
          </div>
          <div className="md:col-span-2">
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('address')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" placeholder={t('address')} value={personalData.address} onChange={e => setPersonalData(x => ({...x, address: e.target.value}))} />
          </div>
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('birthdate')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" type="date" value={personalData.birthdate} onChange={e => setPersonalData(x => ({...x, birthdate: e.target.value}))} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6">
          <h3 className="text-xl font-bold text-gray-900">{t('companyData')}</h3>
        </div>
        <div className="p-8 grid grid-cols-1 gap-6">
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('companyName')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none" placeholder={t('companyName')} value={companyData.name} onChange={e => setCompanyData(x => ({...x, name: e.target.value}))} />
          </div>
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('address')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none" placeholder={t('address')} value={companyData.address} onChange={e => setCompanyData(x => ({...x, address: e.target.value}))} />
          </div>
          <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('legalRep')}</label>
             <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none" placeholder={t('legalRep')} value={companyData.repName} onChange={e => setCompanyData(x => ({...x, repName: e.target.value}))} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6">
           <h3 className="text-xl font-bold text-gray-900">{t('jobDetails')}</h3>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('startDate')}</label>
            <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none" type="date" value={employmentDetails.startDate} onChange={e => setEmploymentDetails(x => ({...x, startDate: e.target.value}))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('inProbation')}</label>
            <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none cursor-pointer" value={employmentDetails.isProbation} onChange={e => setEmploymentDetails(x => ({...x, isProbation: e.target.value}))}>
              <option value="yes">{t('yes')}</option>
              <option value="no">{t('no')}</option>
            </select>
          </div>
          <div className="md:col-span-2">
             <label className="block text-sm font-semibold text-gray-700 mb-2">{t('contractType')}</label>
             <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none cursor-pointer" value={employmentDetails.contractType} onChange={e => setEmploymentDetails(x => ({...x, contractType: e.target.value}))}>
               <option value="permanent">{t('permanent')}</option>
               <option value="fixed">{t('fixedTerm', 'Fixed Term / With deadline')}</option>
             </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6">
           <h3 className="text-xl font-bold text-gray-900">{t('terminationTitle')}</h3>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('terminationDate')}</label>
            <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none" type="date" value={terminationDetails.terminationDate} onChange={e => setTerminationDetails(x => ({...x, terminationDate: e.target.value}))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('noticePeriodLabel')}</label>
            <input className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none" placeholder={autoNoticePeriod || "e.g. 4 weeks"} value={terminationDetails.noticePeriod} onChange={e => setTerminationDetails(x => ({...x, noticePeriod: e.target.value}))} />
            <p className="text-xs text-gray-500 mt-2">{t('leavesEmptyAutocalculated', 'Leaves empty to use auto-calculated:')} <span className="font-medium text-gray-700">{autoNoticePeriod}</span></p>
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('reasonForTermination')}</label>
            <textarea className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl p-3.5 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none min-h-[120px] resize-y" placeholder={t('optional', 'Optional')} value={terminationDetails.reason} onChange={e => setTerminationDetails(x => ({...x, reason: e.target.value}))} />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 mb-10">
         <button onClick={() => setShowPreview(true)} className="flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-10 rounded-xl shadow-lg shadow-blue-500/25 transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
           {t('terminationPreview')}
         </button>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50/80">
              <h2 className="text-lg font-bold text-gray-900">{t('terminationPreview')}</h2>
              <button 
                onClick={() => setShowPreview(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200/50 rounded-full transition-colors"
              >
                {t('close', 'Close')}
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-4 sm:p-8 bg-gray-100 flex justify-center">
               <div className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-lg border border-gray-200 p-10 sm:p-16 text-sm text-gray-900 whitespace-pre-wrap font-serif leading-relaxed" dir={i18n.language === 'ar' ? 'rtl' : undefined}>
                 <div className="mb-14 flex flex-col gap-8">
                   <div className="text-gray-500 whitespace-pre-line leading-snug">
                     {role === 'employer' ? `${companyData.name}\n${companyData.address}` : `${personalData.firstName} ${personalData.lastName}\n${personalData.address}`}
                   </div>
                   <div className="text-gray-900 font-medium whitespace-pre-line leading-snug">
                     {role === 'employer' ? `${personalData.firstName} ${personalData.lastName}\n${personalData.address}` : `${companyData.name}\n${companyData.address}`}
                   </div>
                   <div className="text-right text-gray-600 italic">
                     {t('dateLabel', 'Date:')} {format(new Date(), 'dd.MM.yyyy')}
                   </div>
                 </div>

                 <h1 className="text-2xl font-bold mb-10 uppercase tracking-wide border-b pb-4 border-gray-200">{t('terminationTitle')}</h1>
                 
                 <div className="mb-16 text-[14px] leading-loose text-justify text-gray-800">
                   {generateTerminationText()}
                 </div>

                 <div className="flex flex-col gap-4 mt-24 pt-12 border-t border-gray-300">
                   <div className="w-56">
                     <p className="text-gray-600 mb-8">{t('signatureWord')}</p>
                     <div className="border-t border-gray-400 mb-2"></div>
                     <p className="font-semibold text-gray-900">
                       {role === 'employer' ? (companyData.repName || t('employerRepPlaceholder', 'Employer Representative')) : (`${personalData.firstName} ${personalData.lastName}`.trim() || t('employeeNamePlaceholder', 'Employee Name'))}
                     </p>
                   </div>
                 </div>
               </div>
            </div>

            <div className="px-6 py-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
               <button onClick={() => setShowPreview(false)} className="w-full sm:w-auto px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all outline-none focus:ring-2 focus:ring-gray-200">{t('editForm')}</button>
               <button onClick={() => generatePDF()} className="w-full sm:w-auto px-8 py-3 text-sm font-bold text-white bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900 rounded-xl transition-all shadow-md active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900">{t('downloadPdf')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
