export type LoanType = 'business' | 'agric';
export type RepaymentFrequency = 'weekly' | 'bi-weekly' | 'monthly';
export type TransactionType =
  | 'Loan Disbursement'
  | 'Loan Instalment'
  | 'Savings'
  | 'Adashe'
  | 'Savings Withdrawal'
  | 'Savings Refund'
  | 'Loan Adjustment'
  | 'Adashe Refund'
  | 'Adashe Withdrawal'
  | 'Others';

export interface GuarantorDetails {
  name: string;
  phone: string;
  relationship: string;
  address?: string;
}

export interface NextOfKinDetails {
  name: string;
  phone: string;
  relationship: string;
}

export interface LoanRecord {
  loanId: string;
  loanType: LoanType;
  principal: number;
  interest: number;
  totalPayable: number;
  paidAmount: number;
  disbursementDate: string;
  status: 'active' | 'paid';
  repaymentFrequency: RepaymentFrequency | 'grace-period';
  cycleNumber: number;
}

export interface Customer {
  id: string; // 4-digit unique numerical string, e.g. "1234"
  name: string;
  phone: string;
  group: string; // e.g. "Peace", "Faith", "Bege"
  creditOfficer: string; // e.g. "CD", "GPK"
  admissionDate: string;
  photoUrl: string;
  meetingDay?: string; // Day of the week when group meeting sits (e.g., 'Monday', 'Tuesday', etc.)
  loanBalance: number;
  savingsBalance: number;
  adasheBalance: number;
  loanCycle: number;
  totalLoansCollected: number;
  loanFormFeePaid?: boolean;
  address?: string;
  savingsGoal?: number;
  adasheGoal?: number;
  guarantor?: GuarantorDetails;
  nextOfKin?: NextOfKinDetails;
  loanHistory: LoanRecord[];
  // Business Marketplace Details
  businessName?: string;
  businessCategory?: 'Retail' | 'Agric' | 'Services' | 'Food' | 'Trade' | 'Artisan' | 'Tailoring';
  businessDescription?: string;
  businessLocation?: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  group: string;
  creditOfficer: string;
  date: string;
  type: TransactionType;
  amount: number; // positive value
  details: string;
  isReversed?: boolean;
  reversedTxId?: string;
  twoWayTxId?: string; // Links withdrawal & instalment in "Loan Adjustment"
}

export interface AppUser {
  username: string;
  role: 'Admin' | 'Credit Officer';
  lastLogin?: string;
  password?: string;
}

export interface GroupConfig {
  name: string;
  createdAt: string;
}

export interface OfficerConfig {
  name: string;
  createdAt: string;
}

export interface AppState {
  customers: Customer[];
  transactions: Transaction[];
  groups: string[];
  creditOfficers: string[];
  currentUser: string;
  systemUsers: AppUser[];
  customLogoUrl?: string;
}
