import React, { useState, useMemo } from 'react';
import { Landmark, Scale, Plus, Calendar, BadgePercent, ArrowRightCircle } from 'lucide-react';
import { safeParseFloat } from '../lib/safeParser';

export default function LoanCalculator() {
  const [calcPrincipal, setCalcPrincipal] = useState<string>('50000');
  const [calcType, setCalcType] = useState<'business' | 'agric'>('business');
  const [businessFreq, setBusinessFreq] = useState<'weekly' | 'bi-weekly' | 'monthly'>('weekly');
  const [startDate, setStartDate] = useState<string>('2026-05-11');

  // Generate amortization entries
  const amortizationSchedule = useMemo(() => {
    const p = safeParseFloat(calcPrincipal);
    if (isNaN(p) || p <= 0) return [];

    const schedule: any[] = [];
    const baseDate = new Date(startDate);

    if (calcType === 'business') {
      const interestRate = 0.19;
      const interest = p * interestRate;
      const totalPayable = p + interest;
      
      let periods = 16;
      let daysIncrement = 7; // weekly
      if (businessFreq === 'bi-weekly') {
        periods = 8;
        daysIncrement = 14;
      } else if (businessFreq === 'monthly') {
        periods = 4;
        daysIncrement = 30;
      }

      const installmentAmount = Math.round((totalPayable / periods) * 100) / 100;
      const principalPerPeriod = Math.round((p / periods) * 100) / 100;
      const interestPerPeriod = Math.round((interest / periods) * 100) / 100;
      
      let remainingBalance = totalPayable;

      for (let i = 1; i <= periods; i++) {
        const pDate = new Date(baseDate);
        pDate.setDate(baseDate.getDate() + (i * daysIncrement));
        
        remainingBalance = Math.max(0, remainingBalance - installmentAmount);

        schedule.push({
          period: `${calcType === 'business' ? 'Week' : 'Month'} ${i}`,
          date: pDate.toISOString().split('T')[0],
          payment: installmentAmount,
          principalPortion: principalPerPeriod,
          interestPortion: interestPerPeriod,
          remaining: remainingBalance
        });
      }
    } else {
      // Agric Loan - 7 months total, 20% interest, 4 months grace, starts at 5 to 7.
      const interestRate = 0.20;
      const interest = p * interestRate;
      const totalPayable = p + interest;
      
      // Starts paying from Month 5. So months 1, 2, 3, 4 are of "Grace Period" with 0 payment,
      // and months 5, 6, 7 are of "Paying Period" where totalPayable is divided by 3 months.
      const payingMonths = 3; 
      const monthlyPayment = Math.round((totalPayable / payingMonths) * 100) / 100;
      
      let remainingBalance = totalPayable;

      for (let i = 1; i <= 7; i++) {
        const pDate = new Date(baseDate);
        pDate.setMonth(baseDate.getMonth() + i);

        let payment = 0;
        let isGrace = i <= 4;
        
        if (!isGrace) {
          payment = monthlyPayment;
          remainingBalance = Math.max(0, remainingBalance - payment);
        }

        const princPortion = isGrace ? 0 : Math.round((p / payingMonths) * 100) / 100;
        const intPortion = isGrace ? 0 : Math.round((interest / payingMonths) * 100) / 100;

        schedule.push({
          period: `Month ${i}`,
          date: pDate.toISOString().split('T')[0],
          payment: payment,
          principalPortion: princPortion,
          interestPortion: intPortion,
          remaining: remainingBalance,
          isGrace: isGrace
        });
      }
    }

    return schedule;
  }, [calcPrincipal, calcType, businessFreq, startDate]);

  // Aggregate numbers
  const aggregates = useMemo(() => {
    const p = safeParseFloat(calcPrincipal) || 0;
    const rate = calcType === 'business' ? 0.19 : 0.20;
    const interest = p * rate;
    const total = p + interest;

    return {
      principal: p,
      interest: interest,
      total: total
    };
  }, [calcPrincipal, calcType]);

  return (
    <div className="p-4 md:p-6 space-y-6" id="loan-calculator-tab-view">
      
      {/* Header */}
      <div>
        <h2 className="font-sans font-bold text-2xl text-slate-900 leading-tight">AWAKE Professional Loan Calculator</h2>
        <p className="text-xs text-slate-400 font-mono">Simulate principal disbursements, inspect interest accruals, and print formal amortization tables.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="calculator-split-layout">
        
        {/* Input Parameters Form (5 columns) */}
        <section className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="calc-inputs-pane">
          <div className="flex items-center space-x-2 text-slate-800 pb-2 border-b border-slate-50">
            <Scale className="h-5 w-5 text-emerald-600" />
            <h3 className="font-sans font-bold text-sm">Amortization Simulator Form</h3>
          </div>

          <div className="space-y-4" id="calc-inputs">
            {/* Principal Inputs */}
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Target Principal Amount (₦)</label>
              <input
                id="calc-input-amount"
                type="number"
                value={calcPrincipal}
                onChange={(e) => setCalcPrincipal(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-xs font-mono font-bold text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>

            {/* Loan Type Category */}
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Tenure Classification Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="calc-type-business"
                  type="button"
                  onClick={() => setCalcType('business')}
                  className={`text-xs py-2.5 px-3 rounded-lg border text-left font-bold transition flex flex-col justify-between h-20 ${
                    calcType === 'business'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium">Business Loan</span>
                  <span className="text-xs text-rose-400 font-mono">19% Interest | 16W</span>
                </button>
                <button
                  id="calc-type-agric"
                  type="button"
                  onClick={() => setCalcType('agric')}
                  className={`text-xs py-2.5 px-3 rounded-lg border text-left font-bold transition flex flex-col justify-between h-20 ${
                    calcType === 'agric'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium">Agric Loan</span>
                  <span className="text-xs text-rose-400 font-mono">20% Interest | 7M</span>
                </button>
              </div>
            </div>

            {/* Frequency selection conditional */}
            {calcType === 'business' ? (
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Business Repayment Frequency</label>
                <select
                  id="calc-business-frequency"
                  value={businessFreq}
                  onChange={(e) => setBusinessFreq(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 Transition"
                >
                  <option value="weekly">Weekly Plan (16 install.)</option>
                  <option value="bi-weekly">Bi-Weekly Plan (8 install.)</option>
                  <option value="monthly">Monthly Plan (4 install.)</option>
                </select>
              </div>
            ) : (
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-150 text-xs font-medium space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <BadgePercent className="h-4 w-4" />
                  Agric Grace Terms Enforced
                </p>
                <p className="text-[11px] leading-relaxed text-emerald-700">
                  Agric loans have a 4-month total grace window. Active payments start from month 5 to month 7. Early repayments are warmly accepted at any cycle day.
                </p>
              </div>
            )}

            {/* Date selector */}
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Proposed Start Date</label>
              <input
                id="calc-proposal-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Quick Computed Cards */}
          <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2 text-xs" id="calc-card-overview">
            <h4 className="font-bold border-b border-slate-800 pb-1 font-sans">Payment Summary Card</h4>
            <div className="flex justify-between font-mono">
              <span className="text-slate-400">Total Borrowed:</span>
              <span className="font-semibold">₦{aggregates.principal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-slate-400">Projected Interest:</span>
              <span className="font-semibold">₦{aggregates.interest.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-mono text-emerald-400 font-black border-t border-slate-800 pt-2 text-sm">
              <span>Total Payable Amount:</span>
              <span>₦{aggregates.total.toLocaleString()}</span>
            </div>
          </div>
        </section>

        {/* Amortization Table (7 columns) */}
        <section className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between overflow-hidden h-[70vh]" id="calc-schedule-pane">
          <div className="space-y-4 flex-1 overflow-y-auto" id="calc-schedule-scroller">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Planned Amortization Schedule</span>
              <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                {amortizationSchedule.length} Periods Calculated
              </span>
            </div>

            <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full text-left text-xs border-collapse font-medium min-w-[550px]">
                <thead>
                  <tr className="bg-slate-50 text-[9px] font-mono text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <th className="py-2.5 px-3">Period</th>
                    <th className="py-2.5 px-3">Expected Date</th>
                    <th className="py-2.5 px-3 text-right">Payment</th>
                    <th className="py-2.5 px-3 text-right text-slate-400">P + I portion</th>
                    <th className="py-2.5 px-3 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-mono">
                  {amortizationSchedule.map((row, idx) => (
                    <tr 
                      key={idx} 
                      className={`hover:bg-slate-50 ${row.isGrace ? 'bg-emerald-50/20 text-emerald-800' : ''}`}
                      id={`schedule-row-index-${idx}`}
                    >
                      <td className="py-2.5 px-3 font-semibold">{row.period}</td>
                      <td className="py-2.5 px-3 text-slate-500">{row.date}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {row.isGrace ? (
                          <span className="text-emerald-600 italic uppercase active text-[9px] font-bold">4M Grace (₦0)</span>
                        ) : (
                          <span>₦{row.payment.toLocaleString()}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-400 text-[10px]">
                        {row.isGrace ? '-' : `₦${row.principalPortion.toLocaleString()} + ₦${row.interestPortion.toLocaleString()}`}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-rose-500">
                        ₦{row.remaining.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-50 p-3 pt-3.5 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>Interest Ratio: {calcType === 'business' ? '19% Flat weekly' : '20% Monthly tenure'}</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <ArrowRightCircle className="h-3 w-3" /> Auto-amortization synced
            </span>
          </div>
        </section>

      </div>
    </div>
  );
}
