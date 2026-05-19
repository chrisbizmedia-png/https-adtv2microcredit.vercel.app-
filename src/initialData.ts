import { Customer, Transaction, LoanRecord } from './types';

export const INITIAL_GROUPS = ['Peace', 'Faith', 'Bege', 'Grace'];
export const INITIAL_OFFICERS = ['CD', 'GPK', 'ADM'];

// Generate beautiful avatar photos using high-fidelity SVGs that represent African microcredit merchants with style.
export const generateAvatarSvg = (id: string, color: string) => {
  const seed = parseInt(id) || 1234;
  const avatarIndex = (seed % 6) + 1;
  
  // Custom styles for avatars
  let avatarSvg = '';
  if (avatarIndex === 1) {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="40" r="22" fill="%23D2691E"/><path d="M50,18 C40,18 42,28 50,28 C58,28 60,18 50,18 Z" fill="%233a2412"/><path d="M25,82 C25,62 40,55 50,55 C60,55 75,62 75,82 Z" fill="%231e3d59"/><circle cx="43" cy="38" r="2.5" fill="%23000"/><circle cx="57" cy="38" r="2.5" fill="%23000"/><path d="M46,47 Q50,50 54,47" stroke="%23333" stroke-width="2" fill="none"/></svg>`;
  } else if (avatarIndex === 2) {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="40" r="23" fill="%238B5A2B"/><path d="M48,15 Q50,8 55,15 Q60,12 55,18" stroke="%23ffe" stroke-width="5" fill="none"/><path d="M22,85 C22,65 38,58 50,58 C62,58 78,65 78,85 Z" fill="%2317b978"/><circle cx="42" cy="39" r="2" fill="%23000"/><circle cx="58" cy="39" r="2" fill="%23000"/><path d="M47,48 Q50,51 53,48" stroke="%23fff" stroke-width="1.5" fill="none"/></svg>`;
  } else if (avatarIndex === 3) {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="43" r="20" fill="%23CD853F"/><path d="M28,88 Q45,60 50,60 Q55,60 72,88 Z" fill="%23ff3e6c"/><circle cx="45" cy="41" r="2" fill="%23000"/><circle cx="55" cy="41" r="2" fill="%23000"/><path d="M48,46 Q50,48 52,46" stroke="%23000" stroke-width="1.5" fill="none"/><path d="M30,23 C30,23 50,15 70,23 L50,30 Z" fill="%23ffcc29"/></svg>`;
  } else if (avatarIndex === 4) {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="40" r="21" fill="%23a0522d"/><path d="M24,80 C24,63 38,56 50,56 C62,56 76,63 76,80 Z" fill="%233f72af"/><circle cx="43" cy="38" r="2" fill="%23000"/><circle cx="57" cy="38" r="2" fill="%23000"/><path d="M46,47 Q50,49 54,47" stroke="%23000" stroke-width="1.5" fill="none"/><path d="M33,35 C33,25 67,25 67,35 Z" fill="%23ffc045"/></svg>`;
  } else if (avatarIndex === 5) {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="40" r="22" fill="%23cd853f"/><path d="M20,85 C20,65 35,58 50,58 C65,58 80,65 80,85 Z" fill="%23a64b2a"/><circle cx="42" cy="38" r="2" fill="%23000"/><circle cx="58" cy="38" r="2" fill="%23000"/><path d="M45,46 C48,49 52,49 55,46" stroke="%23000" stroke-width="2" fill="none"/></svg>`;
  } else {
    avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="41" r="20" fill="%23bf8040"/><path d="M25,83 C25,65 38,58 50,58 C62,58 75,65 75,83 Z" fill="%23fcd116"/><circle cx="44" cy="39" r="2.5" fill="%23000"/><circle cx="56" cy="39" r="2.5" fill="%23000"/><path d="M47,47 Q50,49 53,47" stroke="%23000" stroke-width="1.5" fill="none"/></svg>`;
  }
  return avatarSvg;
};

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: '1001',
    name: 'Zara Ibrahim',
    phone: '08034567890',
    group: 'Peace',
    creditOfficer: 'CD',
    admissionDate: '2026-01-05',
    photoUrl: generateAvatarSvg('1001', '#2f3542'),
    loanBalance: 42000,
    savingsBalance: 15400,
    adasheBalance: 8200,
    loanCycle: 2,
    totalLoansCollected: 2,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Ibrahim Sani',
      phone: '08123456789',
      relationship: 'Brother'
    },
    nextOfKin: {
      name: 'Aisha Ibrahim',
      phone: '08134567890',
      relationship: 'Daughter'
    },
    loanHistory: [
      {
        loanId: 'L-1001-C1',
        loanType: 'business',
        principal: 50000,
        interest: 9500,
        totalPayable: 59500,
        paidAmount: 59500,
        disbursementDate: '2026-01-08',
        status: 'paid',
        repaymentFrequency: 'weekly',
        cycleNumber: 1
      },
      {
        loanId: 'L-1001-C2',
        loanType: 'business',
        principal: 50000,
        interest: 9500,
        totalPayable: 59500,
        paidAmount: 17500,
        disbursementDate: '2026-04-12',
        status: 'active',
        repaymentFrequency: 'weekly',
        cycleNumber: 2
      }
    ],
    businessName: 'Zara Grains & Spices',
    businessCategory: 'Trade',
    businessDescription: 'Wholesale and retail of organic spices, grains, and local condiments sourced directly from northern farms.',
    businessLocation: 'Jos Main Market, Block B'
  },
  {
    id: '1002',
    name: 'Esther Yakubu',
    phone: '09012345678',
    group: 'Faith',
    creditOfficer: 'GPK',
    admissionDate: '2026-02-12',
    photoUrl: generateAvatarSvg('1002', '#57606f'),
    loanBalance: 96000,
    savingsBalance: 8200,
    adasheBalance: 5100,
    loanCycle: 1,
    totalLoansCollected: 1,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Yakubu Joshua',
      phone: '08098765432',
      relationship: 'Husband'
    },
    nextOfKin: {
      name: 'Grace Yakubu',
      phone: '09011223344',
      relationship: 'Sister'
    },
    loanHistory: [
      {
        loanId: 'L-1002-C1',
        loanType: 'agric',
        principal: 80000,
        interest: 16000,
        totalPayable: 96000,
        paidAmount: 0,
        disbursementDate: '2026-02-15',
        status: 'active',
        repaymentFrequency: 'grace-period',
        cycleNumber: 1
      }
    ],
    businessName: 'Esther Poultry Farms',
    businessCategory: 'Agric',
    businessDescription: 'Supply of fresh eggs and healthy poultry birds for festive seasons and daily consumption.',
    businessLocation: 'Bukuru Road, Jos'
  },
  {
    id: '1003',
    name: 'Sunday Markus',
    phone: '08055667788',
    group: 'Bege',
    creditOfficer: 'CD',
    admissionDate: '2026-01-20',
    photoUrl: generateAvatarSvg('1003', '#ff6b81'),
    loanBalance: 5700,
    savingsBalance: 16000,
    adasheBalance: 12500,
    loanCycle: 1,
    totalLoansCollected: 1,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Markus Hosea',
      phone: '08099887766',
      relationship: 'Father'
    },
    nextOfKin: {
      name: 'Deborah Sunday',
      phone: '08022334455',
      relationship: 'Wife'
    },
    loanHistory: [
      {
        loanId: 'L-1003-C1',
        loanType: 'business',
        principal: 30000,
        interest: 5700,
        totalPayable: 35700,
        paidAmount: 30000,
        disbursementDate: '2026-01-22',
        status: 'active',
        repaymentFrequency: 'weekly',
        cycleNumber: 1
      }
    ]
  },
  {
    id: '1004',
    name: 'Mariam Danladi',
    phone: '07033445566',
    group: 'Peace',
    creditOfficer: 'GPK',
    admissionDate: '2026-03-01',
    photoUrl: generateAvatarSvg('1004', '#ffa502'),
    loanBalance: 119000,
    savingsBalance: 5000,
    adasheBalance: 3200,
    loanCycle: 1,
    totalLoansCollected: 1,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Danladi Shuaibu',
      phone: '07011223344',
      relationship: 'Father'
    },
    nextOfKin: {
      name: 'Nuhu Danladi',
      phone: '07055667788',
      relationship: 'Son'
    },
    loanHistory: [
      {
        loanId: 'L-1004-C1',
        loanType: 'business',
        principal: 100000,
        interest: 19000,
        totalPayable: 119000,
        paidAmount: 0,
        disbursementDate: '2026-05-02',
        status: 'active',
        repaymentFrequency: 'monthly',
        cycleNumber: 1
      }
    ]
  },
  {
    id: '1005',
    name: 'Lydia Bitrus',
    phone: '08166554433',
    group: 'Bege',
    creditOfficer: 'GPK',
    admissionDate: '2026-01-10',
    photoUrl: generateAvatarSvg('1005', '#1dd1a1'),
    loanBalance: 0,
    savingsBalance: 25000,
    adasheBalance: 18400,
    loanCycle: 0,
    totalLoansCollected: 0,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Bitrus Luka',
      phone: '08122334455',
      relationship: 'Uncle'
    },
    nextOfKin: {
      name: 'Emmanuel Bitrus',
      phone: '08199887766',
      relationship: 'Brother'
    },
    loanHistory: []
  },
  {
    id: '1006',
    name: 'Rakiya Musa',
    phone: '08098761234',
    group: 'Faith',
    creditOfficer: 'CD',
    admissionDate: '2026-01-15',
    photoUrl: generateAvatarSvg('1006', '#54a0ff'),
    loanBalance: 60000,
    savingsBalance: 12500,
    adasheBalance: 4000,
    loanCycle: 2,
    totalLoansCollected: 2,
    loanFormFeePaid: true,
    guarantor: {
      name: 'Musa Abdullahi',
      phone: '08023456789',
      relationship: 'Father-in-law'
    },
    nextOfKin: {
      name: 'Zainab Musa',
      phone: '08034561122',
      relationship: 'Daughter'
    },
    loanHistory: [
      {
        loanId: 'L-1006-C1',
        loanType: 'business',
        principal: 50000,
        interest: 9500,
        totalPayable: 59500,
        paidAmount: 59500,
        disbursementDate: '2026-01-18',
        status: 'paid',
        repaymentFrequency: 'weekly',
        cycleNumber: 1
      },
      {
        loanId: 'L-1006-C2',
        loanType: 'agric',
        principal: 50000,
        interest: 10000,
        totalPayable: 60000,
        paidAmount: 0,
        disbursementDate: '2026-04-10',
        status: 'active',
        repaymentFrequency: 'grace-period',
        cycleNumber: 2
      }
    ],
    businessName: 'Rakiya Tailoring World',
    businessCategory: 'Tailoring',
    businessDescription: 'Exquisite African traditional wears and custom embroidery for women and children.',
    businessLocation: 'Tudun Wada, Jos'
  },
  {
    id: '1007',
    name: 'Rebecca John',
    phone: '09088776655',
    group: 'Grace',
    creditOfficer: 'CD',
    admissionDate: '2026-03-05',
    photoUrl: generateAvatarSvg('1007', '#ee5253'),
    loanBalance: 23800,
    savingsBalance: 9000,
    adasheBalance: 12000,
    loanCycle: 1,
    totalLoansCollected: 1,
    loanFormFeePaid: true,
    guarantor: {
      name: 'John Shaba',
      phone: '09012341234',
      relationship: 'Husband'
    },
    nextOfKin: {
      name: 'Faith John',
      phone: '09045674567',
      relationship: 'Daughter'
    },
    loanHistory: [
      {
        loanId: 'L-1007-C1',
        loanType: 'business',
        principal: 20000,
        interest: 3800,
        totalPayable: 23800,
        paidAmount: 0,
        disbursementDate: '2026-03-10',
        status: 'active',
        repaymentFrequency: 'bi-weekly',
        cycleNumber: 1
      }
    ]
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Zara Ibrahim history - Loan 1
  {
    id: 'TX-001',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-08',
    type: 'Loan Disbursement',
    amount: 50000,
    details: 'Business Loan C1 - Principal 50,000, 19% Interest (9,500). Total 59,500.'
  },
  {
    id: 'TX-002',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-15',
    type: 'Loan Instalment',
    amount: 15000,
    details: 'Loan payment weekly C1'
  },
  {
    id: 'TX-003',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-15',
    type: 'Savings',
    amount: 1000,
    details: 'Weekly savings deposit'
  },
  {
    id: 'TX-004',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-22',
    type: 'Loan Instalment',
    amount: 15000,
    details: 'Loan payment weekly C1'
  },
  {
    id: 'TX-005',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-22',
    type: 'Savings',
    amount: 1000,
    details: 'Weekly savings deposit'
  },
  {
    id: 'TX-006',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-01-22',
    type: 'Adashe',
    amount: 3000,
    details: 'Adashe daily contribution sum'
  },
  {
    id: 'TX-007',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-02-05',
    type: 'Loan Instalment',
    amount: 15000,
    details: 'Loan payment weekly C1'
  },
  {
    id: 'TX-008',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-02-12',
    type: 'Loan Instalment',
    amount: 14500,
    details: 'Loan settlement C1 - Fully Paid'
  },
  {
    id: 'TX-009',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-02-12',
    type: 'Savings',
    amount: 5000,
    details: 'Lump sum savings on completion'
  },
  // Zara Ibrahim history - Loan 2
  {
    id: 'TX-010',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-04-12',
    type: 'Loan Disbursement',
    amount: 50000,
    details: 'Business Loan C2 - Principal 50,000, 19% Interest (9,500). Total 59,500.'
  },
  {
    id: 'TX-011',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-04-20',
    type: 'Loan Instalment',
    amount: 10000,
    details: 'Weekly repayment C2'
  },
  {
    id: 'TX-012',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-04-20',
    type: 'Savings',
    amount: 2000,
    details: 'Weekly savings C2'
  },
  {
    id: 'TX-013',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-04-28',
    type: 'Loan Instalment',
    amount: 7500,
    details: 'Repayment C2'
  },
  {
    id: 'TX-014',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-04-28',
    type: 'Savings',
    amount: 1400,
    details: 'Weekly savings'
  },
  {
    id: 'TX-015',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-05-02',
    type: 'Adashe',
    amount: 5200,
    details: 'Market day Adashe collection'
  },
  {
    id: 'TX-016',
    customerId: '1001',
    customerName: 'Zara Ibrahim',
    group: 'Peace',
    creditOfficer: 'CD',
    date: '2026-05-11', // Today's transaction!
    type: 'Savings Withdrawal',
    amount: 1000,
    details: 'Emergency medical savings withdrawal'
  },

  // Esther Yakubu history
  {
    id: 'TX-017',
    customerId: '1002',
    customerName: 'Esther Yakubu',
    group: 'Faith',
    creditOfficer: 'GPK',
    date: '2026-02-15',
    type: 'Loan Disbursement',
    amount: 80000,
    details: 'Agric Loan C1 - Principal 80,000, 20% Interest (16,000). Total 96,000. 4-Month Grace Period.'
  },
  {
    id: 'TX-018',
    customerId: '1002',
    customerName: 'Esther Yakubu',
    group: 'Faith',
    creditOfficer: 'GPK',
    date: '2026-02-25',
    type: 'Savings',
    amount: 3000,
    details: 'Initial savings deposit'
  },
  {
    id: 'TX-019',
    customerId: '1002',
    customerName: 'Esther Yakubu',
    group: 'Faith',
    creditOfficer: 'GPK',
    date: '2026-03-15',
    type: 'Savings',
    amount: 2500,
    details: 'Monthly savings payment'
  },
  {
    id: 'TX-020',
    customerId: '1002',
    customerName: 'Esther Yakubu',
    group: 'Faith',
    creditOfficer: 'GPK',
    date: '2026-03-20',
    type: 'Adashe',
    amount: 5100,
    details: 'Adashe cycle accumulation'
  },
  {
    id: 'TX-021',
    customerId: '1002',
    customerName: 'Esther Yakubu',
    group: 'Faith',
    creditOfficer: 'GPK',
    date: '2026-04-15',
    type: 'Savings',
    amount: 2700,
    details: 'Monthly savings payment'
  },

  // Sunday Markus history
  {
    id: 'TX-022',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-01-22',
    type: 'Loan Disbursement',
    amount: 30000,
    details: 'Business Loan C1 - Principal 30,000, 19% Interest (5,700). Total 35,700.'
  },
  {
    id: 'TX-023',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-02-01',
    type: 'Loan Instalment',
    amount: 10000,
    details: 'Instalment Payment'
  },
  {
    id: 'TX-024',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-02-01',
    type: 'Savings',
    amount: 4000,
    details: 'Savings contribution'
  },
  {
    id: 'TX-025',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-02-15',
    type: 'Adashe',
    amount: 12500,
    details: 'Farming Adashe share'
  },
  {
    id: 'TX-026',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-03-01',
    type: 'Loan Instalment',
    amount: 10000,
    details: 'Instalment Payment'
  },
  {
    id: 'TX-027',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-03-01',
    type: 'Savings',
    amount: 4000,
    details: 'Savings contribution'
  },
  {
    id: 'TX-028',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-04-01',
    type: 'Loan Instalment',
    amount: 10000,
    details: 'Instalment Payment'
  },
  {
    id: 'TX-029',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-04-01',
    type: 'Savings',
    amount: 4000,
    details: 'Savings contribution'
  },
  {
    id: 'TX-030',
    customerId: '1003',
    customerName: 'Sunday Markus',
    group: 'Bege',
    creditOfficer: 'CD',
    date: '2026-05-11', // Today!
    type: 'Savings',
    amount: 4000,
    details: 'Monthly savings contribution'
  },

  // Mariam Danladi history (Disbursed in May!)
  {
    id: 'TX-031',
    customerId: '1004',
    customerName: 'Mariam Danladi',
    group: 'Peace',
    creditOfficer: 'GPK',
    date: '2026-05-02',
    type: 'Loan Disbursement',
    amount: 100000,
    details: 'Large Business Loan C1 - Principal 100,000, 19% Interest (19,000). Total 119,000.'
  },
  {
    id: 'TX-032',
    customerId: '1004',
    customerName: 'Mariam Danladi',
    group: 'Peace',
    creditOfficer: 'GPK',
    date: '2026-05-05',
    type: 'Savings',
    amount: 5000,
    details: 'Initial savings post-disbursement'
  },
  {
    id: 'TX-033',
    customerId: '1004',
    customerName: 'Mariam Danladi',
    group: 'Peace',
    creditOfficer: 'GPK',
    date: '2026-05-08',
    type: 'Adashe',
    amount: 3200,
    details: 'Daily Adashe contribution'
  },

  // Lydia Bitrus history
  {
    id: 'TX-034',
    customerId: '1005',
    customerName: 'Lydia Bitrus',
    group: 'Bege',
    creditOfficer: 'GPK',
    date: '2026-01-15',
    type: 'Savings',
    amount: 10000,
    details: 'Initial savings account creation'
  },
  {
    id: 'TX-035',
    customerId: '1005',
    customerName: 'Lydia Bitrus',
    group: 'Bege',
    creditOfficer: 'GPK',
    date: '2026-02-15',
    type: 'Savings',
    amount: 5000,
    details: 'Savings top up'
  },
  {
    id: 'TX-036',
    customerId: '1005',
    customerName: 'Lydia Bitrus',
    group: 'Bege',
    creditOfficer: 'GPK',
    date: '2026-03-15',
    type: 'Savings',
    amount: 5000,
    details: 'Savings top up'
  },
  {
    id: 'TX-037',
    customerId: '1005',
    customerName: 'Lydia Bitrus',
    group: 'Bege',
    creditOfficer: 'GPK',
    date: '2026-03-25',
    type: 'Adashe',
    amount: 18400,
    details: 'Adashe accumulation payment'
  },
  {
    id: 'TX-038',
    customerId: '1005',
    customerName: 'Lydia Bitrus',
    group: 'Bege',
    creditOfficer: 'GPK',
    date: '2026-04-15',
    type: 'Savings',
    amount: 5000,
    details: 'Savings top up'
  },

  // Rakiya Musa history
  {
    id: 'TX-039',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-01-18',
    type: 'Loan Disbursement',
    amount: 50000,
    details: 'Business Loan C1 - Principal 50,000, 19% Interest (9,500). Total 59,500.'
  },
  {
    id: 'TX-040',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-02-15',
    type: 'Loan Instalment',
    amount: 30000,
    details: 'C1 Part Repayment'
  },
  {
    id: 'TX-041',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-02-15',
    type: 'Savings',
    amount: 5000,
    details: 'Savings account deposit'
  },
  {
    id: 'TX-042',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-03-10',
    type: 'Loan Instalment',
    amount: 29500,
    details: 'C1 Final Repayment - Settled'
  },
  {
    id: 'TX-043',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-03-10',
    type: 'Savings',
    amount: 2500,
    details: 'Savings add on'
  },
  {
    id: 'TX-044',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-04-10',
    type: 'Loan Disbursement',
    amount: 50000,
    details: 'Agric Loan C2 - Principal 50,000, 20% Interest (10,000). Total 60,000. 4-Month Grace Period.'
  },
  {
    id: 'TX-045',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-04-15',
    type: 'Savings',
    amount: 5000,
    details: 'Savings contribution C2'
  },
  {
    id: 'TX-046',
    customerId: '1006',
    customerName: 'Rakiya Musa',
    group: 'Faith',
    creditOfficer: 'CD',
    date: '2026-04-20',
    type: 'Adashe',
    amount: 4000,
    details: 'Weekly Adashe drop'
  },

  // Rebecca John history
  {
    id: 'TX-047',
    customerId: '1007',
    customerName: 'Rebecca John',
    group: 'Grace',
    creditOfficer: 'CD',
    date: '2026-03-10',
    type: 'Loan Disbursement',
    amount: 20000,
    details: 'Business Loan C1 - Principal 20,000, 19% Interest (3,800). Total 23,800.'
  },
  {
    id: 'TX-048',
    customerId: '1007',
    customerName: 'Rebecca John',
    group: 'Grace',
    creditOfficer: 'CD',
    date: '2026-03-15',
    type: 'Savings',
    amount: 3000,
    details: 'Weekly Savings scale'
  },
  {
    id: 'TX-049',
    customerId: '1007',
    customerName: 'Rebecca John',
    group: 'Grace',
    creditOfficer: 'CD',
    date: '2026-04-05',
    type: 'Savings',
    amount: 3000,
    details: 'Savings deposit'
  },
  {
    id: 'TX-050',
    customerId: '1007',
    customerName: 'Rebecca John',
    group: 'Grace',
    creditOfficer: 'CD',
    date: '2026-04-15',
    type: 'Adashe',
    amount: 12000,
    details: 'Adashe savings lump sum'
  },
  {
    id: 'TX-051',
    customerId: '1007',
    customerName: 'Rebecca John',
    group: 'Grace',
    creditOfficer: 'CD',
    date: '2026-05-11', // Today!
    type: 'Savings',
    amount: 3000,
    details: 'Bi-weekly savings contribution'
  }
];
