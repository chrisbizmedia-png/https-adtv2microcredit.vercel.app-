import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  setDoc, 
  doc, 
  getDocs,
  updateDoc
} from 'firebase/firestore';
import { db } from './firebase';

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: any;
}

export interface ChatSession {
  id: string;
  participants: string[];
  businessId: string;
  businessName: string;
  lastMessage: string;
  updatedAt: any;
}

export interface MarketTransaction {
  id?: string;
  buyerId: string;
  sellerId: string;
  buyerName: string;
  sellerName: string;
  businessName: string;
  productName: string;
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  timestamp: any;
}

export const startChat = async (userId: string, userName: string, businessId: string, businessName: string, sellerId: string) => {
  const participants = [userId, sellerId].sort();
  const chatQuery = query(
    collection(db, 'chats'), 
    where('participants', '==', participants),
    where('businessId', '==', businessId)
  );
  
  const snapshot = await getDocs(chatQuery);
  if (!snapshot.empty) {
    return snapshot.docs[0].id;
  }

  const docRef = await addDoc(collection(db, 'chats'), {
    participants,
    businessId,
    businessName,
    lastMessage: 'Chat started',
    updatedAt: serverTimestamp()
  });

  return docRef.id;
};

export const sendMessage = async (chatId: string, senderId: string, senderName: string, content: string) => {
  await addDoc(collection(db, `chats/${chatId}/messages`), {
    senderId,
    senderName,
    content,
    timestamp: serverTimestamp()
  });

  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: content,
    updatedAt: serverTimestamp()
  });
};

export const createTransaction = async (txData: Omit<MarketTransaction, 'timestamp' | 'status'>) => {
  await addDoc(collection(db, 'marketplace_transactions'), {
    ...txData,
    status: 'pending',
    timestamp: serverTimestamp()
  });
};

export const subscribeToMessages = (chatId: string, callback: (messages: ChatMessage[]) => void) => {
  const q = query(collection(db, `chats/${chatId}/messages`), orderBy('timestamp', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
    callback(messages);
  });
};

export const subscribeToChats = (userId: string, callback: (chats: ChatSession[]) => void) => {
  const q = query(collection(db, 'chats'), where('participants', 'array-contains', userId), orderBy('updatedAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
    callback(chats);
  });
};
