import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { Filter, Search, ArrowUpRight, ArrowDownLeft, Sliders, PiggyBank, Coins, History, Printer } from 'lucide-react';

export default function WithdrawalAdjustmentRegister() {
  const { state } = useAppState();

  // Filters state
  const [group, setGroup] = useState<string>('All');
  const [officer, setOfficer] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  // Extract payout transaction classes
  const registerTransactions = useMemo(() => {
    const payoutTypes = [
      'Savings Withdrawal',
      'Savings Refund',
      'Adashe Withdrawal',
      'Adashe Refund',
      'Loan Adjustment'
    ];
    return state.transactions.filter(t => payoutTypes.includes(t.type) && !t.isReversed);
  }, [state.transactions]);

  // Apply filters
  const filteredTransactions = useMemo(() => {
    return registerTransactions.filter(t => {
      const matchGrp = group === 'All' || t.group === group;
      const matchOff = officer === 'All' || t.creditOfficer === officer;
      
      let matchStart = true;
      if (startDate) {
        matchStart = t.date >= startDate;
      }
      let matchEnd = true;
      if (endDate) {
        matchEnd = t.date <= endDate;
      }

      const matchSearch = search ? (
        t.customerName.toLowerCase().includes(search.toLowerCase()) || 
        t.customerId.includes(search) ||
        t.details.toLowerCase().includes(search.toLowerCase())
      ) : true;

      return matchGrp && matchOff && matchStart && matchEnd && matchSearch;
    });
  }, [registerTransactions, group, officer, startDate, endDate, search]);

  // Calculations for specific transaction classifications to show in cards
  const summary = useMemo(() => {
    let savingsWithdrawals = 0;
    let savingsRefunds = 0;
    let adasheWithdrawals = 0;
    let adasheRefunds = 0;
    let adjustments = 0;

    filteredTransactions.forEach(t => {
      if (t.type === 'Savings Withdrawal') savingsWithdrawals += t.amount;
      else if (t.type === 'Savings Refund') savingsRefunds += t.amount;
      else if (t.type === 'Adashe Withdrawal') adasheWithdrawals += t.amount;
      else if (t.type === 'Adashe Refund') adasheRefunds += t.amount;
      else if (t.type === 'Loan Adjustment') adjustments += t.amount;
    });

    return {
      savingsWithdrawals,
      savingsRefunds,
      adasheWithdrawals,
      adasheRefunds,
      adjustments,
      totalPayouts: savingsWithdrawals + savingsRefunds + adasheWithdrawals + adasheRefunds + adjustments
    };
  }, [filteredTransactions]);

  return (
    <div className="p-4 md:p-6 space-y-6" id="adjustments-register-tab">
      
      {/* Header and print setup */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" id="adj-header-row">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 leading-tight">Withdrawals, Refunds & Adjustments Register</h2>
          <p className="text-xs text-slate-400 font-mono">Administrative log of all customer savings outflows, flexible adashé settlement payoffs, and dual loan reduction adjustments.</p>
        </div>

        {/* Print Ledger */}
        <button
          id="adj-print-btn"
          onClick={() => window.print()}
          className="bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold py-2 px-4 rounded-lg shadow-md transition flex items-center gap-1.5 self-start md:self-auto"
        >
          <Printer className="h-4 w-4" />
          <span>Print Cash Outflow Ledger</span>
        </button>
      </div>

      {/* Dynamic Filter Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4" id="adj-filters-card">
        <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
          <Filter className="h-4.5 w-4.5 text-emerald-600" />
          <h3 className="font-sans font-bold text-sm">Register Filter Console</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3" id="adj-filters-grid">
          {/* Group */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Group Division</label>
            <select
              id="adj-filter-group"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition focus:border-emerald-500"
            >
              <option value="All">All Groups (All Communities)</option>
              {state.groups.map(g => (
                <option key={g} value={g}>{g} Group</option>
              ))}
            </select>
          </div>

          {/* Officer */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Credit Officer</label>
            <select
              id="adj-filter-officer"
              value={officer}
              onChange={(e) => setOfficer(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition focus:border-emerald-500"
            >
              <option value="All">All Officers</option>
              {state.creditOfficers.map(o => (
                <option key={o} value={o}>Officer {o}</option>
              ))}
            </select>
          </div>

          {/* Start date */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">From Date</label>
            <input
              id="adj-filter-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono focus:border-emerald-500"
            />
          </div>

          {/* End date */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">To Date</label>
            <input
              id="adj-filter-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono focus:border-emerald-500"
            />
          </div>

          {/* Text Search */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Search Customer Name / ID</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3 w-3" />
              </span>
              <input
                id="adj-filter-search"
                type="text"
                placeholder="Type customer or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none font-semibold text-slate-700 focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row of specific analytics summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="adj-aggregations-row">
        {/* Savings Withdrawals total */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between" id="metric-savings-withdrawals">
          <div className="space-y-1">
            <p className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">Savings Withdrawn</p>
            <p className="text-base font-extrabold font-mono text-slate-900">₦{summary.savingsWithdrawals.toLocaleString()}</p>
          </div>
          <div className="bg-slate-50 p-2 rounded text-slate-500">
            <PiggyBank className="h-4 w-4" />
          </div>
        </div>

        {/* Savings Refunds total */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between" id="metric-savings-refunds">
          <div className="space-y-1">
            <p className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">Savings Refunds Payout</p>
            <p className="text-base font-extrabold font-mono text-emerald-800">₦{summary.savingsRefunds.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 text-emerald-700 p-2 rounded">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
        </div>

        {/* Adashe Withdrawals total */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between" id="metric-adashe-withdrawals">
          <div className="space-y-1">
            <p className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">Adashé Withdrawn</p>
            <p className="text-base font-extrabold font-mono text-slate-900">₦{summary.adasheWithdrawals.toLocaleString()}</p>
          </div>
          <div className="bg-slate-50 p-2 rounded text-slate-500">
            <Coins className="h-4 w-4" />
          </div>
        </div>

        {/* Adashe Refunds total */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between" id="metric-adashe-refunds">
          <div className="space-y-1">
            <p className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">Adashé Refunds Payout</p>
            <p className="text-base font-extrabold font-mono text-emerald-800">₦{summary.adasheRefunds.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 text-emerald-700 p-2 rounded">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
        </div>

        {/* Double Loan Adjustments */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between" id="metric-loan-adjustments">
          <div className="space-y-1">
            <p className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold">Portfolio Adjustments</p>
            <p className="text-base font-extrabold font-mono text-indigo-750">₦{summary.adjustments.toLocaleString()}</p>
          </div>
          <div className="bg-indigo-50 text-indigo-700 p-2 rounded">
            <Sliders className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Main ledger database grid */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="adj-table-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-4 font-bold">Ref Code</th>
                <th className="py-3 px-4 font-bold">Customer ID/Name</th>
                <th className="py-3 px-4 font-bold">Group Division</th>
                <th className="py-3 px-4 font-bold text-center">Credit Officer</th>
                <th className="py-3 px-4 font-bold">Type of Payout / Adj</th>
                <th className="py-3 px-4 font-bold text-right">Debit amount ₦</th>
                <th className="py-3 px-4">Audit Memo / description</th>
                <th className="py-3 px-4">Date Recorded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-700 font-medium">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map(t => (
                  <tr 
                    key={t.id} 
                    className="hover:bg-slate-50/50 transition duration-150"
                    id={`adj-row-${t.id}`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{t.id}</td>
                    <td className="py-3.5 px-4 font-sans">
                      <div>
                        <p className="font-bold text-slate-900">{t.customerName}</p>
                        <span className="text-[10px] text-slate-400 font-mono">[{t.customerId}]</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-800 font-semibold">{t.group} Group</td>
                    <td className="py-3.5 px-4 text-center font-mono">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded text-[10px] font-bold">
                        {t.creditOfficer}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-sans">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                        t.type === 'Loan Adjustment' 
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                          : t.type.includes('Refund') 
                            ? 'bg-amber-50 text-amber-800 border border-amber-100 font-bold'
                            : 'bg-rose-50 text-rose-700 border border-rose-150'
                      }`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-600">
                      -₦{t.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate" title={t.details}>
                      {t.details}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">{t.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center text-slate-400 font-mono">
                    No withdrawals, refunds, or adjustments logged under this search range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
