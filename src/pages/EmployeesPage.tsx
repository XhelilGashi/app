import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, Users, TrendingUp, Edit2, Trash2, X, Camera } from 'lucide-react';
import { useEmployees, Employee } from '../lib/employeeStore';
import { navigate, usePathname, useSearchParams } from '../lib/router';

export const EmployeesPage: React.FC = () => {
  const { t } = useTranslation();
  const path = usePathname();
  const searchParams = useSearchParams();

  const { employees, setEmployees } = useEmployees();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'promote'>('add');
  
  const [currentEmployee, setCurrentEmployee] = useState<Partial<Employee>>({});

  useEffect(() => {
    if (path === '/employees/new') {
      const name = searchParams.get('name');
      setCurrentEmployee(name ? { firstName: name } : {});
      setModalMode('add');
      setIsModalOpen(true);
    }
  }, [path, searchParams]);

  const listRef = useRef<HTMLDivElement>(null);

  const handleAddClick = () => {
    setCurrentEmployee({});
    setModalMode('add');
    setIsModalOpen(true);
  };

  const handleViewClick = () => {
    listRef.current?.scrollIntoView({ behavior: 'smooth' });
    listRef.current?.classList.add('ring-2', 'ring-blue-500', 'transition-all', 'duration-500');
    setTimeout(() => {
      listRef.current?.classList.remove('ring-2', 'ring-blue-500');
    }, 1500);
  };

  const handleEditClick = (e: React.MouseEvent, emp: Employee) => {
    e.stopPropagation();
    setCurrentEmployee(emp);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setEmployees(emps => emps.filter(e => e.id !== id));
  };

  const handlePromoteClick = () => {
    if (employees.length === 0) return;
    setCurrentEmployee({ id: employees[0].id, level: employees[0].level });
    setModalMode('promote');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentEmployee({});
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentEmployee(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'add') {
      const newEmp: Employee = {
        id: Date.now(),
        firstName: currentEmployee.firstName || '',
        lastName: currentEmployee.lastName || '',
        role: currentEmployee.role || '',
        level: currentEmployee.level || '',
        address: currentEmployee.address || '',
        photo: currentEmployee.photo
      };
      setEmployees([...employees, newEmp]);
      
      try {
        import('../lib/activityStore').then(({ logActivity }) => {
          logActivity('employee', `Shtoi punonjës: ${newEmp.firstName} ${newEmp.lastName}`);
        });
      } catch (e) {}
    } else if (modalMode === 'edit') {
      setEmployees(emps => emps.map(emp => emp.id === currentEmployee.id ? { ...emp, ...currentEmployee } as Employee : emp));
    } else if (modalMode === 'promote') {
      setEmployees(emps => emps.map(emp => emp.id === currentEmployee.id ? { ...emp, level: currentEmployee.level || '' } : emp));
    }
    closeModal();
  };

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">{t('employees')}</h2>
        <p className="text-gray-500">{t('employeesDesc')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <button onClick={handleAddClick} className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-gray-200 rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <UserPlus className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-900">{t('addEmployee')}</span>
        </button>

        <button onClick={handleViewClick} className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-gray-200 rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Users className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-900">{t('viewEmployees')}</span>
        </button>

        <button onClick={handlePromoteClick} className="flex flex-col items-center justify-center gap-3 p-6 bg-white border border-gray-200 rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="font-semibold text-gray-900">{t('promoteEmployee')}</span>
        </button>
      </div>

      <div ref={listRef} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-semibold text-gray-900">{t('allEmployees')}</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {employees.map(emp => (
            <div 
              key={emp.id} 
              onClick={() => navigate(`/employees/${emp.id}`)}
              className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 font-bold text-lg border border-gray-200 shadow-sm shrink-0 overflow-hidden">
                  {emp.photo ? (
                    <img src={emp.photo} alt={`${emp.firstName} ${emp.lastName}`} className="w-full h-full object-cover" />
                  ) : (
                    <>{emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}</>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{emp.firstName} {emp.lastName}</h4>
                  <p className="text-sm text-gray-500">{emp.role} {emp.level ? `• ${emp.level}` : ''}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={(e) => handleEditClick(e, emp)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title={t('edit')}>
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={(e) => handleDeleteClick(e, emp.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title={t('delete')}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {employees.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              {t('employeeNotFound')}
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
              <h3 className="text-xl font-bold text-gray-900">
                {modalMode === 'add' ? t('addEmployee') : modalMode === 'edit' ? t('edit') : t('promoteEmployee')}
              </h3>
              <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {modalMode !== 'promote' && (
                    <>
                      <div className="flex flex-col items-center justify-center mb-6">
                        <div className="relative group">
                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400 font-bold text-2xl border-2 border-dashed border-gray-300 shadow-sm overflow-hidden group-hover:border-blue-400 transition-colors">
                            {currentEmployee.photo ? (
                              <img src={currentEmployee.photo} alt="Avatar" className="w-full h-full object-cover" />
                            ) : currentEmployee.firstName ? (
                              <span className="text-gray-600">
                                {currentEmployee.firstName.charAt(0)}{currentEmployee.lastName?.charAt(0) || ''}
                              </span>
                            ) : (
                              <Camera className="w-8 h-8 opacity-50" />
                            )}
                          </div>
                          <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-lg ring-2 ring-white">
                            <Camera className="w-4 h-4" />
                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                          </label>
                        </div>
                        <span className="text-sm text-gray-500 mt-2">{t('uploadPhoto', 'Upload Photo')}</span>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('firstName')} <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          required 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.firstName || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, firstName: e.target.value})} 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('lastName')} <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          required 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.lastName || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, lastName: e.target.value})} 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('position')} <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          required 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.role || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, role: e.target.value})} 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('level', 'Grada')}</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.level || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, level: e.target.value})} 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')}</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.address || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, address: e.target.value})} 
                        />
                      </div>
                    </>
                  )}
                  
                  {modalMode === 'promote' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('selectEmployee', 'Selekto Punonjësin')} <span className="text-red-500">*</span></label>
                        <select 
                          required 
                          className="w-full px-4 py-3 min-h-[48px] border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                          value={currentEmployee.id || ''} 
                          onChange={e => {
                            const id = Number(e.target.value);
                            const emp = employees.find(e => e.id === id);
                            setCurrentEmployee({ id, level: emp?.level || '' });
                          }}
                        >
                          <option value="">{t('selectEmployeePlaceholder', 'Selekto...')}</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('newLevel', 'Grada e re')} <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          required 
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          value={currentEmployee.level || ''} 
                          onChange={e => setCurrentEmployee({...currentEmployee, level: e.target.value})} 
                        />
                      </div>
                    </>
                  )}
                </div>
                
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-end shrink-0 pt-4 border-t border-gray-100">
                  <button 
                    type="button" 
                    onClick={closeModal} 
                    className="w-full sm:w-auto px-5 py-3 sm:py-2.5 min-h-[48px] sm:min-h-0 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all text-center"
                  >
                    {t('cancel', 'Anulo')}
                  </button>
                  <button 
                    type="submit" 
                    className="w-full sm:w-auto px-5 py-3 sm:py-2.5 min-h-[48px] sm:min-h-0 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm border border-transparent transition-all text-center"
                  >
                    {t('save')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

