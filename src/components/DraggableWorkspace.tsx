import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAppState } from '../state';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { 
  Minimize2, 
  Maximize2, 
  X, 
  Layout, 
  Grid, 
  Sparkles, 
  Layers, 
  EyeOff, 
  RefreshCw, 
  Save, 
  RotateCcw,
  Zap,
  LayoutGrid,
  Laptop
} from 'lucide-react';

// Import all sub-components so we can render them inside windows
import Dashboard from './Dashboard';
import DailyCollections from './DailyCollections';
import CustomerProfiles from './CustomerProfiles';
import AiAdvisor from './AiAdvisor';
import TransactionRegister from './TransactionRegister';
import Disbursements from './Disbursements';
import WithdrawalAdjustmentRegister from './WithdrawalAdjustmentRegister';
import LoanCalculator from './LoanCalculator';
import NewRegistration from './NewRegistration';
import Settings from './Settings';
import AdtSheets from './AdtSheets';
import AdasheSheets from './AdasheSheets';
import Reports from './Reports';

// Define the shape of each draggable window
export interface WindowItem {
  id: string; // matches sidebar menu ids
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  colorTheme: 'emerald' | 'amber' | 'sky' | 'rose' | 'indigo' | 'purple' | 'violet' | 'teal' | 'lime' | 'cyan' | 'pink' | 'slate';
  icon: any;
}

interface DraggableWorkspaceProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onCloseWorkspace: () => void;
}

