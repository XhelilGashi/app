import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ContractData } from '../lib/types';
import { generateCombinedPdfDataUri, generateAndDownloadPdfs, getContractSections, Section } from '../lib/pdfGenerator';
import { X, Download, Edit, Printer, Plus, Trash2, Check, ArrowLeft, Save } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../lib/useAuth';
import { useFormPreview } from '../lib/FormPreviewContext';

interface ContractPreviewModalProps {
  data: ContractData;
  onClose: () => void;
  onUpdateData?: (newData: ContractData) => void;
}

export const ContractPreviewModal: React.FC<ContractPreviewModalProps> = ({ data, onClose, onUpdateData }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { editingContract, setEditingContract } = useFormPreview();
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTier, setEditTier] = useState<'standard' | 'advanced'>('standard');
  const [editedSections, setEditedSections] = useState<Section[]>([]);
  const [standardEdits, setStandardEdits] = useState({
    customVacationDays: data.jobDetails.customVacationDays,
    customNoticePeriod: data.jobDetails.customNoticePeriod,
    customLaws: data.jobDetails.customLaws,
    weeklyHours: data.jobDetails.weeklyHours,
    salary: data.jobDetails.salary,
  });

  // Re-sync standard edits when data changes
  useEffect(() => {
    setStandardEdits({
      customVacationDays: data.jobDetails.customVacationDays,
      customNoticePeriod: data.jobDetails.customNoticePeriod,
      customLaws: data.jobDetails.customLaws,
      weeklyHours: data.jobDetails.weeklyHours,
      salary: data.jobDetails.salary,
    });
  }, [data]);

  useEffect(() => {
    let mounted = true;
    const generatePreview = async () => {
      try {
        const uri = await generateCombinedPdfDataUri(data, t('contractTitle'));
        if (mounted) setPdfUri(uri);
      } catch (e) {
        console.error('Failed to generate preview', e);
      }
    };
    generatePreview();
    return () => { mounted = false; };
  }, [data]);

  const handleDownload = async () => {
    setIsGenerating(true);
    setSuccess(false);
    try {
      await generateAndDownloadPdfs(data, t('contractTitle'));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      console.error(e);
      alert(t('error'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!user || !data) {
      if (!user) alert(t('loginRequired'));
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      // Check if we are editing an existing contract
      if (editingContract?.id) {
        await updateDoc(doc(db, 'contracts', editingContract.id), {
          ...data,
          updatedAt: serverTimestamp()
        });
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        const contractDataToSave = {
          ...data,
          userId: user.uid,
          createdAt: serverTimestamp()
        };
        const docRef = await addDoc(collection(db, 'contracts'), contractDataToSave);
        
        try {
          const { logActivity } = await import('../lib/activityStore');
          await logActivity('contract', `Krijoi kontratë: ${data?.employeeData?.firstName} ${data?.employeeData?.lastName}`);
        } catch (err) { console.error(err); }

        setEditingContract({ ...data, id: docRef.id, createdAt: new Date() } as any);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error('Error saving contract', e);
      alert(t('error'));
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = () => {
    setEditedSections(getContractSections(data, t('contractTitle')));
    setIsEditMode(true);
  };

  const handleSectionChange = (index: number, field: keyof Section, value: string) => {
    const newSections = [...editedSections];
    newSections[index] = { ...newSections[index], [field]: value };
    setEditedSections(newSections);
  };

  const handleRemoveSection = (index: number) => {
    const newSections = editedSections.filter((_, i) => i !== index);
    setEditedSections(newSections);
  };

  const handleAddSection = () => {
    const newSections = [...editedSections];
    const sigIndex = newSections.findIndex(s => s.isSignature);
    const spliceIndex = sigIndex !== -1 ? sigIndex : newSections.length;
    
    newSections.splice(spliceIndex, 0, {
      title: t('newSectionTitle', 'New Section'),
      content: t('newSectionContent', 'Enter custom content here...'),
      filename: `99_CustomSection.pdf`
    });
    setEditedSections(newSections);
  };

  const applyEdits = async () => {
    const newData = { ...data };
    if (editTier === 'advanced') {
      newData.customSections = editedSections;
    } else {
      newData.jobDetails = {
        ...newData.jobDetails,
        ...standardEdits
      };
      // Once we save standard edits, clear customSections so changes take effect via code gen
      newData.customSections = undefined;
    }
    
    if (onUpdateData) {
      onUpdateData(newData);
    }
    
    try {
      const uri = await generateCombinedPdfDataUri(newData, t('contractTitle'));
      setPdfUri(uri);
    } catch (e) {
      console.error('Failed to generate preview', e);
    }
    setIsEditMode(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-gray-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50/50 to-transparent shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{isEditMode ? t('editContract') : t('previewContract')}</h2>
            <p className="text-sm font-medium text-blue-600 mt-1">{data?.companyData?.name} - {data?.employeeData?.firstName} {data?.employeeData?.lastName}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-white rounded-full transition-all outline-none focus:ring-2 focus:ring-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!isEditMode ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-100 flex justify-center">
             <div className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-lg border border-gray-200 p-10 sm:p-16 text-sm text-gray-900 whitespace-pre-wrap font-serif leading-relaxed" dir={String(data?.language) === 'ar' ? 'rtl' : undefined}>
               <div className="mb-14 flex flex-col gap-8">
                 <div className="text-gray-500 whitespace-pre-line leading-snug">
                   {data?.companyData?.name}
                   {data?.companyData?.address ? `\n${data?.companyData?.address}` : ''}
                 </div>
                 <div className="text-gray-900 font-medium whitespace-pre-line leading-snug">
                   {data?.employeeData?.firstName} {data?.employeeData?.lastName}
                   {data?.employeeData?.address ? `\n${data?.employeeData?.address}` : ''}
                 </div>
                 <div className="text-right text-gray-600 italic">
                   {t('signatureWord')}: {new Intl.DateTimeFormat(i18n.language || 'en', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())}
                 </div>
               </div>

               <h1 className="text-2xl font-bold mb-10 text-center uppercase tracking-wide border-b pb-4 border-gray-200">{t('contractTitle')}</h1>
               
               <div className="flex flex-col gap-8 text-gray-800">
                 {getContractSections(data, t('contractTitle')).map((sec, idx) => (
                   <div key={idx} className="mb-2">
                     <h2 className="text-base font-bold mb-3 uppercase tracking-tight">{sec.title}</h2>
                     <div className="text-[14px] leading-loose text-justify">{sec.content}</div>
                   </div>
                 ))}
               </div>

               <div className="flex justify-between items-end mt-24 pt-12 border-t border-gray-300">
                 <div className="w-56 text-center">
                   <div className="border-t border-gray-400 mb-2"></div>
                   <p className="font-semibold text-gray-900 truncate">
                     {data?.companyData?.repFirstName} {data?.companyData?.repLastName}
                   </p>
                   <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">{t('employer')}</p>
                 </div>
                 <div className="w-56 text-center">
                   <div className="border-t border-gray-400 mb-2"></div>
                   <p className="font-semibold text-gray-900 truncate">
                     {data?.employeeData?.firstName} {data?.employeeData?.lastName}
                   </p>
                   <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">{t('employee')}</p>
                 </div>
               </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col">
            <div className="max-w-3xl mx-auto w-full mb-8">
              <div className="flex p-1.5 bg-gray-200/80 backdrop-blur-sm rounded-xl w-full max-w-sm mx-auto shadow-inner border border-gray-100">
                <button
                  onClick={() => setEditTier('standard')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${editTier === 'standard' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  {t('standardMode')}
                </button>
                <button
                  onClick={() => setEditTier('advanced')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${editTier === 'advanced' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  {t('advancedMode')}
                </button>
              </div>
            </div>

            {editTier === 'standard' ? (
              <div className="max-w-xl mx-auto w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t('workingHrsPerWeek')}</label>
                    <input 
                      type="number" 
                      value={standardEdits.weeklyHours}
                      onChange={(e) => setStandardEdits(s => ({...s, weeklyHours: Number(e.target.value)}))}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3.5 transition-all outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{t('salaryLabel')} ({data?.jobDetails?.salaryType === 'hourly' ? t('hrShort') : t('moShort')})</label>
                    <input 
                      type="number" 
                      value={standardEdits.salary}
                      onChange={(e) => setStandardEdits(s => ({...s, salary: Number(e.target.value)}))}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3.5 transition-all outline-none" 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('vacationDays')}</label>
                  <input 
                    type="number" 
                    value={standardEdits.customVacationDays || ''}
                    placeholder={t('egVacation', 'E.g. 24')}
                    onChange={(e) => setStandardEdits(s => ({...s, customVacationDays: Number(e.target.value) || undefined}))}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3.5 transition-all outline-none" 
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">{t('leaveEmptyDefault')}</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('noticePeriodLabel')}</label>
                  <input 
                    type="text" 
                    value={standardEdits.customNoticePeriod || ''}
                    placeholder={t('egNotice', 'E.g. 4 weeks')}
                    onChange={(e) => setStandardEdits(s => ({...s, customNoticePeriod: e.target.value}))}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3.5 transition-all outline-none" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t('appliedLawsContext')}</label>
                  <input 
                    type="text" 
                    value={standardEdits.customLaws || ''}
                    placeholder={t('egLaws', 'E.g. BGB (Bürgerliches Gesetzbuch)')}
                    onChange={(e) => setStandardEdits(s => ({...s, customLaws: e.target.value}))}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 p-3.5 transition-all outline-none" 
                  />
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto w-full space-y-6 pb-6">
                {editedSections.map((section, index) => (
                  <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
                    <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                      <input 
                        type="text" 
                        value={section.title}
                        onChange={(e) => handleSectionChange(index, 'title', e.target.value)}
                        className="font-bold text-gray-900 bg-transparent border-none focus:ring-0 p-1 w-full text-lg outline-none"
                      />
                      {!section.isSignature && (
                        <button 
                          onClick={() => handleRemoveSection(index)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all ml-2"
                          title={t('removeSection', 'Remove Section')}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                    <div className="p-6">
                      {section.isSignature ? (
                        <div className="text-sm text-gray-500 italic px-2 bg-gray-50/50 p-4 rounded-xl">
                          {section.content}
                        </div>
                      ) : (
                        <textarea
                          value={section.content}
                          onChange={(e) => handleSectionChange(index, 'content', e.target.value)}
                          className="w-full min-h-[160px] text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-y"
                        />
                      )}
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={handleAddSection}
                  className="w-full flex items-center justify-center gap-2 py-6 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all font-bold"
                >
                  <Plus className="w-6 h-6" />
                  {t('addClauseSection')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-6 py-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          {!isEditMode ? (
            <>
              <button 
                onClick={onClose}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all outline-none focus:ring-2 focus:ring-gray-200"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('editForm')}
              </button>
              
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <button 
                  onClick={startEditing}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-6 py-3 rounded-xl border border-indigo-100 font-bold transition-all outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <Edit className="w-4 h-4" />
                  {t('editContract')}
                </button>
                
                {success && <span className="text-sm font-medium text-green-600 hidden sm:inline-block px-2">{t('success')}</span>}
                <button 
                  onClick={handleDownload}
                  disabled={isGenerating || !pdfUri}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Printer className="w-4 h-4" />
                  )}
                  {isGenerating ? t('downloading') : t('downloadPdf')}
                </button>
                {saveSuccess && <span className="text-sm font-medium text-emerald-600 hidden sm:inline-block px-2 animate-pulse">{t('success')}</span>}
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {t('saveContract')}
                </button>
              </div>
            </>
          ) : (
            <>
              <button 
                onClick={() => setIsEditMode(false)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all outline-none focus:ring-2 focus:ring-gray-200"
              >
                <X className="w-4 h-4" />
                {t('cancel')}
              </button>
              <button 
                onClick={applyEdits}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 text-sm font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-xl transition-all shadow-md active:scale-[0.98] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <Check className="w-4 h-4" />
                {t('applyChanges')}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
