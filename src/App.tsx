import React, { useState, useEffect } from 'react';
import { StateProvider, useAppState } from './state';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DailyCollections from './components/DailyCollections';
import CustomerProfiles from './components/CustomerProfiles';
import AiAdvisor from './components/AiAdvisor';
import TransactionRegister from './components/TransactionRegister';
import Disbursements from './components/Disbursements';
import WithdrawalAdjustmentRegister from './components/WithdrawalAdjustmentRegister';
import LoanCalculator from './components/LoanCalculator';
import NewRegistration from './components/NewRegistration';
import Settings from './components/Settings';
import Reports from './components/Reports';
import Login from './components/Login';
import AdtSheets from './components/AdtSheets';
import AdasheSheets from './components/AdasheSheets';
import MemberMarketplace from './components/MemberMarketplace';
import DraggableWorkspace from './components/DraggableWorkspace';
import LeaderGallery from './components/LeaderGallery';
import { ErrorBoundary } from './lib/safeParser';

function AppContent() {
  const { isLoggedIn } = useAppState();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [draggableMode, setDraggableMode] = useState<boolean>(() => {
    return localStorage.getItem('awake_draggable_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('awake_draggable_mode', String(draggableMode));
  }, [draggableMode]);

  // Router dispatcher
  const renderTabContent = () => {
    switch (currentTab) {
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
      case 'marketplace':
        return <MemberMarketplace />;
      default:
        return <Dashboard />;
    }
  };

  // If the user registry is not logged in / authenticated, lock screen and display Login portal
  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-800 flex flex-col md:flex-row relative font-sans antialiased" id="awake-app-layout">
      
      {/* Left Side navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        isOpen={mobileMenuOpen} 
        setIsOpen={setMobileMenuOpen} 
        draggableMode={draggableMode}
        setDraggableMode={setDraggableMode}
      />

      {/* Right Side primary viewport space */}
      <main className="flex-1 min-w-0 max-h-screen overflow-y-auto w-full md:w-auto" id="main-viewport-scroller">
        {!draggableMode && <LeaderGallery />}
        {draggableMode ? (
          <DraggableWorkspace
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            onCloseWorkspace={() => setDraggableMode(false)}
          />
        ) : (
          renderTabContent()
        )}
      </main>

    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StateProvider>
        <AppContent />
      </StateProvider>
    </ErrorBoundary>
  );
}