export default function DraggableWorkspace({ currentTab, setCurrentTab, onCloseWorkspace }: DraggableWorkspaceProps) {
  const { state } = useAppState();
  const workspaceRef = useRef<HTMLDivElement>(null);
  
  // Track zIndex incremental peak so clicked window always goes on top
  const [maxZIndex, setMaxZIndex] = useState<number>(10);

  // Load / Initialize draggable windows
  const [windows, setWindows] = useState<WindowItem[]>(() => {
    const saved = localStorage.getItem('awake_draggable_windows_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error reading saved workspace layouts:", e);
      }
    }
    
    // Default windows spec
    return [
      { id: 'dashboard', title: 'Operational Dashboard', isOpen: true, isMinimized: false, isMaximized: false, x: 20, y: 20, width: 880, height: 600, zIndex: 5, colorTheme: 'emerald', icon: '🌱' },
      { id: 'daily-collection', title: 'Daily Collections Ledger', isOpen: false, isMinimized: false, isMaximized: false, x: 60, y: 70, width: 850, height: 580, zIndex: 1, colorTheme: 'amber', icon: '💰' },
      { id: 'post-transaction', title: 'Post Transaction Entry', isOpen: false, isMinimized: false, isMaximized: false, x: 100, y: 50, width: 720, height: 600, zIndex: 1, colorTheme: 'lime', icon: '➕' },
      { id: 'disbursements', title: 'Capital Disbursements Registry', isOpen: false, isMinimized: false, isMaximized: false, x: 140, y: 110, width: 820, height: 550, zIndex: 1, colorTheme: 'sky', icon: '💸' },
      { id: 'profiles', title: 'Individual Borrower Profiles', isOpen: false, isMinimized: false, isMaximized: false, x: 180, y: 90, width: 880, height: 600, zIndex: 1, colorTheme: 'indigo', icon: '👥' },
      { id: 'registration', title: 'New Borrower Onboarding', isOpen: false, isMinimized: false, isMaximized: false, x: 220, y: 150, width: 700, height: 550, zIndex: 1, colorTheme: 'teal', icon: '📝' },
      { id: 'adjustments-register', title: 'Ledger Audit Adjustment Trails', isOpen: false, isMinimized: false, isMaximized: false, x: 260, y: 130, width: 800, height: 500, zIndex: 1, colorTheme: 'violet', icon: '🪵' },
      { id: 'ai-advisor', title: 'AI Decision Desk & Policy Analyst', isOpen: false, isMinimized: false, isMaximized: false, x: 300, y: 40, width: 740, height: 600, zIndex: 1, colorTheme: 'purple', icon: '🧠' },
      { id: 'calculator', title: 'Loan Amortization Calculator', isOpen: false, isMinimized: false, isMaximized: false, x: 340, y: 80, width: 560, height: 550, zIndex: 1, colorTheme: 'cyan', icon: '🧮' },
      { id: 'adt-sheets', title: 'ADT Sheet Generator (Print Roll)', isOpen: false, isMinimized: false, isMaximized: false, x: 80, y: 120, width: 850, height: 550, zIndex: 1, colorTheme: 'pink', icon: '📋' },
      { id: 'adashe-sheets', title: 'Adashe Daily Savings Sheets', isOpen: false, isMinimized: false, isMaximized: false, x: 120, y: 160, width: 850, height: 550, zIndex: 1, colorTheme: 'rose', icon: '🏦' },
      { id: 'reports', title: 'Summary & P&L Reports', isOpen: false, isMinimized: false, isMaximized: false, x: 380, y: 120, width: 850, height: 600, zIndex: 1, colorTheme: 'violet', icon: '📄' },
      { id: 'settings', title: 'Microcredit Protocol System Settings', isOpen: false, isMinimized: false, isMaximized: false, x: 400, y: 200, width: 620, height: 450, zIndex: 1, colorTheme: 'slate', icon: '⚙️' }
    ];
  });

  // Keep workspace status in sync with incoming sidebar clicks!
  useEffect(() => {
    if (currentTab) {
      setWindows(prev => {
        // Find if this window exists and matches the current active menu tab
        let updatedWindows = [...prev];
        let exists = updatedWindows.find(w => w.id === currentTab);
        
        // Dynamic fallback injection for newer modules if user has old localStorage cache
        if (!exists && currentTab === 'reports') {
          exists = { id: 'reports', title: 'Summary & P&L Reports', isOpen: true, isMinimized: false, isMaximized: false, x: 180, y: 100, width: 850, height: 600, zIndex: maxZIndex + 1, colorTheme: 'violet', icon: '📄' };
          updatedWindows.push(exists);
        }

        if (!exists) return prev;

        const nextZ = maxZIndex + 1;
        setMaxZIndex(nextZ);

        return updatedWindows.map(w => {
          if (w.id === currentTab) {
            return {
              ...w,
              isOpen: true,
              isMinimized: false,
              zIndex: nextZ
            };
          }
          return w;
        });
      });
    }
  }, [currentTab, maxZIndex]);

  // Save layout configurations in LocalStorage automatically on windows array shifts
  const saveWorkspaceLayout = (overrideList?: WindowItem[]) => {
    const listToSave = overrideList || windows;
    localStorage.setItem('awake_draggable_windows_v1', JSON.stringify(listToSave));
  };

  // Reset standard cascade spacing positions
  const handleCascadeLayout = () => {
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);

    const cascaded = windows.map((w, index) => {
      return {
        ...w,
        isMinimized: false,
        isMaximized: false,
        x: 30 + (index * 25) % (workspaceRef.current ? workspaceRef.current.clientWidth - 400 : 300),
        y: 20 + (index * 25) % (workspaceRef.current ? workspaceRef.current.clientHeight - 300 : 250),
        zIndex: index + 1
      };
    });
    setWindows(cascaded);
    setMaxZIndex(cascaded.length + 2);
    saveWorkspaceLayout(cascaded);
  };

  // Align open windows neatly in a tiled matrix style
  const handleTileLayout = () => {
    const opened = windows.filter(w => w.isOpen && !w.isMinimized);
    if (opened.length === 0) return;

    const cols = Math.ceil(Math.sqrt(opened.length));
    const rows = Math.ceil(opened.length / cols);
    
    const containerW = workspaceRef.current ? workspaceRef.current.clientWidth : 1200;
    const containerH = workspaceRef.current ? workspaceRef.current.clientHeight : 700;

    const wWidth = Math.max(350, Math.floor((containerW - 40) / cols));
    const wHeight = Math.max(300, Math.floor((containerH - 80) / rows));

    let index = 0;
    const tiled = windows.map(w => {
      if (w.isOpen && !w.isMinimized) {
        const col = index % cols;
        const row = Math.floor(index / cols);
        index++;
        return {
          ...w,
          isMaximized: false,
          x: 20 + col * wWidth,
          y: 20 + row * (wHeight + 15),
          width: wWidth - 15,
          height: wHeight - 20,
        };
      }
      return w;
    });

    setWindows(tiled);
    saveWorkspaceLayout(tiled);
  };

  // Minimize all windows at once
  const handleMinimizeAll = () => {
    const updated = windows.map(w => ({ ...w, isMinimized: true }));
    setWindows(updated);
    saveWorkspaceLayout(updated);
  };

  // Restore or maximize all
  const handleRestoreAll = () => {
    const updated = windows.map(w => ({ ...w, isMinimized: false }));
    setWindows(updated);
    saveWorkspaceLayout(updated);
  };

  // Close all windows
  const handleCloseAll = () => {
    const updated = windows.map(w => ({ ...w, isOpen: false }));
    setWindows(updated);
    saveWorkspaceLayout(updated);
  };

  // Focus high index on window hover / hold of header
  const focusWindow = (id: string) => {
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);
    setWindows(prev => prev.map(w => {
      if (w.id === id) {
        return { ...w, zIndex: nextZ };
      }
      return w;
    }));
  };

  // Update window params
  const patchWindow = (id: string, patches: Partial<WindowItem>) => {
    setWindows(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, ...patches } : w);
      saveWorkspaceLayout(updated);
      return updated;
    });
  };

  // Render individual component router dispatcher for window body
  const renderWindowContent = (id: string) => {
    switch (id) {
      case 'dashboard':
        return <Dashboard />;
      case 'daily-collection':
        return <DailyCollections />;
      case 'profiles':
        return <CustomerProfiles />;
      case 'ai-advisor':
        return <AiAdvisor />;
      case 'post-transaction':
        return <TransactionRegister />;
      case 'disbursements':
        return <Disbursements />;
      case 'adjustments-register':
        return <WithdrawalAdjustmentRegister />;
      case 'calculator':
        return <LoanCalculator />;
      case 'registration':
        return <NewRegistration />;
      case 'settings':
        return <Settings />;
      case 'adt-sheets':
        return <AdtSheets />;
      case 'adashe-sheets':
        return <AdasheSheets />;
      case 'reports':
        return <Reports />;
      default:
        return <div className="p-4 text-center text-slate-400">Loading module...</div>;
    }
  };

  // Theme border / header styling lookup table matching our rich recipe design guidelines
  const getThemeColors = (theme: string) => {
    switch (theme) {
      case 'emerald':
        return {
          banner: 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white',
          glow: 'shadow-[0_15px_40px_rgba(16,185,129,0.18)] border-emerald-500/30',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        };
      case 'amber':
        return {
          banner: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(245,158,11,0.18)] border-amber-500/30',
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
        };
      case 'sky':
        return {
          banner: 'bg-gradient-to-r from-sky-500 via-indigo-500 to-blue-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(14,165,233,0.18)] border-sky-500/30',
          badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20'
        };
      case 'rose':
        return {
          banner: 'bg-gradient-to-r from-rose-500 via-pink-500 to-red-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(244,63,94,0.18)] border-rose-500/30',
          badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
        };
      case 'indigo':
        return {
          banner: 'bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-505 text-white',
          glow: 'shadow-[0_15px_40px_rgba(99,102,241,0.18)] border-indigo-500/30',
          badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
        };
      case 'purple':
        return {
          banner: 'bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-750 text-white',
          glow: 'shadow-[0_15px_40px_rgba(168,85,247,0.18)] border-purple-500/30',
          badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
        };
      case 'violet':
        return {
          banner: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(139,92,246,0.18)] border-violet-500/30',
          badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20'
        };
      case 'teal':
        return {
          banner: 'bg-gradient-to-r from-teal-600 to-emerald-500 text-white',
          glow: 'shadow-[0_15px_40px_rgba(20,184,166,0.18)] border-teal-500/30',
          badge: 'bg-teal-500/10 text-teal-400 border-teal-500/20'
        };
      case 'lime':
        return {
          banner: 'bg-gradient-to-r from-lime-650 via-emerald-600 to-teal-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(132,204,22,0.18)] border-lime-500/30',
          badge: 'bg-lime-500/10 text-lime-400 border-lime-500/20'
        };
      case 'cyan':
        return {
          banner: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(6,182,212,0.18)] border-cyan-500/30',
          badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
        };
      case 'pink':
        return {
          banner: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white',
          glow: 'shadow-[0_15px_40px_rgba(236,72,153,0.18)] border-pink-500/30',
          badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20'
        };
      case 'slate':
      default:
        return {
          banner: 'bg-gradient-to-r from-slate-700 via-slate-650 to-slate-800 text-white',
          glow: 'shadow-[0_15px_40px_rgba(100,116,139,0.15)] border-slate-500/20',
          badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
        };
    }
  };

  return (
    <div 
      className="relative w-full h-screen bg-slate-950 text-slate-200 overflow-hidden flex flex-col justify-between"
      id="draggable-workspace-root"
      ref={workspaceRef}
    >
      {/* 1. Creative Tech Grid background - matching brutalist/hardware dashboard glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute inset-0 bg-radial-gradient from-emerald-500/5 via-transparent to-transparent pointer-events-none" />

      {/* 2. Top Administrative Console Panel */}
      <header className="relative z-30 bg-slate-900/40 backdrop-blur-md border-b border-slate-800/80 px-6 py-3 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Workspace Brand and Metadata status */}
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-500 flex items-center justify-center text-slate-950 shadow-lg shrink-0">
            <Layers className="h-5 w-5 font-black text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-sans font-black text-xs uppercase tracking-wider text-slate-100">
                AWAKE Command Center Workspace
              </h2>
              <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-mono font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
                ACTIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              Draggable Multi-Window Cockpit Panel • Drag titles to reposition, resize at corners.
            </p>
          </div>
        </div>

        {/* Floating controls toolbar */}
        <div className="flex flex-wrap items-center gap-2" id="workspace-controls-toolbar">
          
          <button
            onClick={handleCascadeLayout}
            className="px-3 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all hover:bg-slate-800 active:scale-95 cursor-pointer"
            title="Spatially cascade all financial ledger windows"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Cascade</span>
          </button>

          <button
            onClick={handleTileLayout}
            className="px-3 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all hover:bg-slate-800 active:scale-95 cursor-pointer"
            title="Auto-arrange active windows in a beautiful grid"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tile Grid</span>
          </button>

          <div className="h-6 w-[1px] bg-slate-800 shrink-0" />

          {/* Quick minimize / close macros */}
          <button
            onClick={handleMinimizeAll}
            className="px-2 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-400 hover:text-slate-200 text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="Minimize all windows to dock"
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleRestoreAll}
            className="px-2 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-400 hover:text-slate-200 text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="Restore all minimized windows"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCloseAll}
            className="px-2 py-1.5 rounded-xl border border-transparent hover:border-red-950 hover:bg-red-950/20 text-slate-400 hover:text-red-400 text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="Secure All Windows"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              if (window.confirm("Restore default coordinates and sizes?")) {
                localStorage.removeItem('awake_draggable_windows_v1');
                window.location.reload();
              }
            }}
            className="px-2 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-400 hover:text-slate-200 text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="Reset system geometry coordinates"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
          </button>

          <div className="h-6 w-[1px] bg-slate-800 shrink-0" />

          {/* Return to Classic Toggle */}
          <button
            onClick={onCloseWorkspace}
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold hover:brightness-110 shadow-lg shadow-emerald-500/10 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Laptop className="h-3.5 w-3.5" />
            <span>Classic Tab View</span>
          </button>
        </div>
      </header>

      {/* 3. Infinite Canvas Workspace Stage Window Render Base */}
      <div 
        className="flex-1 w-full relative z-10 overflow-hidden" 
        id="workspace-stage"
      >
        <AnimatePresence mode="popLayout">
          {windows
            .filter(w => w.isOpen && !w.isMinimized)
            .map(w => {
              const theme = getThemeColors(w.colorTheme);
              return (
                <WindowWrapper
                  key={w.id}
                  windowItem={w}
                  themeColors={theme}
                  onFocus={() => focusWindow(w.id)}
                  onMinimize={() => patchWindow(w.id, { isMinimized: true })}
                  onClose={() => patchWindow(w.id, { isOpen: false })}
                  onUpdatePosition={(x, y) => patchWindow(w.id, { x, y })}
                  onUpdateSize={(width, height) => patchWindow(w.id, { width, height })}
                >
                  <div className="h-full w-full select-text antialiased">
                    {renderWindowContent(w.id)}
                  </div>
                </WindowWrapper>
              );
            })}
        </AnimatePresence>

        {/* Empty Stage Help Text */}
        {windows.filter(w => w.isOpen && !w.isMinimized).length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 z-0">
            <Layout className="h-16 w-16 text-slate-800 mb-4 animate-pulse" />
            <h3 className="font-sans font-black text-slate-400 text-base">Dashboard Canvas Is Empty</h3>
            <p className="text-xs text-slate-550 max-w-md mt-2 font-medium">
              Click any category item on the left Sidebar navigation panel, or use the Command dock below to instantly spawn draggable finance ledger modules!
            </p>
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => patchWindow('dashboard', { isOpen: true, isMinimized: false })}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
              >
                🌱 Open Dashboard
              </button>
              <button 
                onClick={handleCascadeLayout}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl text-xs font-semibold text-slate-300 hover:text-indigo-400 transition"
              >
                ⚡ Restore Elements
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Bottom Interactive Apple/Windows Translucent Cockpit Dock */}
      <footer 
        className="relative z-30 bg-slate-900/60 backdrop-blur-lg border-t border-slate-800 px-6 py-3.5 shrink-0 flex flex-col md:flex-row items-center justify-between gap-4"
        id="workspace-taskbar-dock"
      >
        <div className="text-[10px] text-indigo-400 font-mono tracking-widest font-extrabold flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-amber-400 animate-bounce" />
          <span>AWAKE MICROCREDIT SERVICES OF TEKAN PEACE DESK COCKPIT v2.2</span>
        </div>

        {/* Dock Center Link Map Grid */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl" id="interactive-dock-inner">
          {windows.map(w => {
            const isWindowOpen = w.isOpen;
            const isWindowMinimized = w.isMinimized;
            const isActive = isWindowOpen && !isWindowMinimized;

            return (
              <button
                key={w.id}
                onClick={() => {
                  focusWindow(w.id);
                  if (!isWindowOpen) {
                    patchWindow(w.id, { isOpen: true, isMinimized: false });
                  } else if (isWindowMinimized) {
                    patchWindow(w.id, { isMinimized: false });
                  } else {
                    // Toggles minimized if already open and clicked inside dock
                    patchWindow(w.id, { isMinimized: true });
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-xs outline-none select-none active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 border-slate-500 text-slate-100 font-black shadow-md'
                    : isWindowOpen && isWindowMinimized
                    ? 'bg-slate-900/40 border-slate-800/80 text-slate-400 font-semibold'
                    : 'bg-slate-950/20 border-transparent text-slate-550 hover:bg-slate-900 hover:text-slate-300'
                }`}
                title={`Open/Focus ${w.title}`}
              >
                <span>{w.icon}</span>
                <span className="hidden leading-none xl:inline text-[11px]">{w.id.replace('-', ' ').replace('adt', 'ADT').replace('adashe', 'Weekly Adashe')}</span>
                
                {/* Active status pip indicators */}
                <span className={`w-1.5 h-1.5 rounded-full ${
                  isActive 
                    ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' 
                    : isWindowOpen && isWindowMinimized
                    ? 'bg-amber-400'
                    : 'bg-slate-800'
                }`} />
              </button>
            );
          })}
        </div>

        {/* Metric diagnostic system summary */}
        <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
          <span>COOPERATIVE_SYNC:</span>
          <span className="text-emerald-500 font-extrabold">{state.customers.length} REGISTERS</span>
        </div>
      </footer>
    </div>
  );
}

interface WindowWrapperProps {
  windowItem: WindowItem;
  themeColors: { banner: string; glow: string; badge: string };
  onFocus: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onUpdatePosition: (x: number, y: number) => void;
  onUpdateSize: (w: number, h: number) => void;
  children: React.ReactNode;
}

function WindowWrapper({ 
  windowItem, 
  themeColors, 
  onFocus, 
  onMinimize, 
  onClose, 
  onUpdatePosition, 
  onUpdateSize,
  children 
}: WindowWrapperProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  
  // Custom drag controls so we can trigger standard framer motion dragging ONLY from titlebar drag handles
  const dragControls = useDragControls();

  // Internal coordinates tracker synced with user drag
  const handleDragEnd = (event: any, info: any) => {
    if (windowRef.current) {
      // Calculate final target coordinates relativised to the current client layout viewport bounds
      const nextX = windowItem.x + info.offset.x;
      const nextY = windowItem.y + info.offset.y;
      onUpdatePosition(nextX, nextY);
    }
  };

  // Tracking size resize interactions dynamically
  useEffect(() => {
    if (!windowRef.current) return;
    
    // Set initial size
    windowRef.current.style.width = `${windowItem.width}px`;
    windowRef.current.style.height = `${windowItem.height}px`;

    // ResizeObserver monitors CSS resizing done native/drag coordinate handles
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        // Check difference and update standard parents
        if (width > 50 && height > 50) {
          // Avoid setting size state recursively by checking if they actually changed significantly
          if (Math.abs(width - windowItem.width) > 10 || Math.abs(height - windowItem.height) > 10) {
            onUpdateSize(Math.ceil(width), Math.ceil(height));
          }
        }
      }
    });

    observer.observe(windowRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      id={`draggable-window-${windowItem.id}`}
      ref={windowRef}
      drag
      dragControls={dragControls}
      dragListener={false} // Disable standard drag on whole window so input buttons and text interact accurately!
      dragMomentum={false}
      dragElastic={0.06}
      onDragEnd={handleDragEnd}
      onPointerDown={onFocus}
      className={`bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-2xl flex flex-col cursor-default ${themeColors.glow} max-w-[95vw] max-h-[85vh]`}
      style={{
        position: 'absolute',
        left: windowItem.x,
        top: windowItem.y,
        width: windowItem.width,
        height: windowItem.height,
        zIndex: windowItem.zIndex,
        resize: 'both', // Standard browser corner resize enabled!
        overflow: 'hidden',
      }}
    >
      {/* A. TITLE BAR HEADER (Holding drag handle) */}
      <div 
        onPointerDown={(e) => {
          onFocus();
          dragControls.start(e); // Trigger precise Framer drag controls anchor sequence
        }}
        className={`px-4 py-2.5 flex items-center justify-between cursor-grab active:cursor-grabbing select-none shrink-0 ${themeColors.banner}`}
        id={`drag-handle-${windowItem.id}`}
      >
        <div className="flex items-center space-x-2">
          <span className="text-sm shrink-0">{windowItem.icon}</span>
          <span className="font-sans font-black text-xs tracking-wide truncate max-w-[250px] md:max-w-md block">
            {windowItem.title}
          </span>
        </div>

        {/* Window controls actions */}
        <div className="flex items-center space-x-1.5 shrink-0">
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            className="w-5.5 h-5.5 rounded-full hover:bg-white/20 flex items-center justify-center text-white transition-all active:scale-90"
            title="Minimize Window"
          >
            <Minimize2 className="h-3 w-3" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-5.5 h-5.5 rounded-full hover:bg-red-500 flex items-center justify-center text-white transition-all active:scale-90"
            title="Close Module Window"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* B. WINDOW SCROLLABLE BODY FRAME */}
      <div 
        className="flex-1 w-full overflow-y-auto bg-slate-50 text-slate-800 select-text"
        id={`window-body-${windowItem.id}`}
        onPointerDown={(e) => e.stopPropagation()} // Stop propagation so clicking content doesn't trigger parent drag sequences
      >
        <div className="min-h-full">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
