import React, { useState, useEffect } from 'react';
import { useAppState } from '../state';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus,
  PlusCircle, 
  TrendingUp, 
  History, 
  Calculator, 
  Settings as SettingsIcon,
  Wallet,
  Menu,
  X,
  Sparkles,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Database,
  Briefcase,
  Activity,
  HeartHandshake,
  Printer,
  Layout,
  FileText,
  Store
} from 'lucide-react';
import { CircleNairaSign } from './NairaIcons';
import TekanLogo from './TekanLogo';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  draggableMode: boolean;
  setDraggableMode: (mode: boolean) => void;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  isOpen, 
  setIsOpen,
  draggableMode,
  setDraggableMode
}: SidebarProps) {
  const { state, logout } = useAppState();
  
  // Collapse preference persistent state
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('awake_sidebar_collapsed') === 'true';
  });

  // Search filter query
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Persist sidebar collapsed status
  useEffect(() => {
    localStorage.setItem('awake_sidebar_collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const currentUser = state.currentUser || 'System Admin';

  const getInitials = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return '??';
    if (trimmed.includes('@')) {
      return trimmed.split('@')[0].substring(0, 2).toUpperCase();
    }
    const words = trimmed.split(/[\s\_-]+/);
    if (words.length > 1) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return trimmed.substring(0, 2).toUpperCase();
  };

  // Grouped Menu Definitions with corresponding icons
  const menuGroups = [
    {
      title: 'Operations Desk',
      id: 'operations',
      items: [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, badge: 'Live' },
        { id: 'daily-collection', name: 'Daily Collections', icon: Wallet },
        { id: 'post-transaction', name: 'Post Transactions', icon: PlusCircle },
        { id: 'disbursements', name: 'Disbursements', icon: CircleNairaSign },
        { id: 'adt-sheets', name: 'ADT Field Sheets', icon: Printer, badge: 'Print' },
        { id: 'adashe-sheets', name: 'Adashe Field Sheets', icon: Printer, badge: 'Print' },
      ]
    },
    {
      title: 'Client Ledgers',
      id: 'ledgers',
      items: [
        { id: 'profiles', name: 'Customer Profiles', icon: Users },
        { id: 'registration', name: 'New Registration', icon: UserPlus },
        { id: 'adjustments-register', name: 'Adjustment Register', icon: History },
      ]
    },
    {
      title: 'Member Community',
      id: 'community',
      items: [
        { id: 'marketplace', name: 'Business Marketplace', icon: Store, badge: 'New' },
      ]
    },
    {
      title: 'Intelligence & Core',
      id: 'intelligence',
      items: [
        { id: 'ai-advisor', name: 'AI Decision Desk', icon: Sparkles, badge: 'AI' },
        { id: 'reports', name: 'Summary & P&L Reports', icon: FileText, badge: 'PDF' },
        { id: 'calculator', name: 'Amortization Calc', icon: Calculator },
        { id: 'settings', name: 'System Settings', icon: SettingsIcon },
      ]
    }
  ];

  // Flat list item filter for navigation search
  const filteredGroups = menuGroups.map(group => {
    const filteredItems = group.items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...group, items: filteredItems };
  }).filter(group => group.items.length > 0);

  const hasMatches = filteredGroups.length > 0;

  return (
    <>
      {/* Mobile top navigation header (Visible only below md viewport. Fixed height, emerald theme) */}
      <div 
        className="md:hidden flex items-center justify-between bg-slate-950 text-white px-5 py-3.5 shadow-xl border-b border-slate-900 sticky top-0 z-40" 
        id="mobile-top-bar"
      >
        <div className="flex items-center space-x-2.5">
          <div className="h-9 w-9 flex-shrink-0 flex items-center justify-center">
            <TekanLogo size={36} hideText={true} />
          </div>
          <div>
            <span className="font-extrabold tracking-tight text-sm font-sans uppercase block text-white leading-tight">AWAKE Ledger</span>
            <span className="text-[7.5px] text-emerald-400 font-mono tracking-normal block uppercase font-bold -mt-0.5">AWAKE microcredit services of TEKAN Peace Desk</span>
          </div>
        </div>
        
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 hover:bg-slate-900 rounded-xl border border-slate-800 text-slate-350 transition cursor-pointer"
          aria-label="Toggle menu"
          id="mobile-menu-toggle"
        >
          {isOpen ? <X className="h-5.5 w-5.5" /> : <Menu className="h-5.5 w-5.5" />}
        </button>
      </div>

      {/* Backdrop for mobile drawer */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/75 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
          id="mobile-backdrop"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        id="sidebar-container"
        className={`fixed md:sticky top-0 left-0 bottom-0 z-50 bg-slate-950 text-slate-150 flex flex-col justify-between border-r border-slate-900 shadow-2xl transition-all duration-300 ease-in-out h-screen select-none ${
          isCollapsed ? 'md:w-20 w-72' : 'w-72'
        } ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Toggle Collapse Button (Desktop exclusive, floats on right border) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-7 -right-3 h-6.5 w-6.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 rounded-full flex items-center justify-center shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 z-50 cursor-pointer hidden md:flex"
          id="sidebar-desktop-collapse-btn"
          title={isCollapsed ? "Expand Navigation Panel" : "Collapse Navigation Panel"}
        >
          {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>

        {/* 1. BRAND SECTION (Fixed, Non-scrollable Header) */}
        <div 
          className={`p-5 border-b border-slate-900 flex flex-col justify-center transition-all duration-300 ${isCollapsed ? 'md:items-center' : 'items-start'}`} 
          id="sidebar-header-section"
        >
          {isCollapsed ? (
            <div className="relative group/logo py-1">
              <div className="h-11 w-11 flex-shrink-0 flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer relative">
                <TekanLogo size={42} hideText={true} />
                <div className="absolute top-0 right-0 h-2.5 w-2.5 bg-emerald-400 rounded-full border-2 border-slate-950 animate-pulse" />
              </div>
              {/* Logo absolute hovering tooltip on compact view */}
              <div className="absolute left-full ml-4 top-1 py-1.5 px-3 bg-slate-900 text-emerald-400 text-xs font-mono font-bold rounded-lg border border-emerald-500/30 opacity-0 group-hover/logo:opacity-100 pointer-events-none transition-all duration-300 translate-x-2 group-hover/logo:translate-x-0 shadow-2xl whitespace-nowrap z-50">
                AWAKE MICROCREDIT // NIGERIA
              </div>
            </div>
          ) : (
            <div className="w-full">
              <div className="flex items-center space-x-3 mb-1">
                <div className="flex-shrink-0 flex items-center justify-center p-0.5 animate-fade-in" id="logo-icon-bg">
                  <TekanLogo size={48} hideText={true} className="drop-shadow-lg" />
                </div>
                <div>
                  <h1 className="font-sans font-extrabold tracking-tight text-white text-base leading-tight uppercase flex items-center">
                    AWAKE <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 ml-2 rounded font-bold font-mono border border-emerald-500/20">V2.2</span>
                  </h1>
                  <p className="text-[9px] text-emerald-400 font-mono font-extrabold tracking-wider uppercase">Regional Peace Desk</p>
                </div>
              </div>
              <p className="text-[10px] text-slate-550 font-mono mt-3.5 flex items-center justify-between border-t border-slate-900/60 pt-2">
                <span>SYSTEM REGISTRY</span>
                <span className="text-emerald-500 bg-emerald-950/20 px-1.5 rounded font-bold border border-emerald-500/10">ONLINE</span>
              </p>
            </div>
          )}
        </div>

        {/* Workspace Drag Layout Mode Switcher */}
        {!isCollapsed ? (
          <div className="px-5 pt-3 pb-1" id="draggable-toggle-sidebar-wrapper">
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">
                <span>UI WORKSPACE MODE</span>
                <span className={`h-1.5 w-1.5 rounded-full ${draggableMode ? 'bg-indigo-400 shadow-[0_0_5px_#818cf8]' : 'bg-emerald-400'}`} />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setDraggableMode(false)}
                  className={`py-1.5 px-2 text-[10px] font-bold rounded-xl transition cursor-pointer flex flex-col items-center justify-center border ${
                    !draggableMode
                      ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-400 font-extrabold'
                      : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Standard</span>
                  <span className="text-[8px] font-mono opacity-80">Tabs</span>
                </button>
                <button
                  onClick={() => setDraggableMode(true)}
                  className={`py-1.5 px-2 text-[10px] font-bold rounded-xl transition cursor-pointer flex flex-col items-center justify-center border ${
                    draggableMode
                      ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-400 font-extrabold shadow-lg shadow-indigo-950/20'
                      : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Draggable</span>
                  <span className="text-[8px] font-mono opacity-80">Desktop</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center pt-2.5 pb-1">
            <button
              onClick={() => setDraggableMode(!draggableMode)}
              className={`p-2 rounded-xl border transition-all duration-300 hover:bg-slate-900 cursor-pointer group relative ${
                draggableMode
                  ? 'bg-indigo-650/10 border-indigo-500/30 text-indigo-400'
                  : 'bg-slate-950/20 border-slate-900 text-slate-400 hover:text-slate-200'
              }`}
              title={draggableMode ? "Switch to standard tab layout" : "Switch to draggable desktop workspace"}
            >
              <Layout className="h-4.5 w-4.5 cursor-pointer" />
              <div className="absolute left-full ml-3 py-1.5 px-2.5 bg-slate-955 border border-slate-800 rounded-lg text-[9px] font-mono text-slate-100 opacity-0 group-hover:opacity-100 pointer-events-none transition duration-300 whitespace-nowrap z-50">
                Workspace: {draggableMode ? 'Draggable Desktop' : 'Standard Tabs'}
              </div>
            </button>
          </div>
        )}
        {!isCollapsed && (
          <div className="px-5 pt-4 pb-1" id="search-bar-wrapper">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Audit Search (e.g. loan, reg)..."
                className="w-full bg-slate-900/50 border border-slate-900 text-[11px] font-semibold text-slate-200 placeholder-slate-550 rounded-xl py-2 pl-9 pr-8 outline-none focus:border-emerald-500/40 focus:bg-slate-900 transition-all duration-300"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  title="Clear filters"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3. SCROLLABLE MIDDLE SECTION - NAVIGATION LINKS & TICKERS */}
        <div 
          className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 space-y-5" 
          id="scrollable-menu-body"
        >
          {hasMatches ? (
            filteredGroups.map((group) => (
              <div key={group.id} className="space-y-1.5" id={`group-block-${group.id}`}>
                {/* Section Title label (Disappears/minimizes to neat horizontal dotted separators if collapsed) */}
                {isCollapsed ? (
                  <div className="flex justify-center py-2">
                    <div className="h-[2px] w-5 bg-slate-800/80 rounded" />
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 px-3 pb-1 pt-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/40" />
                    <span className="text-[9px] font-mono font-bold tracking-widest text-slate-500 uppercase">
                      {group.title}
                    </span>
                  </div>
                )}

                {/* Section navigational targets */}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        id={`nav-item-${item.id}`}
                        onClick={() => {
                          setCurrentTab(item.id);
                          setIsOpen(false);
                        }}
                        className={`w-full relative group flex items-center rounded-xl p-3 text-xs transition-all duration-300 cursor-pointer ${
                          isCollapsed ? 'justify-center' : 'space-x-3.5 px-3.5'
                        } ${
                          isActive
                            ? 'bg-gradient-to-r from-emerald-600/15 to-emerald-600/[3%] text-emerald-400 border border-emerald-500/25 shadow-sm shadow-emerald-900/10 font-bold'
                            : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-100 border border-transparent hover:border-slate-900'
                        }`}
                      >
                        {/* Selected vertical lightbar */}
                        {isActive && (
                          <span className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-emerald-500 rounded-r-md shadow-[0_0_8px_#10b981]" />
                        )}

                        <div className={`transition-transform duration-200 ${!isActive && 'group-hover:scale-110 text-slate-500 group-hover:text-emerald-400'}`}>
                          <IconComponent className={`h-[18px] w-[18px] flex-shrink-0 ${isActive ? 'text-emerald-400' : ''}`} />
                        </div>

                        {/* Collapsible/Expandable parameters */}
                        {!isCollapsed && (
                          <div className="flex-1 flex items-center justify-between min-w-0">
                            <span className="tracking-wide text-left truncate">{item.name}</span>
                            {item.badge && (
                              <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                                item.badge === 'Live' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Complete CSS absolute floating tooltip shown strictly in compact mode */}
                        {isCollapsed && (
                          <div className="absolute left-full ml-3 px-3 py-2 bg-slate-950 text-white text-[11px] font-semibold rounded-xl border border-slate-800 shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 translate-x-3 group-hover:translate-x-0 whitespace-nowrap z-50 flex items-center space-x-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span className="font-sans text-slate-100">{item.name}</span>
                            {item.badge && (
                              <span className="text-[8px] font-mono font-bold px-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 px-4" id="sidebar-no-results">
              <Database className="h-6 w-6 text-slate-700 mx-auto mb-2 animate-bounce" />
              <p className="text-[10px] font-mono text-slate-550">No search matches</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="text-[10px] text-emerald-400 underline font-semibold mt-1 tracking-wider uppercase hover:text-emerald-300 cursor-pointer block mx-auto"
              >
                Reset Search
              </button>
            </div>
          )}

          {/* 4. REAL-TIME AUDIT PERFORMANCE CAPSULE (Dials & Status Counters) */}
          <div className="pt-2" id="audit-performance-capsule">
            {isCollapsed ? (
              <div className="flex flex-col items-center space-y-3 py-3 border-t border-slate-900">
                <div className="group relative">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping cursor-pointer" />
                  <div className="absolute left-full ml-3 py-1.5 px-2.5 bg-slate-900 border border-slate-800 rounded-lg text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 whitespace-nowrap z-50">
                    CUST COUNT: {state.customers.length} REG
                  </div>
                </div>
                <div className="group relative">
                  <div className="h-2 w-2 rounded-full bg-indigo-500 cursor-pointer" />
                  <div className="absolute left-full ml-3 py-1.5 px-2.5 bg-slate-900 border border-slate-800 rounded-lg text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 whitespace-nowrap z-50">
                    LEDGER VOL: {state.transactions.length} ITEMS
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-900 rounded-2xl p-3 space-y-2 mt-2">
                <div className="flex items-center space-x-1.5 text-slate-500 font-mono text-[9px]">
                  <Activity className="h-3 w-3 text-emerald-500" />
                  <span className="font-bold tracking-widest uppercase">DESK AUDIT ENGINE</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-center" id="capsule-indicators-grid">
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-900">
                    <span className="block text-[8px] font-mono text-slate-550 font-semibold">CUST_REG</span>
                    <span className="text-xs font-mono font-extrabold text-slate-200">
                      {String(state.customers.length).padStart(3, '0')}
                    </span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-900">
                    <span className="block text-[8px] font-mono text-slate-550 font-semibold">LOG_VOL</span>
                    <span className="text-xs font-mono font-extrabold text-indigo-400">
                      {String(state.transactions.length).padStart(3, '0')}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-[8px] font-mono text-slate-600 pt-1">
                  <span>STORAGE SYNC</span>
                  <span className="text-indigo-400 font-bold flex items-center gap-1">
                    <Sparkles className="h-2 w-2 animate-pulse" />
                    MULTI_DEVICE_CLOUD
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 5. USER PROFILE FOOTER PANEL (Fixed, Non-scrollable base) */}
        <div 
          className="p-4 bg-slate-950 border-t border-slate-900 space-y-3 shrink-0" 
          id="sidebar-footer"
        >
          {isCollapsed ? (
            <div className="flex flex-col items-center space-y-4" id="compact-footer-items">
              <div className="group/avatar relative">
                <div className="h-9 w-9 bg-gradient-to-br from-emerald-600/30 to-teal-500/10 text-emerald-400 flex items-center justify-center rounded-xl border border-emerald-500/30 flex-shrink-0 font-mono font-extrabold text-xs">
                  {getInitials(currentUser)}
                </div>
                {/* Absolute popover showing profile detail */}
                <div className="absolute left-full ml-4 bottom-2 p-3 bg-slate-905 text-white text-xs rounded-xl border border-slate-800 shadow-2xl opacity-0 group-hover/avatar:opacity-100 pointer-events-none transition-all duration-300 translate-y-2 group-hover/avatar:translate-x-0 whitespace-nowrap z-50 flex flex-col space-y-1">
                  <div className="font-bold flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {currentUser}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Role: {currentUser.toLowerCase() === 'admin' || currentUser.includes('@') ? 'Administrator' : 'Credit Officer'}
                  </div>
                </div>
              </div>

              <button
                id="sidebar-sign-out-btn-compact"
                onClick={() => {
                  if (window.confirm('Are you sure you want to log out and secure this ledger session?')) {
                    logout();
                  }
                }}
                className="p-2.5 text-slate-500 hover:text-rose-450 hover:bg-rose-500/10 rounded-xl transition-all duration-300 border border-transparent hover:border-rose-950 cursor-pointer group"
                title="Secure Session Logout"
              >
                <LogOut className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between" id="user-info-row">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="h-9 w-9 bg-gradient-to-tr from-emerald-600/20 to-teal-500/5 text-emerald-400 flex items-center justify-center rounded-xl border border-emerald-500/20 flex-shrink-0 font-mono font-extrabold text-xs shadow-inner">
                    {getInitials(currentUser)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate" title={currentUser}>
                      {currentUser}
                    </p>
                    <p className="text-[9px] text-emerald-400 font-bold uppercase font-mono tracking-wider">
                      {currentUser.toLowerCase() === 'admin' || currentUser.includes('@') ? 'Administrator' : 'Credit Officer'}
                    </p>
                  </div>
                </div>
                
                <button
                  id="sidebar-sign-out-btn"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to log out and secure this ledger session?')) {
                      logout();
                    }
                  }}
                  className="p-2 text-slate-550 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-950/40 rounded-xl transition-all duration-300 cursor-pointer group"
                  title="Secure System Logout"
                >
                  <LogOut className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              <div className="mt-1 flex items-center justify-between text-[9px] text-slate-600 font-mono pt-2 border-t border-slate-900/60">
                <span>SYSTEM LOCALTIME</span>
                <span className="text-slate-500 font-bold uppercase tracking-wider">
                  SECURE_C26
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
