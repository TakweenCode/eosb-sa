export enum TerminationReason {
  RESIGNATION = 'resignation',
  END_OF_CONTRACT = 'end_of_contract',
  RETIREMENT = 'retirement',
  FORCE_MAJEURE = 'force_majeure',
  DEATH = 'death',
  DISABILITY = 'disability',
  CLOSURE = 'closure',
  ARTICLE_80 = 'article_80',
  ARTICLE_81 = 'article_81',
  MARRIAGE_BIRTH = 'marriage_birth',
  PROBATION_FAIL = 'probation_fail',
  UNFAIR_DISMISSAL = 'unfair_dismissal',
}

export enum ContractType {
  LIMITED = 'limited',
  UNLIMITED = 'unlimited',
}

export enum NoticePeriodAction {
  COMPLIED = 'complied',
  EMPLOYEE_NOT_COMPLIED = 'employee_not_complied',
  EMPLOYER_NOT_COMPLIED = 'employer_not_complied',
}

export interface Deduction {
  id: string;
  name: string;
  amount: number;
}

export interface CalculationResult {
  serviceDurationYears: number;
  years: number;
  months: number;
  days: number;
  totalSalaryBasis: number;
  noticeDaysApplied: number;
  unpaidWages: number;
  leaveBalancePay: number;
  endOfServiceReward: number;
  compensationM77: number;
  noticePeriodCompensation: number;
  totalGrossEarnings: number;
  totalDeductions: number;
  netAmount: number;
  resignationMultiplier: number;
}
