import React, { createContext, useContext, useState } from 'react';
import { ContractData } from './types';

interface FormPreviewContextType {
  data: Partial<ContractData> | null;
  setData: (data: Partial<ContractData>) => void;
  editingContract: (ContractData & { id: string }) | null;
  setEditingContract: (data: (ContractData & { id: string }) | null) => void;
}

const FormPreviewContext = createContext<FormPreviewContextType>({
  data: null,
  setData: () => {},
  editingContract: null,
  setEditingContract: () => {},
});

export const FormPreviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<Partial<ContractData> | null>(null);
  const [editingContract, setEditingContract] = useState<(ContractData & { id: string }) | null>(null);
  
  return (
    <FormPreviewContext.Provider value={{ data, setData, editingContract, setEditingContract }}>
      {children}
    </FormPreviewContext.Provider>
  );
};

export const useFormPreview = () => useContext(FormPreviewContext);
