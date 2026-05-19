import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { TransactionType, LoanType, RepaymentFrequency } from '../types';
import { safeParseFloat } from '../lib/safeParser';
import { 
  Search, 
  PlusCircle, 
  ArrowRight,
  ArrowDownCircle, 
  ArrowUpCircle,
  PiggyBank, 
  Coins, 
  Sliders, 
  Undo,
  Trash2,
  AlertCircle,
  Info,
  CalendarDays,
  FileSpreadsheet
} from 'lucide-react';

export default function TransactionRegister() {
  const { state, postTransaction, reverseTransaction, deleteTransaction } = useAppState();

  // Search client state
  const [clientSearchQuery, setClientSearchQuery] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');

  // Post form state
  const [selectedTxType, setSelectedTxType] = useState<TransactionType>('Savings');
  const [amount, setAmount] = useState<string>('');
  const [txDate, setTxDate] = useState<string>('2026-05-11');
  const [notes, setNotes] = useState<string>('');

  // Disbursement specific settings
  const [disbType, setDisbType] = useState<LoanType>('business');
  const [businessFreq, setBusinessFreq] = useState<RepaymentFrequency>('weekly');

  // Messaging feedback
  const [success, setSuccess] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Selected client computed object
  const activeClient = useMemo(() => {
    return state.customers.find(c => c.id === selectedCustomerId) || null;
  }, [state.customers, selectedCustomerId]);

  // Matching customer selector list
  const suggestedClients = useMemo(() => {
    if (!clientSearchQuery) return [];
    return state.customers.filter(c => 
      c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) || 
      c.id.includes(clientSearchQuery)
    ).slice(0, 6);
  }, [state.customers, clientSearchQuery]);

  // Detailed transaction list for the selected client
  const clientTransactions = useMemo(() => {
    if (!selectedCustomerId) return [];
    return state.transactions.filter(t => t.customerId === selectedCustomerId);
  }, [state.transactions, selectedCustomerId]);

  // LIVE loan calculation box
  const calculatedLoan = useMemo(() => {
    const p = safeParseFloat(amount);
    if (isNaN(p) || p <= 0) return { interest: 0, total: 0, paymentText: '' };

    if (disbType === 'business') {
      const rate = 0.19;
      const interest = p * rate;
      const total = p + interest;
      let divider = 16; // 16 weeks
      let period = 'week';
      if (businessFreq === 'bi-weekly') {
        divider = 8;
        period = '2 weeks';
      } else if (businessFreq === 'monthly') {
        divider = 4;
        period = 'month';
      }
      const pAmt = Math.round((total / divider) * 100) / 100;
      return {
        interest,
        total,
        paymentText: `₦${pAmt.toLocaleString()} payable every ${period} for ${divider} instalments.`
      };
    } else {
      // Agric loan
      const rate = 0.20;
      const interest = p * rate;
      const total = p + interest;
      const monthlyPayment = Math.round((total / 3) * 100) / 100; // payable months 5 to 7 (3 months)
      return {
        interest,
        total,
        paymentText: `May start paying early. Standard timeline: 4-Month grace period. Month 5 to 7 repayment of ₦${monthlyPayment.toLocaleString()}/month for 3 months.`
      };
    }
  }, [amount, disbType, businessFreq]);

  // Handler for posting
  const handlePostSubmit = (e: React.FormEvent, dir: 'IN' | 'OUT') => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedCustomerId) {
      setError('Please search and select a target customer first.');
      return;
    }

    const amt = safeParseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    // Additional validations
    if (selectedTxType === 'Loan Instalment' && activeClient) {
      if (activeClient.loanBalance <= 0) {
        setError('Customer has no outstanding loan balance to pay.');
        return;
      }
      if (amt > activeClient.loanBalance) {
        setError(`Instalment amount (₦${amt.toLocaleString()}) cannot exceed the customer's outstanding loan balance of ₦${activeClient.loanBalance.toLocaleString()}.`);
        return;
      }
    }
    if (selectedTxType === 'Savings Withdrawal' && activeClient && activeClient.savingsBalance < amt) {
      setError(`Insufficient savings balance. Current balance is ₦${activeClient.savingsBalance.toLocaleString()}`);
      return;
    }
    if (selectedTxType === 'Adashe Withdrawal' && activeClient && activeClient.adasheBalance < amt) {
      setError(`Insufficient Adashé balance. Current balance is ₦${activeClient.adasheBalance.toLocaleString()}`);
      return;
    }
    if (selectedTxType === 'Savings Refund' && activeClient && activeClient.savingsBalance <= 0) {
      setError('No savings balance exists to refund.');
      return;
    }
    if (selectedTxType === 'Adashe Refund' && activeClient && activeClient.adasheBalance <= 0) {
      setError('No Adashé balance exists to refund.');
      return;
    }
    if (selectedTxType === 'Loan Adjustment' && activeClient) {
      if (activeClient.savingsBalance < amt) {
        setError(`Insufficient savings balance for adjustment. Current savings: ₦${activeClient.savingsBalance.toLocaleString()}`);
        return;
      }
      if (activeClient.loanBalance <= 0) {
        setError('Client has no outstanding loan balance to adjust.');
        return;
      }
      if (amt > activeClient.loanBalance) {
        setError(`Adjustment amount (₦${amt.toLocaleString()}) cannot exceed outstanding loan balance of ₦${activeClient.loanBalance.toLocaleString()}.`);
        return;
      }
    }

    try {
      let finalDetails = notes.trim();
      let txArg: any = {
        customerId: selectedCustomerId,
        type: selectedTxType,
        amount: amt,
        date: txDate,
        details: finalDetails
      };

      if (selectedTxType === 'Loan Disbursement') {
        txArg.loanType = disbType;
        txArg.principal = amt;
        txArg.repaymentFrequency = disbType === 'business' ? businessFreq : 'grace-period';
      }

      // Record transaction
      postTransaction(txArg);

      setSuccess(`Successfully posted ${selectedTxType} record! Cash flow: ${dir}.`);
      setAmount('');
      setNotes('');
      
    } catch (err: any) {
      setError(err.message || 'Operation failed');
    }
  };

  return (
    <div className="p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6" id="transaction-register-view">
      
      {/* LEFT SECTION: Search & Ledgers (7 columns) */}
      <section className="lg:col-span-7 space-y-6" id="ledger-search-pane">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="font-sans font-bold text-lg text-slate-900 leading-tight">Customer Ledger & History</h3>
            <p className="text-xs text-slate-400 font-mono">Indicate client accounts, inspect previous collections, verify loan cycles, and audit cash logs.</p>
          </div>

          {/* Ledger Client Search Field */}
          <div className="relative" id="client-ledger-search">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              id="ledger-client-search"
              type="text"
              placeholder="Search 4-digit ID or Customer Name..."
              value={clientSearchQuery}
              onChange={(e) => setClientSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 transition shadow-inner"
            />

            {/* Suggestions Drops */}
            {suggestedClients.length > 0 && (
              <div className="absolute z-30 inset-x-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-50">
                {suggestedClients.map(c => (
                  <button
                    key={c.id}
                    id={`suggest-item-${c.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedCustomerId(c.id);
                      setClientSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition"
                  >
                    <div>
                      <span className="font-mono text-slate-400 font-bold mr-2">[{c.id}]</span>
                      <span className="font-bold text-slate-800">{c.name}</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium font-sans">{c.group} Group</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Client Card Snapshot */}
          {activeClient ? (
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-start gap-3" id="active-client-snapshot">
              <img 
                src={activeClient.photoUrl} 
                alt={activeClient.name} 
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full border border-emerald-200 self-center"
              />
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 truncate">{activeClient.name}</h4>
                  <span className="text-[10px] bg-slate-900 text-white font-mono px-2 py-0.5 rounded">ID: {activeClient.id}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white px-2 py-1.5 rounded border border-emerald-100">
                    <p className="text-[9px] text-slate-400 font-mono uppercase">Loan</p>
                    <p className="font-mono text-xs font-bold text-rose-600">₦{activeClient.loanBalance.toLocaleString()}</p>
                  </div>
                  <div className="bg-white px-2 py-1.5 rounded border border-emerald-100">
                    <p className="text-[9px] text-slate-400 font-mono uppercase">Savings</p>
                    <p className="font-mono text-xs font-bold text-slate-800">₦{activeClient.savingsBalance.toLocaleString()}</p>
                  </div>
                  <div className="bg-white px-2 py-1.5 rounded border border-emerald-100">
                    <p className="text-[9px] text-slate-400 font-mono uppercase">Adashé</p>
                    <p className="font-mono text-xs font-bold text-emerald-800">₦{activeClient.adasheBalance.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                  <span>Group: <strong className="text-emerald-700">{activeClient.group}</strong></span>
                  <span>Cycle: <strong className="text-slate-800">{activeClient.loanCycle}</strong></span>
                  <span>Officer: <strong className="text-slate-800">{activeClient.creditOfficer}</strong></span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200 text-center py-6 text-slate-400 text-xs font-mono" id="no-client-selected-card">
              No target customer locked in. Lock in below or search ID above to view history or post transactions.
            </div>
          )}
        </div>

        {/* Selected Client Historical ledger feed */}
        {activeClient && (
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4" id="ledger-history-feed">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Ledger Transactions Audit</span>
              <span className="text-xs text-slate-500 font-mono">Found {clientTransactions.length} entries</span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {clientTransactions.length > 0 ? (
                clientTransactions.map(tx => (
                  <div 
                    key={tx.id} 
                    className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                      tx.isReversed 
                        ? 'bg-slate-50/50 border-slate-100 text-slate-400 opacity-60' 
                        : 'bg-white border-slate-100'
                    }`}
                    id={`register-tx-${tx.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                        tx.isReversed 
                          ? 'bg-slate-200 text-slate-400' 
                          : tx.type.includes('Disbursement') 
                            ? 'bg-rose-50 text-rose-700 font-bold border border-rose-100'
                            : 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-100'
                      }`}>
                        {tx.type}
                      </span>
                      <div className="flex items-center space-x-1 font-mono text-[9px] text-slate-400">
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span>{tx.id}</span>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <p className={`text-slate-600 leading-normal ${tx.isReversed ? 'line-through' : ''}`}>{tx.details}</p>
                      <span className={`font-mono font-bold whitespace-nowrap ${tx.isReversed ? 'text-slate-400' : 'text-slate-800'}`}>
                        ₦{tx.amount.toLocaleString()}
                      </span>
                    </div>

                    {/* Correction trigger */}
                    {!tx.isReversed && (
                      <div className="pt-2 border-t border-slate-50 mt-1 flex items-center justify-end space-x-3 text-[10px]">
                        <button
                          id={`tx-reverse-btn-${tx.id}`}
                          onClick={() => {
                            if (window.confirm(`Reverse ledger posting ${tx.id} for ₦${tx.amount.toLocaleString()}? This action will roll back account balances.`)) {
                              reverseTransaction(tx.id);
                            }
                          }}
                          className="text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white px-2 py-1 rounded font-bold flex items-center gap-1 transition-all"
                        >
                          <Undo className="h-3 w-3" />
                          <span>Reverse Ledger</span>
                        </button>
                        <button
                          id={`tx-delete-btn-${tx.id}`}
                          onClick={() => {
                            if (window.confirm(`PERMANENTLY DELETE transaction record ${tx.id}? Balance rollback occurs.`)) {
                              deleteTransaction(tx.id);
                            }
                          }}
                          className="text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white p-1 rounded transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-slate-50 text-center py-10 rounded text-slate-400 font-mono text-xs">
                  No records exist for this client. Enter transactions on the right to start.
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* RIGHT SECTION: Transaction Posting Terminal (5 columns) */}
      <section className="lg:col-span-5" id="posting-terminal-pane">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <PlusCircle className="h-5 w-5 text-emerald-600" />
            <h3 className="font-sans font-bold text-base text-slate-900">Posting Terminal</h3>
          </div>

          <form id="ledger-posting-form" onSubmit={(e) => e.preventDefault()} className="space-y-4">
            {/* Feedback Alerts */}
            {error && (
              <div className="bg-rose-50 text-rose-700 p-3 rounded-lg text-xs font-bold border border-rose-100 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-xs font-bold border border-emerald-100 flex items-center gap-2">
                <Info className="h-4 w-4" />
                <span>{success}</span>
              </div>
            )}

            {/* Target identifier reminder */}
            <div className="text-xs">
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Target Account</span>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center font-semibold font-mono">
                {activeClient ? (
                  <>
                    <span className="text-slate-800 font-bold">{activeClient.name}</span>
                    <span className="text-emerald-700">ID: {activeClient.id}</span>
                  </>
                ) : (
                  <span className="text-slate-400 italic">Select customer on left to unlock</span>
                )}
              </div>
            </div>

            {/* Transaction Type Choice */}
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Posting Method</label>
              <select
                id="posting-type-select"
                value={selectedTxType}
                onChange={(e) => setSelectedTxType(e.target.value as TransactionType)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold text-slate-700 outline-none hover:bg-slate-100"
              >
                <option value="Savings">Savings Deposit</option>
                <option value="Adashe">Adashé Contribution</option>
                <option value="Loan Instalment">Loan Instalment Repayment</option>
                <option value="Loan Disbursement">Loan Disbursement</option>
                <option value="Savings Withdrawal">Savings Withdrawal</option>
                <option value="Savings Refund">Savings Refund (Full Settlement)</option>
                <option value="Adashe Withdrawal">Adashé Withdrawal (Partial)</option>
                <option value="Adashe Refund">Adashé Refund (Full Settlement)</option>
                <option value="Loan Adjustment">Loan Adjustment (Savings allocation to Loan)</option>
                <option value="Others">Others</option>
              </select>
            </div>

            {/* Dynamic fields based on choice */}
            {selectedTxType === 'Loan Disbursement' ? (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3" id="disburse-conditional-fields">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <CalendarDays className="h-4.5 w-4.5 text-rose-500" />
                  <span>Disbursement Configurations</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-1">Loan Type</label>
                    <select
                      id="disburse-loan-type"
                      value={disbType}
                      onChange={(e) => setDisbType(e.target.value as LoanType)}
                      className="w-full bg-white border border-slate-200 rounded py-1.5 px-2 text-xs outline-none font-semibold text-slate-700"
                    >
                      <option value="business">Business Loan (19% Interest)</option>
                      <option value="agric">Agric Loan (20% Interest)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-1">Pacing Frequency</label>
                    {disbType === 'business' ? (
                      <select
                        id="disburse-business-freq"
                        value={businessFreq}
                        onChange={(e) => setBusinessFreq(e.target.value as RepaymentFrequency)}
                        className="w-full bg-white border border-slate-200 rounded py-1.5 px-2 text-xs outline-none font-semibold text-slate-700"
                      >
                        <option value="weekly">Weekly Payments</option>
                        <option value="bi-weekly">Bi-Weekly Payments</option>
                        <option value="monthly">Monthly Payments</option>
                      </select>
                    ) : (
                      <div className="w-full bg-emerald-50 text-emerald-800 text-xs py-1.5 px-2 rounded font-semibold font-sans border border-emerald-100">
                        4 Months Grace Duration
                      </div>
                    )}
                  </div>
                </div>

                {/* Calculated card fields preview */}
                <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2 text-xs font-semibold" id="disburse-calculations">
                  <p className="text-[10px] font-mono text-slate-400 uppercase">Calculated Interest Invariant</p>
                  <div className="flex justify-between items-center text-slate-700 font-mono">
                    <span>Principal Amount:</span>
                    <span>₦{(safeParseFloat(amount) || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700 font-mono">
                    <span>Interest rate:</span>
                    <span>{disbType === 'business' ? '19% Business' : '20% Agric'}</span>
                  </div>
                  <div className="flex justify-between items-center text-rose-600 font-mono font-extrabold text-sm border-t border-slate-100 pt-1.5">
                    <span>Amount loaded with Interest:</span>
                    <span>₦{calculatedLoan.total.toLocaleString()}</span>
                  </div>
                  {calculatedLoan.paymentText && (
                    <div className="text-[10px] text-indigo-600 leading-tight bg-indigo-50/50 p-2 rounded block">
                      {calculatedLoan.paymentText}
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* General input: Amount */}
            {selectedTxType !== 'Savings Refund' && selectedTxType !== 'Adashe Refund' && (
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">
                  Amount ₦
                </label>
                <input
                  id="posting-amount-input"
                  type="number"
                  placeholder="Enter ₦ amount"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold font-mono text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {/* General input: Date and notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Entry Date</label>
                <input
                  id="posting-date-input"
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Notes / Description</label>
                <input
                  id="posting-notes-input"
                  type="text"
                  placeholder="Memo field"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs outline-none"
                />
              </div>
            </div>

            {/* Posting Action buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-center gap-3">
              {/* Post In - Receipt of money FROM customer */}
              <button
                id="btn-post-in-green"
                type="button"
                onClick={(e) => handlePostSubmit(e, 'IN')}
                disabled={!selectedCustomerId}
                className="w-full sm:w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-emerald-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowDownCircle className="h-4.5 w-4.5" />
                <span>POST IN (Green)</span>
              </button>

              {/* Post Out - Disbursement / Withdrawal TO customer */}
              <button
                id="btn-post-out-red"
                type="button"
                onClick={(e) => handlePostSubmit(e, 'OUT')}
                disabled={!selectedCustomerId}
                className="w-full sm:w-1/2 bg-rose-600 hover:bg-rose-700 text-white py-3 px-4 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-rose-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowUpCircle className="h-4.5 w-4.5" />
                <span>POST OUT (Red)</span>
              </button>
            </div>
          </form>
        </div>

        {/* Dynamic tips box */}
        <div className="bg-slate-900 text-slate-200 p-5 rounded-xl mt-6 space-y-2 text-xs border border-slate-800" id="posting-terminal-guidelines">
          <h4 className="font-sans font-bold flex items-center gap-1 text-white">
            <Sliders className="h-4 w-4 text-emerald-400" />
            Posting Terminal Invariants
          </h4>
          <ul className="space-y-1.5 list-disc pl-4 text-slate-400">
            <li><strong>Loan Adjustment:</strong> This is a synchronous transaction that withdraws directly from Savings and deposits as a Loan Instalment repayment instantly!</li>
            <li><strong>Agric Grace Period:</strong> Calculated with 20% interest automatically on principal with 4 months of buffer time.</li>
            <li><strong>Refunds:</strong> Zeroes out the respective balance (Savings or Adashé) and records the refunded amount under the audit trail.</li>
          </ul>
        </div>
      </section>

    </div>
  );
}
