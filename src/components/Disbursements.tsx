import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { Search, Filter, Calendar, Landmark, BadgePercent, Printer } from 'lucide-react';
import { CircleNairaSign } from './NairaIcons';

export default function Disbursements() {
  const { state } = useAppState();

  // Filters state
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [officerFilter, setOfficerFilter] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Extract disbursements transactions (Type matches 'Loan Disbursement')
  const disbursementTransactions = useMemo(() => {
    return state.transactions.filter(t => t.type === 'Loan Disbursement' && !t.isReversed);
  }, [state.transactions]);

  // Apply visual administrative filters
  const filteredDisbursements = useMemo(() => {
    return disbursementTransactions.filter(t => {
      const matchGrp = groupFilter === 'All' || t.group === groupFilter;
      const matchOff = officerFilter === 'All' || t.creditOfficer === officerFilter;
      
      let matchStart = true;
      if (startDate) {
        matchStart = t.date >= startDate;
      }
      let matchEnd = true;
      if (endDate) {
        matchEnd = t.date <= endDate;
      }

      const matchSearch = searchQuery ? (
        t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        t.customerId.includes(searchQuery) ||
        t.details.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      return matchGrp && matchOff && matchStart && matchEnd && matchSearch;
    });
  }, [disbursementTransactions, groupFilter, officerFilter, startDate, endDate, searchQuery]);

  // Calculations
  const calculations = useMemo(() => {
    let totalPrincipal = 0;
    let totalInterest = 0;
    
    filteredDisbursements.forEach(t => {
      // Amount in Loan Disbursement represents the principal amount.
      // Let's parse out details strings if needed, or simply calculate based on 19% vs 20% in description or default.
      // For precision, if details contain "Agric" it is 20%, "Business" is 19%. Let's evaluate.
      let rate = 0.19; // business default
      if (t.details.toLowerCase().includes('agric')) {
        rate = 0.20;
      }
      const p = t.amount;
      const i = p * rate;
      totalPrincipal += p;
      totalInterest += i;
    });

    const totalPayable = totalPrincipal + totalInterest;

    return {
      totalPrincipal,
      totalInterest,
      totalPayable
    };
  }, [filteredDisbursements]);

  return (
    <div className="p-4 md:p-6 space-y-6" id="disbursements-log-view">
      
      {/* Header Log Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" id="disburse-log-header">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 leading-tight">Loan Disbursements Ledger</h2>
          <p className="text-xs text-slate-400 font-mono">Detailed listing of all disbursed principal capital, calculated interest margins, and group accounts.</p>
        </div>

        {/* Print Button */}
        <button
          id="disburse-print-btn"
          onClick={() => window.print()}
          className="bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold py-2 px-4 rounded-lg shadow-md transition flex items-center gap-1.5 self-start md:self-auto"
        >
          <Printer className="h-4 w-4" />
          <span>Print Ledger Sheet</span>
        </button>
      </div>

      {/* Advanced Filter Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4" id="disburse-filters-card">
        <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
          <Filter className="h-4.5 w-4.5 text-rose-500" />
          <h3 className="font-sans font-bold text-sm">Disbursements Filtering Console</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3" id="disburse-filters-grid">
          {/* Group */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Group Division</label>
            <select
              id="disb-filter-group"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition"
            >
              <option value="All">All Groups</option>
              {state.groups.map(g => (
                <option key={g} value={g}>{g} Group</option>
              ))}
            </select>
          </div>

          {/* Officer */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Officer Assigned</label>
            <select
              id="disb-filter-officer"
              value={officerFilter}
              onChange={(e) => setOfficerFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition"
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
              id="disb-filter-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono"
            />
          </div>

          {/* End date */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">To Date</label>
            <input
              id="disb-filter-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono"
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
                id="disb-filter-search"
                type="text"
                placeholder="Type keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none font-semibold text-slate-700"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Aggregated Totals Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-lg" id="disburse-totals-bar">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-lg">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-450">Capital Outstanding Disbursed</p>
            <p className="text-xl font-black font-mono mt-0.5">
              ₦{calculations.totalPrincipal.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-6">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <BadgePercent className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-450">Projected Financial Interest</p>
            <p className="text-xl font-black font-mono mt-0.5">
              ₦{calculations.totalInterest.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-6">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-lg">
            <CircleNairaSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-450">Cumulative Portfolio Claim</p>
            <p className="text-xl font-black font-mono mt-0.5 text-amber-400">
              ₦{calculations.totalPayable.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Main Table view */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="disburse-log-table-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-4 font-bold">Transaction Reference</th>
                <th className="py-3 px-4 font-bold">Client Name / ID</th>
                <th className="py-3 px-4 font-bold">Community Group</th>
                <th className="py-3 px-4 font-bold text-center">Credit Officer</th>
                <th className="py-3 px-4 font-bold text-right">Principal sum</th>
                <th className="py-3 px-4 font-bold text-right">Applied Interest</th>
                <th className="py-3 px-4 font-bold text-right">total charge</th>
                <th className="py-3 px-4 font-bold">Date Disbursed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-700 font-medium">
              {filteredDisbursements.length > 0 ? (
                filteredDisbursements.map(t => {
                  let isAgric = t.details.toLowerCase().includes('agric');
                  let rate = isAgric ? 0.20 : 0.19;
                  const intAmt = t.amount * rate;
                  const totalPay = t.amount + intAmt;

                  return (
                    <tr 
                      key={t.id} 
                      className="hover:bg-slate-50/50 transition duration-150"
                      id={`disb-row-${t.id}`}
                    >
                      <td className="py-3.5 px-4 font-mono text-slate-500 font-bold">{t.id}</td>
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-bold text-slate-900">{t.customerName}</p>
                          <span className="text-[10px] text-slate-400 font-mono">[{t.customerId}]</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-emerald-800">{t.group} Group</td>
                      <td className="py-3.5 px-4 text-center font-mono">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded text-[10px] font-bold">
                          {t.creditOfficer}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        ₦{t.amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                        ₦{intAmt.toLocaleString()}
                        <span className="text-[9px] text-slate-400 block font-normal leading-none">
                          {isAgric ? '20% Agri' : '19% Business'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-indigo-750">
                        ₦{totalPay.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{t.date}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center text-slate-400 font-mono">
                    No disbursement transactions match your filtered console selection.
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
