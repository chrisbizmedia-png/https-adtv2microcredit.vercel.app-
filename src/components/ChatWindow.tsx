import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  User as UserIcon, 
  Loader2, 
  MessageSquare,
  ArrowLeft,
  ChevronRight,
  ShoppingBag
} from 'lucide-react';
import { 
  ChatMessage, 
  ChatSession, 
  sendMessage, 
  subscribeToMessages 
} from '../lib/marketplace';

interface ChatWindowProps {
  chatId: string;
  chatName: string;
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
  onBack?: () => void;
}

export default function ChatWindow({ chatId, chatName, currentUserId, currentUserName, onClose, onBack }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToMessages(chatId, (data) => {
      setMessages(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const content = newMessage;
    setNewMessage('');
    try {
      await sendMessage(chatId, currentUserId, currentUserName, content);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
      {/* Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-1 hover:bg-slate-800 rounded-lg">
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="h-10 w-10 bg-emerald-500 rounded-2xl flex items-center justify-center font-bold text-slate-950">
            {chatName.charAt(0)}
          </div>
          <div>
            <h3 className="text-sm font-bold truncate max-w-[150px]">{chatName}</h3>
            <p className="text-[10px] text-emerald-400 font-mono">Real-time Connection</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50"
      >
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2 italic">
            <MessageSquare className="h-8 w-8 opacity-20" />
            <p className="text-xs">No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={msg.id || idx}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] space-y-1`}>
                  {!isMe && <p className="text-[9px] font-bold text-slate-400 ml-2">{msg.senderName}</p>}
                  <div className={`px-4 py-2 rounded-2xl text-xs ${
                    isMe 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                  <p className={`text-[8px] font-mono ${isMe ? 'text-right mr-1' : 'ml-1'} text-slate-400`}>
                    {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sending...'}
                  </p>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2">
        <input 
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 outline-none"
        />
        <button 
          type="submit"
          className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-xl transition shadow-lg shadow-emerald-500/20"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
