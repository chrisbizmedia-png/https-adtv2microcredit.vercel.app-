import React, { useState, useRef } from 'react';
import { useAppState } from '../state';
import { 
  Printer, 
  Filter, 
  FileText, 
  CheckCircle, 
  HelpCircle, 
  User, 
  Users, 
  Calendar,
  Grid,
  RefreshCw,
  Eye,
  Settings as SettingsIcon,
  Signpost
} from 'lucide-react';

export default function AdtSheets() {
  const { state } = useAppState();

  // Active view mode in app: 'all' | 'page1' | 'page2' | 'page3'
  const [activePreviewPage, setActivePreviewPage] = useState<'all' | 'page1' | 'page2' | 'page3'>('all');
  
  // Dynamic spreadsheet configurations
  const [filterType, setFilterType] = useState<'group' | 'officer' | 'all'>('group');
  const [selectedGroup, setSelectedGroup] = useState<string>(state.groups[0] || 'Peace');
  const [selectedOfficer, setSelectedOfficer] = useState<string>(state.creditOfficers[0] || 'CD');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedDay, setSelectedDay] = useState<string>('All');
  const [prefillLedgerData, setPrefillLedgerData] = useState<boolean>(true);
  const [paperTheme, setPaperTheme] = useState<'paper' | 'dark'>('paper');
  const [extraBlankRows, setExtraBlankRows] = useState<number>(5);

  const formatNaira = (value: number) => {
    return '₦' + value.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // Filter customers matching active inputs
  const filteredCustomers = state.customers.filter(customer => {
    if (filterType === 'group' && customer.group !== selectedGroup) return false;
    if (filterType === 'officer' && customer.creditOfficer !== selectedOfficer) return false;
    // Exclude customers who only have an Adashe balance
    if (customer.adasheBalance > 0 && customer.savingsBalance === 0 && customer.loanBalance === 0) {
      return false;
    }
    return true;
  });

  // Calculate grid row items (including supplementary blank rows for emergency off-grid clients)
  const renderRowsCount = filteredCustomers.length + extraBlankRows;

  // Perform native print routine triggers
  const handlePrintTrigger = () => {
    window.print();
  };

  // Weekdays options for Nigeria credit desk assemblies
  const WEEKDAYS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Bottom Authorized signature component
  const PrintableSignatureBlock = () => (
    <div className="mt-8 pt-6 border-t border-slate-300 grid grid-cols-3 gap-6 text-[10px] uppercase tracking-wider font-mono text-slate-800" id="print-signatures-block">
      <div className="flex flex-col items-center text-center">
        <div className="w-full text-slate-300 border-b border-black h-8 mb-2"></div>
        <span className="font-extrabold text-slate-900 block">Business Development Mgr (BDM)</span>
        <span className="text-[8px] text-slate-500 font-bold">Authorized Approval & Sign-Off</span>
      </div>
      <div className="flex flex-col items-center text-center">
        <div className="w-full text-slate-300 border-b border-black h-8 mb-2"></div>
        <span className="font-extrabold text-slate-900 block">Senior Finance Officer (SFO)</span>
        <span className="text-[8px] text-slate-500 font-bold">Verification & Funds Matcher</span>
      </div>
      <div className="flex flex-col items-center text-center">
        <div className="w-full text-slate-300 border-b border-black h-8 mb-2"></div>
        <span className="font-extrabold text-slate-900 block">Head of Business (HOB)</span>
        <span className="text-[8px] text-slate-500 font-bold">Executive Direct Oversight Signature</span>
      </div>
    </div>
  );

  // Common Header component for printable sections
  const PrintableHeaderBlock = ({ titleSub }: { titleSub: string }) => (
    <div className="border-b-2 border-black pb-4 mb-5 flex flex-col md:flex-row justify-between items-start md:items-end font-sans" id="print-header-cover">
      <div>
        <h2 className="text-xl md:text-2xl font-serif font-black tracking-tight text-slate-950 font-black">AWAKE Microcredit Services of TEKAN Peace Desk</h2>
        <h3 className="text-xs font-mono font-bold tracking-widest text-emerald-800 uppercase -mt-0.5">ADT Sheet Microcredit Services</h3>
        <p className="text-[10px] text-slate-500 font-bold font-mono mt-1 italic">{titleSub}</p>
      </div>
      
      <div className="mt-3 md:mt-0 font-mono text-[10px] bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-0.5 text-right flex flex-col items-end shrink-0" id="print-meta-header">
        <div>
          <span className="text-slate-500 uppercase font-semibold">C. Officer:</span>{' '}
          <strong className="text-slate-900 uppercase font-extrabold">{filterType === 'all' ? 'All Personnel' : selectedOfficer}</strong>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-semibold">Group Panel:</span>{' '}
          <strong className="text-slate-900 uppercase font-extrabold">{filterType === 'all' ? 'All Communities' : selectedGroup}</strong>
        </div>
        <div className="flex items-center gap-1.5 pt-0.5 text-[9px] text-slate-700">
          <span>Date: <strong>{selectedDate}</strong></span>
          <span className="px-1 bg-slate-200 border border-slate-350 rounded uppercase text-[8px] font-bold">Day: {selectedDay}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-1 md:p-2 space-y-6 max-w-none w-full selection:bg-emerald-500 selection:text-white" id="adt-sheets-viewport">
      
      {/* Stylesheet injection strictly targeting media printers. This forces pagebreaks and pristine grids */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: landscape;
            margin-top: 4mm !important;
            margin-bottom: 4mm !important;
            margin-left: 2mm !important;
            margin-right: 2mm !important;
          }
          /* Hide app layout elements inside the frame with absolute zero residual margin/padding */
          html, body, #root, main, #awake-app-layout, #main-viewport-scroller {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            width: 100% !important;
          }
          #adt-sheets-viewport {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          #sidebar-container, #mobile-top-bar, #mobile-backdrop, #control-panel-settings, #printable-how-to-banner {
            display: none !important;
          }
          /* Print wrapper resets */
          #print-sheets-master-container {
            display: block !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          .custom-scrollbar, .overflow-x-auto {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 0 !important;
          }
          /* Grid force white formatting */
          .printable-pane {
            background-color: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 0 10mm 0 !important;
            page-break-after: always;
            break-after: page;
          }
          .printable-pane:last-child {
            page-break-after: avoid;
            break-after: avoid;
          }
          /* Force physical table lines on print rendering engines */
          table {
            border-collapse: collapse !important;
            width: 100% !important;
            font-size: 8.5px !important;
          }
          th, td {
            border: 1px solid #000000 !important;
            color: #000000 !important;
            padding: 3px 4px !important;
            font-family: inherit !important;
          }
          th {
            background-color: #f1f5f9 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}} />

      {/* Control Configuration Panel */}
      <section 
        id="control-panel-settings" 
        className="bg-slate-900 border border-slate-800 text-slate-150 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Title desk */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-5" id="control-panel-header">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 mb-1">
              <Printer className="h-5 w-5 font-bold" />
              <h2 className="font-sans font-extrabold text-lg text-white">ADT Transaction Sheets Generator</h2>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Configure, filter, and compile regional field spreadsheets for offline AWAKE microcredit services of TEKAN Peace Desk collections.
            </p>
          </div>

          <button
            onClick={handlePrintTrigger}
            className="mt-3 md:mt-0 bg-emerald-500 hover:bg-emerald-450 text-slate-950 font-sans font-extrabold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-500/10 cursor-pointer text-center"
            id="print-global-action-btn"
          >
            <Printer className="h-4 w-4" />
            <span>Generate & Print Sheets</span>
          </button>
        </div>

        {/* Configurations Fields Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="configs-grid">
          
          {/* Filter Type Selector */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Filter Mode</label>
            <select
              value={filterType}
              onChange={(e: any) => setFilterType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition cursor-pointer"
            >
              <option value="group">By Group Panel</option>
              <option value="officer">By Credit Officer</option>
              <option value="all">Unfiltered (All Customers)</option>
            </select>
          </div>

          {/* Group Choice (Conditional) */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
              Select Group
            </label>
            <select
              disabled={filterType === 'officer'}
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition ${
                filterType === 'officer' ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {state.groups.map(g => (
                <option key={g} value={g}>{g} Group</option>
              ))}
            </select>
          </div>

          {/* Credit Officer Choice */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
              Select Officer
            </label>
            <select
              disabled={filterType === 'group'}
              value={selectedOfficer}
              onChange={(e) => setSelectedOfficer(e.target.value)}
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition ${
                filterType === 'group' ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {state.creditOfficers.map(co => (
                <option key={co} value={co}>{co} Officer</option>
              ))}
            </select>
          </div>

          {/* Assembly Meeting Day selector */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Meeting Day</label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition cursor-pointer"
            >
              {WEEKDAYS.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>

          {/* Calendar print date */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Print Ledger Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition cursor-pointer"
            />
          </div>

          {/* Extra Blank rows spacing */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Emergency Extra Blank Rows</label>
            <input
              type="number"
              min="0"
              max="30"
              value={extraBlankRows}
              onChange={(e) => setExtraBlankRows(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
              title="Add empty blank cells for physical entry of non-registered walk-ins"
            />
          </div>

          {/* Prefill data or pure empty sheet toggle */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Prefill Customers & Balances</label>
            <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setPrefillLedgerData(true)}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${prefillLedgerData ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
              >
                Yes
              </button>
              <button
                onClick={() => setPrefillLedgerData(false)}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${!prefillLedgerData ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
              >
                Blank Template
              </button>
            </div>
          </div>

          {/* Display Preview Theme */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Preview Screen Theme</label>
            <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setPaperTheme('paper')}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${paperTheme === 'paper' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Paper (Light)
              </button>
              <button
                onClick={() => setPaperTheme('dark')}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${paperTheme === 'dark' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Console (Dark)
              </button>
            </div>
          </div>

        </div>

        {/* Tab Preview Selectors (Interactive app mode control, doesn't affect print) */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap gap-2 items-center justify-between" id="preview-tabbar">
          <div className="flex gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActivePreviewPage('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'all' ? 'bg-slate-800 text-emerald-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <span className="flex items-center gap-1.5">
                <Grid className="h-3.5 w-3.5" />
                All 3 Pages
              </span>
            </button>
            <button
              onClick={() => setActivePreviewPage('page1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'page1' ? 'bg-slate-800 text-emerald-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Page 1: Information
            </button>
            <button
              onClick={() => setActivePreviewPage('page2')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'page2' ? 'bg-slate-800 text-emerald-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Page 2: Weekly Payments
            </button>
            <button
              onClick={() => setActivePreviewPage('page3')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'page3' ? 'bg-slate-800 text-emerald-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Page 3: Withdrawals
            </button>
          </div>

          <div className="text-[10px] text-slate-500 font-mono italic">
            Ledger contains <strong>{filteredCustomers.length}</strong> filtered entries + <strong>{extraBlankRows}</strong> blank contingency rows.
          </div>
        </div>
      </section>

      {/* COMPILING WORKBOOK AREA FOR THE PRINTING */}
      <div 
        id="print-sheets-master-container" 
        className={`shadow-2xl rounded-3xl p-2.5 md:p-5 space-y-10 transition-all duration-300 ${
          paperTheme === 'paper' 
            ? 'bg-white text-slate-900 border border-slate-200' 
            : 'bg-slate-950 text-slate-100 border border-slate-800'
        }`}
      >
        
        {/* PAGE 1: INFORMATION DESK & DISBURSEMENTS FIELD SHEET */}
        {(activePreviewPage === 'all' || activePreviewPage === 'page1') && (
          <section className="printable-pane relative border-b last:border-b-0 border-dashed border-slate-300 pb-12" id="adt-page-1">
            <PrintableHeaderBlock titleSub="Page 1: Client Account Ledgers & Disbursements Sheet" />

            <div className="overflow-x-auto custom-scrollbar border border-slate-300 rounded-xl">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-900 border-b border-slate-300">
                    <th className="px-3 py-2.5 font-bold font-mono text-center border-r border-slate-200 w-px whitespace-nowrap">S/N</th>
                    <th className="px-3 py-2.5 font-bold font-mono border-r border-slate-200 w-px whitespace-nowrap">Customer ID</th>
                    <th className="px-3 py-2.5 font-bold border-r border-slate-200">Customer Name</th>
                    <th className="px-3 py-2.5 font-bold text-right border-r border-slate-200 w-px whitespace-nowrap">Savings Balance</th>
                    <th className="px-3 py-2.5 font-bold text-right border-r border-slate-200 w-px whitespace-nowrap">Loan Balance</th>
                    <th className="px-3 py-2.5 font-bold text-center border-r border-slate-200">Date Logged</th>
                    <th className="px-3 py-2.5 font-bold text-right border-r border-slate-200">Disbursement 1</th>
                    <th className="px-3 py-2.5 font-bold text-center border-r border-slate-200">Date</th>
                    <th className="px-3 py-2.5 font-bold text-right border-r border-slate-200">Disbursement 2</th>
                    <th className="px-3 py-2.5 font-bold text-center border-r border-slate-200">Date</th>
                    <th className="px-3 py-2.5 font-bold text-right">Disbursement 3</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: renderRowsCount }).map((_, index) => {
                    const cust = filteredCustomers[index];
                    const hasCust = !!cust && prefillLedgerData;

                    return (
                      <tr 
                        key={index}
                        className={`border-b border-slate-200 ${
                          hasCust ? 'hover:bg-slate-50/50' : 'bg-slate-50/20'
                        }`}
                      >
                        {/* Serial Number index */}
                        <td className="px-3 py-3 border-r border-slate-200 text-center font-mono font-medium text-slate-500 w-px whitespace-nowrap">
                          {String(index + 1).padStart(2, '0')}
                        </td>

                        {/* Customer ID */}
                        <td className="px-3 py-3 border-r border-slate-200 font-mono font-bold text-slate-900 w-px whitespace-nowrap">
                          {hasCust ? cust.id : '................'}
                        </td>

                        {/* Customer Name */}
                        <td className="px-3 py-3 border-r border-slate-200 font-medium text-slate-850">
                          {hasCust ? cust.name : '................................................'}
                        </td>

                        {/* Savings balance */}
                        <td className="px-3 py-3 border-r border-slate-200 text-right font-mono text-emerald-700 font-bold w-px whitespace-nowrap">
                          {hasCust ? formatNaira(cust.savingsBalance) : '................'}
                        </td>

                        {/* Loan balance */}
                        <td className="px-3 py-3 border-r border-slate-200 text-right font-mono text-slate-800 font-bold w-px whitespace-nowrap">
                          {hasCust ? formatNaira(cust.loanBalance) : '................'}
                        </td>

                        {/* Custom placeholder date column */}
                        <td className="px-3 py-3 border-r border-slate-200 text-center font-mono text-slate-400 text-[10px]">
                          {hasCust ? (cust.admissionDate || selectedDate) : '____/____/____'}
                        </td>

                        {/* Disbursement 1 */}
                        <td className="px-3 py-3 border-r border-slate-200 text-right font-mono font-bold text-slate-700">
                          {hasCust && cust.loanHistory && cust.loanHistory[0] 
                            ? formatNaira(cust.loanHistory[0].principal)
                            : '................'}
                        </td>
                        
                        {/* Disbursement 1 Date */}
                        <td className="px-3 py-3 border-r border-slate-200 text-center font-mono text-slate-400 text-[10px]">
                          {hasCust && cust.loanHistory && cust.loanHistory[0]
                            ? cust.loanHistory[0].disbursementDate
                            : '____/____/____'}
                        </td>

                        {/* Disbursement 2 */}
                        <td className="px-3 py-3 border-r border-slate-200 text-right font-mono font-bold text-slate-700">
                          {hasCust && cust.loanHistory && cust.loanHistory[1]
                            ? formatNaira(cust.loanHistory[1].principal)
                            : '................'}
                        </td>

                        {/* Disbursement 2 Date */}
                        <td className="px-3 py-3 border-r border-slate-200 text-center font-mono text-slate-400 text-[10px]">
                          {hasCust && cust.loanHistory && cust.loanHistory[1]
                            ? cust.loanHistory[1].disbursementDate
                            : '____/____/____'}
                        </td>

                        {/* Disbursement 3 */}
                        <td className="px-3 py-3 text-right font-mono font-bold text-slate-700">
                          {hasCust && cust.loanHistory && cust.loanHistory[2]
                            ? formatNaira(cust.loanHistory[2].principal)
                            : '................'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Signature Area page footer */}
            <PrintableSignatureBlock />
          </section>
        )}

        {/* PAGE 2: PAYMENTS JOURNAL RECORD LOG SHEET */}
        {(activePreviewPage === 'all' || activePreviewPage === 'page2') && (
          <section className="printable-pane relative border-b last:border-b-0 border-dashed border-slate-300 pb-12" id="adt-page-2">
            <PrintableHeaderBlock titleSub="Page 2: Weekly Microcredit Savings & Loan Payment Ledger Run" />

            <div className="overflow-x-auto custom-scrollbar border border-slate-300 rounded-xl">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  {/* Two Tier Headers Setup */}
                  <tr className="bg-slate-100 text-slate-900 border-b border-slate-300">
                    <th rowSpan={2} className="px-2 py-2.5 font-bold font-mono text-center border-r border-slate-300 w-px whitespace-nowrap">S/N</th>
                    <th rowSpan={2} className="px-2 py-2.5 font-bold font-mono border-r border-slate-300 w-px whitespace-nowrap">Customer ID</th>
                    <th rowSpan={2} className="px-2 py-2.5 font-bold border-r border-slate-300 w-28 min-w-[110px]">Customer Name</th>
                    
                    <th colSpan={2} className="px-2 py-1 font-bold text-center border-r border-slate-300 bg-emerald-50 w-[100px] min-w-[100px]">Week 1</th>
                    <th colSpan={2} className="px-2 py-1 font-bold text-center border-r border-slate-300 bg-sky-50 w-[100px] min-w-[100px]">Week 2</th>
                    <th colSpan={2} className="px-2 py-1 font-bold text-center border-r border-slate-300 bg-indigo-50 w-[100px] min-w-[100px]">Week 3</th>
                    <th colSpan={2} className="px-2 py-1 font-bold text-center border-r border-slate-300 bg-amber-50 w-[100px] min-w-[100px]">Week 4</th>
                    <th colSpan={2} className="px-2 py-1 font-bold text-center bg-teal-50 w-[100px] min-w-[100px]">Week 5</th>
                  </tr>
                  <tr className="bg-slate-50 text-slate-800 border-b border-slate-300 text-[10px]">
                    {/* W1 */}
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-emerald-800" style={{ width: '50px', minWidth: '50px' }}>Savings</th>
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-slate-700" style={{ width: '50px', minWidth: '50px' }}>Loan</th>
                    {/* W2 */}
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-sky-800" style={{ width: '50px', minWidth: '50px' }}>Savings</th>
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-slate-700" style={{ width: '50px', minWidth: '50px' }}>Loan</th>
                    {/* W3 */}
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-indigo-800" style={{ width: '50px', minWidth: '50px' }}>Savings</th>
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-slate-700" style={{ width: '50px', minWidth: '50px' }}>Loan</th>
                    {/* W4 */}
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-amber-800" style={{ width: '50px', minWidth: '50px' }}>Savings</th>
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-slate-700" style={{ width: '50px', minWidth: '50px' }}>Loan</th>
                    {/* W5 */}
                    <th className="px-1 py-1 text-center font-semibold border-r border-slate-300 text-teal-800" style={{ width: '50px', minWidth: '50px' }}>Savings</th>
                    <th className="px-1 py-1 text-center font-semibold text-slate-705" style={{ width: '50px', minWidth: '50px' }}>Loan</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: renderRowsCount }).map((_, index) => {
                    const cust = filteredCustomers[index];
                    const hasCust = !!cust && prefillLedgerData;

                    return (
                      <tr key={index} className="border-b border-slate-200">
                        {/* Serial Number index */}
                        <td className="px-3 py-3 border-r border-slate-300 text-center font-mono text-slate-500 font-medium w-px whitespace-nowrap">
                          {String(index + 1).padStart(2, '0')}
                        </td>

                        {/* Customer ID */}
                        <td className="px-3 py-3 border-r border-slate-300 font-mono font-bold text-slate-900 w-px whitespace-nowrap">
                          {hasCust ? cust.id : '................'}
                        </td>

                        {/* Customer Name */}
                        <td className="px-2 py-2.5 border-r border-slate-300 font-medium text-slate-850 truncate max-w-[114px]" title={hasCust ? cust.name : ''}>
                          {hasCust ? cust.name : '....................................'}
                        </td>

                        {/* W1 Savings / Loan fillins */}
                        <td className="px-2 py-3 border-r border-slate-200/65 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                        <td className="px-2 py-3 border-r border-slate-300 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>

                        {/* W2 Savings / Loan fillins */}
                        <td className="px-2 py-3 border-r border-slate-200/65 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                        <td className="px-2 py-3 border-r border-slate-300 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>

                        {/* W3 Savings / Loan fillins */}
                        <td className="px-2 py-3 border-r border-slate-200/65 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                        <td className="px-2 py-3 border-r border-slate-300 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>

                        {/* W4 Savings / Loan fillins */}
                        <td className="px-2 py-3 border-r border-slate-200/65 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                        <td className="px-2 py-3 border-r border-slate-300 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>

                        {/* W5 Savings / Loan fillins */}
                        <td className="px-2 py-3 border-r border-slate-200/65 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                        <td className="px-2 py-3 text-center font-mono text-slate-400">
                          &nbsp;
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Signature Area page footer */}
            <PrintableSignatureBlock />
          </section>
        )}

        {/* PAGE 3: SAVINGS WITHDRAWALS / REFUNDS & LOAN ADJUSTMENTS LOG */}
        {(activePreviewPage === 'all' || activePreviewPage === 'page3') && (
          <section className="printable-pane relative" id="adt-page-3">
            <PrintableHeaderBlock titleSub="Page 3: Savings Withdrawal, Refund & Loan Adjustments Audit Ledger" />

            <div className="overflow-x-auto custom-scrollbar border border-slate-300 rounded-xl">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 text-slate-900 border-b border-slate-350">
                    <th className="px-3 py-3.5 font-bold font-mono text-center border-r border-slate-250 w-px whitespace-nowrap">S/N</th>
                    <th className="px-3 py-3.5 font-bold font-mono border-r border-slate-250 w-px whitespace-nowrap">Customer ID</th>
                    <th className="px-3 py-3.5 font-bold border-r border-slate-250 w-44">Customer Name</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-rose-50/50 text-rose-900">Date (W'drawal)</th>
                    <th className="px-3 py-3.5 font-bold text-right border-r border-slate-250 bg-rose-50/50 text-rose-900">Savings Withdrawal Amount</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-emerald-50/50 text-emerald-900">Date (Refund)</th>
                    <th className="px-3 py-3.5 font-bold text-right border-r border-slate-250 bg-emerald-50/50 text-emerald-900">Savings Refund Amount</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-amber-50/30 text-amber-900">Date (Adjust)</th>
                    <th className="px-3 py-3.5 font-bold text-right text-amber-900">Loan Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: renderRowsCount }).map((_, index) => {
                    const cust = filteredCustomers[index];
                    const hasCust = !!cust && prefillLedgerData;

                    return (
                      <tr key={index} className="border-b border-slate-200">
                        {/* Serial Number index */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-center font-mono text-slate-500 font-medium w-px whitespace-nowrap">
                          {String(index + 1).padStart(2, '0')}
                        </td>

                        {/* Customer ID */}
                        <td className="px-3 py-3.5 border-r border-slate-250 font-mono font-bold text-slate-900 w-px whitespace-nowrap">
                          {hasCust ? cust.id : '................'}
                        </td>

                        {/* Customer Name */}
                        <td className="px-3 py-3.5 border-r border-slate-250 font-medium text-slate-850">
                          {hasCust ? cust.name : '........................................'}
                        </td>

                        {/* Date (Withdrawal) Placeholder */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-center font-mono text-slate-400">
                          ____/____/____
                        </td>
                        {/* Savings Withdrawal Fillin */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-right font-mono text-slate-400">
                          ₦ ________________
                        </td>

                        {/* Date (Refund) Placeholder */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-center font-mono text-slate-400">
                          ____/____/____
                        </td>
                        {/* Savings Refund Fillin */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-right font-mono text-slate-400">
                          ₦ ________________
                        </td>

                        {/* Date (Adjustment) Placeholder */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-center font-mono text-slate-400">
                          ____/____/____
                        </td>
                        {/* Loan Adjustment Fillin */}
                        <td className="px-3 py-3.5 text-right font-mono text-slate-400">
                          ₦ ________________
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Signature Area page footer */}
            <PrintableSignatureBlock />
          </section>
        )}

      </div>

      {/* Information Tip block for field personnel onboarding */}
      <section className="bg-emerald-950/20 text-emerald-350 border border-emerald-800/20 rounded-2xl p-4 flex gap-3 text-xs justify-between" id="printable-how-to-banner">
        <div className="flex gap-2.5">
          <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-sans font-bold text-emerald-200">Nigeria Field Accounting Instructions</h4>
            <p className="mt-1 leading-relaxed text-emerald-400/90 font-medium">
              Daily collections are made physically in Regional Field Groups. Always print sheets in **Landscape orientation** for the best structural alignment of columns. These forms have standard forced page breaks inside the browser, producing exactly three separate pages corresponding to disbursements, active weeks, and adjustments.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
