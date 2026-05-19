import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useAppState } from '../state';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  Sparkles, 
  Search, 
  Users2, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Brain, 
  Send, 
  TrendingUp, 
  Receipt, 
  HelpCircle,
  Clock,
  Briefcase,
  User,
  Activity,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'motion/react';

interface AIResult {
  score: string;
  recommendedLimit: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Severe';
  strengths: string[];
  risks: string[];
  analysisText: string;
  repaymentFeasibility: string;
}

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export default function AiAdvisor() {
  const { state } = useAppState();

  // Search & Navigation Coordinates
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');

  // Active customer hook
  const groupsList = useMemo(() => ['All', ...state.groups], [state.groups]);
  
  const filteredCustomers = useMemo(() => {
    return state.customers.filter(c => {
      const matchGrp = activeGroup === 'All' || c.group === activeGroup;
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.includes(searchQuery);
      return matchGrp && matchSearch;
    });
  }, [state.customers, activeGroup, searchQuery]);

  const currentCustomer = useMemo(() => {
    if (selectedCustomerId) {
      return state.customers.find(c => c.id === selectedCustomerId) || null;
    }
    return filteredCustomers[0] || null;
  }, [state.customers, selectedCustomerId, filteredCustomers]);

  // AI State Parameters
  const [isAuditing, setIsAuditing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AIResult | null>(null);

  // Advisory Chat Panel coordinates
  const [chatInput, setChatInput] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Lazy Initialization of Google Gen AI with grace check
  const generateAudit = async () => {
    if (!currentCustomer) return;
    setIsAuditing(true);
    setAiError(null);
    setAuditResult(null);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured in the system environment parameters. Please define it in your Cloud configuration.");
      }

      const aiClient = new GoogleGenAI({ apiKey });

      // Build customer context representation for Gemini
        const customerPromptContext = `
        You are a Senior Credit Officer at AWAKE microcredit services of TEKAN Peace Desk.
        Analyze the following microcredit merchant profile:
        - Customer Name: ${currentCustomer.name}
        - Customer ID: ${currentCustomer.id}
        - Group: ${currentCustomer.group}
        - Credit Officer Assigned: ${currentCustomer.creditOfficer}
        - Phone: ${currentCustomer.phone || 'None Registered'}
        - Address: ${currentCustomer.address || 'None Registered'}
        - Admission Date: ${currentCustomer.admissionDate}
        - Current Loan Balance: ₦${currentCustomer.loanBalance.toLocaleString()}
        - Savings Balance: ₦${currentCustomer.savingsBalance.toLocaleString()}
        - Savings Goal Target: ${currentCustomer.savingsGoal && currentCustomer.savingsGoal > 0 ? `₦${currentCustomer.savingsGoal.toLocaleString()} (${Math.min(100, Math.round((currentCustomer.savingsBalance / currentCustomer.savingsGoal) * 100))}% completed)` : 'Not Configured'}
        - Adashé Balance (Daily Flex Counter): ₦${currentCustomer.adasheBalance.toLocaleString()}
        - Adashé Goal Target: ${currentCustomer.adasheGoal && currentCustomer.adasheGoal > 0 ? `₦${currentCustomer.adasheGoal.toLocaleString()} (${Math.min(100, Math.round((currentCustomer.adasheBalance / currentCustomer.adasheGoal) * 100))}% completed)` : 'Not Configured'}
        - Number of Cycles Completed: ${currentCustomer.loanCycle}
        - Total Loans Collected: ${currentCustomer.totalLoansCollected}
        - Loan Form Fee Paid: ${currentCustomer.loanFormFeePaid ? 'YES' : 'NO'}
        - Guarantor details: Name: "${currentCustomer.guarantor?.name || 'None'}", Relationship: "${currentCustomer.guarantor?.relationship || 'N/A'}", Phone: "${currentCustomer.guarantor?.phone || 'N/A'}", Home Address: "${currentCustomer.guarantor?.address || 'N/A'}"
        - Next of Kin details: Name: "${currentCustomer.nextOfKin?.name || 'None'}", Relationship: "${currentCustomer.nextOfKin?.relationship || 'N/A'}", Phone: "${currentCustomer.nextOfKin?.phone || 'N/A'}"
        
        Loan History Archive:
        ${JSON.stringify(currentCustomer.loanHistory, null, 2)}

        Under the AWAKE microcredit services of TEKAN Peace Desk Microcredit Principles:
        1. Business Loans carry 19% fixed premium interest.
        2. Agricultural Loans carry 20% interest with a 4-month agricultural harvest grace-period.
        3. Mandatory Next Cycle Ratio: The expected ideal microcredit savings-to-disbursement ratio should reach at least 15% to 20%.
        4. Valid guarantor and next of kin names plus valid phones are required. Missing credentials increase risk significantly.
        5. Form Fee must be paid as audit integrity evidence.
        6. Daily Adashé contributions indicate dynamic cash flow presence. High balances demonstrate operational flexibility.

        Please construct a rigorous, structured credit rating:
        - Calculate a Credit Letter Score ('A+' for top tier, down to 'F' representing severe defaults or missing criteria).
        - Recommend a sensible cycle cash limit limit representing maximum safety bound (usually ranges from ₦20,000 to ₦250,000).
        - Determine Risk level ('Low', 'Moderate', 'High', 'Severe').
        - Extract precise listing of core Strengths and Risk warnings.
        - Give a high-caliber 3-paragraph executive analysis under Policy.
      `;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: customerPromptContext,
        config: {
          systemInstruction: "You are the ultimate automated credit officer for AWAKE micro-credit. You speak professionally, using precise financial, micro-credit risk metrics, and offer highly structured action-oriented reviews.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { 
                type: Type.STRING, 
                description: "Letter grade credit health rating, from A+, A, B, C, D to F." 
              },
              recommendedLimit: { 
                type: Type.NUMBER, 
                description: "Recommended maximum credit disbursement amount in Nigerian Naira (number only)." 
              },
              riskLevel: { 
                type: Type.STRING, 
                description: "Risk classification: Low, Moderate, High, or Severe." 
              },
              strengths: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Bullet points detailing client's positive repayment behavior, balanced savings profile, valid guarantor documents, high crop flow, etc." 
              },
              risks: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Bullet points outlining concerns like unpaid form fees, outstanding credit bounds, missing secondary phone registers, low savings ratio, etc." 
              },
              analysisText: { 
                type: Type.STRING, 
                description: "Exhaustive executive summary with clear arguments referencing their specific ledger numbers." 
              },
              repaymentFeasibility: { 
                type: Type.STRING, 
                description: "Suggestions for repayment structure (e.g., business weekly plan vs. harvest grace period) based on their crop/sale behavior." 
              }
            },
            required: ["score", "recommendedLimit", "riskLevel", "strengths", "risks", "analysisText", "repaymentFeasibility"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No data received from automated credit engines.");
      }

      const parsedResult: AIResult = JSON.parse(responseText);
      setAuditResult(parsedResult);

      // Pre-seed chat panel with structured briefing
      setChatMessages([
        {
          sender: 'assistant',
          text: `Credit Health Audit completed for **${currentCustomer.name}** (ID ${currentCustomer.id}). Let's discuss policy adjustments. Ask me questions like:
- "Why is the recommended credit ceiling set at ₦${parsedResult.recommendedLimit.toLocaleString()}?"
- "What is an ideal savings targetZara Zara should build before her next micro-payment cycle?"
- "How does agricultural grace period structure adjust Zara's risk?"`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "An unexpected system fault occurred while assessing this profile.");
    } finally {
      setIsAuditing(false);
    }
  };

  // Submit messages dynamically to the Gemini policy desk chatbot
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentCustomer) return;

    const userText = chatInput.trim();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setChatMessages(prev => [...prev, {
      sender: 'user',
      text: userText,
      timestamp: currentTime
    }]);
    setChatInput('');
    setIsSendingMessage(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is missing on settings.");
      }

      const aiClient = new GoogleGenAI({ apiKey });

      // Gather chat history context
      const chatHistoryPrompt = chatMessages.map(m => `${m.sender === 'user' ? 'Credit Officer' : 'AI Assistant'}: ${m.text}`).join('\n');

      const response = await aiClient.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          We are discussing customer: ${currentCustomer.name} (ID: ${currentCustomer.id}, Group: ${currentCustomer.group}, Address: ${currentCustomer.address || 'None'}).
          Current stats:
          - Loan Balance: ₦${currentCustomer.loanBalance.toLocaleString()}
          - Savings Balance: ₦${currentCustomer.savingsBalance.toLocaleString()} ${currentCustomer.savingsGoal && currentCustomer.savingsGoal > 0 ? `(Goal: ₦${currentCustomer.savingsGoal.toLocaleString()} - ${Math.min(100, Math.round((currentCustomer.savingsBalance / currentCustomer.savingsGoal) * 100))}% Met)` : ''}
          - Adashé Balance: ₦${currentCustomer.adasheBalance.toLocaleString()} ${currentCustomer.adasheGoal && currentCustomer.adasheGoal > 0 ? `(Goal: ₦${currentCustomer.adasheGoal.toLocaleString()} - ${Math.min(100, Math.round((currentCustomer.adasheBalance / currentCustomer.adasheGoal) * 100))}% Met)` : ''}
          - Guarantor Address: ${currentCustomer.guarantor?.address || 'None'}
          
          Adherence rules: Business Loan interest 19% (weekly payouts), Agri Loan interest 20% (4 months harvest grace). Saving target ratios are 15-20% of disbursed.
          
          Previous conversation background:
          ${chatHistoryPrompt}

          New Credit Officer query: "${userText}"

          Respond with high-accuracy, helpful, direct microcredit advice adhering to AWAKE microcredit services of TEKAN Peace Desk guidelines. Avoid fluff. Include numeric arguments when useful. Max 180 words. Keep format clean as plain text or simple markdown formatting.
        `,
        config: {
          systemInstruction: "You are the head microcredit policy consultant at AWAKE microcredit services of TEKAN Peace Desk. Ensure all replies are realistic, precise, helpful, and polite."
        }
      });

      const responseText = response.text || "No advice formulated. Undergo validation check.";
      setChatMessages(prev => [...prev, {
        sender: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err: any) {
      setChatMessages(prev => [...prev, {
        sender: 'assistant',
        text: `Error processing guidance: ${err.message || 'Server timeout. Check network status.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Helper colors mapping or badges
  const scoreColors = (score: string) => {
    const s = score.toUpperCase().trim();
    if (s.startsWith('A')) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (s.startsWith('B')) return 'bg-sky-100 text-sky-800 border-sky-300';
    if (s.startsWith('C')) return 'bg-amber-100 text-amber-800 border-amber-300';
    if (s.startsWith('D')) return 'bg-orange-100 text-orange-800 border-orange-300';
    return 'bg-rose-100 text-rose-800 border-rose-300';
  };

  const riskColors = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-100 text-emerald-900 font-bold border-emerald-200';
      case 'Moderate': return 'bg-sky-100 text-sky-900 font-bold border-sky-200';
      case 'High': return 'bg-amber-100 text-amber-900 font-bold border-amber-200';
      case 'Severe': return 'bg-rose-100 text-rose-905 font-bold border-rose-200 animate-pulse';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6" id="ai-advisor-container">
      {/* Introduction bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" id="ai-advisor-header">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700">
            <Sparkles className="h-6 w-6 text-emerald-600 animate-pulse" />
            <span className="font-mono text-xs font-bold tracking-widest uppercase bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded">
              AI Desk Integration
            </span>
          </div>
          <h2 className="font-sans font-extrabold text-2xl text-slate-900 leading-tight">
            AWAKE Automated Policy & Credit Health Auditor
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Empowered by Gemini 3. Assess borrower ratings, perform custom rule auditing, and run real-time risk simulations.
          </p>
        </div>

        {/* Search Coordinates */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="ai-coach-search"
            type="text"
            placeholder="Search UID or Client Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 placeholder-slate-400 outline-none focus:border-emerald-500 shadow-sm"
          />
        </div>
      </div>

      {/* Select Group Nav Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-1" id="ai-groups-navigator">
        {groupsList.map(grp => (
          <button
            key={grp}
            id={`ai-group-tab-${grp}`}
            onClick={() => {
              setActiveGroup(grp);
              setSelectedCustomerId(''); // reset profile coordinate to load first in group
              setAuditResult(null); // clean preview
              setChatMessages([]);
              setMobileView('list');
            }}
            className={`px-4 py-2 text-xs font-bold font-sans rounded-lg transition-all ${
              activeGroup === grp
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-105'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Users2 className="h-3.5 w-3.5" />
              {grp} {grp !== 'All' ? 'Group' : ''}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile Tab Toggle Bar */}
      <div className="flex lg:hidden bg-slate-200/60 p-1 rounded-xl border border-slate-300/40 text-[11px] shrink-0 font-mono" id="ai-mobile-toggle">
        <button
          onClick={() => setMobileView('list')}
          className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
            mobileView === 'list'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Client Directory ({filteredCustomers.length})
        </button>
        <button
          onClick={() => setMobileView('detail')}
          disabled={!currentCustomer}
          className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
            mobileView === 'detail'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-800 disabled:opacity-45'
          }`}
        >
          Assessment Advisor {currentCustomer ? `(#${currentCustomer.id})` : ''}
        </button>
      </div>

      {/* Primary Split Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ai-primary-split-layout">
        
        {/* PANEL A: Client Selection Directory Table (4 columns space) */}
        <div className={`lg:col-span-4 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between h-[72vh] ${mobileView === 'detail' ? 'hidden lg:flex' : 'flex'}`} id="ai-client-list">
          <div className="overflow-y-auto shrink-1" id="ai-clients-scroller">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                  <th className="py-3 px-3 font-bold">UID</th>
                  <th className="py-3 px-3 font-bold">Name</th>
                  <th className="py-3 px-3 block text-right font-bold">Cycle (Loans)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map(client => {
                    const isSelected = currentCustomer && currentCustomer.id === client.id;
                    const hasActiveLoan = client.loanBalance > 0;
                    return (
                      <tr
                        key={client.id}
                        id={`ai-row-item-${client.id}`}
                        onClick={() => {
                          setSelectedCustomerId(client.id);
                          setAuditResult(null); // reset analysis to force fresh generation
                          setChatMessages([]);
                          setMobileView('detail');
                        }}
                        className={`hover:bg-slate-50 cursor-pointer transition ${
                          isSelected ? 'bg-emerald-50/50 font-semibold text-emerald-950 border-l-4 border-emerald-600' : 'text-slate-600'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono font-bold">{client.id}</td>
                        <td className="py-3 px-3 font-sans">
                          <div>
                            <p className="font-bold">{client.name}</p>
                            <span className="text-[10px] text-slate-400">{client.group} • Officer {client.creditOfficer}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-500">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${hasActiveLoan ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                            Cycle {client.loanCycle}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={3} className="py-12 text-center font-mono text-slate-400">
                      No clients found matching selections.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 p-3 border-t border-slate-100 text-[11px] font-mono text-slate-400 flex justify-between items-center">
            <span>Evaluating {filteredCustomers.length} clients</span>
            <span>AWAKE Automated AI Desk</span>
          </div>
        </div>

        {/* PANEL B: Assessment Auditor Area & Chat Interface (8 columns space) */}
        <div className={`lg:col-span-8 space-y-4 ${mobileView === 'list' ? 'hidden lg:block' : 'block'}`} id="ai-auditor-workspace">
          
          {/* Mobile navigation back reference to list directories */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileView('list')}
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-xs font-mono font-bold border border-slate-200 hover:bg-slate-50 bg-white shadow-sm rounded-xl px-3 py-2 shrink-0 mb-2"
            >
              ← Back to Client Directory
            </button>
          </div>

          {currentCustomer ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="ai-detailed-split">
              
              {/* SIDE 1: Scoring Sheet Auditor */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between h-[72vh] overflow-y-auto" id="ai-assessor-board">
                <div className="space-y-6">
                  {/* Basic Coordinate Summary */}
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <img 
                      src={currentCustomer.photoUrl} 
                      alt="" 
                      className="h-12 w-12 rounded-lg bg-emerald-50 border border-slate-200"
                    />
                    <div>
                      <span className="font-mono text-[9px] bg-slate-900 text-white font-bold px-1.5 py-0.5 rounded">
                        MEMBER {currentCustomer.id}
                      </span>
                      <h3 className="font-sans font-extrabold text-base text-slate-900">{currentCustomer.name}</h3>
                      <p className="text-[10px] text-slate-400 font-mono leading-none">
                        Group: {currentCustomer.group} | Savings: ₦{currentCustomer.savingsBalance.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {!auditResult && !isAuditing && !aiError && (
                    <div className="py-12 text-center space-y-4" id="ai-audit-trigger-panel">
                      <div className="h-14 w-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <Brain className="h-7 w-7" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-sans font-bold text-slate-800 text-sm">Automated Audit Available</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Process Zara's structural database details against AWAKE target metrics to formulate credit tier scores, risks, and cycle funding advice.
                        </p>
                      </div>

                      <button
                        onClick={generateAudit}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold py-2.5 px-5 rounded-xl text-xs shadow-md transition duration-200 cursor-pointer"
                        id="btn-process-ai-audit"
                      >
                        <Sparkles className="h-4 w-4" />
                        Run AI Credit Health Audit
                      </button>
                    </div>
                  )}

                  {isAuditing && (
                    <div className="py-20 text-center space-y-4" id="ai-loading-skeleton">
                      <div className="relative inline-block">
                        <div className="h-16 w-16 bg-emerald-50 animate-ping rounded-full opacity-60"></div>
                        <Brain className="h-8 w-8 text-emerald-600 absolute top-4 left-4 animate-bounce" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-sans font-bold text-slate-800 text-xs tracking-wide">
                          Evaluating Account Ledger Dynamics...
                        </h4>
                        <p className="text-[10px] font-mono text-slate-400 animate-pulse">
                          Querying Gemini models • Formulating repayment rates
                        </p>
                      </div>
                    </div>
                  )}

                  {aiError && (
                    <div className="p-4 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl space-y-3" id="ai-error-notice">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5 text-rose-600" />
                        <h4 className="font-sans font-bold text-sm">Evaluation Halted</h4>
                      </div>
                      <p className="text-xs text-rose-600 leading-relaxed font-mono">
                        {aiError}
                      </p>
                      <button
                        onClick={generateAudit}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-semibold py-1.5 px-3.5 rounded-lg text-[11px]"
                      >
                        Retry Evaluation
                      </button>
                    </div>
                  )}

                  {auditResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5"
                      id="ai-audit-output"
                    >
                      {/* Score Certificate Header */}
                      <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="space-y-1">
                          <p className="text-[9px] font-mono uppercase text-slate-400 font-bold tracking-widest">Calculated Score</p>
                          <div className="flex items-baseline space-x-1.5">
                            <span className="text-2xl font-black font-mono text-slate-900">{auditResult.riskLevel}</span>
                            <span className="text-xs text-slate-400 font-medium">risk category</span>
                          </div>
                        </div>

                        <div className="text-center font-mono">
                          <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest">Advisory Grade</p>
                          <span className={`inline-block text-2xl font-black border-2 px-3 py-1 rounded-lg ${scoreColors(auditResult.score)}`}>
                            {auditResult.score}
                          </span>
                        </div>
                      </div>

                      {/* Cash limit recommended */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="limit-repayment-bento">
                        <div className="border border-slate-100 p-3.5 rounded-xl space-y-1">
                          <p className="text-[9px] font-mono uppercase text-slate-400 font-bold tracking-widest">Cap Limitation</p>
                          <p className="text-lg font-bold font-mono text-emerald-800">
                            ₦{auditResult.recommendedLimit.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-slate-400 font-semibold">Recommended next cycle cap</p>
                        </div>
                        <div className="border border-slate-100 p-3.5 rounded-xl space-y-1">
                          <p className="text-[9px] font-mono uppercase text-slate-400 font-bold tracking-widest animate-pulse">Payment Strategy</p>
                          <p className="text-xs font-bold font-sans text-slate-800 truncate">
                            {auditResult.repaymentFeasibility}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">Policy matching frequency</p>
                        </div>
                      </div>

                      {/* Strengths List */}
                      <div className="space-y-2">
                        <div className="flex items-center space-x-1 text-emerald-800 text-xs font-bold uppercase">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span>Ledger Strengths</span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-inside">
                          {auditResult.strengths.map((str, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-emerald-500 font-bold">✓</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Risks List */}
                      <div className="space-y-2">
                        <div className="flex items-center space-x-1 text-amber-900 text-xs font-bold uppercase">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <span>Risk warnings & compliance</span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-inside">
                          {auditResult.risks.map((risk, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-amber-500 font-bold">•</span>
                              <span>{risk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Full Analysis Summary text */}
                      <div className="border-t border-slate-100 pt-4 space-y-2">
                        <span className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                          Policy Review Notes
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed text-slate-600 font-sans italic">
                          "{auditResult.analysisText}"
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 text-[10px] text-indigo-400 font-mono flex items-center justify-between">
                  <span>Gemini Credit Engine v3.0</span>
                  <span className="text-slate-400">Policy: 19% Biz | 20% Crop</span>
                </div>
              </div>

              {/* SIDE 2: Interactive Advisory Chat Box */}
              <div className="bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800 flex flex-col justify-between h-[72vh] overflow-hidden" id="ai-chat-box">
                {/* Header of Chat */}
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></div>
                    <div>
                      <h4 className="text-xs font-bold leading-none">PEACE DESK POLICY COACH</h4>
                      <span className="text-[9px] font-mono text-emerald-400">Context: {currentCustomer.name}</span>
                    </div>
                  </div>
                  <HelpCircle className="h-4 w-4 text-slate-500" />
                </div>

                {/* Message Log viewport */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans" id="ai-chat-scroller">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-slate-500">
                      <Brain className="h-8 w-8 text-slate-600 stroke-1" />
                      <p className="font-semibold text-xs text-slate-400">Ask the Policy Coach anything</p>
                      <p className="text-[10px] text-slate-500 max-w-xs">
                        Query borrower credentials, ideal savings milestones, crop harvest cycles, or how to negotiate terms.
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg, idx) => {
                      const isUser = msg.sender === 'user';
                      return (
                        <div 
                          key={idx} 
                          className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                        >
                          <span className="text-[9px] text-slate-500 font-mono font-bold">
                            {isUser ? 'DESK OFFICER' : 'POLICY COORDINATOR'} • {msg.timestamp}
                          </span>
                          <div 
                            className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                              isUser 
                                ? 'bg-emerald-600 text-white rounded-br-none' 
                                : 'bg-slate-850 text-slate-100 border border-slate-800 rounded-bl-none'
                            }`}
                          >
                            {/* Simple line break and bold markdown matcher wrapper */}
                            {msg.text.split('\n').map((line, lIdx) => {
                              // basic bullet matcher
                              const isBullet = line.trim().startsWith('-');
                              const cleanedLine = isBullet ? line.replace('-', '•') : line;
                              return (
                                <p key={lIdx} className={`${isBullet ? 'pl-2' : ''} mb-1`}>
                                  {cleanedLine}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}

                  {isSendingMessage && (
                    <div className="flex flex-col items-start space-y-1">
                      <span className="text-[9px] text-slate-500 font-mono font-bold">
                        SYSTEM AUDITOR IS TYPING...
                      </span>
                      <div className="bg-slate-850 rounded-2xl p-3 border border-slate-800 rounded-bl-none flex items-center space-x-1.5">
                        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce delay-150"></span>
                        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce delay-300"></span>
                      </div>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Question suggestions */}
                {auditResult && chatMessages.length <= 1 && (
                  <div className="px-4 py-2 bg-slate-950 font-mono text-[9px] border-t border-slate-800 space-y-1 shrink-0">
                    <span className="text-slate-500 block uppercase font-bold tracking-widest">Recommended actions</span>
                    <div className="flex flex-wrap gap-1.5 pb-1">
                      <button 
                        onClick={() => {
                          setChatInput("Draft a professional SMS text payment reminder for Zara Ibrahim.");
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded border border-slate-700 transition"
                      >
                        Create SMS Payout Reminder
                      </button>
                      <button 
                        onClick={() => {
                          setChatInput(`How does crop harvest cycle adjustment affect their recommended ₦${auditResult.recommendedLimit} cap?`);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded border border-slate-700 transition"
                      >
                        Ask Crop Cycle Adjustment
                      </button>
                    </div>
                  </div>
                )}

                {/* Submittal Input bar */}
                <form 
                  onSubmit={handleSendMessage}
                  className="p-3 bg-slate-950 border-t border-slate-850 flex items-center space-x-2 shrink-0"
                  id="ai-chat-input-row"
                >
                  <input
                    id="chat-adviser-input"
                    type="text"
                    disabled={isSendingMessage || !currentCustomer}
                    placeholder="Ask standard policy questions..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-600 disabled:opacity-50 font-sans"
                  />
                  <button
                    type="submit"
                    id="btn-send-guidance"
                    disabled={isSendingMessage || !chatInput.trim()}
                    className="p-2 ml-[1px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 text-white rounded-xl transition cursor-pointer"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400 font-mono h-[72vh] flex items-center justify-center">
              No clients matched selection criteria. Please adjust filters.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
