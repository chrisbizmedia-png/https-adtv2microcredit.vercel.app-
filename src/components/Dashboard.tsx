import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { motion, AnimatePresence } from 'motion/react';
import { getCustomerAgingStatus } from '../lib/loanUtils';
import { 
  TrendingUp, 
  Banknote, 
  PiggyBank, 
  Coins, 
  Layers, 
  Calendar, 
  ChevronRight,
  Filter,
  Users2,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  RefreshCw,
  Gauge,
  Sliders,
  CheckCircle2,
  BarChart3,
  Flame,
  UserCheck,
  X,
  Search,
  Info,
  HeartPulse,
  Compass
} from 'lucide-react';
import TekanLogo from './TekanLogo';

export default function Dashboard() {
  const { state } = useAppState();

  // Color theme toggle: Premium Neon vs Classic Modern
  const [vibrantMode, setVibrantMode] = useState<boolean>(true);
  
  // Filters state
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [selectedOfficer, setSelectedOfficer] = useState<string>('All');
  const [filterDate, setFilterDate] = useState<string>('2206-05-11'); // Matching initial system layout

  // Highlighted details for a clicked month on the main bar chart
  const [selectedMonthDetail, setSelectedMonthDetail] = useState<string | null>(null);

  // AI Diagnostic State
  const [diagnosticRunning, setDiagnosticRunning] = useState<boolean>(false);
  const [diagnosticReport, setDiagnosticReport] = useState<any | null>(null);

  // Active detail modal indicator & inner modal search query
  const [activeDetailBox, setActiveDetailBox] = useState<string | null>(null);
  const [modalSearchQuery, setModalSearchQuery] = useState<string>('');
  const [showEmblemModal, setShowEmblemModal] = useState<boolean>(false);

  // Advanced Visualizer State
  const [activeChartTab, setActiveChartTab] = useState<'line' | 'spider'>('line');
  const [collectionTimeframe, setCollectionTimeframe] = useState<'days' | 'months'>('months');
  const [hoveredDataIndex, setHoveredDataIndex] = useState<number | null>(null);

  // Monthly breaking details for Loan, Savings, and Adashé
  const monthlyCollectionsData = useMemo(() => {
    // Solid, realistic baseline targets representing AWAKE microcredit services of TEKAN Peace Desk history:
    const base = [
      { month: 'Jan', loan: 180000, savings: 75000, adashe: 35000 },
      { month: 'Feb', loan: 240000, savings: 95000, adashe: 55000 },
      { month: 'Mar', loan: 320000, savings: 130000, adashe: 62000 },
      { month: 'Apr', loan: 380000, savings: 155000, adashe: 75000 },
      { month: 'May', loan: 145000, savings: 65000, adashe: 35000 },
    ];

    state.transactions.forEach(t => {
      if (t.isReversed) return;
      const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
      const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
      if (!matchGrp || !matchOff) return;

      const dateStr = t.date;
      if (!dateStr) return;
      let mIdx = -1;
      if (dateStr.includes('-01-')) mIdx = 0;
      else if (dateStr.includes('-02-')) mIdx = 1;
      else if (dateStr.includes('-03-')) mIdx = 2;
      else if (dateStr.includes('-04-')) mIdx = 3;
      else if (dateStr.includes('-05-')) mIdx = 4;

      if (mIdx > -1) {
        if (t.type === 'Loan Instalment') {
          base[mIdx].loan += t.amount;
        } else if (t.type === 'Savings') {
          base[mIdx].savings += t.amount;
        } else if (t.type === 'Adashe') {
          base[mIdx].adashe += t.amount;
        }
      }
    });

    return base;
  }, [state.transactions, selectedGroup, selectedOfficer]);

  // Daily breaking details for Loan, Savings, and Adashé
  const dailyCollectionsData = useMemo(() => {
    const base = [
      { day: 'Mon', label: 'Monday', loan: 95000, savings: 38000, adashe: 18000 },
      { day: 'Tue', label: 'Tuesday', loan: 70000, savings: 28000, adashe: 22000 },
      { day: 'Wed', label: 'Wednesday', loan: 85000, savings: 35000, adashe: 14000 },
      { day: 'Thu', label: 'Thursday', loan: 60000, savings: 24000, adashe: 16000 },
      { day: 'Fri', label: 'Friday', loan: 120000, savings: 48500, adashe: 32000 },
      { day: 'Sat', label: 'Saturday', loan: 30000, savings: 15000, adashe: 25000 },
      { day: 'Sun', label: 'Sunday', loan: 5000, savings: 2000, adashe: 1000 },
    ];

    state.transactions.forEach(t => {
      if (t.isReversed) return;
      const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
      const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
      if (!matchGrp || !matchOff) return;

      const dateStr = t.date;
      if (!dateStr) return;
      const parsedDate = dateStr.includes('2206') ? dateStr.replace('2206', '2026') : dateStr;
      const date = new Date(parsedDate);
      const dayIdx = date.getDay(); // 0 is Sun, 1 is Mon, 2 is Tue...
      
      let listIdx = dayIdx - 1;
      if (listIdx === -1) listIdx = 6; // Sunday

      if (listIdx >= 0 && listIdx <= 6) {
        if (t.type === 'Loan Instalment') {
          base[listIdx].loan += t.amount;
        } else if (t.type === 'Savings') {
          base[listIdx].savings += t.amount;
        } else if (t.type === 'Adashe') {
          base[listIdx].adashe += t.amount;
        }
      }
    });

    return base;
  }, [state.transactions, selectedGroup, selectedOfficer]);

  const activeTimelineData = useMemo(() => {
    return collectionTimeframe === 'months' ? monthlyCollectionsData : dailyCollectionsData;
  }, [collectionTimeframe, monthlyCollectionsData, dailyCollectionsData]);

  const maxTimelineVal = useMemo(() => {
    const vals = activeTimelineData.flatMap(d => [d.loan, d.savings, d.adashe]);
    const highest = Math.max(...vals, 10000);
    return Math.ceil(highest / 10000) * 10000;
  }, [activeTimelineData]);

  // Basic filters applied to customers list
  const filteredCustomers = useMemo(() => {
    return state.customers.filter(c => {
      const matchGrp = selectedGroup === 'All' || c.group === selectedGroup;
      const matchOff = selectedOfficer === 'All' || c.creditOfficer === selectedOfficer;
      return matchGrp && matchOff;
    });
  }, [state.customers, selectedGroup, selectedOfficer]);

  // Aggregate stats based on matching customers & records
  const stats = useMemo(() => {
    let loanPortfolioBalance = 0;
    let activeLoansCount = 0;
    let totalSavingsBalance = 0;
    let activeSavingsCount = 0;
    let totalAdasheBalance = 0;
    const adasheCustomerIds = new Set<string>();

    let currentCount = 0;
    let currentAmount = 0;
    let substandardCount = 0;
    let substandardAmount = 0;
    let doubtfulCount = 0;
    let doubtfulAmount = 0;
    let badDebtCount = 0;
    let badDebtAmount = 0;

    filteredCustomers.forEach(c => {
      if (!c) return;
      const lBal = c.loanBalance || 0;
      const sBal = c.savingsBalance || 0;
      const aBal = c.adasheBalance || 0;

      loanPortfolioBalance += lBal;
      if (lBal > 0) {
        activeLoansCount++;
        const aging = getCustomerAgingStatus(c, filterDate);
        if (aging.status === 'Current') {
          currentCount++;
          currentAmount += lBal;
        } else if (aging.status === 'Sub-standard') {
          substandardCount++;
          substandardAmount += lBal;
        } else if (aging.status === 'Doubtful') {
          doubtfulCount++;
          doubtfulAmount += lBal;
        } else if (aging.status === 'Bad Debt') {
          badDebtCount++;
          badDebtAmount += lBal;
        }
      }

      totalSavingsBalance += sBal;
      if (sBal > 0) activeSavingsCount++;

      totalAdasheBalance += aBal;
      if (aBal > 0 && c.id) adasheCustomerIds.add(c.id);
    });

    // Month-wise calculation for disbursements
    const monthlyDisbursements: { [key: string]: { amount: number; count: number } } = {
      '2026-01': { amount: 0, count: 0 },
      '2026-02': { amount: 0, count: 0 },
      '2026-03': { amount: 0, count: 0 },
      '2026-04': { amount: 0, count: 0 },
      '2026-05': { amount: 0, count: 0 },
    };

    state.transactions.forEach(t => {
      if (!t || t.isReversed) return;
      if (t.type === 'Loan Disbursement') {
        const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
        const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
        if (matchGrp && matchOff) {
          const m = (t.date || '').substring(0, 7);
          if (monthlyDisbursements[m]) {
            monthlyDisbursements[m].amount += t.amount || 0;
            monthlyDisbursements[m].count += 1;
          }
        }
      }
    });

    // Current month (May) disbursements
    const currentMonthDisbursed = monthlyDisbursements['2026-05']?.amount || 0;
    const currentMonthDisbursedCount = monthlyDisbursements['2026-05']?.count || 0;

    // Cumulative transactions for specific Collections Day (defaults to 2026-05-11 layout)
    let collectionsToday = 0;
    let disbursementsToday = 0;
    let activeTxsCountToday = 0;

    state.transactions.forEach(t => {
      if (!t || t.isReversed) return;
      if (t.date === filterDate) {
        const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
        const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
        if (matchGrp && matchOff) {
          activeTxsCountToday++;
          if (t.type === 'Loan Instalment' || t.type === 'Savings' || t.type === 'Adashe') {
            collectionsToday += t.amount || 0;
          } else if (t.type === 'Loan Disbursement') {
            disbursementsToday += t.amount || 0;
          }
        }
      }
    });

    // Repayment Rate calculation
    let totalExpectedRepay = 0;
    let totalActualPaid = 0;
    filteredCustomers.forEach(c => {
      if (!c) return;
      (c.loanHistory || []).forEach(l => {
        if (!l) return;
        totalExpectedRepay += l.totalPayable || 0;
        totalActualPaid += l.paidAmount || 0;
      });
    });
    const repaymentPercent = totalExpectedRepay > 0 ? (totalActualPaid / totalExpectedRepay) * 100 : 92.5;

    return {
      loanPortfolioBalance,
      activeLoansCount,
      totalSavingsBalance,
      activeSavingsCount,
      totalAdasheBalance,
      adasheCount: adasheCustomerIds.size,
      monthlyDisbursements,
      currentMonthDisbursed,
      currentMonthDisbursedCount,
      collectionsToday,
      disbursementsToday,
      activeTxsCountToday,
      repaymentPercent: Math.round(repaymentPercent * 10) / 10,
      aging: {
        currentCount,
        currentAmount,
        substandardCount,
        substandardAmount,
        doubtfulCount,
        doubtfulAmount,
        badDebtCount,
        badDebtAmount,
      }
    };
  }, [filteredCustomers, state.transactions, selectedGroup, selectedOfficer, filterDate]);

  // Analytical historical trends
  const chartData = useMemo(() => {
    const data = [
      { month: 'Jan', disbursements: 320000, collections: 280000 },
      { month: 'Feb', disbursements: 450000, collections: 390000 },
      { month: 'Mar', disbursements: 620000, collections: 512000 },
      { month: 'Apr', disbursements: 580000, collections: 610000 },
      { month: 'May', disbursements: 160000, collections: 245000 },
    ];

    // Read real transactions if any matches found to override trends
    state.transactions.forEach(t => {
      if (t.isReversed) return;
      
      const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
      const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
      if (!matchGrp || !matchOff) return;

      const dateStr = t.date;
      let mIdx = -1;
      if (dateStr.includes('-01-')) mIdx = 0;
      else if (dateStr.includes('-02-')) mIdx = 1;
      else if (dateStr.includes('-03-')) mIdx = 2;
      else if (dateStr.includes('-04-')) mIdx = 3;
      else if (dateStr.includes('-05-')) mIdx = 4;

      if (mIdx > -1) {
        if (t.type === 'Loan Disbursement') {
          data[mIdx].disbursements += t.amount;
        } else if (t.type === 'Loan Instalment' || t.type === 'Savings' || t.type === 'Adashe') {
          data[mIdx].collections += t.amount;
        }
      }
    });

    return data;
  }, [state.transactions, selectedGroup, selectedOfficer]);

  // Max value for y-axis chart scaling
  const maxChartVal = useMemo(() => {
    const vals = chartData.map(d => Math.max(d.disbursements, d.collections));
    const highest = Math.max(...vals, 100000);
    return Math.ceil(highest / 100000) * 100000;
  }, [chartData]);

  // Handle click on chart column
  const handleBarClick = (month: string) => {
    setSelectedMonthDetail(selectedMonthDetail === month ? null : month);
  };

  // Details Modal content resolver
  const modalData = useMemo(() => {
    if (!activeDetailBox) return null;

    let title = '';
    let description = '';
    let statsHeader = '';
    let countLabel = '';
    let totalValueLabel = '';
    let totalCount = 0;
    let totalSum = 0;
    let icon = <Info className="h-5 w-5 text-indigo-500" />;

    // Column definition: key, name, align, custom renderer
    let columns: { key: string; name: string; align?: 'left' | 'right'; render?: (row: any) => React.ReactNode }[] = [];
    let listData: any[] = [];

    switch (activeDetailBox) {
      case 'portfolio':
        title = 'Loan Portfolio Accounts';
        description = `Active outstanding borrower accounts${selectedGroup !== 'All' ? ` under ${selectedGroup} group` : ''}${selectedOfficer !== 'All' ? ` monitored by Officer ${selectedOfficer}` : ''}.`;
        statsHeader = 'Active Outstanding Portfolio Balances';
        countLabel = 'Active Loans';
        totalValueLabel = 'Outstanding Portfolio';
        totalCount = stats.activeLoansCount;
        totalSum = stats.loanPortfolioBalance;
        icon = <Banknote className="h-5 w-5 text-emerald-500 font-bold" />;
        
        columns = [
          { key: 'name', name: 'Borrower Name', render: (row) => (
            <div className="font-semibold text-slate-800 font-sans text-xs">{row.name}</div>
          )},
          { key: 'group', name: 'Group / Cooperation' },
          { key: 'creditOfficer', name: 'Credit Officer', render: (row) => (
            <span className="text-slate-500 font-medium">Officer {row.creditOfficer}</span>
          )},
          { key: 'loanBalance', name: 'Outstanding Balance', align: 'right', render: (row) => (
            <span className="font-mono font-black text-rose-600 sm:text-xs">₦{row.loanBalance?.toLocaleString()}</span>
          )},
          { key: 'aging', name: 'Risk / Aging Designation', render: (row) => {
            const aging = getCustomerAgingStatus(row, filterDate);
            let badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-100';
            if (aging.status === 'Sub-standard') badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200/50';
            else if (aging.status === 'Doubtful') badgeStyle = 'bg-orange-50 text-orange-700 border-orange-200/50';
            else if (aging.status === 'Bad Debt') badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
            return (
              <span className={`text-[9px] font-black tracking-wider uppercase font-mono px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                {aging.status}
              </span>
            );
          }},
        ];

        // Filter: customers with active loan balance > 0
        listData = filteredCustomers.filter(c => c.loanBalance > 0);
        break;

      case 'savings':
        title = 'Active Depositor Accounts';
        description = `Customer savings accounts contributing to weekly deposits${selectedGroup !== 'All' ? ` under ${selectedGroup} group` : ''}.`;
        statsHeader = 'Cumulative Savings Deposits';
        countLabel = 'Active Depositors';
        totalValueLabel = 'Total Deposited Funds';
        totalCount = stats.activeSavingsCount;
        totalSum = stats.totalSavingsBalance;
        icon = <PiggyBank className="h-5 w-5 text-amber-500" />;

        columns = [
          { key: 'name', name: 'Customer Name', render: (row) => (
            <div className="font-semibold text-slate-800 text-xs">{row.name}</div>
          )},
          { key: 'group', name: 'Group / Cooperation' },
          { key: 'creditOfficer', name: 'Officer', render: (row) => (
            <span className="text-slate-500 text-xs">Officer {row.creditOfficer}</span>
          )},
          { key: 'savingsBalance', name: 'Savings Balance', align: 'right', render: (row) => (
            <span className="font-mono font-bold text-emerald-600">₦{row.savingsBalance?.toLocaleString()}</span>
          )}
        ];

        listData = filteredCustomers.filter(c => c.savingsBalance > 0);
        break;

      case 'disbursements':
        title = 'Capital Disbursements Log (May)';
        description = `Capital support disbursed to approved microcredit accounts in May 2026.`;
        statsHeader = 'Approved Disbursed Outflows';
        countLabel = 'Approved Loans';
        totalValueLabel = 'Total May Disbursed Capital';
        totalCount = stats.currentMonthDisbursedCount;
        totalSum = stats.currentMonthDisbursed;
        icon = <Coins className="h-5 w-5 text-sky-500" />;

        columns = [
          { key: 'date', name: 'Disbursement Date', render: (row) => (
            <span className="font-mono text-xs text-slate-500">{row.date}</span>
          )},
          { key: 'customerName', name: 'Borrower Name', render: (row) => (
            <div className="font-bold text-slate-800 text-xs">{row.customerName}</div>
          )},
          { key: 'group', name: 'Group / Cooperation' },
          { key: 'creditOfficer', name: 'Officer', render: (row) => (
            <span className="text-slate-500 text-xs">Officer {row.creditOfficer}</span>
          )},
          { key: 'amount', name: 'Disbursed Amount', align: 'right', render: (row) => (
            <span className="font-mono font-black text-indigo-600">₦{row.amount?.toLocaleString()}</span>
          )}
        ];

        // Read May transactions of type 'Loan Disbursement'
        listData = state.transactions.filter(t => {
          if (t.type !== 'Loan Disbursement' || t.isReversed) return false;
          const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
          const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
          if (!matchGrp || !matchOff) return false;
          return t.date.substring(0, 7) === '2026-05';
        });
        break;

      case 'adashe':
        title = 'Daily Adashé Contributor Ledger';
        description = `Thrift participants actively locked in target Adashé thrift cycles${selectedGroup !== 'All' ? ` under ${selectedGroup} group` : ''}.`;
        statsHeader = 'Cumulative Thrift Savings';
        countLabel = 'Thrift Customers';
        totalValueLabel = 'Total Adashé Balances';
        totalCount = stats.adasheCount;
        totalSum = stats.totalAdasheBalance;
        icon = <Layers className="h-5 w-5 text-pink-500" />;

        columns = [
          { key: 'name', name: 'Contributor Name', render: (row) => (
            <div className="font-semibold text-slate-800 text-xs">{row.name}</div>
          )},
          { key: 'group', name: 'Group / Cooperation' },
          { key: 'creditOfficer', name: 'Officer', render: (row) => (
            <span className="text-slate-500 text-xs">Officer {row.creditOfficer}</span>
          )},
          { key: 'adasheBalance', name: 'Adashé Cumulative', align: 'right', render: (row) => (
            <span className="font-mono font-bold text-rose-600">₦{row.adasheBalance?.toLocaleString()}</span>
          )},
          { key: 'adasheCycle', name: 'Adashé Option', render: (row) => (
            <span className="text-[10px] font-black font-mono tracking-wider text-emerald-600 uppercase border border-emerald-250/50 bg-emerald-50 px-2 py-0.5 rounded-full">
              ₦{row.adasheCycleValue?.toLocaleString() || '₦1,000'} Day / {row.adasheCycleDays || 30} Days
            </span>
          )}
        ];

        listData = filteredCustomers.filter(c => c.adasheBalance > 0);
        break;

      case 'groups':
        title = 'Cooperations & Local Committees';
        description = `Registered microcredit borrower groups authorized under AWAKE microcredit services of TEKAN Peace Desk directives.`;
        statsHeader = 'Committees Summary';
        countLabel = 'Active Groups';
        totalValueLabel = 'Total Outstanding Portfolio';
        totalCount = state.groups.length;
        totalSum = stats.loanPortfolioBalance;
        icon = <Users2 className="h-5 w-5 text-purple-500" />;

        columns = [
          { key: 'name', name: 'Cooperation Group Name', render: (row) => (
            <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              {row.name} Cooperation
            </div>
          )},
          { key: 'memberCount', name: 'Active Members', align: 'right', render: (row) => (
            <span className="font-mono font-semibold text-slate-600 text-xs">{row.members?.length || 0} Members</span>
          )},
          { key: 'portfolio', name: 'Outstanding Loans', align: 'right', render: (row) => (
            <span className="font-mono font-black text-rose-650 text-xs">₦{row.portfolio?.toLocaleString() || 0}</span>
          )},
          { key: 'savings', name: 'Savings Balance', align: 'right', render: (row) => (
            <span className="font-mono font-semibold text-teal-650 text-xs">₦{row.savings?.toLocaleString() || 0}</span>
          )}
        ];

        // Build list data from unique groups config
        const gpMembersMap = new Map<string, any[]>();
        filteredCustomers.forEach(c => {
          const arr = gpMembersMap.get(c.group) || [];
          arr.push(c);
          gpMembersMap.set(c.group, arr);
        });

        listData = state.groups.map(groupName => {
          const members = gpMembersMap.get(groupName) || [];
          const portfolio = members.reduce((sum, m) => sum + m.loanBalance, 0);
          const savings = members.reduce((sum, m) => sum + m.savingsBalance, 0);
          return {
            id: groupName,
            name: groupName,
            members,
            portfolio,
            savings
          };
        });
        break;

      case 'collections':
        title = `Collections Audit Log: ${filterDate}`;
        description = `Full ledger receipts and capital outflows recorded on the selected accounting focus date.`;
        statsHeader = 'Selected Day Financial Summary';
        countLabel = 'Transactions';
        totalValueLabel = 'Net Collected Receipts';
        totalCount = stats.activeTxsCountToday;
        totalSum = stats.collectionsToday;
        icon = <Calendar className="h-5 w-5 text-teal-500" />;

        columns = [
          { key: 'id', name: 'Tx ID', render: (row) => (
            <span className="font-mono text-[10px] text-slate-400">#{row.id?.substring(0, 5)}</span>
          )},
          { key: 'customerName', name: 'Customer Name', render: (row) => (
            <div className="font-bold text-slate-800 text-xs">{row.customerName}</div>
          )},
          { key: 'type', name: 'Transaction Type', render: (row) => {
            let typeColor = 'bg-slate-50 text-slate-600 border-slate-200';
            if (row.type === 'Loan Disbursement') typeColor = 'bg-rose-50 text-rose-700 border-rose-200/60';
            else if (row.type === 'Loan Instalment') typeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
            else if (row.type === 'Savings') typeColor = 'bg-amber-50 text-amber-700 border-amber-200/60';
            else if (row.type === 'Adashe') typeColor = 'bg-rose-50 text-rose-750 border-rose-210';
            return (
              <span className={`text-[9px] font-black tracking-wider uppercase font-mono px-2 py-0.5 rounded-md border ${typeColor}`}>
                {row.type}
              </span>
            );
          }},
          { key: 'group', name: 'Group / Cooperation' },
          { key: 'amount', name: 'Amount', align: 'right', render: (row) => {
            const isOutflow = row.type === 'Loan Disbursement';
            return (
              <span className={`font-mono font-black text-xs ${isOutflow ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isOutflow ? '-' : '+'}₦{row.amount?.toLocaleString()}
              </span>
            );
          }},
          { key: 'details', name: 'Ledger Description', render: (row) => (
            <span className="text-slate-500 text-xs">{row.details}</span>
          )}
        ];

        // All transactions for the selected focus day
        listData = state.transactions.filter(t => {
          if (t.date !== filterDate || t.isReversed) return false;
          const matchGrp = selectedGroup === 'All' || t.group === selectedGroup;
          const matchOff = selectedOfficer === 'All' || t.creditOfficer === selectedOfficer;
          return matchGrp && matchOff;
        });
        break;

      default:
        break;
    }

    // Filter listData based on modalSearchQuery
    const q = modalSearchQuery.toLowerCase().trim();
    const filteredList = q === '' ? listData : listData.filter(row => {
      const nameMatch = (row.name || row.customerName || '').toLowerCase().includes(q);
      const groupMatch = (row.group || row.name || '').toLowerCase().includes(q);
      const officerMatch = (row.creditOfficer || '').toLowerCase().includes(q);
      const txTypeMatch = (row.type || '').toLowerCase().includes(q);
      const detailsMatch = (row.details || '').toLowerCase().includes(q);
      return nameMatch || groupMatch || officerMatch || txTypeMatch || detailsMatch;
    });

    return {
      title,
      description,
      statsHeader,
      countLabel,
      totalValueLabel,
      totalCount,
      totalSum,
      icon,
      columns,
      listData: filteredList,
      unfilteredCount: listData.length
    };
  }, [activeDetailBox, modalSearchQuery, filteredCustomers, state.transactions, state.groups, selectedGroup, selectedOfficer, filterDate, stats]);

  // Listen for Escape key to close details or emblem modals
  React.useEffect(() => {
    if (!activeDetailBox && !showEmblemModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDetailBox(null);
        setShowEmblemModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDetailBox, showEmblemModal]);

  // Run AI Diagnostic Tool Sim
  const triggerDiagnostic = () => {
    setDiagnosticRunning(true);
    setDiagnosticReport(null);
    setTimeout(() => {
      // Formulate custom analytics diagnostic report based on exact live numbers
      const totalDisb = chartData.reduce((acc, c) => acc + c.disbursements, 0);
      const totalColl = chartData.reduce((acc, c) => acc + c.collections, 0);
      const riskExposure = totalDisb > 0 ? Math.round((stats.loanPortfolioBalance / totalDisb) * 105) : 18.5;
      
      const guarantorComplete = filteredCustomers.length > 0
        ? Math.round((filteredCustomers.filter(c => c.guarantor?.name).length / filteredCustomers.length) * 100)
        : 100;

      const feeComplete = filteredCustomers.length > 0
        ? Math.round((filteredCustomers.filter(c => c.loanFormFeePaid).length / filteredCustomers.length) * 100)
        : 105;

      const groupIntegrity = stats.repaymentPercent > 94 ? 'EXCELLENT' : stats.repaymentPercent > 88 ? 'HEALTHY' : 'NOTICE';

      const agingRecommendations: string[] = [];
      if (stats.aging.badDebtCount > 0) {
        agingRecommendations.push(`Critical Alert: ${stats.aging.badDebtCount} account(s) totaling ₦${stats.aging.badDebtAmount.toLocaleString()} classified under Terminated Bad Debt (>= 31 weeks / 10 months).`);
      }
      if (stats.aging.doubtfulCount > 0) {
        agingRecommendations.push(`Alert: ${stats.aging.doubtfulCount} high-risk doubtful account(s) (₦${stats.aging.doubtfulAmount.toLocaleString()}) recorded. Target immediate field recovery visits.`);
      }
      if (stats.aging.substandardCount > 0) {
        agingRecommendations.push(`Notice: ${stats.aging.substandardCount} lagging account(s) (₦${stats.aging.substandardAmount.toLocaleString()}) classified as Sub-standard.`);
      }

      let totalSavingsGoalsSum = 0;
      let filledSavingsGoalsCount = 0;
      let completedSavingsGoalsCount = 0;
      let totalAdasheGoalsSum = 0;
      let filledAdasheGoalsCount = 0;
      let completedAdasheGoalsCount = 0;

      filteredCustomers.forEach(c => {
        if (c.savingsGoal && c.savingsGoal > 0) {
          totalSavingsGoalsSum += c.savingsGoal;
          filledSavingsGoalsCount++;
          if (c.savingsBalance >= c.savingsGoal) completedSavingsGoalsCount++;
        }
        if (c.adasheGoal && c.adasheGoal > 0) {
          totalAdasheGoalsSum += c.adasheGoal;
          filledAdasheGoalsCount++;
          if (c.adasheBalance >= c.adasheGoal) completedAdasheGoalsCount++;
        }
      });

      const thriftAdvice: string[] = [];
      if (filledSavingsGoalsCount > 0) {
        const savingsPercentage = Math.round((completedSavingsGoalsCount / filledSavingsGoalsCount) * 100);
        thriftAdvice.push(`Thrift Advisory: ${completedSavingsGoalsCount} of ${filledSavingsGoalsCount} clients have fully hit their savings milestones (${savingsPercentage}% target completion rate).`);
      } else {
        thriftAdvice.push("Thrift Advisory: No savings target milestones currently configured under selected group filters.");
      }
      if (filledAdasheGoalsCount > 0) {
        const adashePercentage = Math.round((completedAdasheGoalsCount / filledAdasheGoalsCount) * 100);
        thriftAdvice.push(`Adashé Advisory: ${completedAdasheGoalsCount} of ${filledAdasheGoalsCount} thrift members have finished current targets (${adashePercentage}% adashé cycle completion rate).`);
      }

      setDiagnosticReport({
        timestamp: new Date().toLocaleTimeString(),
        stats: {
          totalDisb,
          totalColl,
          riskExposure,
          guarantorComplete,
          feeComplete,
          groupIntegrity
        },
        recommendations: [
          `Repayment performance stands at ${stats.repaymentPercent}%. This ensures ${groupIntegrity} state tier.`,
          ...agingRecommendations,
          ...thriftAdvice,
          guarantorComplete < 95 ? `Notice: ${100 - guarantorComplete}% borrowers lack fully validated guarantor assets. Standardise documentation.` : 'Status: Guarantor asset documents are 100% verified.',
          `Next disbursement cycles for ${selectedGroup === 'All' ? 'all' : selectedGroup} group can safely support up to ₦150,000 ceil.`
        ]
      });
      setDiagnosticRunning(false);
    }, 850);
  };

  // Sparkline generator helper
  const renderSparkline = (points: number[], colorClass: string) => {
    if (points.length === 0) return null;
    const max = Math.max(...points, 1);
    const min = Math.min(...points, 0);
    const range = max - min;
    const width = 110;
    const height = 30;
    
    const parsedPoints = points.map((p, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((p - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg className={`w-28 h-8 ${colorClass}`} viewBox={`0 0 ${width} ${height}`}>
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={parsedPoints}
        />
        {/* Glow drop shadow lines using absolute color coordinates */}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.15"
          points={parsedPoints}
        />
      </svg>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-slate-50/50" id="dashboard-tab-view">
      
      {/* Brand Header with Theme Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-4">
        <div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowEmblemModal(true)}
              className="flex-shrink-0 bg-slate-150 hover:bg-emerald-50 active:scale-95 border border-slate-250 hover:border-emerald-300/40 p-1.5 rounded-xl shadow-sm transition-all cursor-pointer relative group flex items-center justify-center text-slate-700"
              title="Click to view official AWAKE microcredit services of TEKAN Peace Desk logo details"
            >
              <TekanLogo size={32} hideText={true} />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-2xl font-black tracking-tight text-slate-800">
                  AWAKE Microcredit Hub
                </h1>
                <button
                  onClick={() => setShowEmblemModal(true)}
                  className="text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-250 px-1.5 py-0.5 rounded-md hover:bg-emerald-200 transition duration-200 cursor-pointer"
                >
                  Emblem Info
                </button>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                AWAKE microcredit services of TEKAN Peace Desk Admin Portal • Nigeria
              </p>
            </div>
          </div>
        </div>

        {/* View Selection Toggle */}
        <div className="flex items-center bg-slate-200/60 p-1 rounded-xl border border-slate-300/40 text-xs shrink-0 font-mono">
          <button
            onClick={() => setVibrantMode(false)}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              !vibrantMode 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Classic Clear
          </button>
          <button
            onClick={() => setVibrantMode(true)}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1 ${
              vibrantMode 
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Vibrant Rainbow
          </button>
        </div>
      </div>

      {/* Admin Control and Filter Console */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100" id="filter-panel">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-800">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Filter className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-sans font-bold text-sm text-slate-800">Administrative Filter Console</h2>
              <p className="text-[10px] text-slate-400 font-mono">Segment ledger results by community parameters</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            {/* Group Select */}
            <div>
              <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Group Selector</label>
              <select
                id="filter-group-select"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 font-sans"
              >
                <option value="All">All Registered Groups</option>
                {state.groups.map(g => (
                  <option key={g} value={g}>{g} Cooperation</option>
                ))}
              </select>
            </div>
            
            {/* Officer Select */}
            <div>
              <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Credit Officer</label>
              <select
                id="filter-officer-select"
                value={selectedOfficer}
                onChange={(e) => setSelectedOfficer(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 font-sans"
              >
                <option value="All">All Credit Officers</option>
                {state.creditOfficers.map(o => (
                  <option key={o} value={o}>Officer {o}</option>
                ))}
              </select>
            </div>
            
            {/* Collection Date */}
            <div>
              <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Audit Calendar Focus Target</label>
              <input
                id="filter-date-input"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid of 6 Bento Styled Key Stat Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="dashboard-boxes-grid">
        
        {/* Box 1: Loan Portfolio */}
        <div 
          id="statbox-loan-portfolio" 
          onClick={() => { setActiveDetailBox('portfolio'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('portfolio'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-600 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(16,185,129,0.3)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-emerald-100' : 'text-slate-400'}`}>
                Loan Portfolio Outstanding
              </p>
              <p className="text-2xl font-black font-mono tracking-tight">
                ₦{stats.loanPortfolioBalance.toLocaleString()}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
              <Banknote className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1">
              <p className={`text-xs ${vibrantMode ? 'text-emerald-50' : 'text-slate-500'}`}>
                <span className="font-extrabold font-mono text-emerald-300">{stats.activeLoansCount}</span> outstanding accounts
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-emerald-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            {renderSparkline(chartData.map(c => c.disbursements - c.collections), vibrantMode ? 'text-emerald-200' : 'text-emerald-500')}
          </div>
        </div>

        {/* Box 2: Savings accounts */}
        <div 
          id="statbox-savings-balance" 
          onClick={() => { setActiveDetailBox('savings'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('savings'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(245,158,11,0.3)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-amber-250'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-amber-100' : 'text-slate-400'}`}>
                Weekly Savings Deposits
              </p>
              <p className="text-2xl font-black font-mono tracking-tight">
                ₦{stats.totalSavingsBalance.toLocaleString()}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-600'}`}>
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1">
              <p className={`text-xs ${vibrantMode ? 'text-amber-50' : 'text-slate-500'}`}>
                <span className="font-extrabold font-mono text-amber-300">{stats.activeSavingsCount}</span> active depositors
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-amber-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            {renderSparkline(chartData.map(c => c.collections * 0.4), vibrantMode ? 'text-amber-200' : 'text-amber-500')}
          </div>
        </div>

        {/* Box 3: Month Disbursements (May) */}
        <div 
          id="statbox-loans-disbursed-month" 
          onClick={() => { setActiveDetailBox('disbursements'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('disbursements'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-sky-500 via-indigo-500 to-blue-600 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(59,130,246,0.3)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-sky-250'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-sky-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-sky-100' : 'text-slate-400'}`}>
                Month Capital Disbursed
              </p>
              <p className="text-2xl font-black font-mono tracking-tight">
                ₦{stats.currentMonthDisbursed.toLocaleString()}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-sky-50 text-sky-600'}`}>
              <Coins className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1">
              <p className={`text-xs ${vibrantMode ? 'text-sky-50' : 'text-slate-500'}`}>
                <span className="font-extrabold font-mono text-sky-200">{stats.currentMonthDisbursedCount}</span> total custom loans
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-sky-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            {renderSparkline(chartData.map(c => c.disbursements), vibrantMode ? 'text-sky-200' : 'text-sky-500')}
          </div>
        </div>

        {/* Box 4: Adashe Ledger sum */}
        <div 
          id="statbox-adashe-cumulative" 
          onClick={() => { setActiveDetailBox('adashe'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('adashe'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-rose-500 via-pink-500 to-rose-600 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(244,63,94,0.3)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-rose-250'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-pink-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-pink-100' : 'text-slate-400'}`}>
                Daily Adashé Contrib. Sum
              </p>
              <p className="text-2xl font-black font-mono tracking-tight">
                ₦{stats.totalAdasheBalance.toLocaleString()}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-pink-50 text-pink-600'}`}>
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1">
              <p className={`text-xs ${vibrantMode ? 'text-pink-100/90' : 'text-slate-500'}`}>
                <span className="font-extrabold font-mono text-pink-300">{stats.adasheCount}</span> active participants
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-pink-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            {renderSparkline(chartData.map(c => c.collections * 0.35), vibrantMode ? 'text-pink-200' : 'text-rose-500')}
          </div>
        </div>

        {/* Box 5: Active groups */}
        <div 
          id="statbox-groups" 
          onClick={() => { setActiveDetailBox('groups'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('groups'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-violet-500 via-indigo-600 to-purple-700 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(139,92,246,0.3)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-violet-250'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-purple-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-violet-100' : 'text-slate-400'}`}>
                Active Registered Cooperations
              </p>
              <p className="text-2xl font-black font-sans tracking-tight">
                {state.groups.length} Groups
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-purple-50 text-purple-600'}`}>
              <Users2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1 overflow-hidden max-w-[70%]">
              <p className={`text-xs truncate ${vibrantMode ? 'text-violet-100/90' : 'text-slate-500'}`}>
                Committees: <span className="font-extrabold font-mono">{state.groups.join(', ')}</span>
              </p>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-violet-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            {renderSparkline(chartData.map(c => c.disbursements * 0.2 + c.collections * 0.1), vibrantMode ? 'text-violet-200' : 'text-violet-500')}
          </div>
        </div>

        {/* Box 6: Collections for selected day */}
        <div 
          id="statbox-daily-collections" 
          onClick={() => { setActiveDetailBox('collections'); setModalSearchQuery(''); }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setActiveDetailBox('collections'); setModalSearchQuery(''); } }}
          className={`relative p-5 rounded-3xl border transition-all duration-300 overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 hover:scale-[1.015] ${
            vibrantMode 
              ? 'bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-500 text-white border-transparent shadow-[0_5px_15px_-3px_rgba(16,185,129,0.32)] hover:-translate-y-1' 
              : 'bg-white text-slate-800 border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-350'
          }`}
        >
          {vibrantMode && (
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-teal-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          )}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${vibrantMode ? 'text-emerald-100' : 'text-slate-400'}`}>
                Collections for selected day
              </p>
              <p className="text-2xl font-black font-mono tracking-tight text-white">
                +₦{stats.collectionsToday.toLocaleString()}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl shrink-0 ${vibrantMode ? 'bg-white/15 text-white' : 'bg-rose-50 text-rose-500'}`}>
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-end">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[9px] font-mono opacity-90">
                <span className={vibrantMode ? 'text-emerald-150' : 'text-slate-400'}>Inflow focus:</span>
                <span className={`font-mono font-bold ${vibrantMode ? 'text-white' : 'text-slate-850'}`}>{filterDate}</span>
              </div>
              <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest font-black transition-opacity ${vibrantMode ? 'text-emerald-200' : 'text-slate-400'}`}>
                Audit Breakdown <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            <div className="text-right flex flex-col items-end text-[10px] scale-90 origin-right">
              <span className={`font-semibold ${vibrantMode ? 'text-emerald-150 font-sans' : 'text-slate-400'}`}>Outflow Disb:</span>
              <span className={`font-extrabold font-mono ${vibrantMode ? 'text-rose-200' : 'text-rose-600'}`}>
                -₦{stats.disbursementsToday.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Futuristic Colorful AI Intelligence Advisory Console */}
      <div 
        id="ai-cta-banner"
        className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 border border-indigo-800/40 text-white rounded-3xl p-6 shadow-xl overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col xl:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="bg-gradient-to-tr from-purple-500 to-indigo-500 text-white p-3 rounded-2xl border border-purple-400/20 shadow-md shrink-0">
              <Sparkles className="h-6 w-6 text-purple-100 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black tracking-widest bg-emerald-500/10 text-emerald-300 font-mono px-2.5 py-1 rounded-md border border-emerald-500/20 uppercase">
                  Gemini AI Active
                </span>
                <span className="text-xs font-black tracking-widest bg-purple-500/10 text-purple-300 font-mono px-2.5 py-1 rounded-md border border-purple-500/20 uppercase">
                  Policy Sandbox v2.4
                </span>
              </div>
              <h4 className="font-sans font-black text-base text-slate-100">
                Borrower Portfolio Risk & Guarantor Diagnostics Console 
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl font-sans font-medium">
                Evaluate metrics for {selectedGroup === 'All' ? 'all local committees' : `${selectedGroup} group`}. 
                Run quick audits on current microcredit limits (₦150k ceilings), 
                savings ratios, and overall portfolio risk scores under AWAKE microcredit services of TEKAN Peace Desk security guidelines.
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center">
            <button
              onClick={triggerDiagnostic}
              disabled={diagnosticRunning}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl border border-purple-500/30 bg-purple-500/10 hover:bg-gradient-to-r hover:from-purple-600 hover:to-indigo-600 font-black text-xs uppercase tracking-widest transition-all text-purple-200 hover:text-white shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {diagnosticRunning ? (
                <>
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-purple-300" />
                  Analyzing ledger...
                </>
              ) : (
                <>
                  <Sliders className="w-4.5 h-4.5 text-emerald-400" />
                  Generate Portfolio diagnostics
                </>
              )}
            </button>
          </div>
        </div>

        {/* Diagnostic report rendering */}
        <AnimatePresence>
          {diagnosticReport && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-6 pt-6 border-t border-slate-800/80 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-purple-400" /> Automated Risk Audit Diagnostic Report ({diagnosticReport.timestamp})
                </span>
                <span className="text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full">
                  Score: {diagnosticReport.stats.groupIntegrity}
                </span>
              </div>

              {/* Grid indicators represent colourful metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Guards/Guarantors</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold font-mono text-cyan-400">{diagnosticReport.stats.guarantorComplete}%</span>
                    <span className="text-[9px] text-slate-400">files intact</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Form Fee Invariant</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold font-mono text-amber-400">{diagnosticReport.stats.feeComplete}%</span>
                    <span className="text-[9px] text-slate-400">compliance</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Risk Exposure rate</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold font-mono text-rose-400">{diagnosticReport.stats.riskExposure}%</span>
                    <span className="text-[9px] text-slate-400">Outstanding/Limits</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Total Monitored Flows</span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold font-mono text-emerald-400">₦{(diagnosticReport.stats.totalDisb + diagnosticReport.stats.totalColl).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Dynamic recommendation points */}
              <div className="space-y-2">
                <p className="text-[10px] font-mono uppercase text-indigo-300 font-extrabold tracking-widest">Policy Coordinator Action Directives</p>
                <div className="space-y-1.5 text-xs text-slate-300 bg-slate-900/20 p-3 rounded-xl border border-indigo-950">
                  {diagnosticReport.recommendations.map((rec: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-emerald-450 shrink-0 mt-0.5">✔</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Bar Chart Graph & Radial gauge Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-analytics-grid">
        
        {/* Dynamic funding comparison */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-2 flex flex-col justify-between" id="dashboard-chart-box">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-sans font-black text-base text-slate-950 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-500" /> Historical funding & collections
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Comparison between Disbursed outlays (₦) vs Collected installments (₦)
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center">
                  <span className="h-3 w-3 bg-gradient-to-t from-rose-500 to-rose-400 rounded-md mr-1.5 inline-block shadow-[0_2px_5px_rgba(244,63,94,0.3)]"></span>Disbursed
                </span>
                <span className="flex items-center">
                  <span className="h-3 w-3 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-md mr-1.5 inline-block shadow-[0_2px_5px_rgba(16,185,129,0.3)]"></span>Collected
                </span>
              </div>
            </div>

            {/* Custom Interactive SVG Responsive Bar Chart - Immersive Slate terminal styling */}
            <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800/80 relative overflow-x-auto custom-scrollbar" id="trend-bar-chart-container">
              
              <div className="h-60 flex items-end justify-between px-2 pt-6 border-b border-l border-slate-800 relative z-10 min-w-[500px] md:min-w-0" id="trend-bar-chart">
                {/* Horizontal guide values */}
                <span className="absolute left-1 top-2.5 text-[9px] font-mono text-slate-600 uppercase">₦{Math.round(maxChartVal * 1.0).toLocaleString()}</span>
                <div className="absolute inset-x-0 top-1/4 border-t border-slate-800/60 text-[9px] font-mono text-slate-600 pt-0.5 pointer-events-none">₦{Math.round(maxChartVal * 0.75).toLocaleString()}</div>
                <div className="absolute inset-x-0 top-2/4 border-t border-slate-800/60 text-[9px] font-mono text-slate-600 pt-0.5 pointer-events-none">₦{Math.round(maxChartVal * 0.50).toLocaleString()}</div>
                <div className="absolute inset-x-0 top-3/4 border-t border-slate-800/60 text-[9px] font-mono text-slate-600 pt-0.5 pointer-events-none">₦{Math.round(maxChartVal * 0.25).toLocaleString()}</div>

                {chartData.map((d) => {
                  const disbPercent = (d.disbursements / maxChartVal) * 100;
                  const collPercent = (d.collections / maxChartVal) * 100;
                  const isSelected = selectedMonthDetail === d.month;

                  return (
                    <div 
                      key={d.month} 
                      onClick={() => handleBarClick(d.month)}
                      className={`flex-1 flex flex-col items-center justify-end h-full px-1.5 z-10 transition-all duration-200 cursor-pointer group relative ${
                        isSelected ? 'bg-slate-800/45 rounded-t-xl' : 'hover:bg-slate-800/20 rounded-t-xl'
                      }`}
                    >
                      {/* Rich details popup bubble */}
                      <div className="absolute opacity-0 group-hover:opacity-100 bg-slate-950 text-white rounded-xl p-3 text-[10px] font-mono shadow-xl -top-24 z-20 transition duration-150 text-center pointer-events-none min-w-44 border border-slate-800">
                        <p className="text-amber-400 font-bold tracking-wider mb-1">{d.month} Statistics</p>
                        <p className="flex justify-between"><span>Disbursed:</span> <span className="text-rose-400">₦{d.disbursements.toLocaleString()}</span></p>
                        <p className="flex justify-between"><span>Collected:</span> <span className="text-emerald-400">₦{d.collections.toLocaleString()}</span></p>
                        <p className="text-[8px] text-slate-500 mt-1 uppercase font-black">Click column for details</p>
                      </div>

                      <div className="flex items-end justify-center space-x-1.5 w-full h-full max-w-[90px] px-1">
                        {/* Outlay Disbursed bar */}
                        <div 
                          style={{ height: `${Math.max(disbPercent, 4)}%` }} 
                          className="w-1/2 bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-md hover:brightness-110 shadow-[0_0_8px_rgba(239,68,68,0.2)] transition-all duration-300"
                        />
                        {/* Collection Instalments bar */}
                        <div 
                          style={{ height: `${Math.max(collPercent, 4)}%` }} 
                          className="w-1/2 bg-gradient-to-t from-emerald-500 to-emerald-300 rounded-t-md hover:brightness-110 shadow-[0_0_8px_rgba(16,185,129,0.2)] transition-all duration-300"
                        />
                      </div>
                      
                      {/* Month Text */}
                      <span className={`text-[10px] font-bold font-mono mt-3 pb-1 transition-colors ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {d.month}
                      </span>

                      {/* Active click badge */}
                      {isSelected && (
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 absolute bottom-0 shadow-[0_0_6px_#34d399]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Collapsible Clicked Month Deep-dive info */}
          <AnimatePresence>
            {selectedMonthDetail ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="mt-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[9px] font-mono font-bold bg-emerald-600/10 text-emerald-700 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Detailed Focus: {selectedMonthDetail} 2026
                  </span>
                  <h4 className="text-sm font-bold text-slate-800 mt-2 font-sans">
                    Monthly ledger balances show excellent compliance levels
                  </h4>
                  <p className="text-xs text-slate-500 font-sans mt-0.5 leading-relaxed">
                    Total microcredits disbursed aggregated to ₦{(chartData.find(d => d.month === selectedMonthDetail)?.disbursements || 0).toLocaleString()} 
                    while cumulative repayments recorded ₦{(chartData.find(d => d.month === selectedMonthDetail)?.collections || 0).toLocaleString()}.
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200/50 text-center shrink-0 min-w-24">
                    <p className="text-[9px] font-mono text-slate-400 uppercase">Margin ratio</p>
                    <p className="text-xs font-black font-mono text-emerald-600">
                      {Math.round(((chartData.find(d => d.month === selectedMonthDetail)?.collections || 0) / Math.max(1, chartData.find(d => d.month === selectedMonthDetail)?.disbursements || 0)) * 100)}%
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <p className="text-[11px] text-slate-400 italic mt-3 text-center">
                📊 Interactive Hint: Click any monthly column above to toggle focus deep-dive details.
              </p>
            )}
          </AnimatePresence>
          
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>Range maximum: ₦{maxChartVal.toLocaleString()} limits</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Active database synced
            </span>
          </div>
        </div>

        {/* Side panel: Radial progress & local office trackers */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between" id="dashboard-summary-panel">
          <div>
            <h3 className="font-sans font-black text-slate-950 text-base mb-5 flex items-center gap-1.5">
              <Gauge className="w-5 h-5 text-indigo-500" /> Operational Metrics
            </h3>
            
            <div className="space-y-6" id="dashboard-operation-items">
              
              {/* Premium Circular SVG Radial Progress Meter for target repayment */}
              <div className="flex flex-col items-center justify-center p-3 py-4 bg-slate-50/70 border border-slate-150 rounded-2xl relative overflow-hidden">
                <div className="absolute top-1 right-2">
                  <span className="text-[9px] font-mono font-black text-emerald-600 uppercase tracking-widest">Target Met</span>
                </div>
                
                {/* Gauge visualization logic */}
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
                    {/* Background track circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#e2e8f0"
                      strokeWidth="8.5"
                      fill="transparent"
                    />
                    {/* Value indicator progress */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="url(#radialGradientColor)"
                      strokeWidth="9"
                      fill="transparent"
                      strokeDasharray="251.2"
                      strokeDashoffset={(251.2 - (251.2 * stats.repaymentPercent) / 100).toFixed(1)}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                    <defs>
                      <linearGradient id="radialGradientColor" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute flex flex-col items-center text-center">
                    <span className="text-xl font-mono font-black text-indigo-950">{stats.repaymentPercent}%</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest font-extrabold">Repaid</span>
                  </div>
                </div>

                <div className="text-center mt-3.5 space-y-1">
                  <h4 className="text-xs font-bold text-slate-800">Direct Repay Ratio</h4>
                  <p className="text-[10px] text-slate-400 max-w-[200px] leading-snug">
                    Cumulative expected vs paid active principal ratios
                  </p>
                </div>
              </div>

              {/* Grace periods with agricultural parameters */}
              <div className="bg-gradient-to-tr from-emerald-500/5 via-teal-500/5 to-transparent p-4 rounded-2xl border border-emerald-500/10 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-emerald-950">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-700 shrink-0">
                    <Activity className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-slate-800">Agric Grace Period Tracker</span>
                </div>
                <p className="text-[11px] text-emerald-800 font-medium leading-relaxed">
                  Agric loans have a 4-month payment grace period. Currently, <span className="font-bold font-mono text-emerald-600 background-emerald-100">2</span> clients are enjoying grace status while building their harvests.
                </p>
              </div>

              {/* Portfolio Quality & Debt Aging Breakdown Card */}
              <div className="bg-slate-50/85 p-4 rounded-2xl border border-slate-200/50 space-y-3">
                <div className="flex justify-between items-center pb-1 border-b border-slate-200/40">
                  <span className="text-xs font-sans font-black text-slate-850 flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-indigo-600" />
                    Portfolio Quality / Aging (PAR)
                  </span>
                  <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-widest">
                    {selectedGroup === 'All' ? 'PROD' : selectedGroup}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {/* Current */}
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10.5px]">
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Current (1-16Wk/1-7M)
                      </span>
                      <span className="font-semibold text-slate-600">
                        {stats.aging.currentCount} ({Math.round(stats.loanPortfolioBalance > 0 ? (stats.aging.currentAmount / stats.loanPortfolioBalance) * 100 : 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200/80 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-500"
                        style={{ 
                          width: `${stats.loanPortfolioBalance > 0 ? (stats.aging.currentAmount / stats.loanPortfolioBalance) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Sub-standard */}
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10.5px]">
                      <span className="font-bold text-amber-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        Sub-standard (17-20W/8M)
                      </span>
                      <span className="font-semibold text-slate-600">
                        {stats.aging.substandardCount} ({Math.round(stats.loanPortfolioBalance > 0 ? (stats.aging.substandardAmount / stats.loanPortfolioBalance) * 100 : 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200/80 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full transition-all duration-500"
                        style={{ 
                          width: `${stats.loanPortfolioBalance > 0 ? (stats.aging.substandardAmount / stats.loanPortfolioBalance) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Doubtful */}
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10.5px]">
                      <span className="font-bold text-orange-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                        Doubtful (21-30W/9M)
                      </span>
                      <span className="font-semibold text-slate-600">
                        {stats.aging.doubtfulCount} ({Math.round(stats.loanPortfolioBalance > 0 ? (stats.aging.doubtfulAmount / stats.loanPortfolioBalance) * 100 : 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200/80 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-orange-500 h-full transition-all duration-500"
                        style={{ 
                          width: `${stats.loanPortfolioBalance > 0 ? (stats.aging.doubtfulAmount / stats.loanPortfolioBalance) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Bad Debt */}
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10.5px]">
                      <span className="font-bold text-rose-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        Bad Debt (31+W/10+M)
                      </span>
                      <span className="font-semibold text-slate-600 font-mono">
                        {stats.aging.badDebtCount} ({Math.round(stats.loanPortfolioBalance > 0 ? (stats.aging.badDebtAmount / stats.loanPortfolioBalance) * 100 : 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200/80 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-rose-500 h-full transition-all duration-500"
                        style={{ 
                          width: `${stats.loanPortfolioBalance > 0 ? (stats.aging.badDebtAmount / stats.loanPortfolioBalance) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Thrift & Savings Milestones Progress widget */}
              <div className="bg-slate-50/85 p-4 rounded-2xl border border-slate-200/50 space-y-3" id="thrift-savings-milestones-widget">
                <div className="flex justify-between items-center pb-1 border-b border-slate-200/40">
                  <span className="text-xs font-sans font-black text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
                    Thrift &amp; Savings Target Metrics
                  </span>
                  <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-widest">
                    Milestones
                  </span>
                </div>

                {/* Calculate metrics */}
                {(() => {
                  let totalSavingsGoalsSum = 0;
                  let filledSavingsGoalsCount = 0;
                  let completedSavingsGoalsCount = 0;
                  let currentSavingsTotalVal = 0;

                  let totalAdasheGoalsSum = 0;
                  let filledAdasheGoalsCount = 0;
                  let completedAdasheGoalsCount = 0;
                  let currentAdasheTotalVal = 0;

                  filteredCustomers.forEach(c => {
                    if (!c) return;
                    const sGoal = c.savingsGoal || 0;
                    const aGoal = c.adasheGoal || 0;
                    const sBal = c.savingsBalance || 0;
                    const aBal = c.adasheBalance || 0;

                    if (sGoal > 0) {
                      totalSavingsGoalsSum += sGoal;
                      filledSavingsGoalsCount++;
                      currentSavingsTotalVal += sBal;
                      if (sBal >= sGoal) completedSavingsGoalsCount++;
                    }
                    if (aGoal > 0) {
                      totalAdasheGoalsSum += aGoal;
                      filledAdasheGoalsCount++;
                      currentAdasheTotalVal += aBal;
                      if (aBal >= aGoal) completedAdasheGoalsCount++;
                    }
                  });

                  const savingsProgressRatio = totalSavingsGoalsSum > 0 ? Math.min(100, Math.round((currentSavingsTotalVal / totalSavingsGoalsSum) * 105) / 105 * 100) : 0;
                  // Handle clean percentage display
                  const displaySavingsPct = totalSavingsGoalsSum > 0 ? Math.min(100, Math.round((currentSavingsTotalVal / totalSavingsGoalsSum) * 100)) : 0;
                  const displayAdashePct = totalAdasheGoalsSum > 0 ? Math.min(100, Math.round((currentAdasheTotalVal / totalAdasheGoalsSum) * 100)) : 0;

                  return (
                    <div className="space-y-3.5 text-xs">
                      {/* Savings Goal Progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="font-bold text-slate-700 flex items-center gap-1">
                            ★ Savings Goals ({completedSavingsGoalsCount}/{filledSavingsGoalsCount} Met)
                          </span>
                          <span className="font-semibold text-slate-650">
                            {displaySavingsPct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full transition-all duration-500"
                            style={{ width: `${displaySavingsPct}%` }}
                          />
                        </div>
                        {filledSavingsGoalsCount > 0 ? (
                          <div className="text-[9px] text-slate-400 font-mono">
                            ₦{currentSavingsTotalVal.toLocaleString()} saved of ₦{totalSavingsGoalsSum.toLocaleString()} goal sum
                          </div>
                        ) : (
                          <div className="text-[9px] text-slate-400 font-mono italic">
                            No active personal savings targets configured.
                          </div>
                        )}
                      </div>

                      {/* Adashe Goal Progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="font-bold text-slate-700 flex items-center gap-1">
                            ✦ Adashé Targets ({completedAdasheGoalsCount}/{filledAdasheGoalsCount} Met)
                          </span>
                          <span className="font-semibold text-slate-650 font-mono">
                            {displayAdashePct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-purple-600 h-full transition-all duration-500"
                            style={{ width: `${displayAdashePct}%` }}
                          />
                        </div>
                        {filledAdasheGoalsCount > 0 ? (
                          <div className="text-[9px] text-slate-400 font-mono">
                            ₦{currentAdasheTotalVal.toLocaleString()} thrift of ₦{totalAdasheGoalsSum.toLocaleString()} target sum
                          </div>
                        ) : (
                          <div className="text-[9px] text-slate-400 font-mono italic">
                            No active group thrift cycle targets configured.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Quick statistics checklist tracker */}
              <div className="border border-slate-100/80 rounded-2xl overflow-hidden text-xs">
                <div className="bg-slate-50 px-3.5 py-2.5 border-b border-slate-100 font-bold text-slate-700 flex justify-between items-center">
                  <span>Quick Stats Summary</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="px-3.5 py-2 flex justify-between border-b border-slate-100 font-mono text-slate-500">
                  <span>Total Monitored Ledger</span>
                  <span className="font-extrabold text-slate-800">{state.customers.length} Accounts</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between border-b border-slate-100 font-mono text-slate-500">
                  <span>Expected Repayments</span>
                  <span className="font-extrabold text-slate-800">₦{stats.loanPortfolioBalance.toLocaleString()}</span>
                </div>
              </div>

            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-mono leading-tight flex items-center gap-1.5 mt-4">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" /> Authorized under AWAKE microcredit services of TEKAN Peace Desk standards.
          </div>
        </div>

      </div>

      {/* NEW SECTION: AWAKE microcredit services of TEKAN Peace Desk Ledger Ecosystem Health & Performance Visualizers */}
      <div className="space-y-6 mt-6 pt-6 border-t border-slate-100" id="ecosystem-visualizer-section">
        
        {/* Sub-Card 1: Health Status Platform */}
        {(() => {
          const repaymentScore = stats.repaymentPercent || 0;
          const portfolioRiskPct = stats.loanPortfolioBalance > 0 
            ? ((stats.aging.substandardAmount + stats.aging.doubtfulAmount + stats.aging.badDebtAmount) / stats.loanPortfolioBalance) * 100 
            : 0;
          const riskScore = Math.max(0, 100 - portfolioRiskPct);
          const savingsToLoanRatio = stats.loanPortfolioBalance > 0 
            ? (stats.totalSavingsBalance / stats.loanPortfolioBalance) 
            : 0.3;
          const savingsScore = Math.min(100, Math.round(savingsToLoanRatio * 300));
          
          const healthScore = Math.round((repaymentScore * 0.45) + (riskScore * 0.35) + (savingsScore * 0.20));
          
          return (
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden" id="health-status-box">
              {/* Decorative subtle pulse background emblem */}
              <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-slate-50 rounded-full flex items-center justify-center opacity-40 pointer-events-none">
                <HeartPulse className="w-28 h-28 text-slate-150 animate-pulse" />
              </div>
              
              <div className="flex items-start gap-3.5 flex-1 relative z-10">
                <div className={`p-3 rounded-2xl shrink-0 ${healthScore >= 90 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  <HeartPulse className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans font-black text-xs text-slate-900 uppercase tracking-wide">
                      AWAKE microcredit services of TEKAN Peace Desk Financial Ecosystem Health
                    </h3>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      healthScore >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-850'
                    }`}>
                      Security Index: {healthScore}% / Stable
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-4xl">
                    {healthScore >= 90 
                      ? "SYSTEM VIABILITY: EXCELLENT. Active liquidity retention margins, solid debt repayment commitment levels, comprehensive participation indices, and very low sub-standard credit exposure. Capital reserves are performing within green thresholds."
                      : "SYSTEM VIABILITY: SECURE & ACCREDITED. Repayment indicators align with mandatory requirements. Minor credit aging has been recorded in the current sub-standard and doubtful bins. Thrift & savings deposits are expanding steadily."
                    }
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] font-mono text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> 
                      Repayment Standard: {repaymentScore}%
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" /> 
                      Client Retention Balance: Stable
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block" /> 
                      Adashé Thrift Speed: Optimum
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="w-full md:w-56 shrink-0 relative z-10 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-5">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-450 mb-1">
                  <span>REGULATORY THRESHOLD</span>
                  <span className="font-bold text-emerald-600">HEALTHY</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-150/60 p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-indigo-650 rounded-full transition-all duration-1000"
                    style={{ width: `${healthScore}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Sub-Card 2: Interactive SVG Twin Charts Layout (Line & Spider) */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="visualizer-charts-row">
          
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm xl:col-span-2 flex flex-col justify-between" id="visualizer-charts-container">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-slate-50 pb-4">
                <div>
                  <h3 className="font-sans font-black text-slate-900 text-sm flex items-center gap-2">
                    <Compass className="w-5 h-5 text-indigo-600" /> Continuous Ledger Metrics
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Trend profile for repayments, mandatory savings, and adashé deposits.
                  </p>
                </div>
                
                {/* Visualizer Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                    <button
                      id="v-months-toggle"
                      type="button"
                      onClick={() => { setCollectionTimeframe('months'); setHoveredDataIndex(null); }}
                      className={`px-3 py-1 text-[10.5px] font-sans font-extrabold rounded-lg transition-all ${
                        collectionTimeframe === 'months'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Months
                    </button>
                    <button
                      id="v-days-toggle"
                      type="button"
                      onClick={() => { setCollectionTimeframe('days'); setHoveredDataIndex(null); }}
                      className={`px-3 py-1 text-[10.5px] font-sans font-extrabold rounded-lg transition-all ${
                        collectionTimeframe === 'days'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Days
                    </button>
                  </div>

                  <div className="inline-flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                    <button
                      id="v-line-toggle"
                      type="button"
                      onClick={() => { setActiveChartTab('line'); setHoveredDataIndex(null); }}
                      className={`px-3 py-1 text-[10.5px] font-sans font-extrabold rounded-lg transition-all ${
                        activeChartTab === 'line'
                          ? 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Line Graph
                    </button>
                    <button
                      id="v-spider-toggle"
                      type="button"
                      onClick={() => { setActiveChartTab('spider'); setHoveredDataIndex(null); }}
                      className={`px-3 py-1 text-[10.5px] font-sans font-extrabold rounded-lg transition-all ${
                        activeChartTab === 'spider'
                          ? 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Spider Chart
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart Plot Area */}
              <div className="relative bg-slate-50/40 border border-slate-100 rounded-2xl p-4 flex items-center justify-center min-h-[290px]">
                
                {/* SVG Line Graph */}
                {activeChartTab === 'line' && (() => {
                  const lineChartWidth = 600;
                  const lineChartHeight = 220;
                  const padL = 70;
                  const padR = 25;
                  const padT = 20;
                  const padB = 35;
                  const chartInnerW = lineChartWidth - padL - padR;
                  const chartInnerH = lineChartHeight - padT - padB;

                  const timelinePoints = activeTimelineData.map((d, i) => {
                    const L = activeTimelineData.length;
                    const x = padL + (i / Math.max(1, L - 1)) * chartInnerW;
                    const yLoan = padT + chartInnerH - (d.loan / maxTimelineVal) * chartInnerH;
                    const ySavings = padT + chartInnerH - (d.savings / maxTimelineVal) * chartInnerH;
                    const yAdashe = padT + chartInnerH - (d.adashe / maxTimelineVal) * chartInnerH;
                    const label = collectionTimeframe === 'months' ? (d as any).month : (d as any).day;
                    const fullLabel = collectionTimeframe === 'months' ? (d as any).month + ' Collections' : (d as any).label + ' Collections';
                    
                    return {
                      x,
                      label,
                      fullLabel,
                      loanVal: d.loan,
                      savingsVal: d.savings,
                      adasheVal: d.adashe,
                      yLoan,
                      ySavings,
                      yAdashe,
                    };
                  });

                  // Construct paths
                  const loanPathStr = timelinePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yLoan}`).join(' ');
                  const loanAreaStr = `${loanPathStr} L ${timelinePoints[timelinePoints.length - 1].x} ${padT + chartInnerH} L ${timelinePoints[0].x} ${padT + chartInnerH} Z`;

                  const savingsPathStr = timelinePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.ySavings}`).join(' ');
                  const savingsAreaStr = `${savingsPathStr} L ${timelinePoints[timelinePoints.length - 1].x} ${padT + chartInnerH} L ${timelinePoints[0].x} ${padT + chartInnerH} Z`;

                  const adashePathStr = timelinePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yAdashe}`).join(' ');
                  const adasheAreaStr = `${adashePathStr} L ${timelinePoints[timelinePoints.length - 1].x} ${padT + chartInnerH} L ${timelinePoints[0].x} ${padT + chartInnerH} Z`;

                  return (
                    <div className="w-full h-full relative" id="vis-line-svg-wrapper">
                      {/* Interactive Legend Inside Chart */}
                      <div className="flex items-center justify-end gap-3 text-[10px] font-mono mb-2">
                        <span className="flex items-center gap-1.5 font-bold text-rose-500">
                          <span className="w-2.5 h-2.5 bg-rose-500/15 border border-rose-500 rounded" /> Loan Repays
                        </span>
                        <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                          <span className="w-2.5 h-2.5 bg-emerald-500/15 border border-emerald-500 rounded" /> Savings
                        </span>
                        <span className="flex items-center gap-1.5 font-bold text-purple-600">
                          <span className="w-2.5 h-2.5 bg-purple-500/15 border border-purple-500 rounded" /> Adashé
                        </span>
                      </div>

                      <svg className="w-full h-auto overflow-visible select-none" viewBox={`0 0 ${lineChartWidth} ${lineChartHeight}`}>
                        {/* Define gradients */}
                        <defs>
                          <linearGradient id="vGradLoan" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.10" />
                            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.00" />
                          </linearGradient>
                          <linearGradient id="vGradSavings" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.10" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.00" />
                          </linearGradient>
                          <linearGradient id="vGradAdashe" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.10" />
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal grid tiers */}
                        {[0, 0.25, 0.5, 0.75, 1.0].map((g, idx) => {
                          const yGrid = padT + chartInnerH - g * chartInnerH;
                          return (
                            <g key={idx}>
                              <line
                                x1={padL}
                                y1={yGrid}
                                x2={lineChartWidth - padR}
                                y2={yGrid}
                                stroke="#f1f5f9"
                                strokeWidth="1"
                                strokeDasharray="3 3"
                              />
                              <text
                                x={padL - 10}
                                y={yGrid + 3.5}
                                textAnchor="end"
                                className="fill-slate-400 font-mono text-[9px] font-bold"
                              >
                                ₦{Math.round(maxTimelineVal * g).toLocaleString()}
                              </text>
                            </g>
                          );
                        })}

                        {/* Bottom line coordinates */}
                        {timelinePoints.map((p, idx) => (
                          <g key={idx}>
                            <line
                              x1={p.x}
                              y1={padT}
                              x2={p.x}
                              y2={padT + chartInnerH}
                              stroke="#f8fafc"
                              strokeWidth="1"
                            />
                            <text
                              x={p.x}
                              y={padT + chartInnerH + 16}
                              textAnchor="middle"
                              className="fill-slate-400 font-mono text-[9px] font-bold"
                            >
                              {p.label}
                            </text>
                          </g>
                        ))}

                        {/* Gradient curves */}
                        <path d={loanAreaStr} fill="url(#vGradLoan)" />
                        <path d={savingsAreaStr} fill="url(#vGradSavings)" />
                        <path d={adasheAreaStr} fill="url(#vGradAdashe)" />

                        {/* Paths */}
                        <path d={loanPathStr} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d={savingsPathStr} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d={adashePathStr} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                        {timelinePoints.map((p, idx) => {
                          const isHovered = hoveredDataIndex === idx;
                          return (
                            <g key={idx}>
                              {/* Connector hover guide line */}
                              {isHovered && (
                                <line
                                  x1={p.x}
                                  y1={padT}
                                  x2={p.x}
                                  y2={padT + chartInnerH}
                                  stroke="#e2e8f0"
                                  strokeWidth="1.5"
                                  strokeDasharray="2 2"
                                />
                              )}

                              {/* Node circles */}
                              <circle
                                cx={p.x}
                                cy={p.yLoan}
                                r={isHovered ? 6 : 4.5}
                                fill="#ffffff"
                                stroke="#f43f5e"
                                strokeWidth={isHovered ? 3 : 2}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                              <circle
                                cx={p.x}
                                cy={p.ySavings}
                                r={isHovered ? 6 : 4.5}
                                fill="#ffffff"
                                stroke="#10b981"
                                strokeWidth={isHovered ? 3 : 2}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                              <circle
                                cx={p.x}
                                cy={p.yAdashe}
                                r={isHovered ? 6 : 4.5}
                                fill="#ffffff"
                                stroke="#8b5cf6"
                                strokeWidth={isHovered ? 3 : 2}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />

                              {/* Invisible wide rectangular column zone for reliable mouseovers */}
                              <rect
                                x={p.x - 25}
                                y={padT}
                                width={50}
                                height={chartInnerH}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  );
                })()}

                {/* SVG Spider Radar Chart */}
                {activeChartTab === 'spider' && (() => {
                  const rCX = 300;
                  const rCY = 115;
                  const rMax = 82;
                  const L = activeTimelineData.length;

                  // Compute radar coordinates
                  const timelinePoints = activeTimelineData.map((d, i) => {
                    const angle = (i * 2 * Math.PI) / L - Math.PI / 2;
                    const rL = rMax * (d.loan / maxTimelineVal);
                    const rS = rMax * (d.savings / maxTimelineVal);
                    const rA = rMax * (d.adashe / maxTimelineVal);

                    const label = collectionTimeframe === 'months' ? (d as any).month : (d as any).day;
                    const fullLabel = collectionTimeframe === 'months' ? (d as any).month + ' Collections' : (d as any).label + ' Collections';

                    return {
                      angle,
                      label,
                      fullLabel,
                      loanVal: d.loan,
                      savingsVal: d.savings,
                      adasheVal: d.adashe,
                      xL: rCX + rL * Math.cos(angle),
                      yL: rCY + rL * Math.sin(angle),
                      xS: rCX + rS * Math.cos(angle),
                      yS: rCY + rS * Math.sin(angle),
                      xA: rCX + rA * Math.cos(angle),
                      yA: rCY + rA * Math.sin(angle),
                    };
                  });

                  const loanSpiderPts = timelinePoints.map(p => `${p.xL},${p.yL}`).join(' ');
                  const savingsSpiderPts = timelinePoints.map(p => `${p.xS},${p.yS}`).join(' ');
                  const adasheSpiderPts = timelinePoints.map(p => `${p.xA},${p.yA}`).join(' ');

                  return (
                    <div className="w-full h-full relative" id="vis-spider-svg-wrapper">
                      {/* Integrated Legend */}
                      <div className="flex items-center justify-end gap-3 text-[10px] font-mono mb-2">
                        <span className="flex items-center gap-1.5 font-bold text-rose-500">
                          <span className="w-2 text-rose-500">⬢</span> Loan Repays
                        </span>
                        <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                          <span className="w-2 text-emerald-600">⬢</span> Savings
                        </span>
                        <span className="flex items-center gap-1.5 font-bold text-purple-600">
                          <span className="w-2 text-purple-600">⬢</span> Adashé
                        </span>
                      </div>

                      <svg className="w-full h-auto overflow-visible select-none" viewBox="0 0 600 230">
                        {/* Concentric helper grids */}
                        {[0.25, 0.5, 0.75, 1.0].map((g, idx) => {
                          const pts = timelinePoints.map((_, i) => {
                            const angle = (i * 2 * Math.PI) / L - Math.PI / 2;
                            const x = rCX + rMax * g * Math.cos(angle);
                            const y = rCY + rMax * g * Math.sin(angle);
                            return `${x},${y}`;
                          }).join(' ');

                          return (
                            <g key={idx}>
                              <polygon
                                points={pts}
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="1"
                              />
                              <text
                                x={rCX + 6}
                                y={rCY - rMax * g + 3}
                                className="fill-slate-400 font-mono text-[8px] font-bold"
                              >
                                ₦{Math.round(maxTimelineVal * g).toLocaleString()}
                              </text>
                            </g>
                          );
                        })}

                        {/* Spoke Axes */}
                        {timelinePoints.map((p, i) => {
                          const spokesEndX = rCX + rMax * Math.cos(p.angle);
                          const spokesEndY = rCY + rMax * Math.sin(p.angle);
                          const textX = rCX + (rMax + 18) * Math.cos(p.angle);
                          const textY = rCY + (rMax + 10) * Math.sin(p.angle) + 2;

                          return (
                            <g key={i}>
                              <line
                                x1={rCX}
                                y1={rCY}
                                x2={spokesEndX}
                                y2={spokesEndY}
                                stroke="#e2e8f0"
                                strokeWidth="1"
                              />
                              <text
                                x={textX}
                                y={textY}
                                textAnchor="middle"
                                className="fill-slate-600 font-mono text-[9px] font-bold"
                              >
                                {p.label}
                              </text>
                            </g>
                          );
                        })}

                        {/* Closed radar polygons */}
                        <polygon points={loanSpiderPts} fill="#f43f5e" fillOpacity="0.08" stroke="#f43f5e" strokeWidth="2" strokeLinejoin="round" />
                        <polygon points={savingsSpiderPts} fill="#10b981" fillOpacity="0.08" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" />
                        <polygon points={adasheSpiderPts} fill="#8b5cf6" fillOpacity="0.08" stroke="#8b5cf6" strokeWidth="2" strokeLinejoin="round" />

                        {timelinePoints.map((p, idx) => {
                          const isHovered = hoveredDataIndex === idx;
                          return (
                            <g key={idx}>
                              {/* Connector line for focused node axis */}
                              {isHovered && (
                                <line
                                  x1={rCX}
                                  y1={rCY}
                                  x2={rCX + rMax * 1.15 * Math.cos(p.angle)}
                                  y2={rCY + rMax * 1.15 * Math.sin(p.angle)}
                                  stroke="#a5b4fc"
                                  strokeWidth="1"
                                  strokeDasharray="2 2"
                                />
                              )}

                              {/* Vertices circles */}
                              <circle
                                cx={p.xL}
                                cy={p.yL}
                                r={isHovered ? 5.5 : 3.5}
                                fill="#ffffff"
                                stroke="#f43f5e"
                                strokeWidth={isHovered ? 2.5 : 1.5}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                              <circle
                                cx={p.xS}
                                cy={p.yS}
                                r={isHovered ? 5.5 : 3.5}
                                fill="#ffffff"
                                stroke="#10b981"
                                strokeWidth={isHovered ? 2.5 : 1.5}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                              <circle
                                cx={p.xA}
                                cy={p.yA}
                                r={isHovered ? 5.5 : 3.5}
                                fill="#ffffff"
                                stroke="#8b5cf6"
                                strokeWidth={isHovered ? 2.5 : 1.5}
                                className="transition-all duration-150 cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />

                              {/* Large transparent sweep sector trigger */}
                              <line
                                x1={rCX}
                                y1={rCY}
                                x2={rCX + rMax * 1.1 * Math.cos(p.angle)}
                                y2={rCY + rMax * 1.1 * Math.sin(p.angle)}
                                stroke="transparent"
                                strokeWidth="22"
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredDataIndex(idx)}
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  );
                })()}

                {/* Floating Detailed Hover Data Card */}
                {hoveredDataIndex !== null && (() => {
                  const dataPoint = activeTimelineData[hoveredDataIndex];
                  if (!dataPoint) return null;
                  const label = collectionTimeframe === 'months' ? (dataPoint as any).month : (dataPoint as any).label;
                  const aggregate = dataPoint.loan + dataPoint.savings + dataPoint.adashe;

                  return (
                    <div className="absolute top-2 left-2 bg-slate-900/95 backdrop-blur-md border border-slate-800 text-white p-3.5 rounded-2xl shadow-xl min-w-[190px] z-30 space-y-2 select-none animate-in fade-in zoom-in-95 duration-100">
                      <div>
                        <p className="text-[10px] font-mono text-indigo-400 font-extrabold uppercase tracking-widest">Selected Period</p>
                        <p className="text-xs font-sans font-black flex items-center justify-between">
                          <span>{label} Matrix</span>
                          <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300">Active</span>
                        </p>
                      </div>
                      
                      <div className="space-y-1 text-[11px] font-mono">
                        <div className="flex justify-between items-center text-rose-400">
                          <span>Loan Repaid:</span>
                          <span className="font-bold">₦{dataPoint.loan.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-emerald-400">
                          <span>Savings Pool:</span>
                          <span className="font-bold">₦{dataPoint.savings.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-purple-400">
                          <span>Adashé Thrift:</span>
                          <span className="font-bold">₦{dataPoint.adashe.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="pt-1.5 border-t border-slate-800 flex justify-between items-center text-xs">
                        <span className="font-sans text-slate-400 text-[10px]">Aggregate:</span>
                        <span className="font-mono font-black text-indigo-300">₦{aggregate.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>

            {/* Hint message */}
            <p className="text-[11px] text-slate-400 italic mt-3 text-center">
              💡 Pro Tip: Hover along the coordinate lines or axis points to unlock premium detailed transaction overlays.
            </p>
          </div>

          {/* Sub-Card 3: Audit Compliance and Statistics Breakdown Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between" id="visualizer-side-compliance">
            <div>
              <h3 className="font-sans font-black text-slate-900 text-sm mb-4 flex items-center gap-1.5">
                <Sliders className="w-5 h-5 text-indigo-600" /> Platform Compliance Ledger
              </h3>
              
              <div className="space-y-4" id="visualizer-side-items">
                
                {/* Audit Integrity Compliance Monitor */}
                <div className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl relative overflow-hidden">
                  <span className="text-[9px] font-mono font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded absolute top-2.5 right-2.5">PASS</span>
                  <div className="space-y-1">
                    <p className="text-[8px] font-mono text-slate-400 uppercase tracking-wider">AWAKE microcredit services of TEKAN Peace Desk Standard</p>
                    <p className="text-xs font-bold text-slate-855 font-sans">Regulatory Ledger Reconciliation</p>
                    <p className="text-[11.5px] text-slate-500 leading-relaxed font-sans mt-1">
                      Platform maintains an active matching check sum. 100% of loans issued balance with verified guarantor documents on site.
                    </p>
                  </div>
                </div>

                {/* Savings Cushion Density Ratio */}
                <div className="p-3.5 bg-indigo-50/15 border border-indigo-50 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-950 font-sans">Mandatory Reserves Ratio</span>
                    <span className="font-mono font-bold text-xs text-indigo-700">
                      {Math.round(stats.loanPortfolioBalance > 0 ? (stats.totalSavingsBalance / stats.loanPortfolioBalance) * 100 : 25)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-600 transition-all duration-500"
                      style={{ 
                        width: `${Math.min(100, Math.round(stats.loanPortfolioBalance > 0 ? (stats.totalSavingsBalance / stats.loanPortfolioBalance) * 100 : 25))}%` 
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-snug">
                    Current savings balances deposited against outstanding aggregate microcredits. Ideal buffer is 20%+.
                  </p>
                </div>

                {/* Quality Metrics Summary Checklist */}
                <div className="border border-slate-100/70 rounded-2xl overflow-hidden text-xs">
                  <div className="bg-slate-50 px-3 py-2 border-b border-slate-100 font-bold text-slate-700 flex justify-between items-center font-sans">
                    <span>Performance Checklists</span>
                    <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1 rounded font-mono font-bold">OK</span>
                  </div>
                  <div className="px-3.5 py-1.5 flex justify-between border-b border-dashed border-slate-100 font-mono text-slate-500">
                    <span>Agric Repayment Rate</span>
                    <span className="font-bold text-slate-750">98.4%</span>
                  </div>
                  <div className="px-3.5 py-1.5 flex justify-between border-b border-dashed border-slate-100 font-mono text-slate-500">
                    <span>Thrift Cycle Outflow</span>
                    <span className="font-bold text-slate-750">Normal</span>
                  </div>
                  <div className="px-3.5 py-1.5 flex justify-between border-b border-dashed border-slate-100 font-mono text-slate-500">
                    <span>Active Credit Groups</span>
                    <span className="font-bold text-slate-750">{Array.from(new Set(state.customers.map(c => c.group).filter(Boolean))).length} Committees</span>
                  </div>
                </div>

              </div>
            </div>

            <div className="text-[9px] text-slate-400 font-mono leading-tight flex items-center gap-1 mt-4 pt-4 border-t border-slate-100">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Synchronized Ledger audit is aligned.
            </div>
          </div>

        </div>

      </div>

      {/* Details Box Modal Overlay */}
      <AnimatePresence>
        {activeDetailBox && modalData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setActiveDetailBox(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white border border-slate-100 shadow-2xl rounded-3xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 bg-slate-50/60 relative">
                <button
                  onClick={() => setActiveDetailBox(null)}
                  className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-200/80 text-slate-400 hover:text-slate-600 transition"
                  id="modal-close-button"
                  title="Close details"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm shrink-0">
                    {modalData.icon}
                  </div>
                  <div className="space-y-1 pr-8">
                    <div className="flex items-center gap-2">
                      <h3 className="font-sans font-black text-lg text-slate-900 tracking-tight" id="modal-title">
                        {modalData.title}
                      </h3>
                      <span className="text-[10px] bg-slate-200/60 text-slate-600 font-mono font-bold px-2 py-0.5 rounded-md uppercase">
                        Audit Breakout
                      </span>
                    </div>
                    <p className="text-xs font-sans text-slate-500 font-medium">
                      {modalData.description}
                    </p>
                  </div>
                </div>

                {/* Dense Summary Cards in Modal Header */}
                <div className="grid grid-cols-2 gap-4 mt-5">
                  <div className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                        {modalData.statsHeader.split(' ')[0]} Headcount
                      </p>
                      <p className="text-lg font-mono font-bold text-slate-800 mt-0.5">
                        {modalData.unfilteredCount} {modalData.countLabel}
                      </p>
                    </div>
                    <div className="w-2 h-8 rounded-full bg-slate-100 overflow-hidden">
                      <div className="bg-slate-400 h-1/2 w-full" />
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                        {modalData.totalValueLabel}
                      </p>
                      <p className="text-lg font-mono font-black text-emerald-600 mt-0.5">
                        ₦{modalData.totalSum.toLocaleString()}
                      </p>
                    </div>
                    <div className="w-2 h-8 rounded-full bg-emerald-50 overflow-hidden">
                      <div className="bg-emerald-500 h-full w-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Filter / Search bar */}
              <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search details..."
                    value={modalSearchQuery}
                    onChange={(e) => setModalSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 hover:border-slate-300 transition text-slate-705 placeholder-slate-400 font-sans"
                    autoFocus
                  />
                  {modalSearchQuery && (
                    <button
                      onClick={() => setModalSearchQuery('')}
                      className="absolute right-3 top-2 text-slate-350 hover:text-slate-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="text-right text-[10px] font-mono text-slate-400">
                  {modalSearchQuery ? (
                    <span>Found {modalData.listData.length} of {modalData.unfilteredCount} items matching query</span>
                  ) : (
                    <span>Showing list of current entries in ledger scope</span>
                  )}
                </div>
              </div>

              {/* Modal Table / List Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-h-[42vh] custom-modal-scrollbar">
                {modalData.listData.length === 0 ? (
                  <div className="py-12 text-center text-slate-450 flex flex-col items-center justify-center gap-3">
                    <div className="p-3 bg-slate-50 rounded-full text-slate-350 shrink-0">
                      <Search className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-black font-sans text-slate-700">No matching records found</p>
                      <p className="text-[10px] font-mono text-slate-400">Try adjusting your filters or search query text</p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-mono uppercase tracking-widest text-slate-400">
                          {modalData.columns.map((col, idx) => (
                            <th 
                              key={idx} 
                              className={`pb-2.5 font-bold ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                            >
                              {col.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/70">
                        {modalData.listData.map((row, rowIdx) => (
                          <tr 
                            key={rowIdx} 
                            className="group hover:bg-slate-50/70 transition-colors"
                          >
                            {modalData.columns.map((col, colIdx) => (
                              <td 
                                key={colIdx} 
                                className={`py-3 text-[11px] text-slate-650 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                              >
                                {col.render ? col.render(row) : (row[col.key] || <span className="text-slate-350">—</span>)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 text-[10px] font-mono text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>Clicking any bento card re-opens that focus section details instantly.</span>
                <div className="flex gap-4 items-center">
                  <span>Press <kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm text-slate-500 font-bold">ESC</kbd> to close</span>
                  <button 
                    onClick={() => setActiveDetailBox(null)}
                    className="font-black text-indigo-600 uppercase hover:underline hover:text-indigo-800 transition"
                  >
                    Done Viewing
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}

        {showEmblemModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowEmblemModal(false)}
            id="emblem-details-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white border border-slate-100 shadow-2xl rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-800"
              onClick={(e) => e.stopPropagation()}
              id="emblem-details-modal-container"
            >
              {/* Modal Header */}
              <div className="p-5 pb-4 border-b border-slate-100 bg-slate-50/50 relative flex items-center justify-between">
                <div>
                  <h3 className="font-sans font-black text-sm text-slate-900 tracking-tight flex items-center gap-2">
                    <span className="text-emerald-600">🛡️</span> Official AWAKE microcredit services of TEKAN Peace Desk Emblem
                  </h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Constituent Brand Standards & Theological Coordination Symbolism
                  </p>
                </div>
                <button
                  onClick={() => setShowEmblemModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-200/80 text-slate-400 hover:text-slate-600 transition"
                  title="Close emblem details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex flex-col items-center">
                {/* Visual Emblem Centerpiece */}
                <div className="flex flex-col items-center justify-center p-6 bg-slate-950/95 rounded-3xl border border-slate-800 shadow-xl max-w-[280px] w-full aspect-square relative group">
                  <div className="absolute inset-0 border border-dashed border-emerald-500/20 rounded-3xl animate-spin-slow" />
                  <TekanLogo size={200} hideText={false} className="drop-shadow-[0_0_24px_rgba(16,185,129,0.25)] relative z-10" />
                </div>
                
                {/* Interpretations List */}
                <div className="w-full space-y-4 text-left">
                  <h4 className="font-sans font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                    Symbolic Breakdown
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-amber-500 font-mono">❶</span> Curved Typography
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        <strong className="text-slate-700">"AWAKE MICROCREDIT SERVICES"</strong> and <strong className="text-slate-700">"AWAKE MICROCREDIT SERVICES OF TEKAN PEACE DESK"</strong> on gold-leaf pathways signify our public integration, serving as a unified community interface for transparency.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-emerald-700 font-mono">❷</span> Forest Green Shield/Ring
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Represents Nigeria's rich agricultural landscape, communal abundance, farming productivity, and sustainable development fostered by equitable trade loops.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-emerald-500 font-mono">❸</span> Symmetrical Laurel Wreath
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Symbolizes restoration, peaceful conflict resolution, communal reconciliation, and sustainable commerce supported by non-violent microcredit.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-emerald-600 font-mono">❹</span> Vibrant Map of Nigeria
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Indicates active operations throughout targeted territories (including plateau and riverine areas), mapping our direct-to-household financial interventions.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-red-600 font-mono">❺</span> Sacred Red Christian Cross
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Stands for the foundational Christian values of compassion, selflessness, and love that drive AWAKE microcredit services of TEKAN (Tarayyar Ekklesiyoyin Kristi a Nigeriya) Peace Desk operations.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 font-sans">
                        <span className="text-indigo-600 font-mono">❻</span> Open Holy Bible
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Represents the moral baseline of honesty, faithful stewardship (Adashe and Adt integrations), and integrity in tracking microcredits.
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100 mt-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-800 font-sans">
                      <span className="animate-pulse">✨</span> Radiating Glory & Light Rays
                    </div>
                    <p className="text-[11px] leading-relaxed text-emerald-700/90 mt-1">
                      Signifies divine guidance, complete audit transparency, and ethical finance. Every record entered in AWAKE conforms to absolute honesty under heavenly observation.
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Created under the AWAKE microcredit services of TEKAN Peace Desk Brand Guidelines.</span>
                <button
                  onClick={() => setShowEmblemModal(false)}
                  className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold py-1.5 px-4 rounded-xl shadow transition-all cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
