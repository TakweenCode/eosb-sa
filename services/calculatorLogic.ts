import {
  TerminationReason,
  ContractType,
  NoticePeriodAction,
  CalculationResult,
  Deduction,
} from '../types';

function parseUtcDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function calculateExactServiceDuration(startDateStr: string, endDateStr: string) {
  const start = parseUtcDate(startDateStr);
  const end = parseUtcDate(endDateStr);

  // Saudi Labor Law includes the last working day
  const endInclusive = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() + 1)
  );

  let years = endInclusive.getUTCFullYear() - start.getUTCFullYear();
  let months = endInclusive.getUTCMonth() - start.getUTCMonth();
  let days = endInclusive.getUTCDate() - start.getUTCDate();

  // Borrow days from previous month(s) when negative
  let cursorYear = endInclusive.getUTCFullYear();
  let cursorMonth = endInclusive.getUTCMonth();
  while (days < 0) {
    const daysInPrevMonth = new Date(Date.UTC(cursorYear, cursorMonth, 0)).getUTCDate();
    days += daysInPrevMonth;
    months -= 1;
    cursorMonth -= 1;
    if (cursorMonth < 0) {
      cursorMonth = 11;
      cursorYear -= 1;
    }
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  years = Math.max(0, years);
  months = Math.max(0, months);
  days = Math.max(0, days);

  const serviceDurationYears = years + months / 12 + days / 365;

  return {
    years,
    months,
    days,
    serviceDurationYears,
  };
}

export function isNoticeApplicable(
  contractType: ContractType,
  terminationReason: TerminationReason
): boolean {
  if (contractType !== ContractType.UNLIMITED) return false;
  return ![
    TerminationReason.ARTICLE_80,
    TerminationReason.ARTICLE_81,
    TerminationReason.PROBATION_FAIL,
    TerminationReason.FORCE_MAJEURE,
    TerminationReason.DEATH,
    TerminationReason.DISABILITY,
  ].includes(terminationReason);
}

export const calculateESB = (
  startDate: string,
  endDate: string,
  basicSalary: number,
  housingAllowance: number,
  otherAllowances: number,
  terminationReason: TerminationReason,
  contractType: ContractType,
  unpaidLeaveDays: number,
  noticePeriodAction: NoticePeriodAction,
  remainingMonthsInContract: number,
  deductions: Deduction[],
  unpaidWageDays: number = 0
): CalculationResult => {
  // Article 2 & 84: Actual wage (basic + fixed allowances)
  const totalSalary = Math.max(0, basicSalary) + Math.max(0, housingAllowance) + Math.max(0, otherAllowances);

  const { years, months, days, serviceDurationYears } = calculateExactServiceDuration(
    startDate,
    endDate
  );

  // 1. Unpaid Wages for uncompensated days in the final month (based on actual daily wage)
  const unpaidWages = unpaidWageDays > 0 ? (totalSalary / 30) * unpaidWageDays : 0;

  // 2. Leave Balance Pay (Article 111: based on actual wage)
  const leaveBalancePay = unpaidLeaveDays > 0 ? (totalSalary / 30) * unpaidLeaveDays : 0;

  // 3. End of Service Reward (Article 84: 0.5 month/yr for first 5 yrs, 1 month/yr thereafter on actual wage)
  let fullReward = 0;
  if (serviceDurationYears <= 5) {
    fullReward = (totalSalary / 2) * serviceDurationYears;
  } else {
    fullReward = (totalSalary / 2) * 5 + totalSalary * (serviceDurationYears - 5);
  }

  // Multiplier Logic (Articles 85, 87, 80, 53)
  let resignationMultiplier = 1;
  if (terminationReason === TerminationReason.RESIGNATION) {
    if (serviceDurationYears < 2) resignationMultiplier = 0;
    else if (serviceDurationYears < 5) resignationMultiplier = 1 / 3;
    else if (serviceDurationYears < 10) resignationMultiplier = 2 / 3;
    else resignationMultiplier = 1;
  } else if (
    terminationReason === TerminationReason.ARTICLE_80 ||
    terminationReason === TerminationReason.PROBATION_FAIL
  ) {
    resignationMultiplier = 0;
  }

  const endOfServiceReward = fullReward * resignationMultiplier;

  // 4. Compensation for unlawful termination (Article 77)
  let compensationM77 = 0;
  if (terminationReason === TerminationReason.UNFAIR_DISMISSAL) {
    if (contractType === ContractType.UNLIMITED) {
      compensationM77 = (totalSalary / 2) * serviceDurationYears;
    } else {
      compensationM77 = totalSalary * Math.max(0, remainingMonthsInContract);
    }
    // Statutory minimum: 2 months' actual wage
    compensationM77 = Math.max(compensationM77, totalSalary * 2);
  }

  // 5. Notice Period Compensation (Article 75 & 76 as amended: 30 days for employee, 60 days for employer, unlimited contracts only)
  let noticePeriodCompensation = 0;
  let noticeDaysApplied = 0;
  if (isNoticeApplicable(contractType, terminationReason)) {
    if (noticePeriodAction === NoticePeriodAction.EMPLOYEE_NOT_COMPLIED) {
      noticeDaysApplied = 30;
      noticePeriodCompensation = -((totalSalary / 30) * noticeDaysApplied);
    } else if (noticePeriodAction === NoticePeriodAction.EMPLOYER_NOT_COMPLIED) {
      noticeDaysApplied = 60;
      noticePeriodCompensation = (totalSalary / 30) * noticeDaysApplied;
    }
  }

  // 6. Final Totals
  const otherDeductionsSum = deductions.reduce((acc, curr) => acc + Math.max(0, curr.amount), 0);

  const totalGrossEarnings =
    unpaidWages +
    leaveBalancePay +
    endOfServiceReward +
    (compensationM77 > 0 ? compensationM77 : 0) +
    (noticePeriodCompensation > 0 ? noticePeriodCompensation : 0);

  const totalDeductions =
    otherDeductionsSum + (noticePeriodCompensation < 0 ? -noticePeriodCompensation : 0);

  return {
    serviceDurationYears,
    years,
    months,
    days,
    totalSalaryBasis: totalSalary,
    noticeDaysApplied,
    unpaidWages,
    leaveBalancePay,
    endOfServiceReward,
    compensationM77,
    noticePeriodCompensation,
    totalGrossEarnings,
    totalDeductions,
    netAmount: totalGrossEarnings - totalDeductions,
    resignationMultiplier,
  };
};
