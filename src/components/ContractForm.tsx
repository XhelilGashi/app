import React from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contractSchema } from '../lib/schema';
import { ContractData } from '../lib/types';
import { useCountry } from '../lib/CountryContext';
import { useFormPreview } from '../lib/FormPreviewContext';
import { Building, User, Briefcase, Eye } from 'lucide-react';
import { ContractPreviewModal } from './ContractPreviewModal';

import { usePathname, useSearchParams } from '../lib/router';
import { useEmployees } from '../lib/employeeStore';
import { useSettings } from '../lib/settingsStore';

export const ContractForm = () => {
  const { t, i18n } = useTranslation();
  const { selectedCountry } = useCountry();
  const { setData, editingContract } = useFormPreview();
  const [previewData, setPreviewData] = React.useState<ContractData | null>(null);

  const searchParams = useSearchParams();
  const employeeId = searchParams.get('employeeId');
  const { employees } = useEmployees();
  const { settings } = useSettings();

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ContractData>({
    resolver: zodResolver(contractSchema) as any,
    defaultValues: {
      country: 'XK',
      language: i18n.language as any,
      jobDetails: {
        weeklyHours: 40,
        salaryType: 'monthly'
      }
    }
  });

  const allData = watch();
  const allDataString = JSON.stringify(allData);

  React.useEffect(() => {
    if (allDataString) {
      setData(JSON.parse(allDataString) as Partial<ContractData>);
    }
  }, [allDataString, setData]);

  React.useEffect(() => {
    if (editingContract) {
      reset(editingContract);
    } else {
      if (employeeId) {
        const emp = employees.find(e => e.id === Number(employeeId));
        if (emp) {
          setValue('employeeData.firstName', emp.firstName);
          setValue('employeeData.lastName', emp.lastName);
          setValue('employeeData.address', emp.address);
          setValue('jobDetails.position', emp.role);
        }
      }
      if (settings.companyName && !allData.companyData?.name) {
        setValue('companyData.name', settings.companyName);
        setValue('companyData.address', settings.address);
        setValue('companyData.cityZip', settings.cityZip);
        setValue('companyData.repFirstName', settings.representative?.split(' ')[0] || '');
        setValue('companyData.repLastName', settings.representative?.split(' ').slice(1).join(' ') || '');
      }
    }
  }, [editingContract, reset, employeeId, employees, setValue, settings]);

  const onSubmit = (data: any) => {
    setPreviewData(data as ContractData);
  };

  const selectedCountryWatch = watch('country');

  React.useEffect(() => {
    setValue('country', selectedCountry);
  }, [selectedCountry, setValue]);

  React.useEffect(() => {
    setValue('language', i18n.language as any);
  }, [i18n.language, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-12 max-w-5xl mx-auto">

      {/* Company Data Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600 shadow-sm border border-blue-100/50">
            <Building className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t('companyData')}</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('companyName')}</label>
            <input {...register('companyData.name')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('address')}</label>
            <input {...register('companyData.address')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('cityZip')}</label>
            <input {...register('companyData.cityZip')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
          <div className="md:col-span-2 pt-4 border-t border-gray-100 mt-2">
            <label className="block text-sm font-semibold text-gray-700 mb-4">{t('legalRep')}</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input {...register('companyData.repFirstName')} placeholder={t('firstName')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
              <input {...register('companyData.repLastName')} placeholder={t('lastName')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
              <input {...register('companyData.repPosition')} placeholder={t('repRole')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Employee Data Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600 shadow-sm border border-blue-100/50">
             <User className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t('employeeData')}</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('firstName')}</label>
            <input {...register('employeeData.firstName')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 block p-3.5 transition-all outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('lastName')}</label>
            <input {...register('employeeData.lastName')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 block p-3.5 transition-all outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('birthdate')}</label>
            <input {...register('employeeData.birthdate')} type="date" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 block p-3.5 transition-all outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('address')}</label>
            <input {...register('employeeData.address')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 block p-3.5 transition-all outline-none" />
          </div>
        </div>
      </div>

      {/* Job Details Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
        <div className="bg-white border-b border-gray-100 px-8 py-6 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600 shadow-sm border border-blue-100/50">
             <Briefcase className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t('jobDetails')}</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('position')}</label>
            <input {...register('jobDetails.position')} type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('startDate')}</label>
            <input {...register('jobDetails.startDate')} type="date" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('contractType')}</label>
            <select {...register('jobDetails.contractType')} className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 outline-none transition-all cursor-pointer">
              <option value="permanent">{t('permanent')}</option>
              <option value="1-year">{t('oneYear')}</option>
              <option value="2-year">{t('twoYear')}</option>
            </select>
          </div>
          <div className="md:col-span-2 pt-4 border-t border-gray-100 mt-2">
            <label className="block text-sm font-semibold text-gray-700 mb-4">{t('salary')}</label>
            <div className="flex flex-col sm:flex-row gap-4">
              <input {...register('jobDetails.salary')} type="number" step="0.01" className="flex-1 w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" min="0" placeholder="0.00" />
              <select {...register('jobDetails.salaryType')} className="w-full sm:w-auto bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 outline-none transition-all cursor-pointer min-w-[140px]">
                <option value="monthly">{t('monthly')}</option>
                <option value="hourly">{t('perHour')}</option>
              </select>
              <select {...register('jobDetails.salaryFormat')} className="w-full sm:w-auto bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 outline-none transition-all cursor-pointer min-w-[140px]">
                <option value="gross">{t('gross')}</option>
                <option value="net">{t('net')}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('weeklyHours')}</label>
            <input {...register('jobDetails.weeklyHours')} type="number" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 transition-all outline-none" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end pt-4">
        <button 
          type="submit" 
          className="flex items-center justify-center gap-2 w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/25 active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Eye className="w-5 h-5" />
          {t('previewContract')}
        </button>
      </div>

      {previewData && (
        <ContractPreviewModal 
          data={previewData} 
          onClose={() => setPreviewData(null)} 
          onUpdateData={(newData) => {
            reset(newData);
            setPreviewData(newData);
          }}
        />
      )}
    </form>
  );
};
