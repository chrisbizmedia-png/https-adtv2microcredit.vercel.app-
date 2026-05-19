import { LoanRecord, LoanType } from '../types';

export interface AgingStatusResult {
  status: 'Current' | 'Sub-standard' | 'Doubtful' | 'Bad Debt';
  elapsedValue: number; // weeks for business, months for agric
  elapsedLabel: string;
}

/**
 * Calculates the loan aging and status based on elapsed time from the disbursement date.
 * 
 * - Business Loan:
 *   - 1 to 16 weeks: Current
 *   - 17 to 20 weeks: Sub-standard
 *   - 21 to 30 weeks: Doubtful
 *   - 31 weeks and above: Bad Debt
 * 
 * - Agricultural (Agric) Loan:
 *   - 1 to 7 months: Current
 *   - 8 months: Sub-standard
 *   - 9 months: Doubtful
 *   - 10 months and above: Bad Debt
 */
export function getLoanAgingStatus(
  loan: { disbursementDate: string; loanType: LoanType; status?: string },
  referenceDateStr?: string
): AgingStatusResult {
  const disbursementYMD = (loan.disbursementDate || '').split('T')[0];
  const todayYMD = referenceDateStr || new Date().toISOString().split('T')[0];

  const d1 = new Date(disbursementYMD);
  const d2 = new Date(todayYMD);

  // If date parsing is invalid or d2 is before d1, default to current
  if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d2.getTime() < d1.getTime()) {
    if (loan.loanType === 'business') {
      return { status: 'Current', elapsedValue: 1, elapsedLabel: 'Week 1' };
    } else {
      return { status: 'Current', elapsedValue: 1, elapsedLabel: 'Month 1' };
    }
  }

  const diffTime = d2.getTime() - d1.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (loan.loanType === 'business') {
    // 1-7 days = Week 1, 8-14 days = Week 2, etc.
    const weeks = Math.max(1, Math.ceil(diffDays / 7));
    let status: 'Current' | 'Sub-standard' | 'Doubtful' | 'Bad Debt' = 'Current';

    if (weeks <= 16) {
      status = 'Current';
    } else if (weeks <= 20) {
      status = 'Sub-standard';
    } else if (weeks <= 30) {
      status = 'Doubtful';
    } else {
      status = 'Bad Debt';
    }

    return {
      status,
      elapsedValue: weeks,
      elapsedLabel: `Week ${weeks}`
    };
  } else {
    // Agric Loan
    const yearDiff = d2.getFullYear() - d1.getFullYear();
    const monthDiff = d2.getMonth() - d1.getMonth();
    const rawMonths = yearDiff * 12 + monthDiff;
    
    // Day of month adjustment for partially elapsed month
    const dayDiff = d2.getDate() - d1.getDate();
    const completedMonths = dayDiff < 0 ? Math.max(0, rawMonths - 1) : rawMonths;
    const months = Math.max(1, completedMonths + 1);

    let status: 'Current' | 'Sub-standard' | 'Doubtful' | 'Bad Debt' = 'Current';

    if (months <= 7) {
      status = 'Current';
    } else if (months === 8) {
      status = 'Sub-standard';
    } else if (months === 9) {
      status = 'Doubtful';
    } else {
      status = 'Bad Debt';
    }

    return {
      status,
      elapsedValue: months,
      elapsedLabel: `Month ${months}`
    };
  }
}

/**
 * Gets the consolidated aging status for a customer based on their outstanding balance
 * and their active loan records.
 */
export function getCustomerAgingStatus(
  customer: { loanBalance?: number; loanHistory?: any[] } | null | undefined,
  referenceDateStr?: string
): { status: 'Current' | 'Sub-standard' | 'Doubtful' | 'Bad Debt' | 'No Active Loan'; elapsedLabel?: string } {
  if (!customer || (customer.loanBalance || 0) <= 0) {
    return { status: 'No Active Loan' };
  }

  // Find the active loan in their history
  const activeLoan = (customer.loanHistory || []).find(l => l && l.status === 'active');
  if (!activeLoan) {
    return { status: 'Current', elapsedLabel: 'No Active Record' };
  }

  const result = getLoanAgingStatus(activeLoan, referenceDateStr);
  return {
    status: result.status,
    elapsedLabel: result.elapsedLabel
  };
}
