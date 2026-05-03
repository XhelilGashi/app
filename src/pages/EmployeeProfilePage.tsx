import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, User, Briefcase, MapPin, Award, Edit2, TrendingUp, CalendarX2, FileSignature, X } from 'lucide-react';
import { useEmployees, Employee } from '../lib/employeeStore';
import { navigate, useParams } from '../lib/router';

export const EmployeeProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const { employees, updateEmployee } = useEmployees();
  
  const employee = employees.find(e => e.id === Number(id));

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'promote' | 'absence'>('edit');
  
  const [formData, setFormData] = useState<Partial<Employee>>({});
  const [absenceData, setAbsenceData] = useState<{ date: string, type: 'sick' | 'vacation' }>({ date: '', type: 'vacation' });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      updateEmployee({
        ...employee,
        [type]: reader.result
      } as Employee);
    };

    reader.readAsDataURL(file);
  };

  if (!employee) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('employeeNotFound')}</h2>
        <button 
          onClick={() => navigate('/employees')}
          className="text-blue-600 hover:underline flex items-center justify-center gap-2 mx-auto"
        >
          <ArrowLeft className="w-4 h-4" /> {t('back')}
        </button>
      </div>
    );
  }

  const handleEditClick = () => {
    setFormData({ ...employee });
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handlePromoteClick = () => {
    setFormData({ id: employee.id, level: employee.level });
    setModalMode('promote');
    setIsModalOpen(true);
  };

  const handleAddAbsenceClick = () => {
    setAbsenceData({ date: '', type: 'vacation' });
    setModalMode('absence');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'edit') {
      updateEmployee({ ...employee, ...formData } as Employee);
    } else if (modalMode === 'promote') {
      updateEmployee({ ...employee, level: formData.level || '' });
    } else if (modalMode === 'absence') {
      updateEmployee({
        ...employee,
        absences: [...(employee.absences || []), absenceData]
      });
    }
    closeModal();
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-300">
      <button 
        onClick={() => navigate('/employees')}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('back')}
      </button>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div 
          className="h-32 w-full relative cursor-pointer group overflow-hidden"
          onClick={() => bannerInputRef.current?.click()}
        >
        {employee.banner ? (
          <img src={employee.banner} className="w-full h-full object-cover" alt="Banner" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-blue-100 to-indigo-100" />
        )}
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-white text-sm font-medium px-4 py-2 bg-black/40 rounded-lg backdrop-blur-sm">
            {t('changeBanner')}
          </span>
        </div>
      </div>
      
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={(e) => handleImageUpload(e, "photo")}
      />

      <input
        type="file"
        accept="image/*"
        ref={bannerInputRef}
        style={{ display: "none" }}
        onChange={(e) => handleImageUpload(e, "banner")}
      />

      <div className="px-8 pb-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end mb-8" style={{ marginTop: '-20px' }}>
          <div 
            className="w-24 h-24 rounded-2xl bg-white p-1.5 shadow-sm border border-gray-100 shrink-0 cursor-pointer group relative z-10"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-full h-full rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400 font-bold text-2xl overflow-hidden shadow-inner group-hover:opacity-80 transition-opacity">
              {employee.photo ? (
                <img src={employee.photo} alt={employee.firstName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-500">
                  {employee.firstName.charAt(0)}{employee.lastName?.charAt(0)}
                </span>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 py-1 bg-black/50 text-[10px] text-white text-center rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity">
              {t('changePhoto')}
            </div>
          </div>
            <div className="flex-1" style={{ marginTop: '16px' }}>
              <h1 className="text-3xl font-bold text-gray-900 leading-tight">
                {employee.firstName} {employee.lastName}
              </h1>
              <p className="text-lg text-gray-500">{employee.role}</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto mt-4 sm:mt-0">
              <button onClick={handleEditClick} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-medium transition-colors">
                <Edit2 className="w-4 h-4" />
                {t('editProfile')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">{t('contactInfo')}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-gray-50 text-gray-500 rounded-lg">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t('position')}</p>
                      <p className="text-sm text-gray-500">{employee.role}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-gray-50 text-gray-500 rounded-lg">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t('level')}</p>
                      <p className="text-sm text-gray-500">{employee.level || t('notSpecified')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-gray-50 text-gray-500 rounded-lg">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t('address')}</p>
                      <p className="text-sm text-gray-500">{employee.address || t('noAddress')}</p>
                    </div>
                  </div>
                </div>
              </div>
              {employee.absences && employee.absences.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">{t('absences')}</h3>
                  <div className="space-y-3">
                    {employee.absences.map((abs, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <span className="font-medium text-gray-900">{abs.date}</span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-md ${abs.type === 'vacation' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                          {abs.type === 'vacation' ? t('vacation') : t('sickLeave')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">{t('quickActions')}</h3>
              <div className="grid grid-cols-1 gap-3">
                <button onClick={handlePromoteClick} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-sm hover:bg-blue-50/50 transition-all text-left group">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-100 transition-colors">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('promote')}</h4>
                    <p className="text-sm text-gray-500">{t('promoteDesc')}</p>
                  </div>
                </button>
                <button onClick={handleAddAbsenceClick} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-sm hover:bg-orange-50/50 transition-all text-left group">
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl group-hover:bg-orange-100 transition-colors">
                    <CalendarX2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('addAbsence')}</h4>
                    <p className="text-sm text-gray-500">{t('addAbsenceDesc')}</p>
                  </div>
                </button>
                <button onClick={() => navigate(`/?employeeId=${employee.id}`)} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-green-200 hover:shadow-sm hover:bg-green-50/50 transition-all text-left group">
                  <div className="p-2.5 bg-green-50 text-green-600 rounded-xl group-hover:bg-green-100 transition-colors">
                    <FileSignature className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('createContract')}</h4>
                    <p className="text-sm text-gray-500">{t('createContractDesc')}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-xl font-bold text-gray-900">
                {modalMode === 'edit' ? t('editProfile') : modalMode === 'promote' ? t('promote') : t('addAbsence')}
              </h3>
              <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {modalMode === 'edit' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('firstName')} <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={formData.firstName || ''} 
                        onChange={e => setFormData({...formData, firstName: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('lastName')} <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={formData.lastName || ''} 
                        onChange={e => setFormData({...formData, lastName: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('position')} <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={formData.role || ''} 
                        onChange={e => setFormData({...formData, role: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('level')}</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={formData.level || ''} 
                        onChange={e => setFormData({...formData, level: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')}</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={formData.address || ''} 
                        onChange={e => setFormData({...formData, address: e.target.value})} 
                      />
                    </div>
                  </>
                )}
                
                {modalMode === 'promote' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('newLevel')} <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required 
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                      value={formData.level || ''} 
                      onChange={e => setFormData({...formData, level: e.target.value})} 
                    />
                  </div>
                )}

                {modalMode === 'absence' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('date')} <span className="text-red-500">*</span></label>
                      <input 
                        type="date" 
                        required 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={absenceData.date} 
                        onChange={e => setAbsenceData({...absenceData, date: e.target.value})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('absenceType')} <span className="text-red-500">*</span></label>
                      <select 
                        required 
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                        value={absenceData.type} 
                        onChange={e => setAbsenceData({...absenceData, type: e.target.value as 'sick' | 'vacation'})}
                      >
                        <option value="vacation">{t('vacation')}</option>
                        <option value="sick">{t('sickLeave')}</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
              
              <div className="mt-8 flex gap-3 justify-end">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm border border-transparent transition-all"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
