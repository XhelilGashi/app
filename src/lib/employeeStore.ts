import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  role: string;
  level: string;
  address: string;
  photo?: string;
  banner?: string;
  absences?: { date: string, type: 'sick' | 'vacation' }[];
}

const defaultEmployees: Employee[] = [
  { id: 1, firstName: 'John', lastName: 'Doe', role: 'Software Engineer', level: 'Senior', address: '123 Tech St' },
  { id: 2, firstName: 'Jane', lastName: 'Smith', role: 'Product Manager', level: 'Mid-Level', address: '456 PM Ave' },
  { id: 3, firstName: 'Arben', lastName: 'Hoxha', role: 'Designer', level: 'Junior', address: '789 Design Blvd' }
];

let currentUserEmail: string | null = null;
let employees: Employee[] = [...defaultEmployees];

const listeners = new Set<() => void>();

const loadFromStorage = () => {
  if (currentUserEmail) {
    const saved = localStorage.getItem("employees_" + currentUserEmail);
    if (saved) {
      try {
        employees = JSON.parse(saved);
      } catch (e) {
        employees = [...defaultEmployees];
      }
    } else {
      employees = [...defaultEmployees];
    }
  } else {
    employees = [...defaultEmployees];
  }
  listeners.forEach(l => l());
};

const saveToStorage = () => {
  if (currentUserEmail) {
    localStorage.setItem("employees_" + currentUserEmail, JSON.stringify(employees));
  }
};

if (auth) {
  onAuthStateChanged(auth, (user) => {
    currentUserEmail = user?.email || null;
    loadFromStorage();
  });
}

export const employeeStore = {
  getEmployees: () => employees,
  addEmployee: (emp: Employee) => {
    employees = [...employees, emp];
    saveToStorage();
    listeners.forEach(l => l());
  },
  updateEmployee: (emp: Employee) => {
    employees = employees.map(e => e.id === emp.id ? emp : e);
    saveToStorage();
    listeners.forEach(l => l());
  },
  deleteEmployee: (id: number) => {
    employees = employees.filter(e => e.id !== id);
    saveToStorage();
    listeners.forEach(l => l());
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

export function useEmployees() {
  const [data, setData] = useState(employeeStore.getEmployees());
  
  useEffect(() => {
    const unsubscribe = employeeStore.subscribe(() => {
      setData(employeeStore.getEmployees());
    });
    return () => {
      unsubscribe();
    };
  }, []);
  
  return {
    employees: data,
    setEmployees: (emps: Employee[] | ((prev: Employee[]) => Employee[])) => {
      if (typeof emps === 'function') {
        employees = emps(employees);
      } else {
        employees = emps;
      }
      saveToStorage();
      listeners.forEach(l => l());
    },
    addEmployee: employeeStore.addEmployee,
    updateEmployee: employeeStore.updateEmployee,
    deleteEmployee: employeeStore.deleteEmployee
  };
}
