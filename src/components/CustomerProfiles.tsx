import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../state';
import { generateAvatarSvg } from '../initialData';
import { motion, AnimatePresence } from 'motion/react';
import { safeParseInt, safeParseFloat } from '../lib/safeParser';
import { getLoanAgingStatus, getCustomerAgingStatus } from '../lib/loanUtils';
import { 
  Users2, 
  MapPin, 
  UserSquare, 
  PhoneCall, 
  ShieldCheck, 
  HeartHandshake, 
  Search, 
  PiggyBank, 
  Layers, 
  Coins, 
  Activity, 
  Clock,
  Printer,
  Edit3,
  UserCog,
  Check,
  X,
  CreditCard,
  Sparkles,
  Info,
  CheckCircle2,
  AlertCircle,
  Calendar
} from 'lucide-react';

export default function CustomerProfiles() {
  const { state, updateCustomerProfile } = useAppState();

  const [activeGroup, setActiveGroup] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');
  
  // High-fidelity active tab for edit modal: "identity" | "social" | "finance"
  const [activeFormTab, setActiveFormTab] = useState<'identity' | 'social' | 'finance'>('identity');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Groups tab
  const groupsList = useMemo(() => ['All', ...state.groups], [state.groups]);

  // Combined filters of customers
  const filteredCustomers = useMemo(() => {
    return state.customers.filter(c => {
      const matchGrp = activeGroup === 'All' || c.group === activeGroup;
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.includes(searchQuery);
      return matchGrp && matchSearch;
    });
  }, [state.customers, activeGroup, searchQuery]);

  // Find currently selected customer
  const currentCustomer = useMemo(() => {
    if (selectedCustomerId) {
      return state.customers.find(c => c.id === selectedCustomerId) || null;
    }
    return filteredCustomers[0] || null;
  }, [state.customers, selectedCustomerId, filteredCustomers]);

  // Selected customer transactions ledger
  const customerLedger = useMemo(() => {
    if (!currentCustomer) return [];
    return state.transactions.filter(t => t.customerId === currentCustomer.id);
  }, [state.transactions, currentCustomer]);

  // Top summary widgets calculated for selected/filtered list
  const metricsSummary = useMemo(() => {
    const list = filteredCustomers;
    const total = list.length;
    const totalLoans = list.reduce((sum, c) => sum + (c.loanBalance || 0), 0);
    const totalSavings = list.reduce((sum, c) => sum + (c.savingsBalance || 0), 0);
    const avgCycle = total ? (list.reduce((sum, c) => sum + (c.loanCycle || 0), 0) / total).toFixed(1) : '0';
    return { total, totalLoans, totalSavings, avgCycle };
  }, [filteredCustomers]);

  // Modal editing form state binding (tied to current Customer)
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editGroup, setEditGroup] = useState('');
  const [editMeetingDay, setEditMeetingDay] = useState('');
  const [editOfficer, setEditOfficer] = useState('');
  const [editAdmissionDate, setEditAdmissionDate] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [editLoanCycle, setEditLoanCycle] = useState<number>(0);
  const [editLoansCollected, setEditLoansCollected] = useState<number>(0);
  const [editFormFeePaid, setEditFormFeePaid] = useState<boolean>(false);
  const [editLoanBalance, setEditLoanBalance] = useState<number>(0);
  const [editSavingsBalance, setEditSavingsBalance] = useState<number>(0);
  const [editAdasheBalance, setEditAdasheBalance] = useState<number>(0);
  const [editSavingsGoal, setEditSavingsGoal] = useState<number>(0);
  const [editAdasheGoal, setEditAdasheGoal] = useState<number>(0);
  const [simPeriod, setSimPeriod] = useState<number>(8);

  const [editGuarantorName, setEditGuarantorName] = useState('');
  const [editGuarantorPhone, setEditGuarantorPhone] = useState('');
  const [editGuarantorRelation, setEditGuarantorRelation] = useState('');
  const [editGuarantorAddress, setEditGuarantorAddress] = useState('');

  const [editNokName, setEditNokName] = useState('');
  const [editNokPhone, setEditNokPhone] = useState('');
  const [editNokRelation, setEditNokRelation] = useState('');

  const currentCustomerId = currentCustomer?.id || '';

  // Synchronize editing variables whenever active user selection resolves
  useEffect(() => {
    if (currentCustomer) {
      setEditName(currentCustomer.name);
      setEditPhone(currentCustomer.phone || '');
      setEditAddress(currentCustomer.address || '');
      setEditGroup(currentCustomer.group);
      setEditMeetingDay(currentCustomer.meetingDay || 'Monday');
      setEditOfficer(currentCustomer.creditOfficer);
      setEditAdmissionDate(currentCustomer.admissionDate);
      setEditPhotoUrl(currentCustomer.photoUrl);
      setEditLoanCycle(currentCustomer.loanCycle || 0);
      setEditLoansCollected(currentCustomer.totalLoansCollected || 0);
      setEditFormFeePaid(!!currentCustomer.loanFormFeePaid);
      setEditLoanBalance(currentCustomer.loanBalance || 0);
      setEditSavingsBalance(currentCustomer.savingsBalance || 0);
      setEditAdasheBalance(currentCustomer.adasheBalance || 0);
      setEditSavingsGoal(currentCustomer.savingsGoal || 0);
      setEditAdasheGoal(currentCustomer.adasheGoal || 0);

      setEditGuarantorName(currentCustomer.guarantor?.name || '');
      setEditGuarantorPhone(currentCustomer.guarantor?.phone || '');
      setEditGuarantorRelation(currentCustomer.guarantor?.relationship || '');
      setEditGuarantorAddress(currentCustomer.guarantor?.address || '');

      setEditNokName(currentCustomer.nextOfKin?.name || '');
      setEditNokPhone(currentCustomer.nextOfKin?.phone || '');
      setEditNokRelation(currentCustomer.nextOfKin?.relationship || '');
    }
  }, [currentCustomerId]);

  // Autohide toast triggers
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle saving customer edits
  const handleSaveProfile = () => {
    if (!currentCustomer) return;
    const trimmedName = editName.trim();
    if (!trimmedName || trimmedName.length < 3) {
      setToast({ message: 'Owner name must be at least 3 characters.', type: 'error' });
      return;
    }

    try {
      updateCustomerProfile(currentCustomer.id, {
        name: trimmedName,
        phone: editPhone.trim(),
        address: editAddress.trim(),
        group: editGroup,
        meetingDay: editMeetingDay,
        creditOfficer: editOfficer,
        admissionDate: editAdmissionDate,
        photoUrl: editPhotoUrl,
        loanCycle: safeParseInt(editLoanCycle),
        totalLoansCollected: safeParseInt(editLoansCollected),
        loanFormFeePaid: editFormFeePaid,
        loanBalance: safeParseFloat(editLoanBalance),
        savingsBalance: safeParseFloat(editSavingsBalance),
        adasheBalance: safeParseFloat(editAdasheBalance),
        savingsGoal: safeParseFloat(editSavingsGoal),
        adasheGoal: safeParseFloat(editAdasheGoal),
        guarantor: {
          name: editGuarantorName.trim(),
          phone: editGuarantorPhone.trim(),
          relationship: editGuarantorRelation.trim(),
          address: editGuarantorAddress.trim()
        },
        nextOfKin: {
          name: editNokName.trim(),
          phone: editNokPhone.trim(),
          relationship: editNokRelation.trim()
        }
      });

      setToast({ message: `Success! ${trimmedName}'s credentials updated.`, type: 'success' });
      setIsEditing(false);
    } catch (e: any) {
      setToast({ message: e.message || 'Error saving changes.', type: 'error' });
    }
  };

  // Preset customizable background colors for the SVG Avatar generator
  const avatarPresets = [
    { name: 'Slate Gray', hex: '#2f3542' },
    { name: 'Steel Wood', hex: '#57606f' },
    { name: 'Warm Red', hex: '#ff6b81' },
    { name: 'Pure Amber', hex: '#ffa502' },
    { name: 'Sky Electric', hex: '#1e90ff' },
    { name: 'Teal Forest', hex: '#17b978' },
    { name: 'Deep Indigo', hex: '#3f72af' },
    { name: 'Brick Sienna', hex: '#a64b2a' }
  ];

  const handleApplyPresetColor = (hex: string) => {
    if (currentCustomer) {
      const generated = generateAvatarSvg(currentCustomer.id, hex);
      setEditPhotoUrl(generated);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-slate-50/50 min-h-screen" id="profiles-tab-view">
      
      {/* Toast Feedback notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-[9999] p-4 rounded-xl shadow-lg border text-xs font-mono font-bold flex items-center gap-2.5 ${
              toast.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-600 animate-bounce" /> : <AlertCircle className="h-4 w-4 text-rose-600" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6" id="profiles-header-row">
        <div>
          <h2 className="font-sans font-bold text-2xl tracking-tight text-slate-900 flex items-center gap-2">
            <Users2 className="h-7 w-7 text-emerald-600" />
            AWAKE Customer Registry
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Dossier database for monitoring credit officer assignments, client guarantees, and lifecycle status.
          </p>
        </div>

        {/* Search Input widget */}
        <div className="relative w-full md:w-80 shrink-0">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4 text-slate-400" />
          </span>
          <input
            id="profile-search-input"
            type="text"
            placeholder="Search merchants or ID codes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Dynamic Summary Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="profiles-summary-bento">
        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none">Selected Roster</p>
            <p className="text-2xl font-black font-sans text-slate-900">{metricsSummary.total} Members</p>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-lg">
            <Users2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none">Combined Savings Valuation</p>
            <p className="text-2xl font-black font-mono text-emerald-800">₦{metricsSummary.totalSavings.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg">
            <PiggyBank className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none">Outstanding Loan Asset</p>
            <p className="text-2xl font-black font-mono text-rose-600">₦{metricsSummary.totalLoans.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-700 rounded-lg">
            <Coins className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none">Average Loan Cycle</p>
            <p className="text-2xl font-black font-mono text-amber-700">Cycle {metricsSummary.avgCycle}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-700 rounded-lg">
            <Activity className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Dynamic Group Tabs bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200/60 pb-2 overflow-x-auto" id="profiles-groups-tabs">
        {groupsList.map(grp => (
          <button
            key={grp}
            id={`profile-group-${grp}`}
            onClick={() => {
              setActiveGroup(grp);
              setSelectedCustomerId('');
            }}
            className={`px-3.5 py-1.5 text-xs font-bold font-sans rounded-lg transition-all ${
              activeGroup === grp
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800 border border-slate-100'
            }`}
          >
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Users2 className="h-3 w-3" />
              {grp} {grp !== 'All' ? 'Group' : ''}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile Tab Toggle Bar */}
      <div className="flex lg:hidden bg-slate-200/60 p-1 rounded-xl border border-slate-300/40 text-xs shrink-0 font-mono" id="profiles-mobile-toggle">
        <button
          onClick={() => setMobileView('list')}
          className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
            mobileView === 'list'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Roster Index ({filteredCustomers.length})
        </button>
        <button
          onClick={() => setMobileView('detail')}
          disabled={!selectedCustomerId}
          className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
            mobileView === 'detail'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-800 disabled:opacity-40'
          }`}
        >
          Profile Details {currentCustomer ? `(#${currentCustomer.id})` : ''}
        </button>
      </div>

      {/* Roster split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="profiles-split-directory">
        
        {/* Left Side: Directory Scroller */}
        <div className={`lg:col-span-5 bg-white rounded-2xl border border-slate-200/60 shadow-sm h-[70vh] flex flex-col overflow-hidden ${mobileView === 'detail' ? 'hidden lg:flex' : 'flex'}`} id="profiles-list-box">
          <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center text-[10px] font-mono uppercase text-slate-400 tracking-wider">
            <span>Roster Index</span>
            <span>Total: {filteredCustomers.length} clients</span>
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100" id="profiles-list-scroller">
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map(client => {
                const isSelected = currentCustomer && currentCustomer.id === client.id;
                const aging = client.loanBalance > 0 ? getCustomerAgingStatus(client) : { status: 'No Active Loan' as const };
                let statusBadgeStyle = 'bg-slate-100 text-slate-500 border-slate-250';
                let statusText = 'Registered';

                if (client.loanBalance > 0) {
                  if (aging.status === 'Current') {
                    statusBadgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200/80 font-bold';
                  } else if (aging.status === 'Sub-standard') {
                    statusBadgeStyle = 'bg-amber-50 text-amber-700 border-amber-200/80 font-bold';
                  } else if (aging.status === 'Doubtful') {
                    statusBadgeStyle = 'bg-orange-50 text-orange-850 border-orange-200/80 font-bold';
                  } else if (aging.status === 'Bad Debt') {
                    statusBadgeStyle = 'bg-rose-50 text-rose-700 border-rose-200 font-bold';
                  }
                  statusText = `${aging.status}: ₦${(client.loanBalance).toLocaleString()}`;
                } else if (client.savingsBalance > 0) {
                  statusBadgeStyle = 'bg-sky-50 text-sky-700 border-sky-100';
                  statusText = 'Depositor';
                }

                return (
                  <div
                    key={client.id}
                    id={`profile-row-item-${client.id}`}
                    onClick={() => {
                      setSelectedCustomerId(client.id);
                      setMobileView('detail');
                    }}
                    className={`p-3.5 flex items-center justify-between cursor-pointer transition-all border-l-4 ${
                      isSelected 
                        ? 'bg-slate-50/80 border-emerald-600' 
                        : 'border-transparent hover:bg-slate-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar preview */}
                      <img 
                        src={client.photoUrl} 
                        alt={client.name} 
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200/80 object-cover shrink-0"
                      />
                      <div className="min-w-0 leading-tight">
                        <p className={`text-xs font-bold ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                          {client.name}
                        </p>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                          #{client.id} • {client.group} • CO: {client.creditOfficer}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${statusBadgeStyle}`}>
                        {statusText}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-20 text-center font-mono text-slate-400 text-xs">
                No active clients correlate.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Details View with full Edit action */}
        <div className={`lg:col-span-7 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col h-[70vh] ${mobileView === 'list' ? 'hidden lg:flex' : 'flex'}`} id="profiles-detail-card">
          {currentCustomer ? (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6" id={`customer-card-${currentCustomer.id}`}>
              
              {/* Back button on mobile */}
              <button
                onClick={() => setMobileView('list')}
                className="lg:hidden flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-xs font-mono font-bold border border-slate-200 hover:bg-slate-50 rounded-xl px-3 py-2 shrink-0"
              >
                ← Back to Roster List
              </button>
              
              {/* Header block with group style and Action to edit */}
              <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-slate-100 pb-5">
                <img 
                  src={currentCustomer.photoUrl} 
                  alt={currentCustomer.name} 
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-amber-50/20 border-2 border-slate-200/60 object-cover shadow-sm"
                  id="expanded-profile-photo"
                />
                
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="font-sans font-black text-xl text-slate-900 leading-none">{currentCustomer.name}</h3>
                    <button
                      id="profile-action-edit-button"
                      onClick={() => {
                        setActiveFormTab('identity');
                        setIsEditing(true);
                      }}
                      className="px-3 py-1.5 bg-slate-950 text-white rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-all active:scale-95 shadow-sm"
                    >
                      <UserCog className="h-3.5 w-3.5 text-emerald-400" />
                      Edit Client Profile
                    </button>
                  </div>

                  <p className="text-[11.5px] text-slate-500 font-mono">
                    Member ID: <strong className="text-slate-800">#{currentCustomer.id}</strong> | Phone: <strong className="text-slate-800">{currentCustomer.phone || 'None Listed'}</strong>
                  </p>
                  <p className="text-[11.5px] text-slate-500 font-mono">
                    Credit Group: <strong className="text-emerald-700">{currentCustomer.group} Group</strong> | Meeting Day: <strong className="text-emerald-700">{currentCustomer.meetingDay || 'Monday'}</strong> | Credit Officer: <strong className="text-slate-800">{currentCustomer.creditOfficer}</strong>
                  </p>
                  <p className="text-[11.5px] text-slate-500 font-mono">
                    Admission Date: <strong className="text-slate-800">{currentCustomer.admissionDate}</strong>
                  </p>
                  <p className="text-[11.5px] text-slate-500 font-mono" id="customer-view-address">
                    Residential Address: <strong className="text-slate-800">{currentCustomer.address || 'None Listed'}</strong>
                  </p>
                </div>
              </div>

              {/* Outstanding metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="expanded-balances">
                <div className="bg-rose-50/40 p-4 rounded-xl border border-rose-100/80 space-y-1">
                  <span className="text-[10px] font-mono text-rose-800 font-bold uppercase tracking-wider block">Outstanding Account Balance</span>
                  <p className="text-lg font-black font-mono text-rose-600">₦{currentCustomer.loanBalance.toLocaleString()}</p>
                </div>

                <div className="bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/80 space-y-1">
                  <span className="text-[10px] font-mono text-emerald-800 font-bold uppercase tracking-wider block">Savings Collateral Ledger</span>
                  <p className="text-lg font-black font-mono text-emerald-700">₦{currentCustomer.savingsBalance.toLocaleString()}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">Adashé Box Total</span>
                  <p className="text-lg font-black font-mono text-slate-800">₦{(currentCustomer.adasheBalance || 0).toLocaleString()}</p>
                </div>
              </div>

              {/* Debt Aging & Portfolio Risk Designation Section */}
              {currentCustomer.loanBalance > 0 && (() => {
                const aging = getCustomerAgingStatus(currentCustomer);
                let textClass = 'text-slate-800';
                let bgClass = 'bg-slate-50 border-slate-250';
                let description = '';

                if (aging.status === 'Current') {
                  textClass = 'text-emerald-700';
                  bgClass = 'bg-emerald-50/50 border-emerald-200';
                  description = 'Account is fully compliant with regular repayments. Normal risk category.';
                } else if (aging.status === 'Sub-standard') {
                  textClass = 'text-amber-700';
                  bgClass = 'bg-amber-50/50 border-amber-200 shadow-sm';
                  description = 'Repayment has started lagging (Business: 17-20 weeks, Agric: 8 months). Action required.';
                } else if (aging.status === 'Doubtful') {
                  textClass = 'text-orange-700';
                  bgClass = 'bg-orange-50/50 border-orange-200 animate-pulse';
                  description = 'Principal recovery is highly questionable (Business: 21-30 weeks, Agric: 9 months). Escalate immediately.';
                } else if (aging.status === 'Bad Debt') {
                  textClass = 'text-rose-700';
                  bgClass = 'bg-rose-50/50 border-rose-250';
                  description = 'Collection targets expired. Account flagged for total write-off or loss assessment (Business: 31+ weeks, Agric: 10+ months).';
                }

                return (
                  <div className={`p-4 rounded-2xl border ${bgClass} space-y-2`} id="customer-risk-designation-card">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Credit Risk & Aging Designation</span>
                      <span className={`text-xs font-black tracking-widest uppercase font-mono px-2.5 py-0.5 rounded-full border bg-white ${textClass}`}>
                        {aging.status} ({aging.elapsedLabel || 'Active'})
                      </span>
                    </div>
                    <div className="flex gap-2.5 items-start">
                      <Activity className={`h-5 w-5 shrink-0 ${textClass}`} />
                      <div className="space-y-0.5">
                        <p className={`text-xs font-bold ${textClass}`}>Policy Standard Audit Guidelines</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{description}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Dynamic Savings Target Progress */}
              {((currentCustomer.savingsGoal && currentCustomer.savingsGoal > 0) || (currentCustomer.adasheGoal && currentCustomer.adasheGoal > 0)) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/40 p-4 rounded-xl border border-slate-200/50 shadow-sm" id="savings-milestones-card">
                  {currentCustomer.savingsGoal && currentCustomer.savingsGoal > 0 ? (() => {
                    const cleanRatio = Math.min(100, Math.round((currentCustomer.savingsBalance / currentCustomer.savingsGoal) * 100));
                    return (
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">
                          <span>Savings Goal Progress</span>
                          <span className="text-emerald-700 font-bold">{cleanRatio}%</span>
                        </div>
                        <div className="text-xs font-bold font-mono">
                          ₦{currentCustomer.savingsBalance.toLocaleString()} / <span className="text-slate-400 font-normal">₦{currentCustomer.savingsGoal.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden flex">
                          <div 
                            className="h-full bg-emerald-600 transition-all duration-505"
                            style={{ width: `${cleanRatio}%` }}
                          />
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="flex flex-col justify-center h-full sm:border-r border-slate-200/40 pr-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Savings Goal Target</span>
                        <p className="text-[11px] text-slate-400 italic font-mono mt-1">Not configured. Click 'Edit' to set.</p>
                    </div>
                  )}

                  {currentCustomer.adasheGoal && currentCustomer.adasheGoal > 0 ? (() => {
                    const cleanRatio = Math.min(100, Math.round((currentCustomer.adasheBalance / currentCustomer.adasheGoal) * 100));
                    return (
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">
                          <span>Adashé Thrift Progress</span>
                          <span className="text-purple-700 font-bold">{cleanRatio}%</span>
                        </div>
                        <div className="text-xs font-bold font-mono">
                          ₦{currentCustomer.adasheBalance.toLocaleString()} / <span className="text-slate-400 font-normal">₦{currentCustomer.adasheGoal.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden flex">
                          <div 
                            className="h-full bg-purple-600 transition-all duration-505"
                            style={{ width: `${cleanRatio}%` }}
                          />
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="flex flex-col justify-center h-full pl-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Adashé Thrift Target</span>
                        <p className="text-[11px] text-slate-400 italic font-mono mt-1">Not configured. Click 'Edit' to set.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-200/30 flex items-center justify-between text-xs text-slate-500 shadow-sm" id="savings-milestones-nudge">
                  <span className="flex items-center gap-1.5 text-[11px]">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                    Thrift milestones have not been configured for this client.
                  </span>
                  <button
                    onClick={() => {
                      setActiveFormTab('finance');
                      setIsEditing(true);
                    }}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all text-slate-700 px-2 py-1 rounded font-mono font-bold"
                  >
                    Setup Goals
                  </button>
                </div>
              )}

              {/* Dynamic Credit Scoring & Portfolio Health Dashboard */}
              {(() => {
                // Compute credit underwriting factors out of 100
                // 1. Address is worth 20 points
                const hasAddress = !!currentCustomer.address && currentCustomer.address.trim().length > 5;
                const addressPoints = hasAddress ? 20 : 0;

                // 2. Guarantor info complete is worth 20 points
                const hasGuarantor = !!currentCustomer.guarantor?.name && currentCustomer.guarantor.name.trim().length > 2;
                const hasGuarantorAddress = !!currentCustomer.guarantor?.address && currentCustomer.guarantor.address.trim().length > 5;
                const hasGuarantorPhone = !!currentCustomer.guarantor?.phone && currentCustomer.guarantor.phone.trim().length > 5;
                let guarantorPoints = 0;
                if (hasGuarantor) guarantorPoints += 10;
                if (hasGuarantorAddress) guarantorPoints += 5;
                if (hasGuarantorPhone) guarantorPoints += 5;

                // 3. Collateral Ratio: savings relative to active loan (30 points max)
                let collateralPoints = 30; // Default pristine if no outstanding loan
                let collateralRatio = 0;
                if (currentCustomer.loanBalance > 0) {
                  collateralRatio = currentCustomer.savingsBalance / currentCustomer.loanBalance;
                  // If collateral >= 33% of loan balance, full 30 pts. Otherwise, scale linearly.
                  collateralPoints = Math.round(Math.min(30, (collateralRatio / 0.33) * 30));
                }

                // 4. Repayment Compliance (30 points max)
                const aging = getCustomerAgingStatus(currentCustomer);
                let repaymentPoints = 30; // Default if no active loan or current
                if (aging.status === 'Sub-standard') repaymentPoints = 15;
                else if (aging.status === 'Doubtful') repaymentPoints = 5;
                else if (aging.status === 'Bad Debt') repaymentPoints = 0;

                const creditScore = addressPoints + guarantorPoints + collateralPoints + repaymentPoints;

                // Color themes & descriptions based on total score
                let ringColor = 'stroke-emerald-600';
                let textColor = 'text-emerald-700';
                let bgColor = 'bg-emerald-50/10 border-emerald-100/30';
                let ratingLabel = 'Excellent';
                let ratingGrade = 'A+';
                let ratingAdvice = 'Highly trustworthy client. Unconditional clearance for subsequent loan cycles and disbursement approvals.';

                if (creditScore < 50) {
                  ringColor = 'stroke-rose-600';
                  textColor = 'text-rose-700';
                  bgColor = 'bg-rose-50/10 border-rose-100/30';
                  ratingLabel = 'Critical Risk';
                  ratingGrade = 'F';
                  ratingAdvice = 'Suspended clearance. Immediate field recovery audit required. Rectify missing guarantors or shallow collateral indexes.';
                } else if (creditScore < 70) {
                  ringColor = 'stroke-amber-600';
                  textColor = 'text-amber-700';
                  bgColor = 'bg-amber-50/10 border-amber-100/30';
                  ratingLabel = 'Alert Watch';
                  ratingGrade = 'C';
                  ratingAdvice = 'Guarantor verification or savings top-up needed. Heightened monitoring advised prior to next cycle underwriting approval.';
                } else if (creditScore < 85) {
                  ringColor = 'stroke-teal-600';
                  textColor = 'text-teal-700';
                  bgColor = 'bg-teal-50/10 border-teal-100/30';
                  ratingLabel = 'Good Standing';
                  ratingGrade = 'B';
                  ratingAdvice = 'Clearance acceptable. Monitor residential address validation or advise minor saving boost to secure prime rate eligibility.';
                }

                // Compile actionable audit checks
                const checklist = [];
                if (!hasAddress) {
                  checklist.push({ type: 'warning', text: 'Missing client residential address coordinates (-20 pts)' });
                }
                if (!hasGuarantor) {
                  checklist.push({ type: 'error', text: 'No Guarantor Co-signer registered (-20 pts)' });
                } else {
                  if (!hasGuarantorAddress) {
                     checklist.push({ type: 'warning', text: 'Guarantor has no verified home address (-5 pts)' });
                  }
                  if (!hasGuarantorPhone) {
                     checklist.push({ type: 'warning', text: 'Guarantor has no registered phone (-5 pts)' });
                  }
                }
                if (currentCustomer.loanBalance > 0 && collateralRatio < 0.33) {
                  checklist.push({ 
                    type: 'warning', 
                    text: `Collateral coverage is shallow at ${(collateralRatio * 100).toFixed(0)}% of debt (-${30 - collateralPoints} pts)` 
                  });
                }
                if (aging.status !== 'Current' && aging.status !== 'No Active Loan') {
                  checklist.push({ 
                    type: 'error', 
                    text: `Risk Aging is now ${aging.status} (${aging.elapsedLabel}) (-${30 - repaymentPoints} pts)` 
                  });
                }
                if (checklist.length === 0) {
                  checklist.push({ type: 'success', text: 'All underwriting compliance requirements fully satisfied (+100%)' });
                }

                return (
                  <div className={`p-4 rounded-2xl border ${bgColor} space-y-4 shadow-sm`} id="modern-credit-scorer-card">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Credit Index Intelligence</span>
                        <h4 className="text-sm font-sans font-black text-slate-900 leading-tight">Portfolio Underwriting Audit</h4>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border bg-white ${textColor}`}>
                        Risk Index Grade: {ratingGrade}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-5">
                      {/* Circular Gauge */}
                      <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                        <svg className="absolute transform -rotate-90 w-full h-full">
                          {/* Background Track */}
                          <circle 
                            cx="48" cy="48" r="40" 
                            className="stroke-slate-100 fill-transparent" 
                            strokeWidth="8"
                          />
                          {/* Colored Track */}
                          <circle 
                            cx="48" cy="48" r="40" 
                            className={`${ringColor} fill-transparent transition-all duration-700`} 
                            strokeWidth="8"
                            strokeDasharray={2 * Math.PI * 40}
                            strokeDashoffset={2 * Math.PI * 40 * (1 - creditScore / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="text-center z-10">
                          <span className={`text-2xl font-mono font-black ${textColor}`}>{creditScore}</span>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Health Score</span>
                        </div>
                      </div>

                      {/* Grade description */}
                      <div className="space-y-1.5 flex-1 text-center sm:text-left">
                        <p className={`text-xs font-black uppercase tracking-wider ${textColor}`}>{ratingLabel} Standing</p>
                        <p className="text-[11.5px] text-slate-550 leading-relaxed font-sans">{ratingAdvice}</p>
                      </div>
                    </div>

                    {/* Bullet-point checklist advices */}
                    <div className="bg-white p-3 rounded-xl border border-slate-200/60 shadow-sm space-y-2">
                      <span className="text-[8.5px] font-mono text-slate-400 uppercase font-black block tracking-wider">Compliance Action Items</span>
                      <div className="space-y-1.5 text-[11px] font-mono">
                        {checklist.map((item, idx) => (
                          <div key={idx} className="flex gap-2 items-start text-xs">
                            {item.type === 'success' ? (
                              <span className="text-emerald-600 font-extrabold shrink-0">✓</span>
                            ) : item.type === 'error' ? (
                              <span className="text-rose-500 font-extrabold shrink-0">⚠</span>
                            ) : (
                              <span className="text-amber-500 font-extrabold shrink-0">▪</span>
                            )}
                            <span className={item.type === 'success' ? 'text-emerald-800' : item.type === 'error' ? 'text-rose-700' : 'text-slate-600'}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Interactive Micro-Repayment Sinking Fund Strategy Planner */}
              {currentCustomer.loanBalance > 0 && (() => {
                const activeLoan = currentCustomer.loanHistory?.find(l => l.status === 'active');
                const isAgric = activeLoan?.loanType === 'agric';
                const periodUnit = isAgric ? 'Months' : 'Weeks';
                
                // Set default options based on loan type
                const simOptions = isAgric ? [2, 4, 6, 8] : [4, 8, 12, 16];
                
                // If simPeriod is not in options, choose the second one as default
                const currentPeriod = simOptions.includes(simPeriod) ? simPeriod : simOptions[1];
                
                const amortizationInstalment = Math.round(currentCustomer.loanBalance / currentPeriod);
                
                // Sinking Fund Alternative (Goal amount / period)
                const sinkingInstalment = Math.round(currentCustomer.loanBalance / currentPeriod);

                return (
                  <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl space-y-3" id="payment-paydown-planner-card">
                    <div className="flex justify-between items-center border-b border-rose-100/30 pb-2">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Interactive Retiring Planner</span>
                        <h4 className="text-sm font-sans font-black text-slate-800">Clearance &amp; Thrift Sinking Fund Strategy</h4>
                      </div>
                      <Calendar className="h-4.5 w-4.5 text-slate-500" />
                    </div>

                    <p className="text-[11.5px] text-slate-500 leading-normal">
                      Simulate payment intervals to retire the outstanding balance of <strong className="text-slate-700">₦{currentCustomer.loanBalance.toLocaleString()}</strong>. Ensure clients remain in 'Current' status.
                    </p>

                    {/* Interactive pill buttons */}
                    <div className="space-y-1.5">
                      <span className="text-[8.5px] font-mono text-slate-400 uppercase font-black block tracking-wider">Configure Repayment Span</span>
                      <div className="flex gap-1.5">
                        {simOptions.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setSimPeriod(opt)}
                            className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all border ${
                              currentPeriod === opt 
                                ? 'bg-slate-900 text-white border-transparent shadow' 
                                : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {opt} {periodUnit}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Results panel with dual paths: direct repayment vs sinking fund savings */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {/* Direct Instalment Plan */}
                      <div className="bg-white p-3 rounded-xl border border-slate-201/60 flex flex-col justify-between shadow-sm">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono text-indigo-700 uppercase block font-bold">Pathway A: Cash Instalment</span>
                          <span className="text-[10px] text-slate-500 font-sans block leading-tight">Direct weekly amortization paid out of pocket to clear debt.</span>
                        </div>
                        <div className="mt-3">
                          <p className="text-base font-black font-mono text-indigo-700">₦{amortizationInstalment.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">/{isAgric ? 'mo' : 'wk'}</span></p>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">Needs {currentPeriod} installments</span>
                        </div>
                      </div>

                      {/* Savings Sinking Fund Option */}
                      <div className="bg-white p-3 rounded-xl border border-slate-201/60 flex flex-col justify-between shadow-sm">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono text-emerald-700 uppercase block font-bold">Pathway B: Thrift Sinking Fund</span>
                          <span className="text-[10px] text-slate-500 font-sans block leading-tight">Nurture thrift savings to settle the principal in single bulk.</span>
                        </div>
                        <div className="mt-3">
                          <p className="text-base font-black font-mono text-emerald-700">₦{sinkingInstalment.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">/{isAgric ? 'mo' : 'wk'}</span></p>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">Matures to ₦{currentCustomer.loanBalance.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Guarantors & Next of kin Co-signers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-5" id="expanded-social-details">
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/50 space-y-2">
                  <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Guarantor Co-signer
                  </span>
                  {currentCustomer.guarantor?.name ? (
                    <div className="text-[11.5px] font-mono text-slate-600 space-y-1 divide-y divide-slate-100/50">
                      <p className="py-0.5"><strong>Name:</strong> {currentCustomer.guarantor.name}</p>
                      <p className="py-0.5"><strong>Phone:</strong> {currentCustomer.guarantor.phone || 'N/A'}</p>
                      <p className="py-0.5"><strong>Relation:</strong> {currentCustomer.guarantor.relationship || 'N/A'}</p>
                      <p className="py-0.5" id="guarantor-view-address"><strong>Address:</strong> {currentCustomer.guarantor.address || 'N/A'}</p>
                    </div>
                  ) : (
                    <p className="text-[11.5px] italic text-slate-400 font-mono">No guarantor coordinates registered yet.</p>
                  )}
                </div>

                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/50 space-y-2">
                  <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5">
                    <HeartHandshake className="h-4 w-4 text-sky-600" />
                    Next of Kin Details
                  </span>
                  {currentCustomer.nextOfKin?.name ? (
                    <div className="text-[11.5px] font-mono text-slate-600 space-y-1 divide-y divide-slate-100/50">
                      <p className="py-0.5"><strong>Name:</strong> {currentCustomer.nextOfKin.name}</p>
                      <p className="py-0.5"><strong>Phone:</strong> {currentCustomer.nextOfKin.phone || 'N/A'}</p>
                      <p className="py-0.5"><strong>Relation:</strong> {currentCustomer.nextOfKin.relationship || 'N/A'}</p>
                    </div>
                  ) : (
                    <p className="text-[11.5px] italic text-slate-400 font-mono">No beneficiary next of kin registered.</p>
                  )}
                </div>
              </div>

              {/* History & Governance metadata */}
              <div className="bg-emerald-950 text-white p-4 rounded-xl flex items-center justify-between" id="expanded-metrics">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-emerald-300 uppercase tracking-widest font-bold">Credit Program Governance</span>
                  <p className="text-xs font-bold">Loan Cycle Overrides</p>
                </div>
                <div className="flex gap-4 text-center font-mono text-xs text-white">
                  <div>
                    <span className="text-[9px] text-emerald-300 uppercase block">Active Cycle</span>
                    <strong className="text-base text-white">{currentCustomer.loanCycle}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-300 uppercase block">Total Disbursals</span>
                    <strong className="text-base text-white">{currentCustomer.totalLoansCollected}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-300 uppercase block">Form Fee Paid</span>
                    <strong className="text-xs bg-emerald-800 px-1.5 py-0.5 rounded block text-emerald-200 mt-0.5">
                      {currentCustomer.loanFormFeePaid ? 'PAID' : 'PENDING'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Interactive chronological loan metrics progression */}
              <div className="space-y-3 pt-4 border-t border-slate-100" id="expanded-loan-history-line">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="h-4.5 w-4.5 text-slate-600" />
                  AWAKE Micro-Repayment Progression Timeline
                </span>
                <div className="space-y-2.5">
                  {currentCustomer.loanHistory && currentCustomer.loanHistory.length > 0 ? (
                    currentCustomer.loanHistory.map((loan) => {
                      const totalPay = loan.totalPayable || 0;
                      const percentPaid = totalPay > 0 ? Math.min(100, Math.round(((loan.paidAmount || 0) / totalPay) * 100)) : 0;
                      return (
                        <div key={loan.loanId} className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <div>
                              <strong className="text-slate-800">#{loan.loanId}</strong>
                              <span className="ml-2 font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 uppercase">
                                {loan.loanType} ({loan.repaymentFrequency})
                              </span>
                            </div>
                            <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
                              loan.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700 border border-red-100/50'
                            }`}>
                              {loan.status}
                            </span>
                          </div>

                          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
                            <span>Admin Date: {loan.disbursementDate}</span>
                            <span>₦{loan.paidAmount.toLocaleString()} / ₦{loan.totalPayable.toLocaleString()} Paired</span>
                          </div>

                          {/* Beautiful Progress Bar */}
                          <div className="w-full bg-slate-200/70 rounded-full h-2 overflow-hidden flex">
                            <div 
                              className={`h-full transition-all duration-500 ${loan.status === 'paid' ? 'bg-emerald-600' : 'bg-rose-500'}`}
                              style={{ width: `${Math.min(100, Math.max(0, percentPaid))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-[11px] italic text-slate-400 font-mono text-center py-4">No borrowing cycle records lodged.</p>
                  )}
                </div>
              </div>

              {/* Transactions Ledger Panel */}
              <div className="space-y-3 pt-4 border-t border-slate-100" id="expanded-ledger-box">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <UserSquare className="h-4.5 w-4.5 text-slate-600" />
                    Account Transaction Ledger activity
                  </span>
                  <button
                    id="profile-print-ledger"
                    onClick={() => window.print()}
                    className="text-[10px] text-indigo-600 hover:underline flex items-center gap-1 font-mono font-semibold"
                  >
                    <Printer className="h-3 w-3" />
                    Print Statement
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {customerLedger.length > 0 ? (
                    customerLedger.map((t) => (
                      <div 
                        key={t.id} 
                        className={`p-2.5 rounded-xl border text-xs flex justify-between items-start ${
                          t.isReversed ? 'bg-slate-50 text-slate-400 opacity-60 border-slate-100' : 'bg-white border-slate-200/50'
                        }`}
                        id={`profile-card-tx-${t.id}`}
                      >
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase font-mono tracking-wider ${
                              t.isReversed 
                                ? 'bg-slate-200 text-slate-550'
                                : t.type.includes('Disbursement') ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                            }`}>
                              {t.type}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">{t.date}</span>
                          </div>
                          <p className="text-slate-600 text-[11px] truncate leading-tight">{t.details}</p>
                        </div>
                        <span className="font-mono font-bold text-slate-800 ml-3 whitespace-nowrap">
                          ₦{t.amount.toLocaleString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[11px] text-slate-400 font-mono text-center py-6">
                      No matching ledgers archived for this client.
                    </p>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-20 text-slate-300 font-mono text-xs" id="no-customer-profiles-fallback">
              Select or register a credit customer to display directory profile dossiers.
            </div>
          )}
        </div>

      </div>

      {/* ROLLED OUT EDIT CUSTOMER MODAL WITH FULL CUSTOM ANIMATIONS */}
      <AnimatePresence>
        {isEditing && currentCustomer && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center">
            
            {/* Backdrop slide blur click away */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Editing Box Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 z-10 overflow-hidden flex flex-col max-h-[85vh] m-4"
              id="profiles-edit-modal"
            >
              
              {/* Header */}
              <div className="p-5 bg-slate-950 text-white flex justify-between items-center border-b border-slate-800">
                <div className="space-y-0.5">
                  <h4 className="font-sans font-extrabold text-base flex items-center gap-1.5">
                    <UserCog className="h-5 w-5 text-emerald-400" />
                    Modify Customer Dossier Credentials
                  </h4>
                  <p className="text-[10px] text-slate-400 font-mono">
                    System verification audit active • Customer ID: #{currentCustomer.id}
                  </p>
                </div>
                <button
                  onClick={() => setIsEditing(false)}
                  className="p-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all text-xs font-mono font-bold"
                >
                  ESC
                </button>
              </div>

              {/* Inside Form Navigation tabs */}
              <div className="bg-slate-50/50 border-b border-slate-200/80 px-4 pt-2.5 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveFormTab('identity')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all ${
                    activeFormTab === 'identity' 
                      ? 'bg-white text-emerald-700 border-t border-x border-slate-200/60 shadow-sm' 
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  👤 Personal Identity
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFormTab('social')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all ${
                    activeFormTab === 'social' 
                      ? 'bg-white text-indigo-700 border-t border-x border-slate-200/60 shadow-sm' 
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  🛡️ Family & Guarantors
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFormTab('finance')}
                  className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all ${
                    activeFormTab === 'finance' 
                      ? 'bg-white text-amber-700 border-t border-x border-slate-200/60 shadow-sm' 
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  ⚙️ System & Finance
                </button>
              </div>

              {/* Tabbed Content Containers */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ minHeight: '300px' }}>
                
                {activeFormTab === 'identity' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Full Legal Name</label>
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="e.g. Zara Ibrahim"
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-bold text-slate-850"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Direct Phone Coordinate</label>
                        <input 
                          type="text" 
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="e.g. 08034567890"
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Admission Registry Date</label>
                        <input 
                          type="date" 
                          value={editAdmissionDate}
                          onChange={(e) => setEditAdmissionDate(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Custom Portrait Reference Link</label>
                        <input 
                          type="text" 
                          value={editPhotoUrl}
                          onChange={(e) => setEditPhotoUrl(e.target.value)}
                          placeholder="Paste image URL address..."
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none text-[11px] font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5" id="customer-edit-address-field">
                      <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Customer Residential Address</label>
                      <input 
                        type="text" 
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="e.g. 12 Awake Avenue, Bukuru, Jos"
                        className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-medium text-slate-850"
                      />
                    </div>

                    {/* Vector Avatar presets creator */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-spin" />
                          Interactive Vector Merchant Customizer
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Tap preset colors to dynamically regenerate the background of this member's illustrative SVG portrait!
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {avatarPresets.map((p) => (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => handleApplyPresetColor(p.hex)}
                            title={p.name}
                            className="px-2 py-1.5 rounded-lg border border-slate-200.5 bg-white text-[10px] font-mono font-bold hover:bg-slate-100 hover:border-slate-300 transition-all flex items-center gap-1.5 active:scale-95"
                          >
                            <span className="w-3 h-3 rounded-full block border border-slate-200" style={{ backgroundColor: p.hex }} />
                            {p.name}
                          </button>
                        ))}
                      </div>

                      {/* Display Preview */}
                      <div className="flex items-center gap-3 pt-1 border-t border-slate-200/40">
                        <span className="text-[10px] font-mono text-slate-400">Current Preview:</span>
                        <img 
                          src={editPhotoUrl} 
                          alt="Merchant Preview" 
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 rounded-lg bg-white border border-slate-220 object-cover"
                        />
                        <span className="text-[10px] font-mono text-emerald-700 italic truncate flex-1 block">
                          Generated vector XML stored on database seed
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeFormTab === 'social' && (
                  <div className="space-y-4">
                    {/* Guarantor Details */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 space-y-3">
                      <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5 border-b border-slate-200/40 pb-1.5">
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        Official Co-signer / Guarantor Coordinates
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Guarantor Name</label>
                          <input 
                            type="text" 
                            value={editGuarantorName}
                            onChange={(e) => setEditGuarantorName(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600 font-bold"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Phone Contact</label>
                          <input 
                            type="text" 
                            value={editGuarantorPhone}
                            onChange={(e) => setEditGuarantorPhone(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600 font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Relationship</label>
                          <input 
                            type="text" 
                            value={editGuarantorRelation}
                            onChange={(e) => setEditGuarantorRelation(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5" id="guarantor-edit-address-field">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Guarantor Residential Address</label>
                        <input 
                          type="text" 
                          value={editGuarantorAddress}
                          onChange={(e) => setEditGuarantorAddress(e.target.value)}
                          placeholder="e.g. 45 Security lane, Rayfield, Jos"
                          className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600 text-slate-850"
                        />
                      </div>
                    </div>

                    {/* Next Of Kin Details */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 space-y-3">
                      <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5 border-b border-slate-200/40 pb-1.5">
                        <HeartHandshake className="h-4 w-4 text-sky-600" />
                        Primary Next of Kin Coordinates
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Kin's Full Name</label>
                          <input 
                            type="text" 
                            value={editNokName}
                            onChange={(e) => setEditNokName(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600 font-bold"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Phone Contact</label>
                          <input 
                            type="text" 
                            value={editNokPhone}
                            onChange={(e) => setEditNokPhone(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600 font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Relationship</label>
                          <input 
                            type="text" 
                            value={editNokRelation}
                            onChange={(e) => setEditNokRelation(e.target.value)}
                            className="w-full bg-white border border-slate-220 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-indigo-600"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeFormTab === 'finance' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Credit Group selector */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">System Assigned Group</label>
                        <select 
                          value={editGroup}
                          onChange={(e) => setEditGroup(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-bold"
                        >
                          {state.groups.map(g => (
                            <option key={g} value={g}>{g} Group</option>
                          ))}
                        </select>
                      </div>

                      {/* Meeting Day selector */}
                      <div className="space-y-1.5 font-sans">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Weekly Meeting Day</label>
                        <select 
                          value={editMeetingDay}
                          onChange={(e) => setEditMeetingDay(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-bold text-slate-700"
                        >
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                          <option value="Saturday">Saturday</option>
                          <option value="Sunday">Sunday</option>
                        </select>
                      </div>

                      {/* Primary Officer Selector */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Managing Credit Officer</label>
                        <select 
                          value={editOfficer}
                          onChange={(e) => setEditOfficer(e.target.value)}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-bold"
                        >
                          {state.creditOfficers.map(o => (
                            <option key={o} value={o}>Officer {o}</option>
                          ))}
                        </select>
                      </div>

                    </div>

                    {/* Account Balances Overrides */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                      <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5 border-b border-slate-200/40 pb-1.5">
                        <Coins className="h-4 w-4 text-emerald-650" />
                        Account Balances (Manual Overrides)
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Outstanding Loan (₦)</label>
                            <span className="text-[8px] text-amber-600 font-mono italic font-bold">Override</span>
                          </div>
                          <input 
                            type="number" 
                            step="any"
                            value={editLoanBalance}
                            onChange={(e) => setEditLoanBalance(safeParseFloat(e.target.value))}
                            className="w-full bg-white border border-slate-220 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-600 font-mono font-bold text-rose-600"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Savings Collateral (₦)</label>
                            <span className="text-[8px] text-amber-600 font-mono italic font-bold">Override</span>
                          </div>
                          <input 
                            type="number" 
                            step="any"
                            value={editSavingsBalance}
                            onChange={(e) => setEditSavingsBalance(safeParseFloat(e.target.value))}
                            className="w-full bg-white border border-slate-220 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-600 font-mono font-bold text-emerald-700"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Adashé Box Total (₦)</label>
                            <span className="text-[8px] text-amber-600 font-mono italic font-bold">Override</span>
                          </div>
                          <input 
                            type="number" 
                            step="any"
                            value={editAdasheBalance}
                            onChange={(e) => setEditAdasheBalance(safeParseFloat(e.target.value))}
                            className="w-full bg-white border border-slate-220 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-600 font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Goal Targets */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                      <span className="text-xs text-slate-800 font-bold flex items-center gap-1.5 border-b border-slate-200/40 pb-1.5">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        Target Savings &amp; Thrift Milestones
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Savings Goal Target (₦)</label>
                          <input 
                            type="number" 
                            step="any"
                            value={editSavingsGoal}
                            onChange={(e) => setEditSavingsGoal(safeParseFloat(e.target.value))}
                            placeholder="e.g. 50,000"
                            className="w-full bg-white border border-slate-220 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-600 font-mono font-bold text-slate-800"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Adashé Thrift Target (₦)</label>
                          <input 
                            type="number" 
                            step="any"
                            value={editAdasheGoal}
                            onChange={(e) => setEditAdasheGoal(safeParseFloat(e.target.value))}
                            placeholder="e.g. 100,000"
                            className="w-full bg-white border border-slate-220 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-600 font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Override Cycle count */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Current Active Cycle Option</label>
                          <span className="text-[9px] text-amber-600 font-mono italic">Audit override</span>
                        </div>
                        <input 
                          type="number" 
                          value={editLoanCycle}
                          onChange={(e) => setEditLoanCycle(safeParseInt(e.target.value))}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-mono"
                        />
                      </div>

                      {/* Overrides Collected count */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Closed Cycles</label>
                          <span className="text-[9px] text-amber-600 font-mono italic">Audit override</span>
                        </div>
                        <input 
                          type="number" 
                          value={editLoansCollected}
                          onChange={(e) => setEditLoansCollected(safeParseInt(e.target.value))}
                          className="w-full bg-slate-55 border border-slate-220 rounded-xl px-3 py-2 text-xs focus:border-emerald-600 outline-none font-mono"
                        />
                      </div>

                    </div>

                    {/* Checkbox for membership passbook fees paid */}
                    <label className="flex items-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/50 cursor-pointer select-none transition-all">
                      <input 
                        type="checkbox" 
                        checked={editFormFeePaid}
                        onChange={(e) => setEditFormFeePaid(e.target.checked)}
                        className="h-4 w-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                      />
                      <div className="leading-tight">
                        <strong className="text-xs text-slate-800">Passbook Entry &amp; Credit Form Admin Fee Paid</strong>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                          Confirms the official ₦500 group passbook registration charge has been cleared.
                        </span>
                      </div>
                    </label>

                  </div>
                )}

              </div>

              {/* Action buttons footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200/70 transition-all font-sans"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Check className="h-4 w-4" />
                  Save Credentials
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
