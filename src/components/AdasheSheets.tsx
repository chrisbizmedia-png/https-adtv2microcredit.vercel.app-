import React, { useState } from 'react';
import { useAppState } from '../state';
import { 
  Printer, 
  CheckCircle, 
  Grid,
  TrendingDown,
  Coins,
  Download
} from 'lucide-react';

export default function AdasheSheets() {
  const { state } = useAppState();

  // Active view mode in app: 'all' | 'page1' | 'page2'
  const [activePreviewPage, setActivePreviewPage] = useState<'all' | 'page1' | 'page2'>('all');
  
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

  // Filter customers matching active inputs (only those with active Adashe balance)
  const filteredCustomers = state.customers.filter(customer => {
    if (filterType === 'group' && customer.group !== selectedGroup) return false;
    if (filterType === 'officer' && customer.creditOfficer !== selectedOfficer) return false;
    // Only customers with an Adashe balance
    return customer.adasheBalance > 0;
  });

  // Calculate grid row items (including supplementary blank rows for emergency off-grid clients)
  const renderRowsCount = filteredCustomers.length + extraBlankRows;

  // Perform native print routine triggers
  const handlePrintTrigger = () => {
    window.print();
  };

  // Export filtered Adashe sheet data to a pristine CSV spreadsheet format
  const handleExportCSV = () => {
    // Generate headers matching the sheet structure
    const headers = [
      'S/N',
      'Customer ID',
      'Customer Name',
      'Group Panel',
      'Credit Officer',
      'Adashe Balance (NGN)',
      ...Array.from({ length: 15 }, (_, i) => `Week ${i + 1} Contribution`),
      'Withdrawal Date',
      'Adashe Withdrawal Amount (NGN)',
      'Refund Date',
      'Adashe Refund Amount (NGN)',
      'Adjustment Date',
      'Loan/Adashe Adjustment (NGN)'
    ];

    const csvRows = [headers.join(',')];

    // Build values matrix
    for (let index = 0; index < renderRowsCount; index++) {
      const cust = filteredCustomers[index];
      const hasCust = !!cust && prefillLedgerData;

      const sn = String(index + 1);
      const custId = hasCust ? cust.id : '';
      const custName = hasCust ? cust.name : '';
      const groupPanel = hasCust ? cust.group : (filterType === 'group' ? selectedGroup : '');
      const officer = hasCust ? cust.creditOfficer : (filterType === 'officer' ? selectedOfficer : '');
      const adasheBal = hasCust ? String(cust.adasheBalance || 0) : '0';

      // Week 1 to 15 columns left blank/empty for physically ticking / harvesting contributions
      const weeks = Array.from({ length: 15 }, () => '');

      // Adjustments, withdrawals and refunds metadata
      const wDate = '';
      const wAmt = '';
      const rDate = '';
      const rAmt = '';
      const adjDate = '';
      const adjAmt = '';

      // Clean cells value safely wrapper
      const cleanCell = (val: string) => {
        const escaped = val.replace(/"/g, '""');
        return `"${escaped}"`;
      };

      const row = [
        cleanCell(sn),
        cleanCell(custId),
        cleanCell(custName),
        cleanCell(groupPanel),
        cleanCell(officer),
        cleanCell(adasheBal),
        ...weeks.map(cleanCell),
        cleanCell(wDate),
        cleanCell(wAmt),
        cleanCell(rDate),
        cleanCell(rAmt),
        cleanCell(adjDate),
        cleanCell(adjAmt)
      ];

      csvRows.push(row.join(','));
    }

    // Export raw blob file triggers download mechanism
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const groupName = filterType === 'group' ? selectedGroup.replace(/\s+/g, '_') : (filterType === 'all' ? 'All_Groups' : 'Group');
    const officerName = filterType === 'officer' ? selectedOfficer.replace(/\s+/g, '_') : 'Officer';
    const fileName = `Adashe_Ledger_${groupName}_${officerName}_${selectedDate}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
        <h3 className="text-xs font-mono font-bold tracking-widest text-[rgb(124,45,18)] uppercase -mt-0.5">Adashe Sheet Microcredit Services</h3>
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
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto selection:bg-amber-500 selection:text-white" id="adashe-sheets-viewport">
      
      {/* Stylesheet injection strictly targeting media printers. This forces pagebreaks and pristine grids */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Hide app layout elements inside the frame */
          main, body, #awake-app-layout, #main-viewport-scroller {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
          }
          #sidebar-container, #mobile-top-bar, #mobile-backdrop, #control-panel-settings {
            display: none !important;
          }
          /* Print wrapper resets */
          #print-sheets-master-container {
            display: block !important;
            width: 100% !important;
          }
          .custom-scrollbar {
            overflow: visible !important;
          }
          /* Grid force white formatting */
          .printable-pane {
            background-color: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 0 20mm 0 !important;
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
            font-size: 9px !important;
          }
          th, td {
            border: 1px solid #000000 !important;
            color: #000000 !important;
            padding: 4px 6px !important;
            font-family: inherit !important;
          }
          th {
            background-color: #f8fafc !important;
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
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Title desk */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-5" id="control-panel-header">
          <div>
            <div className="flex items-center space-x-2 text-amber-500 mb-1">
              <Coins className="h-5 w-5 font-bold text-amber-400" />
              <h2 className="font-sans font-extrabold text-lg text-white">Adashe Thrift Sheets Generator</h2>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Configure, filter, and compile daily or weekly thrift ledger templates for offline Adashe collections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 mt-3 md:mt-0 print:hidden" id="control-panel-actions">
            <button
              onClick={handleExportCSV}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 font-sans font-extrabold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 border border-slate-700 hover:border-amber-500/30 cursor-pointer text-center"
              id="export-csv-action-btn"
              title="Download ledger records as a CSV Excel sheet"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handlePrintTrigger}
              className="bg-amber-500 hover:bg-amber-450 text-slate-950 font-sans font-extrabold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer text-center"
              id="print-global-action-btn"
            >
              <Printer className="h-4 w-4" />
              <span>Generate & Print Adashe</span>
            </button>
          </div>
        </div>

        {/* Configurations Fields Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="configs-grid">
          
          {/* Filter Type Selector */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Filter Mode</label>
            <select
              value={filterType}
              onChange={(e: any) => setFilterType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition cursor-pointer"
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
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition ${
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
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition ${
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition cursor-pointer"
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition cursor-pointer"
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-amber-500 transition"
              title="Add empty blank cells for physical entry of non-registered walk-ins"
            />
          </div>

          {/* Prefill data or pure empty sheet toggle */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Prefill Customers & Balances</label>
            <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setPrefillLedgerData(true)}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${prefillLedgerData ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
              >
                Yes
              </button>
              <button
                onClick={() => setPrefillLedgerData(false)}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${!prefillLedgerData ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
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
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${paperTheme === 'paper' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
              >
                Paper (Light)
              </button>
              <button
                onClick={() => setPaperTheme('dark')}
                className={`flex-1 py-1 px-3 text-[10px] font-bold rounded-lg transition ${paperTheme === 'dark' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}
              >
                Console (Dark)
              </button>
            </div>
          </div>

        </div>

        {/* Tab Preview Selectors */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap gap-2 items-center justify-between" id="preview-tabbar">
          <div className="flex gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActivePreviewPage('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'all' ? 'bg-slate-800 text-amber-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <span className="flex items-center gap-1.5">
                <Grid className="h-3.5 w-3.5" />
                All 2 Pages
              </span>
            </button>
            <button
              onClick={() => setActivePreviewPage('page1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'page1' ? 'bg-slate-800 text-amber-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Page 1: 15-Week payments
            </button>
            <button
              onClick={() => setActivePreviewPage('page2')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activePreviewPage === 'page2' ? 'bg-slate-800 text-amber-400 shadow-inner' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Page 2: Withdrawals & Refunds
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
        className={`shadow-2xl rounded-3xl p-4 md:p-8 space-y-10 transition-all duration-300 relative ${
          paperTheme === 'paper' 
            ? 'bg-amber-50/20 text-slate-900 border border-slate-200' 
            : 'bg-slate-950 text-slate-100 border border-slate-850'
        }`}
      >
        {/* Decorative spine simulation for "book/binder" visual style (hidden on print) */}
        <div className="absolute left-6 top-0 bottom-0 w-2 bg-slate-300/40 border-r border-l border-slate-400/30 rounded-full blur-[0.5px] pointer-events-none hidden md:block print:hidden" title="Workbook Binder Spine" />

        {/* PAGE 1: 15-WEEK ADASHE CONTRIBUTIONS JOURNAL RECORD SHEET */}
        {(activePreviewPage === 'all' || activePreviewPage === 'page1') && (
          <section className="printable-pane relative border-b last:border-b-0 border-dashed border-slate-300 pb-12 pl-0 md:pl-8" id="adashe-page-1">
            <PrintableHeaderBlock titleSub="Page 1: 15-Week Weekly Adashe Thrift Contributions Ledger" />

            <div className="overflow-x-auto custom-scrollbar border border-slate-300 rounded-xl shadow-sm bg-white text-slate-900">
              <table className="w-full text-left font-sans text-xs border-collapse min-w-[1100px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border-b border-slate-300 text-[10px] font-mono uppercase tracking-wider">
                    <th className="px-2 py-3 font-bold text-center border-r border-slate-300 w-px whitespace-nowrap">S/N</th>
                    <th className="px-2 py-3 font-bold border-r border-slate-300 w-px whitespace-nowrap">Customer ID</th>
                    <th className="px-3 py-3 font-bold border-r border-slate-300">Customer Name</th>
                    <th className="px-3 py-3 font-bold text-right border-r border-slate-300 text-amber-900 bg-amber-50/30 w-px whitespace-nowrap">Adashe Bal</th>
                    {Array.from({ length: 15 }).map((_, i) => (
                      <th key={i} className="px-1 py-3 font-bold text-center border-r last:border-r-0 border-slate-300 w-12 bg-slate-50 text-slate-700">
                        W{i + 1}
                      </th>
                    ))}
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
                        <td className="px-2 py-2.5 border-r border-slate-300 text-center font-mono text-slate-500 font-medium w-px whitespace-nowrap">
                          {String(index + 1).padStart(2, '0')}
                        </td>

                        {/* Customer ID */}
                        <td className="px-2 py-2.5 border-r border-slate-300 font-mono font-bold text-slate-900 w-px whitespace-nowrap">
                          {hasCust ? cust.id : '................'}
                        </td>

                        {/* Customer Name */}
                        <td className="px-3 py-2.5 border-r border-slate-300 font-medium text-slate-850 truncate max-w-[150px]">
                          {hasCust ? cust.name : '........................................'}
                        </td>

                        {/* Adashe Balance */}
                        <td className="px-3 py-2.5 border-r border-slate-300 text-right font-mono font-bold text-amber-700 bg-amber-50/10 w-px whitespace-nowrap">
                          {hasCust ? formatNaira(cust.adasheBalance || 0) : '................'}
                        </td>

                        {/* 15 Weeks Adashe contribution ticks */}
                        {Array.from({ length: 15 }).map((_, i) => (
                          <td key={i} className="px-1 py-2.5 border-r last:border-r-0 border-slate-200 text-center font-mono text-slate-400 bg-white">
                            &nbsp;
                          </td>
                        ))}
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

        {/* PAGE 2: ADASHE WITHDRAWALS / REFUNDS & LOAN ADJUSTMENTS LOG */}
        {(activePreviewPage === 'all' || activePreviewPage === 'page2') && (
          <section className="printable-pane relative pl-0 md:pl-8" id="adashe-page-2">
            <PrintableHeaderBlock titleSub="Page 2: Adashe Withdrawal/ Refund and Adjustments Audit Ledger" />

            <div className="overflow-x-auto custom-scrollbar border border-slate-300 rounded-xl shadow-sm bg-white text-slate-900">
              <table className="w-full text-left font-sans text-xs border-collapse min-w-[900px]">
                <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-350 font-mono text-[10px] uppercase tracking-wider">
                    <th className="px-3 py-3.5 font-bold border-r border-slate-250 text-center w-px whitespace-nowrap">S/N</th>
                    <th className="px-3 py-3.5 font-bold border-r border-slate-250 w-px whitespace-nowrap">Customer ID</th>
                    <th className="px-3 py-3.5 font-bold border-r border-slate-250 w-44">Customer Name</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-rose-50/50 text-rose-900">Date (W'drawal)</th>
                    <th className="px-3 py-3.5 font-bold text-right border-r border-slate-250 bg-rose-50/50 text-rose-900">Adashe Withdrawal Amount</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-emerald-50/50 text-emerald-900">Date (Refund)</th>
                    <th className="px-3 py-3.5 font-bold text-right border-r border-slate-250 bg-emerald-50/50 text-emerald-900">Adashe Refund Amount</th>
                    
                    <th className="px-3 py-3.5 font-bold text-center border-r border-slate-250 bg-amber-50/30 text-amber-900">Date (Adjust)</th>
                    <th className="px-3 py-3.5 font-bold text-right text-amber-900 font-semibold">Loan/Adashe Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: renderRowsCount }).map((_, index) => {
                    const cust = filteredCustomers[index];
                    const hasCust = !!cust && prefillLedgerData;

                    return (
                      <tr key={index} className="border-b border-slate-200 hover:bg-slate-50/50">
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
                        {/* Adashe Withdrawal Fillin */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-right font-mono text-slate-400">
                          ₦ ________________
                        </td>

                        {/* Date (Refund) Placeholder */}
                        <td className="px-3 py-3.5 border-r border-slate-250 text-center font-mono text-slate-400">
                          ____/____/____
                        </td>
                        {/* Adashe Refund Fillin */}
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
      <section className="bg-amber-950/20 text-amber-300 border border-amber-800/20 rounded-2xl p-4 flex gap-3 text-xs justify-between" id="printable-how-to-banner">
        <div className="flex gap-2.5">
          <CheckCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-sans font-bold text-amber-200">Nigeria Adashe Field Accounting Instructions</h4>
            <p className="mt-1 leading-relaxed text-amber-400/90 font-medium">
              Daily or weekly thrift entries are harvested directly by Credit Officers in designated regional hubs. Always print sheets in **Landscape orientation** to secure perfect horizontal spacing. These premium forms have standard forced page breaks inside your web printer, producing exactly 2 separate pages: Contributions Weeks 1-15, and Withdrawals/Audit history.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
