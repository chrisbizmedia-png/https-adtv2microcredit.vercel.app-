import React, { createContext, useContext, useState, useEffect } from 'react';
import { Customer, Transaction, TransactionType, AppState, LoanType, RepaymentFrequency, LoanRecord, AppUser } from './types';
import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS, INITIAL_GROUPS, INITIAL_OFFICERS } from './initialData';
import { safeParseFloat, safeParseInt } from './lib/safeParser';
import { db } from './lib/firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy,
  getDoc,
  getDocs,
  where
} from 'firebase/firestore';

interface StateContextType {
  state: AppState;
  isLoggedIn: boolean;
  login: (username: string, pass: string) => { success: boolean; error?: string };
  logout: () => void;
  registerUser: (username: string, pass: string, role: 'Admin' | 'Credit Officer') => { success: boolean; error?: string };
  addCustomer: (customer: Omit<Customer, 'loanBalance' | 'savingsBalance' | 'adasheBalance' | 'loanCycle' | 'totalLoansCollected' | 'loanHistory'> & {
    initialSavings?: number;
    initialAdashe?: number;
    initialLoan?: { principal: number; type: LoanType; frequency: RepaymentFrequency | 'grace-period' };
  }) => void;
  deleteCustomer: (id: string) => Promise<void>;
  deleteAllCustomers: () => void;
  deleteGroup: (groupName: string) => void;
  deleteAllGroups: () => void;
  updateCustomerProfile: (id: string, updatedFields: Partial<Customer>) => Promise<void>;
  postTransaction: (tx: {
    customerId: string;
    type: TransactionType;
    amount: number;
    date: string;
    details: string;
    // Optional settings for disbursement
    loanType?: LoanType;
    principal?: number;
    repaymentFrequency?: RepaymentFrequency | 'grace-period';
  }) => Promise<Transaction>;
  reverseTransaction: (txId: string) => Promise<void>;
  deleteTransaction: (txId: string) => Promise<void>;
  addGroup: (groupName: string) => Promise<void>;
  addOfficer: (officerName: string) => Promise<void>;
  backupData: () => string;
  restoreData: (jsonString: string) => boolean;
  resetToDemo: () => void;
  changePassword: (newPass: string) => void;
  getPass: () => string;
  updateLogo: (url: string) => void;
  uploadDataToCloud: () => Promise<boolean>;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

const sanitizeState = (rawState: any, defaultUsers: AppUser[]): AppState => {
  const customers = Array.isArray(rawState.customers)
    ? rawState.customers.map((c: any) => {
        return {
          id: String(c.id || ''),
          name: String(c.name || '').trim(),
          phone: String(c.phone || ''),
          group: String(c.group || 'Peace'),
          creditOfficer: String(c.creditOfficer || 'CD'),
          admissionDate: String(c.admissionDate || new Date().toISOString().split('T')[0]),
          photoUrl: String(c.photoUrl || ''),
          meetingDay: String(c.meetingDay || 'Monday'),
          loanBalance: safeParseFloat(c.loanBalance),
          savingsBalance: safeParseFloat(c.savingsBalance),
          adasheBalance: safeParseFloat(c.adasheBalance),
          loanCycle: safeParseInt(c.loanCycle),
          totalLoansCollected: safeParseInt(c.totalLoansCollected),
          loanFormFeePaid: !!c.loanFormFeePaid,
          address: String(c.address || ''),
          savingsGoal: c.savingsGoal !== undefined && c.savingsGoal !== null ? safeParseFloat(c.savingsGoal) : undefined,
          adasheGoal: c.adasheGoal !== undefined && c.adasheGoal !== null ? safeParseFloat(c.adasheGoal) : undefined,
          guarantor: c.guarantor ? {
            name: String(c.guarantor.name || ''),
            phone: String(c.guarantor.phone || ''),
            relationship: String(c.guarantor.relationship || ''),
            address: String(c.guarantor.address || '')
          } : undefined,
          nextOfKin: c.nextOfKin ? {
            name: String(c.nextOfKin.name || ''),
            phone: String(c.nextOfKin.phone || ''),
            relationship: String(c.nextOfKin.relationship || '')
          } : undefined,
          loanHistory: Array.isArray(c.loanHistory)
            ? c.loanHistory.map((l: any) => ({
                loanId: String(l.loanId || ''),
                loanType: l.loanType || 'business',
                principal: safeParseFloat(l.principal),
                interest: safeParseFloat(l.interest),
                totalPayable: safeParseFloat(l.totalPayable),
                paidAmount: safeParseFloat(l.paidAmount),
                disbursementDate: String(l.disbursementDate || ''),
                status: l.status || 'active',
                repaymentFrequency: l.repaymentFrequency || 'weekly',
                cycleNumber: safeParseInt(l.cycleNumber)
              }))
            : []
        };
      })
    : INITIAL_CUSTOMERS;

  const transactions = Array.isArray(rawState.transactions)
    ? rawState.transactions.map((t: any) => ({
        id: String(t.id || ''),
        customerId: String(t.customerId || ''),
        customerName: String(t.customerName || ''),
        group: String(t.group || ''),
        creditOfficer: String(t.creditOfficer || ''),
        date: String(t.date || ''),
        type: t.type || 'Others',
        amount: safeParseFloat(t.amount),
        details: String(t.details || ''),
        isReversed: !!t.isReversed,
        reversedTxId: t.reversedTxId ? String(t.reversedTxId) : undefined,
        twoWayTxId: t.twoWayTxId ? String(t.twoWayTxId) : undefined
      }))
    : INITIAL_TRANSACTIONS;

  const groups = Array.isArray(rawState.groups) && rawState.groups.length > 0
    ? rawState.groups.map(String)
    : INITIAL_GROUPS;

  const creditOfficers = Array.isArray(rawState.creditOfficers) && rawState.creditOfficers.length > 0
    ? rawState.creditOfficers.map(String)
    : INITIAL_OFFICERS;

  const currentUser = String(rawState.currentUser || 'System Admin');
  const customLogoUrl = rawState.customLogoUrl ? String(rawState.customLogoUrl) : undefined;

  let systemUsers = Array.isArray(rawState.systemUsers) ? [...rawState.systemUsers] : [...defaultUsers];
  if (systemUsers.length === 0) {
    systemUsers = [...defaultUsers];
  } else {
    defaultUsers.forEach(du => {
      const matched = systemUsers.find((u: any) => u.username.toLowerCase() === du.username.toLowerCase());
      if (!matched) {
        systemUsers.push(du);
      } else if (!matched.password) {
        matched.password = du.password;
      }
    });
  }

  return {
    customers,
    transactions,
    groups,
    creditOfficers,
    currentUser,
    systemUsers,
    customLogoUrl
  };
};

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('awake_is_logged_in') === 'true';
  });

  const [state, setState] = useState<AppState>(() => {
    const defaultUsers: AppUser[] = [
      { username: 'admin', role: 'Admin', password: 'awake2026' },
      { username: 'lekukchristopher@gmail.com', role: 'Admin', password: 'awake2026' },
      { username: 'CD', role: 'Credit Officer', password: 'officer-cd' },
      { username: 'GPK', role: 'Credit Officer', password: 'officer-gpk' },
      { username: 'ADM', role: 'Credit Officer', password: 'officer-adm' }
    ];
    
    return {
      customers: INITIAL_CUSTOMERS,
      transactions: INITIAL_TRANSACTIONS,
      groups: INITIAL_GROUPS,
      creditOfficers: INITIAL_OFFICERS,
      currentUser: 'System Admin',
      systemUsers: defaultUsers
    };
  });

  const [pw, setPw] = useState<string>(() => {
    return localStorage.getItem('awake_adt2_pw') || 'awake2026';
  });

  // 1. Listen for Customers
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'customers'), (snapshot) => {
      const customers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
      if (customers.length > 0) {
        setState(prev => ({ ...prev, customers }));
      }
    });
    return () => unsub();
  }, []);

  // 2. Listen for Transactions
  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      if (transactions.length > 0) {
        setState(prev => ({ ...prev, transactions }));
      }
    });
    return () => unsub();
  }, []);

  // 3. Listen for Config (Groups/Officers)
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setState(prev => ({
          ...prev,
          groups: data.groups || prev.groups,
          creditOfficers: data.officers || prev.creditOfficers
        }));
      }
    });
    return () => unsub();
  }, []);

  const login = (username: string, pass: string) => {
    const trimmedUser = username.trim();
    if (!trimmedUser) {
      return { success: false, error: 'User identifier cannot be bank.' };
    }

    const systemUser = state.systemUsers.find(
      u => u.username.toLowerCase() === trimmedUser.toLowerCase()
    );

    if (!systemUser) {
      return { success: false, error: 'User does not exist in the official AWAKE personnel database register.' };
    }

    if (systemUser.password !== pass) {
      return { success: false, error: 'Authentication code verification failed. Check password.' };
    }

    // Authenticated!
    setIsLoggedIn(true);
    localStorage.setItem('awake_is_logged_in', 'true');
    setState(prev => ({
      ...prev,
      currentUser: systemUser.username
    }));

    return { success: true };
  };

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('awake_is_logged_in');
    setState(prev => ({
      ...prev,
      currentUser: ''
    }));
  };

  const registerUser = (username: string, pass: string, role: 'Admin' | 'Credit Officer') => {
    const trimmedUser = username.trim();
    if (!trimmedUser) {
      return { success: false, error: 'User identifier tag cannot be blank.' };
    }
    if (pass.length < 4) {
      return { success: false, error: 'Password code must contain at least 4 characters for policy safety.' };
    }

    const exists = state.systemUsers.some(
      u => u.username.toLowerCase() === trimmedUser.toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'This user identity is already registered inside active databases.' };
    }

    const newUser: AppUser = {
      username: trimmedUser,
      role,
      password: pass
    };

    setState(prev => {
      // Auto add to credit officers list if their role is Credit Officer
      const updatedOfficers = role === 'Credit Officer'
        ? prev.creditOfficers.includes(trimmedUser) ? prev.creditOfficers : [...prev.creditOfficers, trimmedUser]
        : prev.creditOfficers;

      return {
        ...prev,
        systemUsers: [...prev.systemUsers, newUser],
        creditOfficers: updatedOfficers
      };
    });

    return { success: true };
  };

  const changePassword = (newPass: string) => {
    setPw(newPass);
    localStorage.setItem('awake_adt2_pw', newPass);
  };

  const getPass = () => pw;

  const resetToDemo = () => {
    const defaultUsers: AppUser[] = [
      { username: 'admin', role: 'Admin', password: 'awake2026' },
      { username: 'lekukchristopher@gmail.com', role: 'Admin', password: 'awake2026' },
      { username: 'CD', role: 'Credit Officer', password: 'officer-cd' },
      { username: 'GPK', role: 'Credit Officer', password: 'officer-gpk' },
      { username: 'ADM', role: 'Credit Officer', password: 'officer-adm' }
    ];

    setState({
      customers: INITIAL_CUSTOMERS,
      transactions: INITIAL_TRANSACTIONS,
      groups: INITIAL_GROUPS,
      creditOfficers: INITIAL_OFFICERS,
      currentUser: 'System Admin',
      systemUsers: defaultUsers
    });
  };

  const addGroup = async (groupName: string) => {
    const trimmed = groupName.trim();
    if (!trimmed) return;
    if (state.groups.includes(trimmed)) return;
    const newGroups = [...state.groups, trimmed];
    await setDoc(doc(db, 'config', 'global'), { 
      groups: newGroups, 
      officers: state.creditOfficers 
    }, { merge: true });
  };

  const addOfficer = async (officerName: string) => {
    const trimmed = officerName.trim();
    if (!trimmed) return;
    if (state.creditOfficers.includes(trimmed)) return;
    const newOfficers = [...state.creditOfficers, trimmed];
    await setDoc(doc(db, 'config', 'global'), { 
      groups: state.groups, 
      officers: newOfficers 
    }, { merge: true });
  };

  const updateLogo = (url: string) => {
    setState(prev => ({
      ...prev,
      customLogoUrl: url
    }));
  };

  const uploadDataToCloud = async () => {
    // Push settings
    await setDoc(doc(db, 'config', 'global'), { 
      groups: state.groups, 
      officers: state.creditOfficers 
    });

    // Push customers
    for (const c of state.customers) {
      await setDoc(doc(db, 'customers', c.id), c);
    }

    // Push transactions
    for (const t of state.transactions) {
      await setDoc(doc(db, 'transactions', t.id), t);
    }

    return true;
  };

  const addCustomer = (data) => {
    const searchName = (data.name || '').trim().toLowerCase();
    const duplicate = state.customers.find(
      c => c.name.trim().toLowerCase() === searchName
    );
    if (duplicate) {
      throw new Error(`A customer with the name "${data.name.trim()}" is already registered (ID: ${duplicate.id})!`);
    }

    const defaultHistory: any[] = [];
    let initialLBal = 0;
    let initialSBal = safeParseFloat(data.initialSavings);
    let initialABal = safeParseFloat(data.initialAdashe);
    let activeCycle = 0;
    let totalLColl = 0;

    const parsedPrincipal = data.initialLoan ? safeParseFloat(data.initialLoan.principal) : 0;
    if (data.initialLoan && parsedPrincipal > 0) {
      const p = parsedPrincipal;
      const t = data.initialLoan.type;
      const interest = 0;
      const totalPayable = p;
      initialLBal = totalPayable;
      activeCycle = 1;
      totalLColl = 1;

      defaultHistory.push({
        loanId: `L-${data.id}-C1`,
        loanType: t,
        principal: p,
        interest: interest,
        totalPayable: totalPayable,
        paidAmount: 0,
        disbursementDate: data.admissionDate,
        status: 'active',
        repaymentFrequency: data.initialLoan.frequency,
        cycleNumber: 1
      });
    }

    const newCustomer: Customer = {
      id: data.id,
      name: data.name,
      phone: data.phone || '',
      group: data.group,
      creditOfficer: data.creditOfficer,
      admissionDate: data.admissionDate,
      photoUrl: data.photoUrl || `data:image/svg+xml;utf8,<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="%234b6584"/><circle cx="50" cy="40" r="20" fill="%23d1d8e0"/><path d="M20 80 Q50 60 80 80" stroke="%23d1d8e0" stroke-width="4" fill="none"/></svg>`,
      meetingDay: data.meetingDay || 'Monday',
      loanBalance: initialLBal,
      savingsBalance: initialSBal,
      adasheBalance: initialABal,
      loanCycle: activeCycle,
      totalLoansCollected: totalLColl,
      loanFormFeePaid: !!data.loanFormFeePaid,
      address: data.address || '',
      savingsGoal: data.savingsGoal,
      adasheGoal: data.adasheGoal,
      guarantor: data.guarantor,
      nextOfKin: data.nextOfKin,
      loanHistory: defaultHistory
    };

    // Customers collection doc creation
    setDoc(doc(db, 'customers', newCustomer.id), newCustomer).catch(console.error);

    // Create explicit transactions if initial balances exist
    const txsToPost: Transaction[] = [];
    const timestamp = new Date().toISOString().split('T')[0];

    // NOTE: Initial Loan assigned on registration is NOT posted as a 'Loan Disbursement' transaction as requested.


    if (initialSBal > 0) {
      txsToPost.push({
        id: `TX-SAVE-INIT-${data.id}`,
        customerId: data.id,
        customerName: data.name,
        group: data.group,
        creditOfficer: data.creditOfficer,
        date: data.admissionDate,
        type: 'Savings',
        amount: initialSBal,
        details: 'Initial savings balance uploaded on registration'
      });
    }

    if (initialABal > 0) {
      txsToPost.push({
        id: `TX-AD-INIT-${data.id}`,
        customerId: data.id,
        customerName: data.name,
        group: data.group,
        creditOfficer: data.creditOfficer,
        date: data.admissionDate,
        type: 'Adashe',
        amount: initialABal,
        details: 'Initial Adashe balance uploaded on registration'
      });
    }

    if (txsToPost.length > 0) {
      txsToPost.forEach(t => {
        setDoc(doc(db, 'transactions', t.id), t).catch(console.error);
      });
    }
  };

  const deleteCustomer = async (id: string) => {
    await deleteDoc(doc(db, 'customers', id));
    // Usually we'd want to delete transactions too, but we can do it asynchronously
    const q = query(collection(db, 'transactions'), where('customerId', '==', id));
    getDocs(q).then(snapshot => {
      snapshot.forEach(d => deleteDoc(d.ref));
    });
  };

  const deleteAllCustomers = () => {
    setState(prev => ({
      ...prev,
      customers: [],
      transactions: []
    }));
  };

  const deleteGroup = (groupName: string) => {
    setState(prev => ({
      ...prev,
      groups: prev.groups.filter(g => g !== groupName),
      customers: prev.customers.filter(c => c.group !== groupName),
      transactions: prev.transactions.filter(t => t.group !== groupName)
    }));
  };

  const deleteAllGroups = () => {
    setState(prev => ({
      ...prev,
      groups: [],
      customers: [],
      transactions: []
    }));
  };

  const updateCustomerProfile = async (id: string, updatedFields: Partial<Customer>) => {
    if (updatedFields.name !== undefined) {
      const checkName = updatedFields.name.trim().toLowerCase();
      const duplicate = state.customers.find(
        c => c.id !== id && c.name.trim().toLowerCase() === checkName
      );
      if (duplicate) {
        throw new Error(`A customer with the name "${updatedFields.name.trim()}" is already registered (ID: ${duplicate.id})!`);
      }
    }

    const cleanedFields = { ...updatedFields };
    if (cleanedFields.loanBalance !== undefined) cleanedFields.loanBalance = safeParseFloat(cleanedFields.loanBalance);
    if (cleanedFields.savingsBalance !== undefined) cleanedFields.savingsBalance = safeParseFloat(cleanedFields.savingsBalance);
    if (cleanedFields.adasheBalance !== undefined) cleanedFields.adasheBalance = safeParseFloat(cleanedFields.adasheBalance);
    if (cleanedFields.loanCycle !== undefined) cleanedFields.loanCycle = safeParseInt(cleanedFields.loanCycle);
    if (cleanedFields.totalLoansCollected !== undefined) cleanedFields.totalLoansCollected = safeParseInt(cleanedFields.totalLoansCollected);
    if (cleanedFields.savingsGoal !== undefined) cleanedFields.savingsGoal = safeParseFloat(cleanedFields.savingsGoal);
    if (cleanedFields.adasheGoal !== undefined) cleanedFields.adasheGoal = safeParseFloat(cleanedFields.adasheGoal);
    
    await updateDoc(doc(db, 'customers', id), cleanedFields);
  };

  const postTransaction = async (tx: {
    customerId: string;
    type: TransactionType;
    amount: number;
    date: string;
    details: string;
    loanType?: LoanType;
    principal?: number;
    repaymentFrequency?: RepaymentFrequency | 'grace-period';
  }) => {
    const txId = `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const client = state.customers.find(c => c.id === tx.customerId);
    if (!client) throw new Error('Customer not found');

    const updatedClient = { ...client };
    let updatedHistory = [...client.loanHistory];
    let detailsString = tx.details;

    if (tx.type === 'Loan Disbursement') {
      const principal = tx.principal || tx.amount;
      const lType = tx.loanType || 'business';
      const rate = lType === 'business' ? 0.19 : 0.20;
      const interest = principal * rate;
      const totalPayable = principal + interest;

      updatedClient.loanCycle += 1;
      updatedClient.totalLoansCollected += 1;
      updatedClient.loanBalance += totalPayable;

      const newRepayment = lType === 'business' ? (tx.repaymentFrequency || 'weekly') : 'grace-period';
      const record: LoanRecord = {
        loanId: `L-${client.id}-C${updatedClient.loanCycle}`,
        loanType: lType,
        principal,
        interest,
        totalPayable,
        paidAmount: 0,
        disbursementDate: tx.date,
        status: 'active',
        repaymentFrequency: newRepayment,
        cycleNumber: updatedClient.loanCycle
      };
      updatedHistory.push(record);
      detailsString = `${lType === 'business' ? 'Business' : 'Agric'} Loan C${updatedClient.loanCycle} disbursed. Principal: ${principal.toLocaleString()}, Interest: ${interest.toLocaleString()}, Total Payable: ${totalPayable.toLocaleString()} (${newRepayment}).`;
    } 
    else if (tx.type === 'Loan Instalment') {
      if (updatedClient.loanBalance <= 0) throw new Error('No loan balance to pay.');
      if (tx.amount > updatedClient.loanBalance) throw new Error('Amount exceeds balance.');
      updatedClient.loanBalance = Math.max(0, updatedClient.loanBalance - tx.amount);
      let paymentRemaining = tx.amount;
      updatedHistory = updatedHistory.map(loan => {
        if (loan.status === 'active' && paymentRemaining > 0) {
          const spacesLeft = loan.totalPayable - loan.paidAmount;
          const applied = Math.min(spacesLeft, paymentRemaining);
          const paidAmount = loan.paidAmount + applied;
          paymentRemaining -= applied;
          return { ...loan, paidAmount, status: paidAmount >= loan.totalPayable ? 'paid' : 'active' };
        }
        return loan;
      });
      if (updatedClient.loanBalance === 0) {
        updatedHistory = updatedHistory.map(l => l.status === 'active' ? { ...l, status: 'paid', paidAmount: l.totalPayable } : l);
      }
    } 
    else if (tx.type === 'Savings') updatedClient.savingsBalance += tx.amount;
    else if (tx.type === 'Adashe') updatedClient.adasheBalance += tx.amount;
    else if (tx.type === 'Savings Withdrawal') {
      if (updatedClient.savingsBalance < tx.amount) throw new Error('Insufficient savings.');
      updatedClient.savingsBalance -= tx.amount;
    } 
    else if (tx.type === 'Savings Refund') {
      const refundAmt = updatedClient.savingsBalance;
      updatedClient.savingsBalance = 0;
      tx.amount = refundAmt;
      detailsString = `Savings Refunded: ${refundAmt.toLocaleString()}`;
    }
    else if (tx.type === 'Adashe Refund') {
      const refundAmt = updatedClient.adasheBalance;
      updatedClient.adasheBalance = 0;
      tx.amount = refundAmt;
      detailsString = `Adashe Refunded: ${refundAmt.toLocaleString()}`;
    }
    else if (tx.type === 'Adashe Withdrawal') {
      if (updatedClient.adasheBalance < tx.amount) throw new Error('Insufficient Adashe.');
      updatedClient.adasheBalance -= tx.amount;
    }
    else if (tx.type === 'Loan Adjustment') {
      if (updatedClient.savingsBalance < tx.amount) throw new Error('Insufficient savings.');
      updatedClient.savingsBalance -= tx.amount;
      updatedClient.loanBalance -= tx.amount;
      let payRem = tx.amount;
      updatedHistory = updatedHistory.map(loan => {
        if (loan.status === 'active' && payRem > 0) {
          const space = loan.totalPayable - loan.paidAmount;
          const applied = Math.min(space, payRem);
          const paidAmount = loan.paidAmount + applied;
          payRem -= applied;
          return { ...loan, paidAmount, status: paidAmount >= loan.totalPayable ? 'paid' : 'active' };
        }
        return loan;
      });
      detailsString = `Adjustment: ${tx.amount.toLocaleString()} from Savings to Loan.`;
    }

    updatedClient.loanHistory = updatedHistory;
    const createdTx: Transaction = {
      id: txId,
      customerId: client.id,
      customerName: client.name,
      group: client.group,
      creditOfficer: client.creditOfficer,
      date: tx.date,
      type: tx.type,
      amount: tx.amount,
      details: detailsString
    };

    // PUSH TO CLOUD
    await setDoc(doc(db, 'customers', client.id), updatedClient);
    await setDoc(doc(db, 'transactions', txId), createdTx);

    return createdTx;
  };

  // Reverses a ledger entry completely and restores client accounts to previous balances
  const reverseTransaction = async (txId: string) => {
    const targetTx = state.transactions.find(t => t.id === txId);
    if (!targetTx || targetTx.isReversed) return;

    const client = state.customers.find(c => c.id === targetTx.customerId);
    if (!client) return;

    const updatedClient = { ...client };
    let updatedHistory = [...client.loanHistory];

    // Rollback logic
    if (targetTx.type === 'Loan Disbursement') {
      const record = updatedHistory.find(l => l.cycleNumber === updatedClient.loanCycle && l.loanType !== undefined);
      if (record) {
        updatedClient.loanBalance = Math.max(0, updatedClient.loanBalance - record.totalPayable);
        updatedHistory = updatedHistory.filter(l => l.loanId !== record.loanId);
        updatedClient.loanCycle = Math.max(0, updatedClient.loanCycle - 1);
        updatedClient.totalLoansCollected = Math.max(0, updatedClient.totalLoansCollected - 1);
      }
    } 
    else if (targetTx.type === 'Loan Instalment' || targetTx.type === 'Loan Adjustment') {
      const refundAmt = targetTx.amount;
      updatedClient.loanBalance += refundAmt;
      let rollbackRem = refundAmt;
      updatedHistory = updatedHistory.map(loan => {
        if (rollbackRem > 0) {
          const deduct = Math.min(loan.paidAmount, rollbackRem);
          const paidAmount = loan.paidAmount - deduct;
          rollbackRem -= deduct;
          return { ...loan, paidAmount, status: 'active' as const };
        }
        return loan;
      });
      if (targetTx.type === 'Loan Adjustment') updatedClient.savingsBalance += refundAmt;
    } 
    else if (targetTx.type === 'Savings') updatedClient.savingsBalance = Math.max(0, updatedClient.savingsBalance - targetTx.amount);
    else if (targetTx.type === 'Adashe') updatedClient.adasheBalance = Math.max(0, updatedClient.adasheBalance - targetTx.amount);
    else if (targetTx.type === 'Savings Withdrawal' || targetTx.type === 'Savings Refund') updatedClient.savingsBalance += targetTx.amount;
    else if (targetTx.type === 'Adashe Refund' || targetTx.type === 'Adashe Withdrawal') updatedClient.adasheBalance += targetTx.amount;

    updatedClient.loanHistory = updatedHistory;
    
    // Update Cloud
    await setDoc(doc(db, 'customers', updatedClient.id), updatedClient);
    await updateDoc(doc(db, 'transactions', txId), {
      isReversed: true,
      details: `REVERSED - ${targetTx.details}`
    });
  };

  const deleteTransaction = async (txId: string) => {
    const tx = state.transactions.find(t => t.id === txId);
    if (!tx) return;
    
    if (!tx.isReversed) {
       await reverseTransaction(txId);
    }
    await deleteDoc(doc(db, 'transactions', txId));
  };

  const backupData = () => {
    return JSON.stringify({ state, dbVersion: 'v3', date: new Date().toISOString() }, null, 2);
  };

  const restoreData = (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      // Validate signature
      if (data && (data.state || (data.customers && data.transactions))) {
        const StateToRestore = data.state || data;
        const defaultUsers: AppUser[] = [
          { username: 'admin', role: 'Admin', password: 'awake2026' },
          { username: 'lekukchristopher@gmail.com', role: 'Admin', password: 'awake2026' },
          { username: 'CD', role: 'Credit Officer', password: 'officer-cd' },
          { username: 'GPK', role: 'Credit Officer', password: 'officer-gpk' },
          { username: 'ADM', role: 'Credit Officer', password: 'officer-adm' }
        ];

        const sanitized = sanitizeState(StateToRestore, defaultUsers);
        setState(sanitized);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <StateContext.Provider
      value={{
        state,
        addCustomer,
        deleteCustomer,
        deleteAllCustomers,
        deleteGroup,
        deleteAllGroups,
        updateCustomerProfile,
        postTransaction,
        reverseTransaction,
        deleteTransaction,
        addGroup,
        addOfficer,
        backupData,
        restoreData,
        resetToDemo,
        changePassword,
        getPass,
        updateLogo,
        uploadDataToCloud,
        isLoggedIn,
        login,
        logout,
        registerUser
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error('useAppState must be used within StateProvider');
  }
  return context;
};
