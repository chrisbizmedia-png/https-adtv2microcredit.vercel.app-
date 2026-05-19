import React, { useState, useEffect } from 'react';
import { useAppState } from '../state';
import { motion } from 'motion/react';
import TekanLogo from './TekanLogo';
import { initAuth, googleSignIn, logout as googleLogout } from '../lib/firebase';
import { searchDriveFiles, getFileData, DriveFile } from '../lib/drive';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  UserPlus, 
  Eye, 
  EyeOff, 
  HelpCircle, 
  Fingerprint, 
  Users, 
  TrendingUp, 
  Compass, 
  Clock, 
  CheckCircle,
  Building,
  Search,
  Image as ImageIcon,
  Loader2,
  ExternalLink,
  LogOut
} from 'lucide-react';

export default function Login() {
  const { login, registerUser, state, updateLogo } = useAppState();

  // Active form Tab: 'login' | 'register' | 'drive'
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'drive'>('login');

  // Input bindings
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [regUsername, setRegUsername] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regRole, setRegRole] = useState<'Admin' | 'Credit Officer'>('Credit Officer');

  // Drive Search
  const [driveQuery, setDriveQuery] = useState<string>('logo');
  const [driveResults, setDriveResults] = useState<DriveFile[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(true);

  // Toggles
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showRegPassword, setShowRegPassword] = useState<boolean>(false);

  // Status logs
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    const unsubscribe = initAuth((user) => {
      setGoogleUser(user);
      setIsGoogleLoading(false);
    }, () => {
      setGoogleUser(null);
      setIsGoogleLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setSuccess('Connected to Google! You can now access your Workspace files.');
        setActiveTab('drive');
        handleDriveSearch();
      }
    } catch (err: any) {
      setError(err.message || 'Google Auth failed');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleDriveSearch = async () => {
    setIsSearching(true);
    setError('');
    try {
      const results = await searchDriveFiles(driveQuery);
      setDriveResults(results);
      if (results.length === 0) {
        setError(`No files found matching "${driveQuery}" in your Google Drive.`);
      }
    } catch (err: any) {
      setError(err.message || 'Drive search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectLogo = async (file: DriveFile) => {
    try {
      setSuccess(`Setting logo from file: ${file.name}...`);
      const dataUrl = await getFileData(file.id);
      updateLogo(dataUrl);
      setSuccess(`Application logo updated successfully!`);
    } catch (err: any) {
      setError('Failed to fetch file data. The file might not be an accessible image.');
    }
  };



  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const res = login(username, password);
    if (!res.success) {
      setError(res.error || 'Authentication error.');
    } else {
      setSuccess('Access verified! Securing entry channels...');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const res = registerUser(regUsername, regPassword, regRole);
    if (!res.success) {
      setError(res.error || 'Registration failed.');
    } else {
      setSuccess(`Account "${regUsername}" registered successfully! You can now switch to Login.`);
      // Auto pre-fill on login screen
      setUsername(regUsername);
      setPassword(regPassword);
      setRegUsername('');
      setRegPassword('');
      setActiveTab('login');
    }
  };



  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 md:p-8 overflow-y-auto selection:bg-emerald-500 selection:text-white" id="awake-login-viewport">
      {/* Background grids */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      
      <div className="w-full max-w-5xl bg-slate-950/80 backdrop-blur-md rounded-3xl border border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10" id="login-bento-wrapper">
        
        {/* Left column: Brand/Mission Statement block */}
        <section className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-905 to-emerald-950 p-8 md:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 relative overflow-hidden" id="login-branding-pannel">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          {/* Logo brand head */}
          <div className="space-y-3" id="logo-branding-head">
            <div className="flex items-center space-x-2.5">
              <div className="bg-emerald-950/50 p-1 rounded-xl border border-emerald-500/30 shadow-lg flex items-center justify-center">
                <TekanLogo size={42} hideText={true} />
              </div>
              <span className="font-sans font-extrabold text-white text-xl tracking-tight uppercase">AWAKE Ledger</span>
            </div>
            
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              AWAKE microcredit services of TEKAN Peace Desk • Nigeria
            </span>
          </div>

          {/* Emblem Showcase - High Fidelity brand logo presentation */}
          <div className="flex flex-col items-center justify-center my-6 space-y-2 animate-fade-in" id="emblem-showcase-container">
            <div className="bg-slate-900/60 p-4 rounded-3xl border border-slate-800/80 shadow-2xl relative group max-w-[210px] w-full aspect-square flex items-center justify-center">
              {/* Spinning dashed boundary representing currency cycles and peace coordination */}
              <div className="absolute inset-0 border border-dashed border-emerald-500/20 rounded-3xl animate-spin-slow group-hover:border-emerald-500/40 transition-colors duration-300" />
              <TekanLogo size={150} hideText={false} className="drop-shadow-[0_0_20px_rgba(16,185,129,0.18)] group-hover:scale-105 transition-transform duration-500 relative z-10" />
            </div>
            <p className="text-[9px] text-slate-500 font-mono tracking-wider text-center max-w-[220px]">
              The official Peace Desk Emblem: Wreath, Cross, and Holy Bible overlaid on the map of Nigeria.
            </p>
          </div>

          {/* Center visual: Real-time statistics summaries */}
          <div className="my-8 space-y-6" id="branding-statistics-summary">
            <h3 className="font-sans font-bold text-lg text-slate-100 leading-tight">Empowering Communities, Sustaining Growth</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Operationalizing ledger auditing, and agricultural & business credit tracking for the regional Peace Field offices. Fully self-contained offline ledger.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold mb-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Cycle rate</span>
                </div>
                <div className="text-lg font-extrabold text-white">19% / 20%</div>
                <span className="text-[9px] text-slate-500 font-mono">Business / Agric Standard</span>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold mb-1">
                  <Users className="h-3.5 w-3.5" />
                  <span>Groups</span>
                </div>
                <div className="text-lg font-extrabold text-white">{state.groups.length} Communities</div>
                <span className="text-[9px] text-slate-500 font-mono">Peace, Faith, Bege, Grace</span>
              </div>
            </div>
          </div>

          {/* Footer of logo block */}
          <div className="pt-6 border-t border-slate-800/60 flex items-center justify-between text-slate-550 text-[10px] font-mono" id="login-branch-foot">
            <div className="flex items-center space-x-1">
              <Clock className="h-3.5 w-3.5 text-emerald-500" />
              <span>Session local time 2026</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <Compass className="h-3.5 w-3.5" />
              <span>v2.2.0 Nigeria</span>
            </div>
          </div>
        </section>

        {/* Right column: Form viewport */}
        <section className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-between space-y-6" id="login-form-viewport">
          
          {/* Header controls for Tab Switching */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4" id="login-form-tabs-bar">
            <div>
              <h2 className="font-sans font-extrabold text-xl text-white">Personnel Gate</h2>
              <p className="text-xs text-slate-500 font-mono">Select credentials or authenticate below.</p>
            </div>
            
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                id="tab-login-btn"
                onClick={() => { setActiveTab('login'); setError(''); setSuccess(''); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'login' ? 'bg-emerald-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
              >
                Sign In
              </button>
              <button
                id="tab-register-btn"
                onClick={() => { setActiveTab('register'); setError(''); setSuccess(''); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'register' ? 'bg-emerald-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
              >
                Sign Up
              </button>
              <button
                id="tab-drive-btn"
                onClick={() => { setActiveTab('drive'); setError(''); setSuccess(''); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'drive' ? 'bg-emerald-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
              >
                Sync Logo
              </button>
            </div>
          </div>

          {/* Success or error readouts */}
          {error && (
            <div className="bg-rose-950/40 text-rose-350 p-3 rounded-lg text-xs font-bold border border-rose-800/50 flex items-center gap-2" id="login-error-output">
              <Fingerprint className="h-4.5 w-4.5 text-rose-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="bg-emerald-950/40 text-emerald-350 p-3 rounded-lg text-xs font-bold border border-emerald-800/50 flex items-center gap-2" id="login-success-output">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* SWITCH FOR ACTIVE FORMS */}
          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-input-form">
              <div className="space-y-4">
                {/* Username */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">User Identity Code / Email</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      id="login-username-input"
                      type="text"
                      required
                      placeholder="e.g. admin or GPK"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>

                {/* Password input */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">Secret Passcode</label>
                    <span className="text-[10px] text-slate-500 font-mono">Nigeria Off-grid Standard</span>
                  </div>
                  
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      id="login-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
                    />
                    <button
                      id="login-password-visibility-btn"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-350 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Secure portal Submit */}
              <button
                id="submit-login-portal-btn"
                type="submit"
                className="w-full bg-emerald-500 text-slate-950 font-sans font-extrabold text-xs py-3 rounded-xl hover:bg-emerald-450 tracking-wider uppercase transition shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer"
              >
                Access Secure Portal
              </button>
            </form>
          ) : activeTab === 'register' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="register-input-form">
              <div className="space-y-4">
                {/* Username */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Create User Code / Initials</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <UserPlus className="h-4 w-4" />
                    </span>
                    <input
                      id="register-username-input"
                      type="text"
                      required
                      placeholder="e.g. Officer_Dan, RM, or lekuk@gmail.com"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>

                {/* Password input */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Assign Private Passcode</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      id="register-password-input"
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
                    />
                    <button
                      id="register-password-visibility-btn"
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-350 cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Role select */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">Authority Role Level</label>
                  <select
                    id="register-role-select"
                    value={regRole}
                    onChange={(e: any) => setRegRole(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-emerald-500 transition"
                  >
                    <option value="Credit Officer">Field Credit Officer (Limited Access)</option>
                    <option value="Admin">System Administrator (Full Control)</option>
                  </select>
                </div>
              </div>

              {/* Secure register Submit */}
              <button
                id="submit-register-portal-btn"
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-sans font-extrabold text-xs py-3 rounded-xl hover:opacity-90 tracking-wider uppercase transition shadow-lg shadow-emerald-500/10 cursor-pointer"
              >
                Register Personnel ID
              </button>
            </form>
          ) : (
            <div className="space-y-6" id="drive-integration-viewport">
              {!googleUser ? (
                <div className="space-y-6 text-center py-4">
                  <div className="bg-slate-900/40 p-6 rounded-2xl border border-dotted border-slate-700">
                    <ImageIcon className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-sm font-bold text-white mb-2">Connect Google Drive</h3>
                    <p className="text-xs text-slate-400 mb-6">
                      Sign in with your Google account to browse and select the official logo for the AWAKE application.
                    </p>
                    <button
                      onClick={handleGoogleLogin}
                      disabled={isGoogleLoading}
                      className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-sans font-bold text-xs py-3 px-6 rounded-xl hover:bg-slate-100 transition shadow-xl"
                    >
                      {isGoogleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                        <svg className="h-4 w-4" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                      )}
                      <span>Sign in with Google</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full overflow-hidden border border-emerald-500/30">
                        <img src={googleUser.photoURL} alt="" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white leading-tight">{googleUser.displayName}</p>
                        <p className="text-[9px] text-slate-500 font-mono">{googleUser.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => { googleLogout(); setGoogleUser(null); }}
                      className="p-2 text-slate-500 hover:text-rose-400 transition"
                      title="Disconnect Google"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search for image files (e.g. logo, aistudio pic)..."
                      value={driveQuery}
                      onChange={(e) => setDriveQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleDriveSearch()}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-24 text-xs font-semibold text-white outline-none focus:border-emerald-500 transition"
                    />
                    <button
                      onClick={handleDriveSearch}
                      disabled={isSearching}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-500 text-slate-900 text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-400 transition"
                    >
                      {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Search'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1" id="drive-results-grid">
                    {driveResults.map((file) => (
                      <div 
                        key={file.id}
                        className="bg-slate-900/40 border border-slate-800 rounded-xl p-3 hover:border-emerald-500/50 transition group cursor-pointer"
                        onClick={() => handleSelectLogo(file)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 bg-slate-800 rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center">
                            {file.thumbnailLink ? (
                              <img src={file.thumbnailLink} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-slate-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-slate-200 truncate">{file.name}</p>
                            <button className="text-[9px] text-emerald-500 font-bold hover:underline">
                              Set as Logo
                            </button>
                          </div>
                          <a 
                            href={file.webViewLink} 
                            target="_blank" 
                            rel="noreferrer"
                            className="p-1.5 text-slate-600 hover:text-slate-300 transition"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                    {!isSearching && driveResults.length === 0 && (
                      <div className="col-span-full py-8 text-center text-slate-600">
                        <p className="text-xs italic">Use the search bar above to find your logo in Google Drive.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Card: SECURED ACCESS NOTICE */}
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40 space-y-2 text-center" id="credentials-quick-directory">
            <div className="flex items-center justify-center space-x-1.5 text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-300">Authorized Personnel Only</h4>
            </div>
            <p className="text-[10px] text-slate-550 font-sans leading-relaxed">
              This system is restricted to authorized AWAKE microcredit services of TEKAN Peace Desk credit officers and administrators. 
              All financial operations, edits, and audits are verified and recorded securely in the ledger.
            </p>
          </div>

        </section>

      </div>
    </div>
  );
}
