import React, { useState, useEffect } from 'react';
import { useAppState } from '../state';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Store, 
  Search, 
  MapPin, 
  Phone, 
  Tag, 
  TrendingUp, 
  Filter, 
  ShoppingBag,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Loader2,
  MessageSquare,
  CreditCard,
  User as UserIcon,
  Bell,
  X
} from 'lucide-react';
import { Customer } from '../types';
import { initAuth, googleSignIn } from '../lib/firebase';
import { startChat, subscribeToChats, ChatSession, createTransaction } from '../lib/marketplace';
import ChatWindow from './ChatWindow';

export default function MemberMarketplace() {
  const { state } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const { updateCustomerProfile } = useAppState();

  // Firebase Auth State
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(true);

  // Chat State
  const [activeChat, setActiveChat] = useState<{ id: string; name: string } | null>(null);
  const [myChats, setMyChats] = useState<ChatSession[]>([]);
  const [showChatList, setShowChatList] = useState(false);

  // Transaction State
  const [showTxModal, setShowTxModal] = useState<Customer | null>(null);
  const [txAmount, setTxAmount] = useState<number>(0);
  const [txProduct, setTxProduct] = useState('');
  const [isTxSubmitting, setIsTxSubmitting] = useState(false);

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

  useEffect(() => {
    if (googleUser) {
      const unsubscribe = subscribeToChats(googleUser.uid, (chats) => {
        setMyChats(chats);
      });
      return () => unsubscribe();
    } else {
      setMyChats([]);
    }
  }, [googleUser]);

  const handleOpenChat = async (member: Customer) => {
    if (!googleUser) {
      try {
        const result = await googleSignIn();
        if (!result) return;
        setGoogleUser(result.user);
      } catch (err) {
        console.error(err);
        return;
      }
    }

    try {
      // Simulate a seller ID for the member (in a real app, this would be their UID)
      const sellerId = `seller_${member.id}`;
      const chatId = await startChat(
        googleUser.uid, 
        googleUser.displayName || 'Buyer', 
        member.id, 
        member.businessName || 'Business',
        sellerId
      );
      setActiveChat({ id: chatId, name: member.businessName || member.name });
    } catch (err) {
      console.error('Failed to start chat:', err);
    }
  };

  // Registration Form State
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newBusinessCategory, setNewBusinessCategory] = useState<Customer['businessCategory']>('Retail');
  const [newBusinessLocation, setNewBusinessLocation] = useState('');
  const [newBusinessDesc, setNewBusinessDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const membersWithBusinesses = state.customers.filter(c => c.businessName);
  
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || !newBusinessName) return;

    setIsSubmitting(true);
    try {
      updateCustomerProfile(selectedMemberId, {
        businessName: newBusinessName,
        businessCategory: newBusinessCategory,
        businessLocation: newBusinessLocation,
        businessDescription: newBusinessDesc
      });
      setShowRegisterModal(false);
      // Reset form
      setSelectedMemberId('');
      setNewBusinessName('');
      setNewBusinessCategory('Retail');
      setNewBusinessLocation('');
      setNewBusinessDesc('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['All', 'Retail', 'Agric', 'Services', 'Food', 'Trade', 'Artisan', 'Tailoring'];

  const filteredBusinesses = membersWithBusinesses.filter(member => {
    const matchesSearch = 
      member.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.businessDescription?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'All' || member.businessCategory === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 bg-slate-50 min-h-full" id="marketplace-viewport">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-600 font-mono text-[10px] uppercase tracking-widest font-bold">
            <TrendingUp className="h-3 w-3" />
            <span>Economic Empowerment</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-serif font-black text-slate-900 tracking-tight">
            Member <span className="text-emerald-600">Marketplace</span>
          </h1>
          <p className="text-sm text-slate-500 max-w-xl">
            Promoting and connecting AWAKE entrepreneur businesses. Buy local, support each other, and grow together.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search businesses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
             <Filter className="h-4 w-4 text-slate-400 ml-2" />
             <select 
               value={categoryFilter}
               onChange={(e) => setCategoryFilter(e.target.value)}
               className="bg-transparent border-none text-xs font-bold text-slate-600 pr-8 focus:ring-0 outline-none cursor-pointer"
             >
               {categories.map(cat => (
                 <option key={cat} value={cat}>{cat}</option>
               ))}
             </select>
          </div>
        </div>
      </div>

      {/* Featured Banner */}
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 lg:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-emerald-500/20 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              <span>Project Excellence</span>
            </div>
            <h2 className="text-3xl lg:text-5xl font-serif font-black leading-tight">
              Empowering 250+ <br/>
              <span className="text-emerald-400">Jos Entrepreneurs</span>
            </h2>
            <p className="text-slate-400 text-sm lg:text-base leading-relaxed">
              Every loan disbursed contributes to a thriving local economy. The marketplace is where our members showcase the fruits of their hard work and AWAKE credit.
            </p>
            <button 
              onClick={() => setShowRegisterModal(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-3 rounded-xl transition flex items-center gap-2 group"
            >
              Register Your Business
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
                <Store className="h-8 w-8 text-emerald-400 mb-3" />
                <div className="text-2xl font-black">{membersWithBusinesses.length}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Active Listings</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
                <ShoppingBag className="h-8 w-8 text-rose-400 mb-3" />
                <div className="text-2xl font-black">12</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">New This Month</div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="marketplace-grid">
        <AnimatePresence mode="popLayout">
          {filteredBusinesses.map((member, idx) => (
            <motion.div
              layout
              key={member.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col h-full"
            >
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                <img 
                  src={member.photoUrl} 
                  alt={member.businessName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-black text-slate-900 border border-white/20 shadow-sm flex items-center gap-1.5">
                    <Tag className="h-3 w-3 text-emerald-600" />
                    {member.businessCategory}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                   <h3 className="text-white text-lg font-serif font-black leading-tight drop-shadow-md">
                     {member.businessName}
                   </h3>
                   <div className="flex items-center gap-1.5 text-slate-300 text-[10px] font-medium mt-1">
                      <MapPin className="h-3 w-3 text-emerald-400" />
                      {member.businessLocation}
                   </div>
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full border border-slate-200 overflow-hidden">
                    <img src={member.photoUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Entrepreneur</p>
                    <p className="text-xs font-bold text-slate-800">{member.name}</p>
                  </div>
                  <div className="ml-auto">
                     <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                       <TrendingUp className="h-3 w-3" />
                       Lvl {member.loanCycle + 1}
                     </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {member.businessDescription}
                </p>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenChat(member)}
                      className="p-2 bg-slate-50 hover:bg-emerald-500 hover:text-white rounded-xl transition group/btn flex items-center gap-1.5"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span className="text-[10px] font-bold hidden group-hover:inline">Chat</span>
                    </button>
                    <button 
                      className="p-2 bg-slate-50 hover:bg-rose-500 hover:text-white rounded-xl transition group/btn flex items-center gap-1.5"
                      onClick={() => {
                        if (!googleUser) {
                          handleOpenChat(member); // Trigger login
                        } else {
                          setShowTxModal(member);
                          setTxProduct(member.businessName || '');
                        }
                      }}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span className="text-[10px] font-bold hidden group-hover:inline">Buy</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 hover:text-emerald-600 transition truncate ml-2">
                    <Phone className="h-3 w-3" />
                    <span className="text-[9px] font-mono font-bold truncate">{member.phone}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredBusinesses.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center text-center space-y-4 italic text-slate-400">
             <Store className="h-12 w-12 opacity-20" />
             <p>No businesses found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Active Chat Window */}
      <AnimatePresence>
        {activeChat && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-[110] w-[350px]"
          >
            <ChatWindow 
              chatId={activeChat.id}
              chatName={activeChat.name}
              currentUserId={googleUser?.uid || ''}
              currentUserName={googleUser?.displayName || 'User'}
              onClose={() => setActiveChat(null)}
              onBack={myChats.length > 0 ? () => { setActiveChat(null); setShowChatList(true); } : undefined}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat List Modal */}
      <AnimatePresence>
        {showChatList && googleUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowChatList(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <h3 className="text-sm font-bold">My Conversations</h3>
                <button onClick={() => setShowChatList(false)} className="p-1 hover:bg-white/10 rounded-lg">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-2 space-y-1">
                {myChats.map(chat => (
                  <button 
                    key={chat.id}
                    onClick={() => { setActiveChat({ id: chat.id, name: chat.businessName }); setShowChatList(false); }}
                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-2xl transition group"
                  >
                     <div className="h-10 w-10 bg-slate-100 group-hover:bg-emerald-100 rounded-xl flex items-center justify-center font-bold text-slate-500 group-hover:text-emerald-600">
                       {chat.businessName.charAt(0)}
                     </div>
                     <div className="text-left flex-1 min-w-0">
                       <p className="text-xs font-bold text-slate-800 truncate">{chat.businessName}</p>
                       <p className="text-[10px] text-slate-400 truncate">{chat.lastMessage}</p>
                     </div>
                     <ChevronRight className="h-4 w-4 text-slate-300" />
                  </button>
                ))}
                {myChats.length === 0 && (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <MessageSquare className="h-8 w-8 mx-auto opacity-20" />
                    <p className="text-xs italic">No active conversations yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Button for Messages */}
      {googleUser && myChats.length > 0 && !activeChat && (
        <button 
          onClick={() => setShowChatList(true)}
          className="fixed bottom-6 right-6 z-[90] bg-slate-900 text-white p-4 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition flex items-center gap-3 group"
        >
          <div className="relative">
            <MessageSquare className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
          </div>
          <span className="text-xs font-bold pr-2">Inbox</span>
        </button>
      )}

      {/* Transaction Modal */}
      <AnimatePresence>
        {showTxModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTxModal(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 bg-rose-500 text-white">
                <div className="flex items-center gap-3">
                   <div className="p-3 bg-white/20 rounded-2xl">
                     <ShoppingBag className="h-6 w-6" />
                   </div>
                   <div>
                     <h3 className="text-xl font-serif font-black">Purchase Request</h3>
                     <p className="text-xs text-rose-100">Send a payment offer to {showTxModal.businessName}</p>
                   </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product / Service</label>
                    <input 
                      type="text"
                      value={txProduct}
                      onChange={(e) => setTxProduct(e.target.value)}
                      placeholder="What are you buying?"
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-rose-500/20 outline-none"
                    />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Offer Amount (₦)</label>
                    <input 
                      type="number"
                      value={txAmount}
                      onChange={(e) => setTxAmount(Number(e.target.value))}
                      placeholder="0.00"
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-rose-500/20 outline-none"
                    />
                 </div>

                 <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Recipient</p>
                       <p className="text-sm font-bold text-slate-800">{showTxModal.name}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Wallet Balance</p>
                       <p className="text-sm font-mono font-bold text-emerald-600">₦{state.customers.find(c => c.name === state.currentUser)?.savingsBalance.toLocaleString() || '0'}</p>
                    </div>
                 </div>

                 <div className="pt-2 flex gap-3">
                   <button 
                     onClick={() => setShowTxModal(null)}
                     className="flex-1 py-3 text-slate-500 font-bold"
                   >
                     Cancel
                   </button>
                   <button 
                     onClick={async () => {
                       setIsTxSubmitting(true);
                       try {
                         await createTransaction({
                            buyerId: googleUser.uid,
                            sellerId: `seller_${showTxModal.id}`,
                            buyerName: googleUser.displayName || 'Buyer',
                            sellerName: showTxModal.name,
                            businessName: showTxModal.businessName || '',
                            productName: txProduct,
                            amount: txAmount
                         });
                         setShowTxModal(null);
                         alert('Transaction request sent successfully!');
                       } catch (err) {
                         console.error(err);
                       } finally {
                         setIsTxSubmitting(false);
                       }
                     }}
                     disabled={isTxSubmitting || !txProduct || txAmount <= 0}
                     className="flex-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-rose-500/20 transition flex items-center justify-center gap-2"
                   >
                     {isTxSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                     Send Offer
                   </button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Registration Modal */}
      <AnimatePresence>
        {showRegisterModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRegisterModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h3 className="text-xl font-serif font-black text-slate-900">Register Business</h3>
                <p className="text-xs text-slate-500 font-medium">Link an entrepreneur to the marketplace.</p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Member</label>
                  <select 
                    required
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  >
                    <option value="">-- Choose Member --</option>
                    {state.customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Business Name</label>
                    <input 
                      required
                      type="text"
                      value={newBusinessName}
                      onChange={(e) => setNewBusinessName(e.target.value)}
                      placeholder="e.g. Zara's Bakery"
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                    <select 
                      value={newBusinessCategory}
                      onChange={(e) => setNewBusinessCategory(e.target.value as any)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    >
                      {categories.filter(c => c !== 'All').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Store Location</label>
                  <input 
                    required
                    type="text"
                    value={newBusinessLocation}
                    onChange={(e) => setNewBusinessLocation(e.target.value)}
                    placeholder="e.g. Jos Main Market"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Description</label>
                  <textarea 
                    rows={3}
                    value={newBusinessDesc}
                    onChange={(e) => setNewBusinessDesc(e.target.value)}
                    placeholder="Tell us what this member sells..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowRegisterModal(false)}
                    className="flex-1 py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-2 py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2"
                  >
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm Registration
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
