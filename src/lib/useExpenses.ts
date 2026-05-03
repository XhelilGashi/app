import { useState, useEffect } from 'react';

export interface Expense {
  id: string;
  amount: number;
  date: string;
  description?: string;
}

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    const loadExpenses = () => {
      const saved = localStorage.getItem('expenses');
      if (saved) {
        try {
          setExpenses(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadExpenses();
    window.addEventListener('storage', loadExpenses);
    return () => window.removeEventListener('storage', loadExpenses);
  }, []);

  const addExpense = (amount: number, date: string, description: string = '') => {
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      date,
      description
    };
    const updated = [...expenses, newExpense];
    setExpenses(updated);
    localStorage.setItem('expenses', JSON.stringify(updated));
    // Trigger custom event so other components in the same window know to update
    window.dispatchEvent(new Event('storage'));
  };

  const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

  return { expenses, addExpense, totalExpense };
};
