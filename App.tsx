import React, { useState, useMemo, useRef } from 'react';
import {
  TerminationReason,
  ContractType,
  NoticePeriodAction,
  Deduction,
  CalculationResult,
} from './types';
import { calculateESB, isNoticeApplicable } from './services/calculatorLogic';
import { HELP_TEXT, REASON_LABELS, LEGAL_REFERENCES } from './constants';
import HelpTooltip from './components/HelpTooltip';
import { SettingsModal } from './components/SettingsModal';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useTheme } from './hooks/useTheme';
import { downloadReportHtml, ReportPayload } from './utils/reportExport';
import { motion, AnimatePresence } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import {
  Calculator,
  Trash2,
  PlusCircle,
  Info,
  Calendar,
  ClipboardList,
  Receipt,
  FileText,
  Printer,
  ChevronDown,
  Scale,
  Share2,
  Settings,
  Sun,
  Moon,
  RotateCcw,
  Sparkles,
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
} from 'lucide-react';

type MobileTab = 'inputs' | 'results';

const formatCurrency = (value: number, decimals = 2) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('inputs');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const isEmbeddedIframe = useMemo(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  // Inputs State
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [basicSalary, setBasicSalary] = useState<number>(0);
  const [housingAllowance, setHousingAllowance] = useState<number>(0);
  const [otherAllowances, setOtherAllowances] = useState<number>(0);
  const [terminationReason, setTerminationReason] = useState<TerminationReason>(
    TerminationReason.RESIGNATION
  );
  const [contractType, setContractType] = useState<ContractType>(ContractType.LIMITED);
  const [unpaidLeaveDays, setUnpaidLeaveDays] = useState<number>(0);
  const [unpaidWageDays, setUnpaidWageDays] = useState<number>(0);
  const [noticePeriodAction, setNoticePeriodAction] = useState<NoticePeriodAction>(
    NoticePeriodAction.COMPLIED
  );
  const [remainingMonths, setRemainingMonths] = useState<number>(0);
  const [deductions, setDeductions] = useState<Deduction[]>([]);
  const [showBreakdown, setShowBreakdown] = useState(true);

  const printRef = useRef<HTMLDivElement>(null);

  const isInvalidDateRange = useMemo(() => {
    if (!startDate || !endDate) return false;
    return new Date(endDate).getTime() < new Date(startDate).getTime();
  }, [startDate, endDate]);

  const noticeApplies = useMemo(
    () => isNoticeApplicable(contractType, terminationReason),
    [contractType, terminationReason]
  );

  const result = useMemo<CalculationResult | null>(() => {
    if (!startDate || !endDate || basicSalary <= 0 || isInvalidDateRange) return null;
    return calculateESB(
      startDate,
      endDate,
      basicSalary,
      housingAllowance,
      otherAllowances,
      terminationReason,
      contractType,
      unpaidLeaveDays,
      noticePeriodAction,
      remainingMonths,
      deductions,
      unpaidWageDays
    );
  }, [
    startDate,
    endDate,
    basicSalary,
    housingAllowance,
    otherAllowances,
    terminationReason,
    contractType,
    unpaidLeaveDays,
    noticePeriodAction,
    remainingMonths,
    deductions,
    unpaidWageDays,
    isInvalidDateRange,
  ]);

  const chartData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'مكافأة نهاية الخدمة', value: result.endOfServiceReward, color: '#059669' },
      { name: 'رصيد الإجازات', value: result.leaveBalancePay, color: '#10b981' },
      { name: 'أجور متأخرة', value: result.unpaidWages, color: '#34d399' },
      {
        name: 'تعويضات أخرى',
        value:
          (result.compensationM77 || 0) +
          (result.noticePeriodCompensation > 0 ? result.noticePeriodCompensation : 0),
        color: '#f59e0b',
      },
    ].filter((item) => item.value > 0);
  }, [result]);

  const addDeduction = () => {
    const newDeduction: Deduction = {
      id: Math.random().toString(36).substring(2, 11),
      name: '',
      amount: 0,
    };
    setDeductions((prev) => [...prev, newDeduction]);
  };

  const handleLoadExample = () => {
    const today = new Date();
    const fourYearsAgo = new Date(today);
    fourYearsAgo.setFullYear(today.getFullYear() - 4);
    setStartDate(fourYearsAgo.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
    setBasicSalary(8000);
    setHousingAllowance(2000);
    setOtherAllowances(800);
    setContractType(ContractType.LIMITED);
    setTerminationReason(TerminationReason.END_OF_CONTRACT);
    setNoticePeriodAction(NoticePeriodAction.COMPLIED);
    setUnpaidLeaveDays(15);
    setUnpaidWageDays(0);
    setRemainingMonths(0);
    setDeductions([]);
  };

  const handleReset = () => {
    setStartDate('');
    setEndDate(new Date().toISOString().split('T')[0]);
    setBasicSalary(0);
    setHousingAllowance(0);
    setOtherAllowances(0);
    setTerminationReason(TerminationReason.RESIGNATION);
    setContractType(ContractType.LIMITED);
    setUnpaidLeaveDays(0);
    setUnpaidWageDays(0);
    setNoticePeriodAction(NoticePeriodAction.COMPLIED);
    setRemainingMonths(0);
    setDeductions([]);
    setMobileTab('inputs');
  };

  const reportPayload = useMemo<ReportPayload | null>(() => {
    if (!result) return null;
    return {
      startDate,
      endDate,
      basicSalary,
      housingAllowance,
      otherAllowances,
      contractType,
      terminationReason,
      unpaidLeaveDays,
      unpaidWageDays,
      deductions,
      result,
    };
  }, [
    startDate,
    endDate,
    basicSalary,
    housingAllowance,
    otherAllowances,
    contractType,
    terminationReason,
    unpaidLeaveDays,
    unpaidWageDays,
    deductions,
    result,
  ]);

  const handlePrint = () => {
    if (!result) return;
    if (isEmbeddedIframe) {
      setIsPrintModalOpen(true);
      return;
    }
    window.print();
  };

  const handleShare = async () => {
    if (!result) return;
    const summaryText = [
      'ملخص تصفية المستحقات - نظام العمل السعودي',
      `الأجر الفعلي المحتسب: ${formatCurrency(result.totalSalaryBasis)} ريال`,
      `مدة الخدمة: ${result.years} سنة، ${result.months} شهر، ${result.days} يوم`,
      `مكافأة نهاية الخدمة: ${formatCurrency(result.endOfServiceReward)} ريال`,
      result.leaveBalancePay > 0
        ? `بدل رصيد الإجازات: ${formatCurrency(result.leaveBalancePay)} ريال`
        : null,
      result.unpaidWages > 0
        ? `أجور غير مدفوعة: ${formatCurrency(result.unpaidWages)} ريال`
        : null,
      result.compensationM77 > 0
        ? `تعويض المادة 77: ${formatCurrency(result.compensationM77)} ريال`
        : null,
      result.noticePeriodCompensation > 0
        ? `تعويض مهلة الإشعار: ${formatCurrency(result.noticePeriodCompensation)} ريال`
        : null,
      result.totalDeductions > 0
        ? `إجمالي الخصميات: -${formatCurrency(result.totalDeductions)} ريال`
        : null,
      `صافي المبلغ المستحق: ${formatCurrency(result.netAmount)} ريال سعودي`,
    ]
      .filter(Boolean)
      .join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ملخص تصفية الحقوق',
          text: summaryText,
        });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Compact Sticky Top Bar (<= 56px height for mobile 15% sticky budget) */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 print:hidden">
        <div className="container mx-auto px-4 max-w-6xl h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              حاسبة تصفية الحقوق
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="الإعدادات والمعلومات"
              title="الإعدادات والمعلومات"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Non-sticky Hero Banner */}
      <section className="bg-emerald-900 dark:bg-emerald-950 text-white py-6 sm:py-9 border-b border-emerald-800/50 dark:border-emerald-900/60 print:hidden">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                حاسبة مكافأة نهاية الخدمة
              </h1>
              <p className="text-emerald-100/80 text-sm sm:text-base font-medium">
                حساب دقيق لمستحقات التصفية وفق أحكام نظام العمل السعودي
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleLoadExample}
                className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold border border-white/15 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>تعبئة مثال</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold border border-white/15 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4 text-emerald-200" />
                <span>إعادة تعيين</span>
              </button>
              {result && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hidden lg:inline-flex min-h-[44px] px-4 py-2 items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة التقرير</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 max-w-6xl py-5 sm:py-8 print:p-0 print:m-0 print:max-w-none">
        {/* Mobile-First Segmented Tab Bar (< lg) */}
        <div className="lg:hidden mb-5 print:hidden">
          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setMobileTab('inputs')}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                mobileTab === 'inputs'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              إدخال البيانات
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('results')}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                mobileTab === 'results'
                  ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>النتيجة</span>
              {result && (
                <span className="text-xs font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                  ({formatCurrency(result.netAmount, 0)})
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start print:block">
          {/* Input Column */}
          <div
            className={`lg:col-span-7 space-y-5 sm:space-y-6 print:hidden ${
              mobileTab === 'inputs' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Section 1: Service & Salary */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden sm:overflow-visible">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                  <Calendar className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  المدة والراتب
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div className="space-y-1.5 min-w-0">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>تاريخ بدء العمل</span>
                    <HelpTooltip content={HELP_TEXT.startDate} />
                  </label>
                  <div className="relative w-full min-w-0 overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-colors">
                    {!startDate && (
                      <span className="pointer-events-none absolute inset-y-0 right-3.5 left-3.5 flex items-center text-sm text-slate-400 dark:text-slate-500 peer-focus:hidden">
                        اختر تاريخ بدء العمل
                      </span>
                    )}
                    <input
                      type="date"
                      className={`peer relative z-10 block w-full max-w-full min-w-0 min-h-[48px] text-base bg-transparent border-0 px-3.5 py-2.5 outline-none appearance-none ${
                        !startDate
                          ? 'text-transparent focus:text-slate-900 dark:focus:text-slate-100'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>تاريخ انتهاء العمل</span>
                    <HelpTooltip content={HELP_TEXT.endDate} />
                  </label>
                  <div className="relative w-full min-w-0 overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-colors">
                    <input
                      type="date"
                      className="relative z-10 block w-full max-w-full min-w-0 min-h-[48px] text-base bg-transparent border-0 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 outline-none appearance-none"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>

                {isInvalidDateRange && (
                  <div className="sm:col-span-2 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-sm font-bold">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>تاريخ انتهاء العمل يجب أن يكون مساوياً أو بعد تاريخ بدء العمل.</span>
                  </div>
                )}

                <div className="sm:col-span-2 space-y-1.5 min-w-0">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>الراتب الأساسي</span>
                    <HelpTooltip content={HELP_TEXT.basicSalary} />
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      className="w-full min-h-[48px] text-base sm:text-lg font-bold tabular-nums bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl pr-3.5 pl-14 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                      value={basicSalary || ''}
                      onChange={(e) => setBasicSalary(Math.max(0, Number(e.target.value)))}
                      placeholder="0.00"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-sm pointer-events-none">
                      ريال
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>بدل السكن</span>
                    <HelpTooltip content={HELP_TEXT.housing} />
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      className="w-full min-h-[48px] text-base tabular-nums bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl pr-3.5 pl-14 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors"
                      value={housingAllowance || ''}
                      onChange={(e) => setHousingAllowance(Math.max(0, Number(e.target.value)))}
                      placeholder="0.00"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-xs pointer-events-none">
                      ريال
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>بدلات أخرى</span>
                    <HelpTooltip content={HELP_TEXT.otherAllowances} />
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      className="w-full min-h-[48px] text-base tabular-nums bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl pr-3.5 pl-14 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors"
                      value={otherAllowances || ''}
                      onChange={(e) => setOtherAllowances(Math.max(0, Number(e.target.value)))}
                      placeholder="0.00"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-xs pointer-events-none">
                      ريال
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Contract Context */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden sm:overflow-visible">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                  <FileText className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  طبيعة العقد والإنهاء
                </h2>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>نوع العقد</span>
                    <HelpTooltip content={HELP_TEXT.contractType} />
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setContractType(ContractType.LIMITED)}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                        contractType === ContractType.LIMITED
                          ? 'bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      محدد المدة
                    </button>
                    <button
                      type="button"
                      onClick={() => setContractType(ContractType.UNLIMITED)}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                        contractType === ContractType.UNLIMITED
                          ? 'bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      غير محدد المدة
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>سبب انتهاء العلاقة التعاقدية</span>
                    <HelpTooltip content={HELP_TEXT.reason} />
                  </label>
                  <div className="relative min-w-0">
                    <select
                      className="w-full max-w-full min-w-0 min-h-[48px] text-base bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl pr-3.5 pl-10 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors font-medium appearance-none truncate"
                      value={terminationReason}
                      onChange={(e) => setTerminationReason(e.target.value as TerminationReason)}
                    >
                      {Object.entries(REASON_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <AnimatePresence>
                  {terminationReason === TerminationReason.UNFAIR_DISMISSAL &&
                    contractType === ContractType.LIMITED && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="bg-amber-50 dark:bg-amber-950/40 p-4 rounded-2xl border border-amber-200 dark:border-amber-800/60"
                      >
                        <label className="text-sm font-bold text-amber-900 dark:text-amber-300 mb-2 flex items-center gap-1">
                          <span>الأشهر المتبقية في العقد</span>
                          <HelpTooltip content={HELP_TEXT.remainingMonths} />
                        </label>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          className="w-full min-h-[48px] text-base border-amber-300 dark:border-amber-700 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border focus:ring-2 focus:ring-amber-500 outline-none font-bold tabular-nums"
                          value={remainingMonths || ''}
                          onChange={(e) =>
                            setRemainingMonths(Math.max(0, Number(e.target.value)))
                          }
                          placeholder="0"
                        />
                      </motion.div>
                    )}
                </AnimatePresence>

                {contractType === ContractType.LIMITED &&
                  terminationReason === TerminationReason.RESIGNATION && (
                    <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      ملاحظة نظامية: تُطبق نسب الاستقالة (المادة 85) نظاماً على العقود غير محددة المدة، أو في العقد محدد المدة عند الموافقة المتبادلة على الاستقالة؛ أما الفسخ المنفرد قبل انتهاء العقد فقد يترتب عليه تعويض المادة (77).
                    </div>
                  )}

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>فترة الإشعار (المادة 75)</span>
                    <HelpTooltip content={HELP_TEXT.noticeAction} />
                  </label>

                  {noticeApplies ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { value: NoticePeriodAction.COMPLIED, label: 'تم الالتزام بالإشعار' },
                        {
                          value: NoticePeriodAction.EMPLOYEE_NOT_COMPLIED,
                          label: 'العامل لم يلتزم (خصم 30 يوماً)',
                        },
                        {
                          value: NoticePeriodAction.EMPLOYER_NOT_COMPLIED,
                          label: 'صاحب العمل لم يلتزم (تعويض 60 يوماً)',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setNoticePeriodAction(opt.value)}
                          className={`min-h-[48px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold border text-center transition-colors ${
                            noticePeriodAction === opt.value
                              ? 'bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {contractType === ContractType.LIMITED
                        ? 'لا تُطبق مهلة الإشعار النظامية (المادة 75) على العقود محددة المدة؛ حيث ينتهي العقد بنهاية مدته أو يخضع لتعويض المادة (77) عند الفسخ غير المشروع.'
                        : 'لا يترتب مقابل لفترة الإشعار في سبب الانتهاء المختار وفقاً لأحكام نظام العمل.'}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Section 3: Balances & Deductions */}
            <section className="bg-white dark:bg-slate-900 p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden sm:overflow-visible">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                  <ClipboardList className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  الأرصدة والخصومات
                </h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-1.5 min-w-0">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <span>رصيد الإجازات بالأيام</span>
                      <HelpTooltip content={HELP_TEXT.unpaidLeaveDays} />
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      className="w-full min-h-[48px] text-base bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none font-bold tabular-nums"
                      value={unpaidLeaveDays || ''}
                      onChange={(e) => setUnpaidLeaveDays(Math.max(0, Number(e.target.value)))}
                      placeholder="0"
                    />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <span>أيام عمل غير مدفوعة</span>
                        <HelpTooltip content={HELP_TEXT.unpaidWages} />
                      </label>
                      {endDate && (
                        <button
                          type="button"
                          onClick={() => {
                            const day = Number(endDate.split('-')[2] || 0);
                            if (day > 0) setUnpaidWageDays(day);
                          }}
                          className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                        >
                          أيام الشهر الأخير
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="365"
                      className="w-full min-h-[48px] text-base bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none font-bold tabular-nums"
                      value={unpaidWageDays || ''}
                      onChange={(e) => setUnpaidWageDays(Math.max(0, Number(e.target.value)))}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <span>خصومات أخرى (سلف، عجز...)</span>
                    </label>
                    <button
                      type="button"
                      onClick={addDeduction}
                      className="min-h-[44px] px-3.5 py-2 text-emerald-700 dark:text-emerald-400 text-sm font-extrabold flex items-center gap-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>إضافة بند</span>
                    </button>
                  </div>

                  {deductions.length > 0 && (
                    <div className="space-y-3">
                      {deductions.map((d) => (
                        <div
                          key={d.id}
                          className="flex flex-col sm:flex-row gap-2.5 p-3 sm:p-0 bg-slate-50/70 sm:bg-transparent dark:bg-slate-800/40 sm:dark:bg-transparent rounded-xl border border-slate-200/70 sm:border-0 dark:border-slate-700/60"
                        >
                          <input
                            type="text"
                            className="flex-1 min-h-[48px] text-base bg-white sm:bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none"
                            placeholder="اسم البند (مثلاً: سلفة)"
                            value={d.name}
                            onChange={(e) =>
                              setDeductions(
                                deductions.map((x) =>
                                  x.id === d.id ? { ...x, name: e.target.value } : x
                                )
                              )
                            }
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              inputMode="decimal"
                              min="0"
                              className="flex-1 sm:w-32 min-h-[48px] text-base bg-white sm:bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none font-bold tabular-nums"
                              placeholder="المبلغ"
                              value={d.amount || ''}
                              onChange={(e) =>
                                setDeductions(
                                  deductions.map((x) =>
                                    x.id === d.id
                                      ? { ...x, amount: Math.max(0, Number(e.target.value)) }
                                      : x
                                  )
                                )
                              }
                            />
                            <button
                              type="button"
                              aria-label="حذف البند"
                              onClick={() =>
                                setDeductions(deductions.filter((x) => x.id !== d.id))
                              }
                              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Mobile bottom CTA to view results */}
            <div className="lg:hidden pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileTab('results');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <span>
                  {result
                    ? `عرض ملخص المستحقات (${formatCurrency(result.netAmount)} ريال)`
                    : 'الانتقال إلى ملخص النتيجة'}
                </span>
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div
            className={`lg:col-span-5 print:block print:w-full ${
              mobileTab === 'results' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="lg:sticky lg:top-20 print:static space-y-6">
              {!result ? (
                <div className="bg-white dark:bg-slate-900 p-10 sm:p-14 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-center">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <Info className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mb-2">
                    بانتظار البيانات
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                    أدخل تاريخ المباشرة والراتب الأساسي لنقوم بحساب مستحقاتك فوراً، أو جرّب تعبئة مثال توضيحي.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleLoadExample();
                    }}
                    className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-sm font-bold transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>تعبئة مثال توضيحي</span>
                  </button>
                </div>
              ) : (
                <div id="printable-area" ref={printRef} className="space-y-6">
                  {/* Print-only Formal Report Header & Contract Inputs Summary */}
                  <div className="hidden print:block border border-slate-300 rounded-xl p-5 mb-4 bg-white text-slate-900">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-3">
                      <div>
                        <h1 className="text-xl font-extrabold text-emerald-900">
                          تقرير تصفية مستحقات نهاية الخدمة
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                          محسوب وفق نظام العمل السعودي
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">
                        تاريخ التقرير: {new Date().toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-6 text-xs">
                      <div>تاريخ بدء العمل: <strong>{startDate}</strong></div>
                      <div>تاريخ انتهاء العمل: <strong>{endDate}</strong></div>
                      <div>
                        نوع العقد:{' '}
                        <strong>
                          {contractType === ContractType.LIMITED ? 'محدد المدة' : 'غير محدد المدة'}
                        </strong>
                      </div>
                      <div>سبب الانتهاء: <strong>{REASON_LABELS[terminationReason]}</strong></div>
                      <div>الراتب الأساسي: <strong>{formatCurrency(basicSalary)} ريال</strong></div>
                      <div>بدل السكن: <strong>{formatCurrency(housingAllowance)} ريال</strong></div>
                      <div>بدلات أخرى: <strong>{formatCurrency(otherAllowances)} ريال</strong></div>
                      <div>
                        الأجر الفعلي المحتسب: <strong>{formatCurrency(result.totalSalaryBasis)} ريال</strong>
                      </div>
                    </div>
                  </div>

                  {/* Main Result Card */}
                  <section className="bg-white dark:bg-slate-900 print:bg-white print:text-slate-900 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 print:border-slate-300 overflow-hidden print-card-flat">
                    <div className="bg-emerald-900 dark:bg-emerald-950 p-7 sm:p-9 text-center text-white print-emerald-header">
                      <p className="text-emerald-300 font-bold text-xs sm:text-sm mb-2">
                        صافي المبلغ المستحق
                      </p>
                      <h2 className="text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight mb-1.5">
                        {formatCurrency(result.netAmount)}
                      </h2>
                      <p className="text-emerald-100/80 font-bold text-sm">ريال سعودي</p>
                    </div>

                    <div className="p-5 sm:p-7 space-y-6">
                      {/* Duration Grid */}
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-2xl text-center border border-slate-100 dark:border-slate-800">
                          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                            سنين
                          </p>
                          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                            {result.years}
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-2xl text-center border border-slate-100 dark:border-slate-800">
                          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                            أشهر
                          </p>
                          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                            {result.months}
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-2xl text-center border border-slate-100 dark:border-slate-800">
                          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                            أيام
                          </p>
                          <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                            {result.days}
                          </p>
                        </div>
                      </div>

                      {/* Actual Wage Basis Summary */}
                      <div className="flex justify-between items-center px-4 py-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 text-xs sm:text-sm">
                        <span className="font-bold text-emerald-900 dark:text-emerald-300">
                          الأجر الفعلي المحتسب (أساسي + بدلات)
                        </span>
                        <span className="font-extrabold tabular-nums text-emerald-800 dark:text-emerald-200">
                          {formatCurrency(result.totalSalaryBasis)} ريال
                        </span>
                      </div>

                      {/* Chart Breakdown */}
                      {chartData.length > 0 && (
                        <div className="w-full min-w-0 print:hidden">
                          <div className="h-56 w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={chartData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={52}
                                  outerRadius={76}
                                  paddingAngle={4}
                                  dataKey="value"
                                >
                                  {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                  ))}
                                </Pie>
                                <RechartsTooltip
                                  contentStyle={{
                                    borderRadius: '12px',
                                    border:
                                      theme === 'dark'
                                        ? '1px solid #334155'
                                        : '1px solid #e2e8f0',
                                    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                    color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.15)',
                                    direction: 'rtl',
                                  }}
                                  itemStyle={{
                                    color: theme === 'dark' ? '#e2e8f0' : '#1e293b',
                                    fontWeight: 700,
                                  }}
                                  formatter={(value: number) => `${formatCurrency(value)} ريال`}
                                />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-1">
                            {chartData.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                                  style={{ backgroundColor: item.color }}
                                />
                                <span>{item.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Line Items */}
                      <div className="space-y-5">
                        <div>
                          <button
                            type="button"
                            onClick={() => setShowBreakdown(!showBreakdown)}
                            className="w-full min-h-[44px] flex justify-between items-center text-sm font-extrabold text-slate-900 dark:text-slate-100 mb-2"
                          >
                            <span>تفاصيل المستحقات</span>
                            <ChevronDown
                              className={`w-5 h-5 text-slate-400 transition-transform ${
                                showBreakdown ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <div className="space-y-2.5">
                            <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-100 dark:border-slate-800">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                مكافأة نهاية الخدمة
                              </span>
                              <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                                +{formatCurrency(result.endOfServiceReward)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-100 dark:border-slate-800">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                بدل رصيد الإجازات
                              </span>
                              <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                                +{formatCurrency(result.leaveBalancePay)}
                              </span>
                            </div>

                            {showBreakdown ? (
                              <div className="space-y-2.5">
                                {result.unpaidWages > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800/70 print:bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-800 print:border-slate-200">
                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300 print:text-slate-700">
                                      أجور أيام غير مدفوعة
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400 print:text-emerald-800">
                                      +{formatCurrency(result.unpaidWages)}
                                    </span>
                                  </div>
                                )}
                                {result.compensationM77 > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800/70 print:bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-800 print:border-slate-200">
                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300 print:text-slate-700">
                                      تعويض المادة 77
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400 print:text-emerald-800">
                                      +{formatCurrency(result.compensationM77)}
                                    </span>
                                  </div>
                                )}
                                {result.noticePeriodCompensation > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800/70 print:bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-800 print:border-slate-200">
                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300 print:text-slate-700">
                                      تعويض فترة الإشعار ({result.noticeDaysApplied} يوماً)
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400 print:text-emerald-800">
                                      +{formatCurrency(result.noticePeriodCompensation)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="hidden print:block space-y-2.5">
                                {result.unpaidWages > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                                    <span className="text-sm font-medium text-slate-700">
                                      أجور أيام غير مدفوعة
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-800">
                                      +{formatCurrency(result.unpaidWages)}
                                    </span>
                                  </div>
                                )}
                                {result.compensationM77 > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                                    <span className="text-sm font-medium text-slate-700">
                                      تعويض المادة 77
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-800">
                                      +{formatCurrency(result.compensationM77)}
                                    </span>
                                  </div>
                                )}
                                {result.noticePeriodCompensation > 0 && (
                                  <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                                    <span className="text-sm font-medium text-slate-700">
                                      تعويض فترة الإشعار ({result.noticeDaysApplied} يوماً)
                                    </span>
                                    <span className="font-extrabold tabular-nums text-emerald-800">
                                      +{formatCurrency(result.noticePeriodCompensation)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {result.totalDeductions > 0 && (
                          <div>
                            <h4 className="text-sm font-extrabold text-red-700 dark:text-red-400 mb-2.5">
                              الخصميات المستقطعة
                            </h4>
                            <div className="space-y-2.5">
                              {result.noticePeriodCompensation < 0 && (
                                <div className="flex justify-between items-center p-3.5 bg-red-50/70 dark:bg-red-950/40 rounded-xl border border-red-100 dark:border-red-900/50">
                                  <span className="text-sm font-medium text-red-800 dark:text-red-300">
                                    خصم عدم الإشعار ({result.noticeDaysApplied} يوماً)
                                  </span>
                                  <span className="font-extrabold tabular-nums text-red-700 dark:text-red-400">
                                    -{formatCurrency(Math.abs(result.noticePeriodCompensation))}
                                  </span>
                                </div>
                              )}
                              {deductions.map(
                                (d) =>
                                  d.amount > 0 && (
                                    <div
                                      key={d.id}
                                      className="flex justify-between items-center p-3.5 bg-red-50/70 dark:bg-red-950/40 rounded-xl border border-red-100 dark:border-red-900/50"
                                    >
                                      <span className="text-sm font-medium text-red-800 dark:text-red-300">
                                        {d.name || 'بند خصم'}
                                      </span>
                                      <span className="font-extrabold tabular-nums text-red-700 dark:text-red-400">
                                        -{formatCurrency(d.amount)}
                                      </span>
                                    </div>
                                  )
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Share, Download & Print Actions */}
                      <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 print:hidden">
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={handlePrint}
                            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                          >
                            <Printer className="w-4 h-4" />
                            <span>طباعة التقرير</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleShare}
                            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                          >
                            {copiedSummary ? (
                              <>
                                <Check className="w-4 h-4" />
                                <span>تم النسخ</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-4 h-4" />
                                <span>مشاركة الملخص</span>
                              </>
                            )}
                          </button>
                        </div>
                        {reportPayload && (
                          <button
                            type="button"
                            onClick={() => downloadReportHtml(reportPayload)}
                            className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                          >
                            <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                            <span>تنزيل التقرير كملف قابل للطباعة / PDF</span>
                          </button>
                        )}
                      </div>

                      {/* Print-only disclaimer */}
                      <p className="hidden print:block text-[11px] text-slate-500 pt-3 border-t border-slate-200">
                        تنبيه: هذه النتائج استرشادية بناءً على الأحكام العامة في نظام العمل السعودي ولا تُغني عن المراجعة القانونية أو احتساب منصة قوى.
                      </p>
                    </div>
                  </section>

                  {/* Legal References Card */}
                  <section className="bg-slate-900 dark:bg-slate-900/95 rounded-3xl p-6 sm:p-7 text-white border border-slate-800 shadow-sm print:hidden">
                    <div className="flex items-center gap-3 mb-5">
                      <Scale className="w-5 h-5 text-emerald-400 shrink-0" />
                      <h3 className="text-lg font-extrabold">المستند النظامي</h3>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-xs font-extrabold text-emerald-400 mb-1.5">المادة 84</p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {LEGAL_REFERENCES.article84}
                        </p>
                      </div>

                      {terminationReason === TerminationReason.RESIGNATION && (
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs font-extrabold text-emerald-400 mb-1.5">
                            المادة 85 (الاستقالة)
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {LEGAL_REFERENCES.article85}
                          </p>
                          <div className="mt-4 flex items-center gap-3">
                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 transition-all duration-500"
                                style={{ width: `${result.resignationMultiplier * 100}%` }}
                              />
                            </div>
                            <span className="text-xs font-extrabold tabular-nums text-emerald-300 whitespace-nowrap">
                              {Math.round(result.resignationMultiplier * 100)}% مستحق
                            </span>
                          </div>
                        </div>
                      )}

                      {terminationReason === TerminationReason.UNFAIR_DISMISSAL && (
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs font-extrabold text-emerald-400 mb-1.5">
                            المادة 77
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {LEGAL_REFERENCES.article77}
                          </p>
                        </div>
                      )}

                      {(terminationReason === TerminationReason.MARRIAGE_BIRTH ||
                        terminationReason === TerminationReason.FORCE_MAJEURE) && (
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs font-extrabold text-emerald-400 mb-1.5">
                            المادة 87
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {LEGAL_REFERENCES.article87}
                          </p>
                        </div>
                      )}

                      {result.noticeDaysApplied > 0 && (
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs font-extrabold text-emerald-400 mb-1.5">
                            المادة 75 و76 (فترة الإشعار)
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {LEGAL_REFERENCES.article75}
                          </p>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* Back to edit inputs button on mobile results view */}
              <div className="lg:hidden print:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMobileTab('inputs');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-sm"
                >
                  تعديل البيانات والمدخلات
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-8 pb-24 sm:pb-10 text-center print:hidden">
        <div className="container mx-auto px-4 space-y-2">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            © {new Date().getFullYear()} حاسبة تصفية الحقوق · المملكة العربية السعودية
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
            هذه الحاسبة أداة استرشادية فقط ولا تغني عن مراجعة المختصين أو الأنظمة الرسمية.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="min-h-[44px] px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              تثبيت التطبيق · التواصل مع المطوّر · إخلاء المسؤولية
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <PrintPreviewModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        payload={reportPayload}
        isEmbeddedIframe={isEmbeddedIframe}
      />
    </div>
  );
};

export default App;
