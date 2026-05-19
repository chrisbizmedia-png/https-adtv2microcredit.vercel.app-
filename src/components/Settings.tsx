import React, { useState } from 'react';
import { useAppState } from '../state';
import { 
  Settings as SettingsIcon, 
  Database, 
  ShieldCheck, 
  UserSquare, 
  Users, 
  Trash2, 
  Download, 
  Upload, 
  RefreshCw, 
  Plus, 
  CheckCircle, 
  AlertCircle,
  Sparkles
} from 'lucide-react';

export default function Settings() {
  const { 
    state, 
    addGroup, 
    addOfficer, 
    deleteCustomer, // for data reset options
    deleteAllCustomers,
    deleteGroup,
    deleteAllGroups,
    backupData,
    restoreData,
    resetToDemo,
    uploadDataToCloud
  } = useAppState();

  // Settings State Managers
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  const [groupInput, setGroupInput] = useState<string>('');
  const [officerInput, setOfficerInput] = useState<string>('');

  const [restoreJson, setRestoreJson] = useState<string>('');
  const [selectedCustToDelete, setSelectedCustToDelete] = useState<string>('');
  
  // Messaging state
  const [success, setSuccess] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!newPassword) {
      setError('Password cannot be blank.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Save to local storage
    localStorage.setItem('AWAKE_SECRET_KEY', newPassword);
    setSuccess('Administrative credential password updated successfully!');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleBackupDownload = () => {
    setSuccess('');
    try {
      const dataStr = backupData();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `AWAKE_ADTv2_BACKUP_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSuccess('Data backup file successfully downloaded!');
    } catch (err: any) {
      setError('Backup failed: ' + err.message);
    }
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!restoreJson.trim()) {
      setError('Please paste a valid JSON backup string first.');
      return;
    }

    try {
      restoreData(restoreJson.trim());
      setSuccess('Ledger restored successfully! Re-rendering system states.');
      setRestoreJson('');
    } catch (err: any) {
      setError('Restore failed. Invalid format: ' + (err.message || err));
    }
  };

  const handleAddGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    const g = groupInput.trim();
    if (!g) {
      setError('Group name cannot be blank.');
      return;
    }

    try {
      addGroup(g);
      setSuccess(`Group division "${g}" successfully added!`);
      setGroupInput('');
    } catch (err: any) {
      setError(err.message || 'Failed to add group');
    }
  };

  const handleAddOfficerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    const o = officerInput.trim();
    if (!o) {
      setError('Officer code cannot be blank.');
      return;
    }

    try {
      addOfficer(o);
      setSuccess(`Credit officer code "${o}" successfully added!`);
      setOfficerInput('');
    } catch (err: any) {
      setError(err.message || 'Failed to add officer');
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6" id="settings-tab-view">
      
      {/* Header */}
      <div>
        <h2 className="font-sans font-bold text-2xl text-slate-900 leading-tight">System Settings & Data Control</h2>
        <p className="text-xs text-slate-400 font-mono">Manage collections groups, credentials, offline backups, and restore operations.</p>
      </div>

      {/* Global message boards */}
      {success && (
        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-xs font-bold border border-emerald-100 flex items-center gap-2">
          <CheckCircle className="h-4.5 w-4.5" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="bg-rose-50 text-rose-700 p-3 rounded-lg text-xs font-bold border border-rose-100 flex items-center gap-2">
          <AlertCircle className="h-4.5 w-4.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="settings-bento-grid">
        
        {/* CARD 1: Groups & Officers lists */}
        <section className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="group-officers-settings">
          <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
            <Users className="h-5 w-5 text-emerald-600" />
            <h3 className="font-sans font-bold text-sm">Communities & Personnel Registries</h3>
          </div>

          {/* Group adding */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Active Community Groups</h4>
              {state.groups.length > 0 && (
                <button
                  id="delete-all-groups-btn"
                  type="button"
                  onClick={() => {
                    if (window.confirm('⚠️ CRITICAL ADVISORY:\nAre you absolutely sure you want to delete ALL groups?\n\nThis will completely purge all groups, ALL registered members, and ALL recorded transaction logs from the platform. This action cannot be undone.')) {
                      deleteAllGroups();
                      setSuccess('All community groups, customer records, and ledger balances have been completely purged.');
                    }
                  }}
                  className="text-[9.5px] font-mono font-bold text-rose-600 hover:text-rose-800 tracking-wider hover:underline"
                >
                  Delete All Groups
                </button>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2 py-1">
              {state.groups.map(g => {
                const memberCount = state.customers.filter(c => c.group === g).length;
                return (
                  <div 
                    key={g} 
                    className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 text-xs font-semibold pl-2.5 pr-2 py-1 rounded-full border border-slate-200"
                  >
                    <span>{g} Group ({memberCount})</span>
                    <button
                      type="button"
                      title={`Delete ${g} group and all its ${memberCount} members`}
                      onClick={() => {
                        if (window.confirm(`Are you absolutely sure you want to delete "${g} Group"?\nThis will permanently delete the group and ALL of its ${memberCount} registered members and all associated history!`)) {
                          deleteGroup(g);
                          setSuccess(`"${g} Group" and all its registered member records have been successfully deleted.`);
                        }
                      }}
                      className="text-rose-600 hover:text-rose-800 p-0.5 hover:bg-rose-50 rounded transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleAddGroupSubmit} className="flex gap-2">
              <input
                id="add-group-input"
                type="text"
                placeholder="New Group Name"
                value={groupInput}
                onChange={(e) => setGroupInput(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex-1 font-semibold outline-none focus:border-emerald-500"
              />
              <button
                id="add-group-btn"
                type="submit"
                className="bg-slate-900 text-white font-sans font-bold text-xs px-4 py-2 hover:bg-slate-800 rounded-lg flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>
          </div>

          <hr className="border-slate-55" />

          {/* Officers lists */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Active Credit Officers</h4>
            <div className="flex flex-wrap gap-1.5 py-1">
              {state.creditOfficers.map(o => (
                <span 
                  key={o} 
                  className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-100"
                >
                  Officer {o}
                </span>
              ))}
            </div>

            <form onSubmit={handleAddOfficerSubmit} className="flex gap-2">
              <input
                id="add-officer-input"
                type="text"
                placeholder="New Credit Officer Initials"
                value={officerInput}
                onChange={(e) => setOfficerInput(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex-1 font-semibold outline-none focus:border-emerald-500"
              />
              <button
                id="add-officer-btn"
                type="submit"
                className="bg-slate-900 text-white font-sans font-bold text-xs px-4 py-2 hover:bg-slate-800 rounded-lg flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>
          </div>
        </section>

        {/* CARD 2: Credentials changing options */}
        <section className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="password-credential-settings">
          <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="font-sans font-bold text-sm">Security & Access Passwords</h3>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">New Administrator Password</label>
              <input
                id="setting-new-password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">Confirm administrator Password</label>
              <input
                id="setting-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs outline-none"
              />
            </div>

            <button
              id="update-password-btn"
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold py-2 px-4 rounded-lg transition"
            >
              Update Security Credentials
            </button>
          </form>
        </section>

        {/* CARD 3: Multi-Device Cloud Sync */}
        <section className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm space-y-5" id="cloud-sync-settings">
          <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
            <RefreshCw className={`h-5 w-5 text-indigo-600 ${isCloudSyncing ? 'animate-spin' : ''}`} />
            <h3 className="font-sans font-bold text-sm">Multi-Device Cloud Synchronization</h3>
          </div>
          
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
             <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                   <p className="text-xs font-bold text-indigo-900">Cloud Sync is Active</p>
                   <p className="text-[10px] text-indigo-700 leading-relaxed">
                     Your data is automatically synced to the AWAKE Cloud. Changes made on this device will appear on all other connected devices in real-time.
                   </p>
                </div>
             </div>
          </div>

          <div className="space-y-3">
             <p className="text-[11px] text-slate-500">
               If you have existing data from a previous session that isn't appearing on other devices, you can manually force a cloud migration.
             </p>
             <button
                onClick={async () => {
                  setIsCloudSyncing(true);
                  try {
                    await uploadDataToCloud();
                    setSuccess('Data successfully migrated to the AWAKE Cloud! All devices are now in sync.');
                  } catch (err: any) {
                    setError('Migration failed: ' + err.message);
                  } finally {
                    setIsCloudSyncing(false);
                  }
                }}
                disabled={isCloudSyncing}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-sans text-xs font-bold py-3 rounded-lg shadow-sm transition flex items-center justify-center gap-2"
             >
               {isCloudSyncing ? (
                 <RefreshCw className="h-4 w-4 animate-spin" />
               ) : (
                 <Upload className="h-4 w-4" />
               )}
               <span>{isCloudSyncing ? 'Syncing...' : 'Force Sync All Data to Cloud'}</span>
             </button>
          </div>
        </section>

        {/* CARD 4: Database control - Backing up */}
        <section className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="db-backup-settings">
          <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
            <Database className="h-5 w-5 text-emerald-600" />
            <h3 className="font-sans font-bold text-sm">Database Export Portfolio</h3>
          </div>

          <div className="text-xs text-slate-500 leading-relaxed space-y-3 font-medium">
            <p>Save all ledger transactions, customers registries, admission balances, and credit cycles metadata to a local JSON file backup.</p>
            <p>Exporting takes less than 2 seconds and guarantees safety because all files are saved client-side.</p>
            
            <button
              id="download-backup-btn"
              onClick={handleBackupDownload}
              className="mt-2 bg-slate-900 text-white font-sans text-xs font-bold py-3 px-5 rounded-lg shadow hover:bg-slate-805 transition flex items-center gap-2"
            >
              <Download className="h-4.5 w-4.5" />
              <span>Download System Backup JSON</span>
            </button>
          </div>
        </section>

        {/* CARD 4: Database control - Restoring */}
        <section className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="db-restore-settings">
          <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-50 pb-2">
            <Upload className="h-5 w-5 text-indigo-600" />
            <h3 className="font-sans font-bold text-sm">Reconstruction & Ledger Import</h3>
          </div>

          <form onSubmit={handleRestoreSubmit} className="space-y-4">
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Paste the JSON code block from a previous offline backup to restore account balances and transactions instantly.
            </p>

            <textarea
              id="restore-json-textarea"
              rows={4}
              value={restoreJson}
              onChange={(e) => setRestoreJson(e.target.value)}
              placeholder='Paste JSON database output here (e.g. {"customers": [...], "transactions": [...], ...})'
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono outline-none focus:border-indigo-500"
            />

            <div className="flex items-center gap-3">
              <button
                id="submit-restore-btn"
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-bold py-2.5 px-4 rounded-lg transition"
              >
                Reconstruct Ledger File
              </button>

              <button
                id="reset-demo-btn"
                type="button"
                onClick={() => {
                  if (window.confirm('Reset database back to the demo mock data? ALL newly entered transactions will be deleted.')) {
                    resetToDemo();
                    setSuccess('Database successfully reset to realistic demo mock entries.');
                  }
                }}
                className="text-xs bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 font-bold py-2.5 px-4 rounded-lg transition flex items-center gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset Demo Records</span>
              </button>
            </div>
          </form>
        </section>

        {/* CARD 5: Danger Zone & Clear-out Registries */}
        <section className="bg-white p-5 rounded-xl border border-rose-100 shadow-sm space-y-5" id="danger-zone-purges">
          <div className="flex items-center space-x-2 text-rose-800 border-b border-rose-50 pb-2">
            <Trash2 className="h-5 w-5 text-rose-600" />
            <h3 className="font-sans font-bold text-sm text-slate-800">Danger Zone: Data Purges</h3>
          </div>

          <div className="space-y-4">
            {/* Delete Single Customer */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Delete Single Customer</label>
              <p className="text-[11px] text-slate-500 font-medium font-sans">Permanently delete a single customer record and their corresponding transaction log history.</p>
              
              <div className="flex gap-2">
                <select
                  id="delete-customer-select"
                  value={selectedCustToDelete}
                  onChange={(e) => setSelectedCustToDelete(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs flex-1 font-semibold outline-none focus:border-rose-500 text-slate-700"
                >
                  <option value="">-- Choose Customer to Delete --</option>
                  {state.customers.map(c => (
                    <option key={c.id} value={c.id}>
                      #{c.id} - {c.name} ({c.group} Group)
                    </option>
                  ))}
                </select>
                <button
                  id="delete-single-cust-btn"
                  type="button"
                  disabled={!selectedCustToDelete}
                  onClick={() => {
                    const customer = state.customers.find(c => c.id === selectedCustToDelete);
                    if (!customer) return;
                    if (window.confirm(`Are you absolutely sure you want to delete customer "${customer.name}" (ID: #${customer.id})?\nThis action is permanent and will wipe out all their savings and loan balances and transaction logs!`)) {
                      deleteCustomer(selectedCustToDelete);
                      setSuccess(`Customer "${customer.name}" and all their transaction logs successfully deleted.`);
                      setSelectedCustToDelete('');
                    }
                  }}
                  className={`font-sans font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition ${
                    selectedCustToDelete
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            </div>

            <hr className="border-rose-100" />

            {/* Delete All Customers */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono font-bold text-rose-600 uppercase tracking-widest">Bulk Delete Customers</label>
              <p className="text-[11px] text-slate-500 font-medium font-sans">Delete ALL customers and all recorded transactions. Active groups and officers will persist.</p>
              
              <button
                id="delete-all-cust-btn"
                type="button"
                disabled={state.customers.length === 0}
                onClick={() => {
                  if (window.confirm(`⚠️ CRITICAL WARNING: You are about to delete ALL ${state.customers.length} registered customers and ALL transaction logs in the database!\n\nThis is completely irreversible. Are you absolutely certain?`)) {
                    deleteAllCustomers();
                    setSuccess('All customer records and transaction registers have been successfully deleted.');
                    setSelectedCustToDelete('');
                  }
                }}
                className={`font-sans font-bold text-xs px-5 py-3 rounded-lg flex items-center gap-2 transition ${
                  state.customers.length > 0
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 w-full justify-center'
                    : 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed w-full justify-center'
                }`}
              >
                <Trash2 className="h-4.5 w-4.5" />
                <span>Delete All Customers ({state.customers.length})</span>
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
