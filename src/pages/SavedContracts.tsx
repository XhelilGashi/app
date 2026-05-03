import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { collection, query, where, getDocs, orderBy, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import { ContractData } from '../lib/types';
import { generateAndDownloadPdfs } from '../lib/pdfGenerator';
import { Download, FileText, Calendar, Globe, Eye, Edit } from 'lucide-react';
import { format } from 'date-fns';
import { ContractPreviewModal } from '../components/ContractPreviewModal';
import { useFormPreview } from '../lib/FormPreviewContext';

interface SavedContractsProps {
  setTab: (tab: string) => void;
}

export const SavedContracts: React.FC<SavedContractsProps> = ({ setTab }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [contracts, setContracts] = useState<(ContractData & { id: string; createdAt: Date })[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewData, setPreviewData] = useState<ContractData | null>(null);
  const { setEditingContract } = useFormPreview();

  const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchContracts = async () => {
      try {
        const q = query(
          collection(db, 'contracts'), 
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })) as any[];
        setContracts(data);
      } catch (err) {
        console.error("Error fetching contracts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContracts();
  }, [user]);

  const handleUpdateContract = async (newData: ContractData) => {
    if ((newData as any).id) {
      try {
        await updateDoc(doc(db, 'contracts', (newData as any).id), {
          ...newData,
          updatedAt: serverTimestamp()
        });
        setContracts(contracts.map(c => c.id === (newData as any).id ? { ...newData, id: c.id, createdAt: c.createdAt } as any : c));
        setPreviewData(newData as any);
      } catch (e) {
        console.error('Error updating contract', e);
        alert(t('error') || 'Error updating block');
      }
    } else {
      setPreviewData(newData as any);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-8 text-center">
        <p className="text-orange-700 font-medium">{t('loginRequired')}</p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-gray-500 text-center animate-pulse py-10">...</div>;
  }

  if (contracts.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center">
        <div className="bg-gray-50 p-4 rounded-full mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">{t('noContracts')}</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 max-w-7xl mx-auto px-2 md:px-0">
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-6 md:mb-8">{t('savedContracts')}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {contracts.map(contract => (
          <div key={contract.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md hover:-translate-y-1 transition-all duration-200 group">
            <div className="flex justify-between items-start mb-5">
              <div className="flex-1 pr-4">
                <h3 className="font-bold text-lg text-gray-900 truncate" title={`${contract.employeeData?.firstName} ${contract.employeeData?.lastName}`}>
                  {contract.employeeData?.firstName} {contract.employeeData?.lastName}
                </h3>
                <p className="text-sm font-medium text-blue-600 truncate">{contract.jobDetails?.position}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-xl shadow-sm shrink-0">
                {contract.country === 'XK' ? '🇽🇰' : contract.country === 'AL' ? '🇦🇱' : contract.country === 'DE' ? '🇩🇪' : contract.country === 'IT' ? '🇮🇹' : contract.country === 'GB' ? '🇬🇧' : '🇷🇺'}
              </div>
            </div>
            
            <div className="space-y-3 mb-6 flex-1 px-1">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="p-1.5 bg-gray-50 rounded-lg text-gray-400">
                   <Calendar className="w-4 h-4" />
                </div>
                <span className="font-medium">{dateFormatter.format(contract.createdAt)}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="p-1.5 bg-gray-50 rounded-lg text-gray-400">
                   <Globe className="w-4 h-4" />
                </div>
                <span className="font-medium">{contract.language.toUpperCase()}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-50">
              <button 
                onClick={() => setPreviewData(contract)}
                className="flex items-center justify-center bg-gray-50 text-gray-600 hover:bg-gray-100 px-3 py-3 rounded-xl transition-all focus:ring-2 focus:ring-gray-200 outline-none"
                title={t('previewContract')}
              >
                <Eye className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
              <button 
                onClick={() => {
                  setEditingContract(contract);
                  setTab('new');
                }}
                className="flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-3 rounded-xl transition-all focus:ring-2 focus:ring-blue-200 outline-none"
                title={t('editForm')}
              >
                <Edit className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
              <button 
                onClick={() => generateAndDownloadPdfs(contract, t('contractTitle'))}
                className="flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 px-3 py-3 rounded-xl transition-all shadow-sm focus:ring-2 focus:ring-gray-400 outline-none"
                title={t('downloadPdf')}
              >
                <Download className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewData && (
        <ContractPreviewModal 
          data={previewData} 
          onClose={() => setPreviewData(null)} 
          onUpdateData={handleUpdateContract}
        />
      )}
    </div>
  );
};
