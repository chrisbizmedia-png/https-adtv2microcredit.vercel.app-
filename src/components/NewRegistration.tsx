import React, { useState, useMemo } from 'react';
import { useAppState } from '../state';
import { generateAvatarSvg } from '../initialData';
import { safeParseFloat, safeParseInt } from '../lib/safeParser';
import { 
  UserPlus, 
  MapPin, 
  Contact, 
  Phone, 
  Plus, 
  ShieldCheck, 
  HeartHandshake, 
  Coins, 
  PiggyBank, 
  FileSignature, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';

export default function NewRegistration() {
  const { state, addCustomer, addGroup, addOfficer } = useAppState();

  // Form Inputs State
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [selectedGroup, setSelectedGroup] = useState<string>('Peace');
  const [selectedMeetingDay, setSelectedMeetingDay] = useState<string>('Monday');
  const [selectedOfficer, setSelectedOfficer] = useState<string>('CD');
  const [admissionDate, setAdmissionDate] = useState<string>('2026-05-11');
  const [loanFormFeePaid, setLoanFormFeePaid] = useState<boolean>(true);

  // Initial balance inputs (optional)
  const [initialSavings, setInitialSavings] = useState<string>('');
  const [initialAdashe, setInitialAdashe] = useState<string>('');
  const [initialSavingsGoal, setInitialSavingsGoal] = useState<string>('');
  const [initialAdasheGoal, setInitialAdasheGoal] = useState<string>('');
  
  // Initial Loan Option
  const [hasInitialLoan, setHasInitialLoan] = useState<boolean>(false);
  const [initialLoanPrincipal, setInitialLoanPrincipal] = useState<string>('50000');
  const [initialLoanType, setInitialLoanType] = useState<'business' | 'agric'>('business');
  const [initialLoanFrequency, setInitialLoanFrequency] = useState<'weekly' | 'bi-weekly' | 'monthly'>('weekly');

  // Guarantor Details (Optional)
  const [guarName, setGuarName] = useState<string>('');
  const [guarPhone, setGuarPhone] = useState<string>('');
  const [guarRelation, setGuarRelation] = useState<string>('');
  const [guarAddress, setGuarAddress] = useState<string>('');

  // Next of Kin Details (Optional)
  const [nokName, setNokName] = useState<string>('');
  const [nokPhone, setNokPhone] = useState<string>('');
  const [nokRelation, setNokRelation] = useState<string>('');

  // Inline dynamically add new group or credit officer modal drawers
  const [newGroupInput, setNewGroupInput] = useState<string>('');
  const [showGroupAdd, setShowGroupAdd] = useState<boolean>(false);

  const [newOfficerInput, setNewOfficerInput] = useState<string>('');
  const [showOfficerAdd, setShowOfficerAdd] = useState<boolean>(false);

  // Status feedback
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Auto suggest unique 4 digit numeric ID
  const suggestedId = useMemo(() => {
    const ids = state.customers.map(c => safeParseInt(c.id)).filter(id => id > 0);
    const highest = ids.length > 0 ? Math.max(...ids) : 1000;
    return String(highest + 1);
  }, [state.customers]);

  const [customId, setCustomId] = useState<string>('');

  // The active ID that will be registered
  const activeId = customId.trim() || suggestedId;

  // Handles adding group dynamically inline
  const handleAddNewGroup = () => {
    const g = newGroupInput.trim();
    if (!g) return;
    addGroup(g);
    setSelectedGroup(g); // Set as selected group in registration form
    setNewGroupInput('');
    setShowGroupAdd(false);
  };

  // Handles adding officer dynamically inline
  const handleAddNewOfficer = () => {
    const o = newOfficerInput.trim();
    if (!o) return;
    addOfficer(o);
    setSelectedOfficer(o); // Set as selected credit officer in registration form
    setNewOfficerInput('');
    setShowOfficerAdd(false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Please specify some customer name.');
      return;
    }

    // Check for duplicate customer names (case-insensitive)
    const cleanedName = customerName.trim();
    const existingCust = state.customers.find(
      c => c.name.trim().toLowerCase() === cleanedName.toLowerCase()
    );
    if (existingCust) {
      setErrorMsg(`A customer with the name "${cleanedName}" is already registered (ID: ${existingCust.id})!`);
      return;
    }

    // Check for duplicate Customer ID
    if (state.customers.some(c => c.id === activeId)) {
      setErrorMsg(`Customer ID ${activeId} is already taken! Please specify a different ID.`);
      return;
    }

    // 4 numeric validation
    const idNum = safeParseInt(activeId);
    if (isNaN(idNum) || activeId.length !== 4) {
      setErrorMsg('Unique Customer ID must be exactly a 4 digit numerical string (e.g. 1005).');
      return;
    }

    try {
      // Build registrations params
      const regParams: any = {
        id: activeId,
        name: customerName.trim(),
        phone: phone.trim(),
        address: customerAddress.trim(),
        group: selectedGroup,
        creditOfficer: selectedOfficer,
        admissionDate: admissionDate,
        photoUrl: generateAvatarSvg(activeId, '#10b981'),
        loanFormFeePaid: loanFormFeePaid,
        meetingDay: selectedMeetingDay,
        initialSavings: safeParseFloat(initialSavings),
        initialAdashe: safeParseFloat(initialAdashe),
        savingsGoal: safeParseFloat(initialSavingsGoal),
        adasheGoal: safeParseFloat(initialAdasheGoal),
        guarantor: {
          name: guarName.trim(),
          phone: guarPhone.trim(),
          relationship: guarRelation.trim(),
          address: guarAddress.trim()
        },
        nextOfKin: {
          name: nokName.trim(),
          phone: nokPhone.trim(),
          relationship: nokRelation.trim()
        }
      };

      if (hasInitialLoan) {
        const principalVal = safeParseFloat(initialLoanPrincipal);
        if (isNaN(principalVal) || principalVal <= 0) {
          setErrorMsg('Please specify valid loan principal.');
          return;
        }
        regParams.initialLoan = {
          principal: principalVal,
          type: initialLoanType,
          frequency: initialLoanType === 'business' ? initialLoanFrequency : 'grace-period'
        };
      }

      addCustomer(regParams);

      setSuccessMsg(`Customer ${customerName} successfully admitted as ID ${activeId}!`);
      
      // Reset major fields
      setCustomerName('');
      setPhone('');
      setCustomerAddress('');
      setCustomId(''); // Reset customized input to let it auto-suggest next
      setSelectedMeetingDay('Monday');
      setInitialSavings('');
      setInitialAdashe('');
      setInitialSavingsGoal('');
      setInitialAdasheGoal('');
      setHasInitialLoan(false);
      setGuarName('');
      setGuarPhone('');
      setGuarRelation('');
      setGuarAddress('');
      setNokName('');
      setNokPhone('');
      setNokRelation('');

    } catch (err: any) {
      setErrorMsg(err.message || 'Admission failed');
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6" id="admission-registration-tab">
      
      {/* Header */}
      <div>
        <h2 className="font-sans font-bold text-2xl text-slate-900 leading-tight">New Customer Admission Registry</h2>
        <p className="text-xs text-slate-400 font-mono">Admit citizens into AWAKE microcredit accounts, bind guarantor pledges, register communities, and select credit managers.</p>
      </div>

      <form onSubmit={handleRegisterSubmit} className="space-y-6 max-w-4xl bg-white p-4 sm:p-6 rounded-2xl border border-slate-100 shadow-sm" id="registration-form">
        {/* Status Alerts */}
        {errorMsg && (
          <div className="bg-rose-50 text-rose-700 p-3 rounded-lg text-xs font-bold border border-rose-100 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-xs font-bold border border-emerald-100 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="registration-bento-fields">
          
          {/* SECTION 1: Personal Coordinates */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
              <Contact className="h-5 w-5 text-emerald-600" />
              <h3 className="font-sans font-bold text-sm">Personal Credentials</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Unique 4-Digit ID</label>
                <input
                  id="reg-input-id"
                  type="text"
                  maxLength={4}
                  placeholder={`Suggest: ${suggestedId}`}
                  value={customId}
                  onChange={(e) => setCustomId(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">Admission Date</label>
                <input
                  id="reg-input-date"
                  type="date"
                  required
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-700 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">Full Customer Name</label>
              <input
                id="reg-input-name"
                type="text"
                required
                placeholder="First-name and Last-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Phone Number</label>
                <input
                  id="reg-input-phone"
                  type="text"
                  placeholder="e.g. 080XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\s+/g, ''))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="flex items-end">
                <label className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5 w-full cursor-pointer hover:bg-slate-100 transition select-none">
                  <input
                    id="reg-input-fee-paid"
                    type="checkbox"
                    checked={loanFormFeePaid}
                    onChange={(e) => setLoanFormFeePaid(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] font-semibold text-slate-700 leading-none">Form Admission Fee Paid</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">Customer Residential Address</label>
              <input
                id="reg-input-address"
                type="text"
                placeholder="Direct Residential/Home Address"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs text-slate-850 outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            {/* Microcredit Division selection with dynamic adders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* Group selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Group Segment</label>
                  <button
                    id="new-group-inline-toggle"
                    type="button"
                    onClick={() => setShowGroupAdd(!showGroupAdd)}
                    className="text-[10px] text-emerald-600 hover:underline flex items-center font-bold"
                  >
                    <Plus className="h-3 w-3 inline mr-0.5" /> add New
                  </button>
                </div>
                
                {showGroupAdd ? (
                  <div className="flex items-center gap-1 bg-emerald-50 p-1.5 rounded-lg border border-emerald-100 mb-2">
                    <input
                      id="inline-add-group-input"
                      type="text"
                      placeholder="Group name"
                      value={newGroupInput}
                      onChange={(e) => setNewGroupInput(e.target.value)}
                      className="bg-white text-xs p-1 rounded outline-none border border-emerald-200 flex-1"
                    />
                    <button
                      id="submit-group-inline"
                      type="button"
                      onClick={handleAddNewGroup}
                      className="bg-emerald-600 text-white rounded px-2 py-1 text-[10px] font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : null}

                <select
                  id="reg-input-group"
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-700 outline-none mb-3"
                >
                  {state.groups.map(g => (
                    <option key={g} value={g}>{g} Group</option>
                  ))}
                </select>

                {/* Meeting Day Dropdown */}
                <div id="reg-meeting-day-container">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold mb-1">Weekly Meeting Day</label>
                  <select
                    id="reg-input-meeting-day"
                    value={selectedMeetingDay}
                    onChange={(e) => setSelectedMeetingDay(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-700 outline-none"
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
              </div>

              {/* Credit officer selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Credit Officer</label>
                  <button
                    id="new-officer-inline-toggle"
                    type="button"
                    onClick={() => setShowOfficerAdd(!showOfficerAdd)}
                    className="text-[10px] text-emerald-600 hover:underline flex items-center font-bold"
                  >
                    <Plus className="h-3 w-3 inline mr-0.5" /> add New
                  </button>
                </div>

                {showOfficerAdd ? (
                  <div className="flex items-center gap-1 bg-emerald-50 p-1.5 rounded-lg border border-emerald-100 mb-2">
                    <input
                      id="inline-add-officer-input"
                      type="text"
                      placeholder="Officer code / initials"
                      value={newOfficerInput}
                      onChange={(e) => setNewOfficerInput(e.target.value)}
                      className="bg-white text-xs p-1 rounded outline-none border border-emerald-200 flex-1"
                    />
                    <button
                      id="submit-officer-inline"
                      type="button"
                      onClick={handleAddNewOfficer}
                      className="bg-emerald-600 text-white rounded px-2 py-1 text-[10px] font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : null}

                <select
                  id="reg-input-officer"
                  value={selectedOfficer}
                  onChange={(e) => setSelectedOfficer(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-700 outline-none"
                >
                  {state.creditOfficers.map(o => (
                    <option key={o} value={o}>Officer {o}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Cash Balances Upload */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Initial Asset balances (Optional)</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <PiggyBank className="h-4 w-4" />
                  </span>
                  <input
                    id="reg-input-savings"
                    type="number"
                    placeholder="Initial savings ₦"
                    value={initialSavings}
                    onChange={(e) => setInitialSavings(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Coins className="h-4 w-4" />
                  </span>
                  <input
                    id="reg-input-adashe"
                    type="number"
                    placeholder="Initial Adashé ₦"
                    value={initialAdashe}
                    onChange={(e) => setInitialAdashe(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Optional Goal targets */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Thrift savings goals/targets (Optional)</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[10px] text-amber-500 font-extrabold font-sans">
                     ★
                  </span>
                  <input
                    id="reg-input-savings-goal"
                    type="number"
                    placeholder="Savings Goal ₦"
                    value={initialSavingsGoal}
                    onChange={(e) => setInitialSavingsGoal(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[10px] text-purple-600 font-extrabold font-sans">
                     ✦
                  </span>
                  <input
                    id="reg-input-adashe-goal"
                    type="number"
                    placeholder="Adashé Goal ₦"
                    value={initialAdasheGoal}
                    onChange={(e) => setInitialAdasheGoal(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* SECTION 2: Initial Active Loan & Guarantor/NextOfKin (Optional) */}
          <div className="space-y-4">
            
            {/* GUARANTOR & NEXT OF KIN PANE */}
            <div className="space-y-4 pt-1">
              {/* Guarantor header */}
              <div className="flex items-center space-x-1.5 text-slate-800 border-b border-slate-50 pb-1.5">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span className="font-sans font-bold text-xs">Guarantor Information (Optional)</span>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    id="reg-input-guar-name"
                    type="text"
                    placeholder="Guarantor Name"
                    value={guarName}
                    onChange={(e) => setGuarName(e.target.value)}
                    className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                  />
                  <input
                    id="reg-input-guar-phone"
                    type="text"
                    placeholder="Phone"
                    value={guarPhone}
                    onChange={(e) => setGuarPhone(e.target.value)}
                    className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                  />
                  <input
                    id="reg-input-guar-relation"
                    type="text"
                    placeholder="Relationship"
                    value={guarRelation}
                    onChange={(e) => setGuarRelation(e.target.value)}
                    className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                  />
                </div>
                <div>
                  <input
                    id="reg-input-guar-address"
                    type="text"
                    placeholder="Guarantor Residential Address"
                    value={guarAddress}
                    onChange={(e) => setGuarAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                  />
                </div>
              </div>

              {/* Next of kin header */}
              <div className="flex items-center space-x-1.5 text-slate-800 border-b border-slate-50 pb-1.5">
                <HeartHandshake className="h-4.5 w-4.5 text-sky-600" />
                <span className="font-sans font-bold text-xs">Next of Kin Details (Optional)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  id="reg-input-nok-name"
                  type="text"
                  placeholder="NOK Name"
                  value={nokName}
                  onChange={(e) => setNokName(e.target.value)}
                  className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                />
                <input
                  id="reg-input-nok-phone"
                  type="text"
                  placeholder="Phone"
                  value={nokPhone}
                  onChange={(e) => setNokPhone(e.target.value)}
                  className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                />
                <input
                  id="reg-input-nok-relation"
                  type="text"
                  placeholder="Relationship"
                  value={nokRelation}
                  onChange={(e) => setNokRelation(e.target.value)}
                  className="bg-slate-50 border border-slate-250 p-2 rounded text-xs"
                />
              </div>
            </div>

            {/* INITIAL ACTIVE LOAN (OPTIONAL) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  id="reg-input-has-loan"
                  type="checkbox"
                  checked={hasInitialLoan}
                  onChange={(e) => setHasInitialLoan(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">Assign Initial Loan Immediately</span>
              </label>

              {hasInitialLoan ? (
                <div className="space-y-3 pt-1 border-t border-slate-200 text-xs text-slate-700 animate-in fade-in duration-150">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Loan classification</label>
                      <select
                        id="reg-loan-type"
                        value={initialLoanType}
                        onChange={(e) => setInitialLoanType(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded py-1 px-2 text-xs outline-none"
                      >
                        <option value="business">Business Loan</option>
                        <option value="agric">Agric Loan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Weekly Plan Frequency</label>
                      {initialLoanType === 'business' ? (
                        <select
                          id="reg-loan-business-freq"
                          value={initialLoanFrequency}
                          onChange={(e) => setInitialLoanFrequency(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 rounded py-1 px-2 text-xs outline-none"
                        >
                          <option value="weekly">Weekly Plan (16 Weeks)</option>
                          <option value="bi-weekly">Bi-Weekly Plan (8 pay.)</option>
                          <option value="monthly">Monthly Plan (4 pay.)</option>
                        </select>
                      ) : (
                        <span className="block text-[10px] text-emerald-800 bg-emerald-50/50 p-1.5 rounded font-bold">4 Months grace starts</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-widest mb-1">Outstanding Loan Balance (₦)</label>
                    <input
                      id="reg-loan-principal"
                      type="number"
                      value={initialLoanPrincipal}
                      onChange={(e) => setInitialLoanPrincipal(e.target.value)}
                      placeholder="e.g. 50000"
                      className="w-full bg-white border border-slate-200 rounded py-1.5 px-3 text-xs outline-none font-mono font-bold text-slate-800"
                    />
                    <p className="text-[10px] text-slate-500 font-sans mt-1">
                      Note: Set the starting outstanding amount directly. Interest calculation is disabled on registration initialization.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

          </div>

        </div>

        {/* Action button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4" id="reg-footer-action">
          <p className="text-[10px] text-slate-400 font-mono text-center sm:text-left">
            New customer ID is registered as: <strong>{activeId}</strong>. Image SVG avatar will generate automatically.
          </p>
          <button
            id="submit-register-btn"
            type="submit"
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold py-3 px-6 rounded-lg transition shadow-md shadow-emerald-900/10 flex items-center justify-center gap-2"
          >
            <UserPlus className="h-4.5 w-4.5" />
            <span>Submit Customer Admission</span>
          </button>
        </div>

      </form>
    </div>
  );
}
