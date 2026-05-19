import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { TransactionType } from '../types';
import { safeParseFloat } from '../lib/safeParser';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users2, 
  Search, 
  PiggyBank, 
  Coins, 
  TrendingUp, 
  RotateCcw, 
  Trash2, 
  Eye, 
  Plus, 
  Info,
  Sliders,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Activity,
  Award,
  BookOpen
} from 'lucide-react';
import { NairaSign } from './NairaIcons';

// Helper functions for date range filtering
const isSameDayStr = (txDate: string, focusDateStr: string) => {
  return txDate === focusDateStr;
};

const isWithinFocusWeek = (txDate: string, focusDateStr: string) => {
  const tx = new Date(txDate);
  const focus = new Date(focusDateStr);
  tx.setHours(12, 0, 0, 0);
  focus.setHours(12, 0, 0, 0);
  const diffTime = focus.getTime() - tx.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < 7;
};

const isWithinFocusMonth = (txDate: string, focusDateStr: string) => {
  return txDate.substring(0, 7) === focusDateStr.substring(0, 7);
};

export default function DailyCollections() {
  const { state, postTransaction, reverseTransaction, deleteTransaction } = useAppState();

  // Redesign: Timeframe, anchor date, and interactive category selection
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month' | 'all'>('day');
  const [focusDate, setFocusDate] = useState<string>('2026-05-11'); // Matching initial system layout default
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<TransactionType | 'All'>('All');
  const [subTab, setSubTab] = useState<'clients' | 'audit'>('clients');

  // Selected Group tab
  const [activeGroup, setActiveGroup] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected customer for quick transactions modal
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [quickTxType, setQuickTxType] = useState<TransactionType>('Savings');
  const [quickAmount, setQuickAmount] = useState<string>('');
  const [quickDetails, setQuickDetails] = useState<string>('');
  const [quickDate, setQuickDate] = useState<string>('2026-05-11');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Slide-over panel for customer historical transactions / ledger
  const [inspectCustomer, setInspectCustomer] = useState<any | null>(null);

  // Groups list
  const groups = useMemo(() => ['All', ...state.groups], [state.groups]);

  // Redesign: Compute cumulative totals divided by transaction category
  const metrics = useMemo(() => {
    const defaultCategories: Record<TransactionType, { count: number; total: number; isOutflow: boolean; key: TransactionType }> = {
      'Savings': { count: 0, total: 0, isOutflow: false, key: 'Savings' },
      'Adashe': { count: 0, total: 0, isOutflow: false, key: 'Adashe' },
      'Loan Instalment': { count: 0, total: 0, isOutflow: false, key: 'Loan Instalment' },
      'Loan Adjustment': { count: 0, total: 0, isOutflow: false, key: 'Loan Adjustment' },
      'Loan Disbursement': { count: 0, total: 0, isOutflow: true, key: 'Loan Disbursement' },
      'Savings Withdrawal': { count: 0, total: 0, isOutflow: true, key: 'Savings Withdrawal' },
      'Adashe Withdrawal': { count: 0, total: 0, isOutflow: true, key: 'Adashe Withdrawal' },
      'Savings Refund': { count: 0, total: 0, isOutflow: true, key: 'Savings Refund' },
      'Adashe Refund': { count: 0, total: 0, isOutflow: true, key: 'Adashe Refund' },
      'Others': { count: 0, total: 0, isOutflow: false, key: 'Others' }
    };

    let totalInward = 0;
    let totalOutward = 0;
    let totalTransactionsCount = 0;

    // Filter transactions by timeframe & active group
    state.transactions.forEach(tx => {
      if (tx.isReversed) return;
      
      // Group filter on transaction
      if (activeGroup !== 'All' && tx.group !== activeGroup) return;

      // Timeframe check
      let matchesTime = false;
      if (timeframe === 'day') {
        matchesTime = isSameDayStr(tx.date, focusDate);
      } else if (timeframe === 'week') {
        matchesTime = isWithinFocusWeek(tx.date, focusDate);
      } else if (timeframe === 'month') {
        matchesTime = isWithinFocusMonth(tx.date, focusDate);
      } else {
        matchesTime = true; // all-time
      }

      if (!matchesTime) return;

      totalTransactionsCount++;
      const item = defaultCategories[tx.type] || defaultCategories['Others'];
      item.count += 1;
      item.total += tx.amount;

      // Classify as inward or outward cash flows
      if (item.isOutflow) {
        totalOutward += tx.amount;
      } else {
        totalInward += tx.amount;
      }
    });

    return {
      categories: Object.values(defaultCategories),
      totalInward,
      totalOutward,
      netChange: totalInward - totalOutward,
      totalCount: totalTransactionsCount
    };
  }, [state.transactions, timeframe, focusDate, activeGroup]);

  // Filtered transactions for the Audit sub-tab matching timeframe, search, and category constraints
  const periodTransactions = useMemo(() => {
    return state.transactions.filter(tx => {
      // Group filter
      if (activeGroup !== 'All' && tx.group !== activeGroup) return false;

      // Category filter clicks
      if (selectedCategoryFilter !== 'All' && tx.type !== selectedCategoryFilter) return false;

      // Timeframe check
      let matchesTime = false;
      if (timeframe === 'day') {
        matchesTime = isSameDayStr(tx.date, focusDate);
      } else if (timeframe === 'week') {
        matchesTime = isWithinFocusWeek(tx.date, focusDate);
      } else if (timeframe === 'month') {
        matchesTime = isWithinFocusMonth(tx.date, focusDate);
      } else {
        matchesTime = true;
      }

      if (!matchesTime) return false;

      // Search matches (ID, Name, detail string)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          tx.customerId.includes(query) ||
          tx.customerName.toLowerCase().includes(query) ||
          tx.details.toLowerCase().includes(query) ||
          tx.creditOfficer.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [state.transactions, timeframe, focusDate, activeGroup, selectedCategoryFilter, searchQuery]);

  // Customers filtered by group, search query, and/or selectedCategoryFilter
  const filteredCustomers = useMemo(() => {
    return state.customers.filter(c => {
      const matchGrp = activeGroup === 'All' || c.group === activeGroup;
      
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.includes(searchQuery) ||
                          c.creditOfficer.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchGrp || !matchSearch) return false;

      // Redesign synergy: if a specific category card is clicked, we filter the client table to show 
      // only clients who have at least one transaction of that type in the chosen timeframe!
      if (selectedCategoryFilter !== 'All') {
        const hasMatchingTx = state.transactions.some(tx => {
          if (tx.customerId !== c.id || tx.type !== selectedCategoryFilter || tx.isReversed) return false;
          
          if (timeframe === 'day') {
            return isSameDayStr(tx.date, focusDate);
          } else if (timeframe === 'week') {
            return isWithinFocusWeek(tx.date, focusDate);
          } else if (timeframe === 'month') {
            return isWithinFocusMonth(tx.date, focusDate);
          }
          return true;
        });
        return hasMatchingTx;
      }

      return true;
    });
  }, [state.customers, state.transactions, activeGroup, searchQuery, selectedCategoryFilter, timeframe, focusDate]);

  // Handle Quick Transaction submit
  const handleQuickTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setErrorMsg('');
    setSuccessMsg('');

    const amt = safeParseFloat(quickAmount);
    if (isNaN(amt) || amt <= 0) {
      setErrorMsg('Please enter a valid amount greater than 0.');
      return;
    }

    // Balance/limit validation guards
    if (quickTxType === 'Loan Instalment') {
      if (selectedCustomer.loanBalance <= 0) {
        setErrorMsg('Customer has no outstanding loan balance to pay.');
        return;
      }
      if (amt > selectedCustomer.loanBalance) {
        setErrorMsg(`Instalment amount (₦${amt.toLocaleString()}) cannot exceed the customer's outstanding loan balance of ₦${selectedCustomer.loanBalance.toLocaleString()}.`);
        return;
      }
    }
    else if (quickTxType === 'Savings Withdrawal') {
      if (selectedCustomer.savingsBalance < amt) {
        setErrorMsg(`Insufficient savings balance. Current balance is ₦${selectedCustomer.savingsBalance.toLocaleString()}`);
        return;
      }
    }
    else if (quickTxType === 'Adashe Withdrawal') {
      if (selectedCustomer.adasheBalance < amt) {
        setErrorMsg(`Insufficient Adashé balance. Current balance is ₦${selectedCustomer.adasheBalance.toLocaleString()}`);
        return;
      }
    }
    else if (quickTxType === 'Savings Refund') {
      if (selectedCustomer.savingsBalance <= 0) {
        setErrorMsg('Customer has no savings balance to refund.');
        return;
      }
    }
    else if (quickTxType === 'Adashe Refund') {
      if (selectedCustomer.adasheBalance <= 0) {
        setErrorMsg('Customer has no Adashé balance to refund.');
        return;
      }
    }
    else if (quickTxType === 'Loan Adjustment') {
      if (selectedCustomer.savingsBalance < amt) {
        setErrorMsg(`Insufficient savings balance for adjustment. Current savings: ₦${selectedCustomer.savingsBalance.toLocaleString()}`);
        return;
      }
      if (selectedCustomer.loanBalance <= 0) {
        setErrorMsg('Customer has no outstanding loan balance to adjust.');
        return;
      }
      if (amt > selectedCustomer.loanBalance) {
        setErrorMsg(`Adjustment amount (₦${amt.toLocaleString()}) cannot exceed outstanding loan balance of ₦${selectedCustomer.loanBalance.toLocaleString()}.`);
        return;
      }
    }

    try {
      const defaultDetails = {
        'Savings': 'Weekly physical savings collection',
        'Adashe': 'Daily Adashe contribution drop',
        'Loan Instalment': 'Weekly portfolio instalment repayment',
        'Savings Withdrawal': 'Savings account withdrawal',
        'Adashe Withdrawal': 'Adashe account partial withdrawal',
        'Savings Refund': 'Savings account settlement payout',
        'Adashe Refund': 'Adashe account full refund settlement',
        'Loan Adjustment': 'Savings withdrawal allocated to loan repayment adjustment',
        'Loan Disbursement': 'New micro credit funding',
        'Others': 'General ledger adjustment entry'
      };

      const finalDetails = quickDetails.trim() || defaultDetails[quickTxType] || 'Daily Collection posting';

      postTransaction({
        customerId: selectedCustomer.id,
        type: quickTxType,
        amount: amt,
        date: quickDate,
        details: finalDetails
      });

      setSuccessMsg(`Successfully posted ${quickTxType} of ₦${amt.toLocaleString()} for ${selectedCustomer.name}!`);
      setQuickAmount('');
      setQuickDetails('');
      
      // Auto close after 1.5 seconds and reset
      setTimeout(() => {
        setSelectedCustomer(null);
        setSuccessMsg('');
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    }
  };

  // Get specific transactions for the inspected customer
  const inspectTransactions = useMemo(() => {
    if (!inspectCustomer) return [];
    return state.transactions.filter(t => t.customerId === inspectCustomer.id);
  }, [state.transactions, inspectCustomer]);

  // Set card category styling icons dynamically
  const getCategoryIcon = (type: TransactionType) => {
    switch (type) {
      case 'Savings':
        return <PiggyBank className="h-4.5 w-4.5 text-amber-500" />;
      case 'Adashe':
        return <Coins className="h-4.5 w-4.5 text-purple-600" />;
      case 'Loan Instalment':
        return <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />;
      case 'Loan Disbursement':
        return <TrendingUp className="h-4.5 w-4.5 text-blue-600" />;
      case 'Loan Adjustment':
        return <Sliders className="h-4.5 w-4.5 text-teal-600" />;
      case 'Savings Withdrawal':
      case 'Adashe Withdrawal':
        return <ArrowDownLeft className="h-4.5 w-4.5 text-rose-500" />;
      case 'Savings Refund':
      case 'Adashe Refund':
        return <RotateCcw className="h-4.5 w-4.5 text-amber-600" />;
      default:
        return <Activity className="h-4.5 w-4.5 text-slate-500" />;
    }
  };

  return (
    <div id="daily-collections-container" className="p-4 md:p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4" id="collections-header-row">
        <div>
          <div className="flex items-center gap-1.5 mb-1 bg-gradient-to-r from-emerald-50 to-teal-50 px-2 py-1 rounded inline-flex self-start border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-800 tracking-wider uppercase font-mono">Dynamic Ledger Hub</span>
          </div>
          <h2 className="font-sans font-black text-2xl md:text-3xl tracking-tight text-slate-900 leading-none">
            Group Collections & Audit
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Post cashier logs, track cash flow categories, and review absolute summaries divided by timeline.
          </p>
        </div>

        {/* Dynamic Period Anchoring & Search Row */}
        <div className="flex flex-wrap items-center gap-2 lg:gap-3 bg-white p-2.5 rounded-xl border border-slate-100 shadow-xs" id="collections-period-panel">
          
          {/* Calendar picker */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-200">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input 
              id="period-anchor-picker"
              type="date" 
              value={focusDate}
              onChange={(e) => setFocusDate(e.target.value)}
              className="text-xs font-mono font-bold text-slate-700 bg-transparent outline-none cursor-pointer w-27"
            />
          </div>

          {/* Timeframe selector tabs */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200" id="timeframe-switches">
            {(['day', 'week', 'month', 'all'] as const).map(p => (
              <button
                key={p}
                id={`timeframe-btn-${p}`}
                onClick={() => {
                  setTimeframe(p);
                  setSelectedCategoryFilter('All'); // Clear selection to avoid confusion when hopping periods
                }}
                className={`px-2.5 py-1 text-[10px] font-bold font-mono rounded-md uppercase tracking-wide transition-all ${
                  timeframe === p 
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {p === 'day' ? 'Day' : p === 'week' ? 'Past 7d' : p === 'month' ? 'Month' : 'All-Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Summary Cards Row - Redesigned Bento layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="treasury-status-banners">
        {/* Total Inflow box */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-4 text-white shadow-sm relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-3 translate-y-3 group-hover:scale-110 transition duration-300">
            <ArrowUpRight className="h-28 w-28" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100 text-[10px] font-bold font-mono tracking-widest uppercase">Inward Vault Deposits</span>
              <span className="bg-emerald-400/30 text-emerald-50 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold">
                +{timeframe === 'day' ? 'Daily' : timeframe === 'week' ? 'Past 7d' : timeframe === 'month' ? 'Monthly' : 'All-time'}
              </span>
            </div>
            <h4 className="font-mono text-xl md:text-2xl font-black tracking-tight mt-1.5 flex items-center gap-1">
              ₦{metrics.totalInward.toLocaleString()}
            </h4>
          </div>
          <div className="mt-4 pt-2 border-t border-emerald-400/30 flex justify-between text-[11px] text-emerald-100 font-mono">
            <span>Aggregated collections:</span>
            <span className="font-bold">{metrics.categories.filter(c => !c.isOutflow).reduce((a, b) => a + b.count, 0)} logs</span>
          </div>
        </div>

        {/* Total Outflow box */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 text-white shadow-sm relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-3 translate-y-3 group-hover:scale-110 transition duration-300">
            <ArrowDownLeft className="h-28 w-28" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-[10px] font-bold font-mono tracking-widest uppercase">Outward Disbursals</span>
              <span className="bg-rose-500/30 text-rose-200 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold">
                -{timeframe === 'day' ? 'Daily' : timeframe === 'week' ? 'Past 7d' : timeframe === 'month' ? 'Monthly' : 'All-time'}
              </span>
            </div>
            <h4 className="font-mono text-xl md:text-2xl font-black tracking-tight mt-1.5 flex items-center gap-1 text-rose-100">
              ₦{metrics.totalOutward.toLocaleString()}
            </h4>
          </div>
          <div className="mt-4 pt-2 border-t border-slate-700/60 flex justify-between text-[11px] text-slate-300 font-mono">
            <span>Aggregated withdrawals/loans:</span>
            <span className="font-bold">{metrics.categories.filter(c => c.isOutflow).reduce((a, b) => a + b.count, 0)} logs</span>
          </div>
        </div>

        {/* Vault Net Balance sheet */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[10px] font-bold font-mono tracking-widest uppercase">Treasury Net Cash Float</span>
              <div className={`p-1.5 rounded-lg ${metrics.netChange >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                {metrics.netChange >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownLeft className="h-3.5 w-3.5" />}
              </div>
            </div>
            
            <h4 className={`font-mono text-xl md:text-2xl font-black tracking-tight mt-1.5 ${
              metrics.netChange >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}>
              {metrics.netChange < 0 ? '-' : ''}₦{Math.abs(metrics.netChange).toLocaleString()}
            </h4>
          </div>
          
          <div className="mt-4 pt-2 border-t border-slate-100" id="float-progress-and-metric">
            <div className="flex justify-between items-center text-[11px] font-mono mb-1">
              <span className="text-slate-400">Net Surplus:</span>
              <span className={`font-bold ${metrics.netChange >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {metrics.totalInward > 0 
                  ? `${Math.round((metrics.netChange / metrics.totalInward) * 100)}% margins` 
                  : (metrics.netChange === 0 ? 'Balanced' : 'Deficit')}
              </span>
            </div>
            {metrics.totalInward > 0 ? (
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${metrics.netChange >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                  style={{ width: `${Math.min(100, Math.max(0, (metrics.netChange / metrics.totalInward) * 100))}%` }}
                />
              </div>
            ) : (
              <div className="w-full h-1.5 bg-slate-100 rounded-full" />
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Cumulative Categories Bento Box */}
      <div className="space-y-2.5" id="categories-cumulative-total-section">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            Interactive Cumulative Categories ({activeGroup !== 'All' ? `${activeGroup} Group Only` : 'All Groups'})
          </span>
          {selectedCategoryFilter !== 'All' && (
            <button 
              id="clear-category-filter-btn"
              onClick={() => setSelectedCategoryFilter('All')} 
              className="text-[10px] text-emerald-600 font-bold hover:underline"
            >
              Clear Category Filter
            </button>
          )}
        </div>

        {/* Categories Bento Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" id="categories-bento-grid">
          {metrics.categories.map((c) => {
            const isSelected = selectedCategoryFilter === c.key;
            // Percent contribution
            const totalReference = c.isOutflow ? metrics.totalOutward : metrics.totalInward;
            const pct = totalReference > 0 ? Math.round((c.total / totalReference) * 100) : 0;
            const hasLog = c.count > 0;

            return (
              <button
                key={c.key}
                id={`metric-card-${c.key}`}
                disabled={!hasLog && !isSelected}
                onClick={() => {
                  setSelectedCategoryFilter(isSelected ? 'All' : c.key);
                }}
                className={`text-left p-3 rounded-xl border transition-all relative overflow-hidden ${
                  isSelected 
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-xs ring-2 ring-emerald-500/20' 
                    : hasLog 
                      ? 'border-slate-100 bg-white hover:border-slate-300 hover:shadow-2xs cursor-pointer' 
                      : 'border-slate-150 bg-slate-50/50 opacity-45 cursor-not-allowed'
                }`}
              >
                {/* Flow and check markers */}
                <div className="flex items-start justify-between mb-2">
                  <div className={`p-1 rounded-lg ${isSelected ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                    {getCategoryIcon(c.key)}
                  </div>
                  <span className={`text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    c.isOutflow 
                      ? 'bg-rose-50 text-rose-700' 
                      : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {c.isOutflow ? 'Payout' : 'Deposit'}
                  </span>
                </div>

                <p className="text-[10px] font-bold text-slate-400 truncate font-sans uppercase tracking-tight leading-none mb-1">
                  {c.key === 'Savings' ? 'Savings Deposit' : c.key === 'Adashe' ? 'Adashé (THR)' : c.key}
                </p>
                
                <h5 className="font-mono text-xs font-black text-slate-800 leading-none mb-1.5">
                  ₦{c.total.toLocaleString()}
                </h5>

                <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                  <span>{c.count} records</span>
                  {hasLog && (
                    <span className="font-bold">
                      {pct}% of {c.isOutflow ? 'out' : 'in'}
                    </span>
                  )}
                </div>

                {isSelected && (
                  <div className="absolute top-0 right-0 h-1.5 w-1.5 bg-emerald-600 rounded-bl-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid section with Table representation tabs */}
      <div className="space-y-4" id="collections-list-panel-container">
        
        {/* Swapper and Filtration Controllers Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-2">
          
          {/* List display Tabs */}
          <div className="flex items-center space-x-1" id="list-tab-switches">
            <button
              onClick={() => setSubTab('clients')}
              id="subtab-clients-btn"
              className={`px-4 py-2 text-xs font-bold font-sans rounded-lg transition-all flex items-center gap-1.5 ${
                subTab === 'clients'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <Users2 className="h-3.5 w-3.5" />
              Client Balances ({filteredCustomers.length} clients)
            </button>
            <button
              onClick={() => setSubTab('audit')}
              id="subtab-audit-btn"
              className={`px-4 py-2 text-xs font-bold font-sans rounded-lg transition-all flex items-center gap-1.5 ${
                subTab === 'audit'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Period Audit Trail ({periodTransactions.length} postings)
            </button>
          </div>

          {/* Group and Query Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Group Tabs */}
            <div className="flex overflow-x-auto self-center bg-slate-100 p-0.5 rounded-lg border border-slate-200" id="micro-group-switches">
              {groups.map(grp => (
                <button
                  key={grp}
                  id={`group-tab-${grp}`}
                  onClick={() => setActiveGroup(grp)}
                  className={`px-2.5 py-1 text-[10px] font-bold font-sans rounded-md transition-all ${
                    activeGroup === grp
                      ? 'bg-white text-slate-800 shadow-3xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            {/* Quick Keyword search details */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3 w-3" />
              </span>
              <input
                id="collections-subsearch"
                type="text"
                placeholder="Search index..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg pl-7 pr-3 py-1 text-[11px] font-medium text-slate-700 placeholder-slate-400 outline-none focus:border-emerald-500 w-44"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Warning of active category search filter */}
        {selectedCategoryFilter !== 'All' && (
          <div className="bg-emerald-50 text-emerald-800 px-4 py-2.5 rounded-xl border border-emerald-100 flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 text-emerald-600 shrink-0" />
              Viewing only {subTab === 'clients' ? 'clients with' : 'ledger logs of'} category <strong className="font-bold underline">"{selectedCategoryFilter}"</strong> for {timeframe === 'day' ? `day ${focusDate}` : timeframe === 'week' ? 'this past week' : timeframe === 'month' ? 'this month' : 'all-time'}.
            </span>
            <button 
              id="clear-cat-badge-btn"
              onClick={() => setSelectedCategoryFilter('All')} 
              className="text-emerald-700 font-bold hover:underline"
            >
              Show All Categories
            </button>
          </div>
        )}

        {/* Dynamic Display table */}
        <AnimatePresence mode="wait">
          {subTab === 'clients' ? (
            <motion.div
              key="clients-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
              id="collections-clients-tab"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      <th className="py-3 px-4 font-bold">ID / Photograph</th>
                      <th className="py-3 px-4 font-bold">Client Name</th>
                      <th className="py-3 px-4 font-bold">Registration</th>
                      <th className="py-3 px-4 font-bold text-center">Officer</th>
                      <th className="py-3 px-4 font-bold text-right text-rose-600">Loan Outstanding</th>
                      <th className="py-3 px-4 font-bold text-right text-slate-800">Savings Account</th>
                      <th className="py-3 px-4 font-bold text-right text-emerald-800">Adashé Ledger</th>
                      <th className="py-3 px-4 font-bold text-center">Assigned Track</th>
                      <th className="py-3 px-4 font-bold text-center">Log Contribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map(client => {
                        const hasActiveLoan = client.loanBalance > 0;
                        const weeklyRepaymentTarget = hasActiveLoan 
                          ? (client.loanHistory || []).find(l => l && l.status === 'active')?.repaymentFrequency || 'Weekly' 
                          : 'N/A';
                        
                        return (
                          <tr 
                            key={client.id} 
                            className="hover:bg-slate-50/50 transition duration-100"
                            id={`customer-row-${client.id}`}
                          >
                            <td className="py-3 px-4 font-mono font-bold text-slate-500">
                              <div className="flex items-center space-x-2.5">
                                <img 
                                  src={client.photoUrl} 
                                  alt={client.name} 
                                  referrerPolicy="no-referrer"
                                  className="h-8 w-8 rounded-full border border-slate-200" 
                                />
                                <span>{client.id}</span>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <div>
                                <p className="font-bold text-slate-900 text-sm whitespace-nowrap">{client.name}</p>
                                <p className="text-[10px] text-emerald-600 font-semibold">{client.group} Community</p>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{client.admissionDate}</td>

                            <td className="py-3 px-4 text-center">
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                                {client.creditOfficer}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right font-mono font-bold">
                              {hasActiveLoan ? (
                                <span className="text-red-600">₦{client.loanBalance.toLocaleString()}</span>
                              ) : (
                                <span className="text-slate-400 italic">No Loans (N/A)</span>
                              )}
                            </td>

                            <td className="py-3 px-4 text-right font-mono">
                              <div className="text-slate-950 font-bold">₦{client.savingsBalance.toLocaleString()}</div>
                              {client.savingsGoal && client.savingsGoal > 0 ? (() => {
                                const pct = Math.min(100, Math.round((client.savingsBalance / client.savingsGoal) * 100));
                                return (
                                  <div className="text-[9px] text-slate-400 mt-0.5" id={`savings-progress-info-${client.id}`}>
                                    <span>Goal: ₦{client.savingsGoal?.toLocaleString()} ({pct}%)</span>
                                  </div>
                                );
                              })() : null}
                            </td>

                            <td className="py-3 px-4 text-right font-mono">
                              <div className="text-emerald-800 font-bold">₦{client.adasheBalance.toLocaleString()}</div>
                              {client.adasheGoal && client.adasheGoal > 0 ? (() => {
                                const pct = Math.min(100, Math.round((client.adasheBalance / client.adasheGoal) * 100));
                                return (
                                  <div className="text-[9px] text-slate-400 mt-0.5" id={`adashe-progress-info-${client.id}`}>
                                    <span>Goal: ₦{client.adasheGoal?.toLocaleString()} ({pct}%)</span>
                                  </div>
                                );
                              })() : null}
                            </td>

                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              <div className="inline-block text-[10px] text-slate-500 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
                                {hasActiveLoan ? (
                                  <span className="flex items-center gap-1 text-emerald-800">
                                    <Clock className="h-3 w-3 animate-spin text-emerald-600" style={{ animationDuration: '4s' }} />
                                    Repay Savings + {weeklyRepaymentTarget}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-slate-600">
                                    Regular Savings Account
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  id={`btn-post-tx-${client.id}`}
                                  onClick={() => {
                                    setSelectedCustomer(client);
                                    setQuickTxType(hasActiveLoan ? 'Loan Instalment' : 'Savings');
                                    setQuickAmount('');
                                    setQuickDetails('');
                                    setQuickDate(focusDate); // Aligned dynamically with focus date
                                  }}
                                  className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-3xs"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Collect</span>
                                </button>
                                <button
                                  id={`btn-inspect-${client.id}`}
                                  onClick={() => setInspectCustomer(client)}
                                  className="bg-slate-50 hover:bg-slate-100 text-slate-650 p-1.5 rounded-lg border border-slate-200 transition"
                                  title="Inspect individual ledger & reverse mistakes"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={9} className="py-12 px-4 text-center text-slate-400 font-mono">
                          <p className="text-sm font-semibold">No group members match the chosen community or category filters.</p>
                          <p className="text-xs">Adjust search keywords or choose "All Categories" to see all clients.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="audit-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
              id="collections-audit-tab"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      <th className="py-3 px-4 font-bold">Post ID</th>
                      <th className="py-3 px-4 font-bold">Client (ID)</th>
                      <th className="py-3 px-4 font-bold">Community Group</th>
                      <th className="py-3 px-4 font-bold">Credit Officer</th>
                      <th className="py-3 px-4 font-bold">Transaction Category</th>
                      <th className="py-3 px-4 font-bold">Narrative / Receipt details</th>
                      <th className="py-3 px-4 font-bold text-center">Direct Date</th>
                      <th className="py-3 px-4 font-bold text-right">Sum Posted</th>
                      <th className="py-3 px-4 font-bold text-center">Correction Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                    {periodTransactions.length > 0 ? (
                      periodTransactions.map(t => (
                        <tr 
                          key={t.id} 
                          className="hover:bg-slate-50/50 transition duration-100" 
                          id={`audit-row-${t.id}`}
                        >
                          <td className="py-3 px-4 font-mono font-bold text-slate-500">{t.id}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{t.customerName} <span className="font-mono text-slate-400 font-normal">({t.customerId})</span></td>
                          <td className="py-3 px-4 text-slate-600 font-semibold">{t.group} Group</td>
                          <td className="py-3 px-4 font-mono text-slate-500">{t.creditOfficer}</td>
                          <td className="py-3 px-4">
                            <span className="flex items-center gap-1.5">
                              {getCategoryIcon(t.type)}
                              <span className="font-bold text-slate-800">{t.type}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate" title={t.details}>
                            {t.details}
                          </td>
                          <td className="py-3 px-4 font-mono text-center text-slate-500">{t.date}</td>
                          <td className="py-3 px-4 font-mono font-bold text-right text-slate-950">
                            ₦{t.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              id={`audit-reverse-btn-${t.id}`}
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to REVERSE cashier ledger entry ${t.id} of ₦${t.amount.toLocaleString()}? Accounts will heal.`)) {
                                  reverseTransaction(t.id);
                                }
                              }}
                              className="text-indigo-600 bg-indigo-50 hover:bg-indigo-650 hover:text-white px-2 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition mx-auto"
                            >
                              <RotateCcw className="h-2.5 w-2.5" />
                              Reverse
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="py-12 px-4 text-center text-slate-400 font-mono">
                          <p className="text-sm font-semibold">No ledger postings matched the chosen parameters in this period.</p>
                          <p className="text-xs">Select a different timeframe above or clear query filters to inspect general postings.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* QUICK CASH POST DIALOG MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-100" id="quick-collect-modal">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-100 overflow-hidden transform animate-in zoom-in-95 duration-150">
            <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-base">Quick CASH Contribution Log</h3>
                <p className="text-[10px] text-emerald-300 font-mono uppercase tracking-wider">Client ID: {selectedCustomer.id} | {selectedCustomer.name}</p>
              </div>
              <button 
                id="close-quick-collect-modal"
                onClick={() => setSelectedCustomer(null)}
                className="text-emerald-300 hover:text-white p-1 rounded font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleQuickTxSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-bold border border-red-100 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-xs font-bold border border-emerald-100 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Tx Type Selector */}
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Collection Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Savings', 'Adashe', 'Loan Instalment', 'Loan Adjustment'] as TransactionType[]).map(cat => {
                    const isLoanDisabled = cat === 'Loan Instalment' && selectedCustomer.loanBalance <= 0;
                    const isAdjustmentDisabled = cat === 'Loan Adjustment' && (selectedCustomer.loanBalance <= 0 || selectedCustomer.savingsBalance <= 0);
                    return (
                      <button
                        key={cat}
                        id={`btn-modal-cat-${cat}`}
                        type="button"
                        disabled={isLoanDisabled || isAdjustmentDisabled}
                        onClick={() => setQuickTxType(cat)}
                        className={`text-xs py-2 px-3 rounded-lg border text-left flex items-center justify-between font-bold transition ${
                          quickTxType === cat
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : (isLoanDisabled || isAdjustmentDisabled)
                              ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed opacity-50'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span>{cat}</span>
                        {cat === 'Savings' && <PiggyBank className="h-4 w-4" />}
                        {cat === 'Adashe' && <Coins className="h-4 w-4" />}
                        {cat === 'Loan Instalment' && <NairaSign className="h-4 w-4" />}
                        {cat === 'Loan Adjustment' && <Sliders className="h-4 w-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount & Date inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Collection Amount (₦)</label>
                  <input
                    id="modal-tx-amount"
                    type="number"
                    required
                    placeholder="Enter ₦ sum"
                    value={quickAmount}
                    onChange={(e) => setQuickAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-800 outline-none focus:border-emerald-500"
                  />
                  {quickTxType === 'Loan Adjustment' && (
                    <span className="text-[9px] text-slate-400 block mt-1">
                      Max adjustment: ₦{Math.min(selectedCustomer.savingsBalance, selectedCustomer.loanBalance).toLocaleString()}
                    </span>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Entry Date (Linked)</label>
                  <input
                    id="modal-tx-date"
                    type="date"
                    required
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none font-mono"
                  />
                </div>
              </div>

              {/* Details text field */}
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Narrative Note / Memo (Optional)</label>
                <input
                  id="modal-tx-details"
                  type="text"
                  placeholder="Leave empty for auto-memo details"
                  value={quickDetails}
                  onChange={(e) => setQuickDetails(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs placeholder-slate-400 text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Modal buttons */}
              <div className="pt-2 flex items-center space-x-2">
                <button
                  id="btn-cancel-modal"
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="w-1/2 border border-slate-200 text-slate-600 py-2 rounded-lg text-xs font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  id="btn-post-modal"
                  type="submit"
                  className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Post contribution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER LEDGER INSULATION PANEL (SLIDE OPEN) */}
      {inspectCustomer && (
        <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-white shadow-2xl z-50 border-l border-slate-100 flex flex-col justify-between transform animate-in slide-in-from-right duration-200" id="ledger-inspect-overlay">
          <div>
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-base">Client Accounts & Ledger Audit</h3>
                <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">Client: {inspectCustomer.id} | {inspectCustomer.name}</p>
              </div>
              <button 
                id="close-ledger-inspect"
                onClick={() => setInspectCustomer(null)}
                className="text-slate-400 hover:text-white p-1 rounded font-bold"
              >
                Close ×
              </button>
            </div>

            {/* Balances summary inside LEDGER */}
            <div className="bg-slate-50 p-4 border-b border-slate-100 grid grid-cols-3 gap-2" id="inspect-balances">
              <div className="bg-white p-2.5 rounded border border-slate-100 shadow-3xs">
                <p className="text-[9px] uppercase font-mono text-slate-400 font-medium">Loan Balance</p>
                <p className="text-sm font-extrabold font-mono text-red-600">₦{inspectCustomer.loanBalance.toLocaleString()}</p>
              </div>
              <div className="bg-white p-2.5 rounded border border-slate-100 shadow-3xs">
                <p className="text-[9px] uppercase font-mono text-slate-400 font-medium">Savings Balance</p>
                <p className="text-sm font-extrabold font-mono text-slate-900">₦{inspectCustomer.savingsBalance.toLocaleString()}</p>
              </div>
              <div className="bg-white p-2.5 rounded border border-slate-100 shadow-3xs">
                <p className="text-[9px] uppercase font-mono text-slate-400 font-medium">Adashé Ledger</p>
                <p className="text-sm font-extrabold font-mono text-emerald-800">₦{inspectCustomer.adasheBalance.toLocaleString()}</p>
              </div>
            </div>

            {/* List panel */}
            <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto animate-in fade-in" id="inspect-ledger-scroller">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Ledger Transactions</span>
                <span className="text-[10px] text-slate-500 font-mono">Count: {inspectTransactions.length} items</span>
              </div>

              {inspectTransactions.length > 0 ? (
                <div className="space-y-2">
                  {inspectTransactions.map((t) => (
                    <div 
                      key={t.id} 
                      className={`p-3 rounded-lg border text-xs flex flex-col justify-between gap-1.5 transition ${
                        t.isReversed 
                          ? 'bg-slate-50 border-slate-100 text-slate-400 opacity-60' 
                          : 'bg-white border-slate-100'
                      }`}
                      id={`ledger-item-${t.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                          t.isReversed 
                            ? 'bg-slate-200 text-slate-500'
                            : t.type.includes('Disbursement') 
                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {t.type}
                        </span>
                        <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-400">
                          <span>{t.date}</span>
                          <span>|</span>
                          <span className="font-bold">{t.id}</span>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-4">
                        <p className={`text-slate-700 ${t.isReversed ? 'line-through' : ''}`}>
                          {t.details}
                        </p>
                        <span className={`font-mono font-bold text-right ${t.isReversed ? 'text-slate-400' : 'text-slate-900'}`}>
                          ₦{t.amount.toLocaleString()}
                        </span>
                      </div>

                      {/* Transaction correction operations */}
                      {!t.isReversed && (
                        <div className="pt-2 border-t border-slate-50 mt-1 flex items-center justify-end space-x-2">
                          <button
                            id={`reverse-btn-${t.id}`}
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to REVERSE transaction ${t.id} has size of ₦${t.amount.toLocaleString()}? Accounts will heal.`)) {
                                reverseTransaction(t.id);
                                // Trigger client updates
                                setInspectCustomer((prev: any) => {
                                  const updatedClient = state.customers.find(c => c.id === prev.id);
                                  return updatedClient ? { ...updatedClient } : prev;
                                });
                              }
                            }}
                            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition"
                            title="Reverse balances automatically"
                          >
                            <RotateCcw className="h-2.5 w-2.5" />
                            Reverse Entry
                          </button>

                          <button
                            id={`delete-btn-${t.id}`}
                            onClick={() => {
                              if (window.confirm(`CRITICAL: Are you sure you want to COMPLETELY DELETE transaction ${t.id} from audit data?`)) {
                                deleteTransaction(t.id);
                                setInspectCustomer((prev: any) => {
                                  const updatedClient = state.customers.find(c => c.id === prev.id);
                                  return updatedClient ? { ...updatedClient } : prev;
                                });
                              }
                            }}
                            className="text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white p-1 rounded text-[10px] transition"
                            title="Delete permanently"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-50 text-center py-6 rounded text-slate-400 font-mono text-[11px]">
                  No transaction ledger found for this client.
                </div>
              )}
            </div>
          </div>

          {/* Quick Info bar */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-start gap-2 text-[10px] text-slate-400 font-mono">
            <Info className="h-4 w-4 text-emerald-500 shrink-0" />
            <p>
              Reversing computes the exact accounting math. For example, reversing a custom savings withdrawal restores the credit balance perfectly. Use purposefully.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
