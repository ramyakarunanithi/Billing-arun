import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { loadState, saveState } from '../utils/storage';
import { seedCustomers, seedBills, seedSettings } from '../data/seedData';
import { computeBillTotals, generateBillNumber } from '../utils/calculations';
import { useSnackbar } from 'notistack';

const AppContext = createContext(null);

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const AppProvider = ({ children }) => {
  const { enqueueSnackbar } = useSnackbar();

  const [customers, setCustomers] = useState(() => loadState('customers', seedCustomers));
  const [bills, setBills] = useState(() => loadState('bills', seedBills));
  const [settings, setSettings] = useState(() => loadState('settings', seedSettings));

  useEffect(() => saveState('customers', customers), [customers]);
  useEffect(() => saveState('bills', bills), [bills]);
  useEffect(() => saveState('settings', settings), [settings]);

  const notify = useCallback(
    (message, variant = 'success') => enqueueSnackbar(message, { variant }),
    [enqueueSnackbar]
  );

  // ---- Customers -------------------------------------------------
  const addCustomer = useCallback(
    (data) => {
      const customer = { id: uid(), ...data };
      setCustomers((prev) => [customer, ...prev]);
      notify('Customer added');
      return customer;
    },
    [notify]
  );

  const updateCustomer = useCallback(
    (id, data) => {
      setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
      notify('Customer updated');
    },
    [notify]
  );

  const deleteCustomer = useCallback(
    (id) => {
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      notify('Customer deleted', 'info');
    },
    [notify]
  );

  const findOrCreateCustomer = useCallback(
    ({ name, mobile, village }) => {
      const existing = customers.find((c) => c.mobile === mobile);
      if (existing) return existing;
      return addCustomer({ name, mobile, village });
    },
    [customers, addCustomer]
  );

  // ---- Bills -------------------------------------------------------
  const addBill = useCallback(
    (data) => {
      const totals = computeBillTotals(data);
      const bill = {
        id: uid(),
        billNumber: generateBillNumber(bills.length),
        ...data,
        ...totals,
      };
      setBills((prev) => [bill, ...prev]);
      notify('Bill generated successfully');
      return bill;
    },
    [bills.length, notify]
  );

  const updateBill = useCallback(
    (id, data) => {
      setBills((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b;
          const merged = { ...b, ...data };
          const totals = computeBillTotals(merged);
          return { ...merged, ...totals };
        })
      );
      notify('Bill updated');
    },
    [notify]
  );

  const deleteBill = useCallback(
    (id) => {
      setBills((prev) => prev.filter((b) => b.id !== id));
      notify('Bill deleted', 'info');
    },
    [notify]
  );

  const updateSettings = useCallback(
    (data) => {
      setSettings((prev) => ({ ...prev, ...data }));
      notify('Settings saved');
    },
    [notify]
  );

  // ---- Derived stats -------------------------------------------------
  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const totalBills = bills.length;
    const totalAcres = bills.reduce((sum, b) => sum + (b.acres || 0), 0);
    const revenue = bills.reduce((sum, b) => sum + (b.grandTotal || 0), 0);
    const outstanding = bills.reduce((sum, b) => sum + (b.balance || 0), 0);
    const recentBills = [...bills]
      .sort((a, b) => new Date(b.billDate) - new Date(a.billDate))
      .slice(0, 5);
    return { totalCustomers, totalBills, totalAcres, revenue, outstanding, recentBills };
  }, [customers, bills]);

  const value = {
    customers,
    bills,
    settings,
    stats,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findOrCreateCustomer,
    addBill,
    updateBill,
    deleteBill,
    updateSettings,
    notify,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
