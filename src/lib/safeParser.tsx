import React, { Component, ErrorInfo, ReactNode } from 'react';

/**
 * Robust numerical sanitizer.
 * Strips out currency symbols (e.g. ₦, $, €), commas, and alpha characters.
 * Ensures we can safely accept any type of symbols or currency signs from users.
 */
export function safeParseFloat(val: any, fallback: number = 0): number {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'number') return isNaN(val) ? fallback : val;
  
  const str = String(val)
    .replace(/₦/g, '')
    .replace(/,/g, '')
    .trim();
  
  // Extract number pattern if mixed with random words/symbols
  const match = str.match(/-?\d+(\.\d+)?/);
  if (match) {
    const num = parseFloat(match[0]);
    return isNaN(num) ? fallback : num;
  }
  
  const num = parseFloat(str);
  return isNaN(num) ? fallback : num;
}

export function safeParseInt(val: any, fallback: number = 0): number {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'number') return isNaN(val) ? fallback : Math.floor(val);
  
  const str = String(val)
    .replace(/₦/g, '')
    .replace(/,/g, '')
    .trim();
  
  const match = str.match(/-?\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    return isNaN(num) ? fallback : num;
  }
  
  const num = parseInt(str, 10);
  return isNaN(num) ? fallback : num;
}

/**
 * Simple text escape function to ensure string searching or handling doesn't break
 * due to special RegExp characters entered by the user.
 */
export function escapeRegex(stringText: string) {
  return stringText.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&');
}

/**
 * Beautiful, interactive React Error Boundary for crash resilience.
 */
interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled component exception:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleSoftReset = () => {
    // Attempt soft reset of current tabs
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleClearDraftState = () => {
    if (confirm('Verify: Would you like to reset system data to default demo state to heal database corruption? Your current records will be restored to defaults.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  private handleExportBackup = () => {
    try {
      const dataStr = localStorage.getItem('awake_adt2_state_v3') || '{}';
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `awake_emergency_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } catch (err) {
      alert('Unable to extract backup: ' + err);
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-2xl w-full bg-slate-900 border border-red-500/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden space-y-6">
            
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 text-2xl shrink-0">
                ⚠️
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-white">Self-Healing Session Safeguard Active</h2>
                <p className="text-xs text-rose-300 font-mono mt-0.5">
                  An unexpected component exception or corrupt symbol sequence was detected.
                </p>
              </div>
            </div>

            {/* Error Diagnostics view */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Diagnostic Details</span>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 overflow-auto max-h-40 font-mono text-xs text-rose-400">
                <p className="font-bold">Error: {this.state.error?.message || 'Unknown runtime error'}</p>
                {this.state.error?.stack && (
                  <pre className="text-[10px] text-slate-500 mt-2 whitespace-pre-wrap leading-tight">
                    {this.state.error.stack}
                  </pre>
                )}
              </div>
            </div>

            {/* Recommendations / Actions panel */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Recovery Options</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-1">
                  <strong className="text-xs text-slate-200">Option 1: Soft Reinstate</strong>
                  <p className="text-[10.5px] text-slate-400">Attempts to refresh state cache and load the current menu without losing items.</p>
                </div>
                <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-1">
                  <strong className="text-xs text-slate-200">Option 2: Safe Backup</strong>
                  <p className="text-[10.5px] text-slate-400">Save your entered customer ledger data to a JSON backup file before wiping anything.</p>
                </div>
              </div>
            </div>

            {/* Interactive button layout */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-end">
              <button
                type="button"
                onClick={this.handleExportBackup}
                className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-bold transition-all text-slate-300"
              >
                📥 Rescue Data Backup
              </button>
              <button
                type="button"
                onClick={this.handleClearDraftState}
                className="px-4 py-2.5 rounded-xl border border-red-900/40 bg-red-950/20 hover:bg-red-950/40 text-red-300 text-xs font-bold transition-all"
              >
                💥 Factory Reset DB
              </button>
              <button
                type="button"
                onClick={this.handleSoftReset}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-lg active:scale-95"
              >
                🔄 Refresh Session
              </button>
            </div>

          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
