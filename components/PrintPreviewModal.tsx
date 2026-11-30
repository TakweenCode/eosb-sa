import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Printer, Download, Info } from 'lucide-react';
import { REASON_LABELS } from '../constants';
import { ContractType } from '../types';
import { downloadReportHtml, ReportPayload } from '../utils/reportExport';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: ReportPayload | null;
  isEmbeddedIframe: boolean;
}

const fmt = (value: number) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  payload,
  isEmbeddedIframe,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!payload) return null;

  const {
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
  } = payload;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full sm:max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <h2
                id="print-modal-title"
                className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
              >
                معاينة وطباعة التقرير
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق المعاينة"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              {isEmbeddedIframe && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs sm:text-sm leading-relaxed">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    قد تمنع بعض المتصفحات نافذة الطباعة المباشرة داخل وضع المعاينة المضمن. يمكنك الضغط على <strong>تنزيل التقرير</strong> وفتحه في المتصفح للطباعة أو الحفظ كـ PDF في أي وقت.
                  </span>
                </div>
              )}

              {/* Printable Card Preview */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50/70 dark:bg-slate-800/50">
                <div className="bg-emerald-900 text-white p-5 text-center">
                  <p className="text-xs font-bold text-emerald-200">تقرير تصفية مستحقات نهاية الخدمة</p>
                  <p className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                    {fmt(result.netAmount)} ريال
                  </p>
                  <p className="text-xs text-emerald-100/80 mt-1">
                    مدة الخدمة: {result.years} سنة · {result.months} شهر · {result.days} يوم
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
                  <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">بدء العمل: </span>
                      <span className="font-bold tabular-nums">{startDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">انتهاء العمل: </span>
                      <span className="font-bold tabular-nums">{endDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">نوع العقد: </span>
                      <span className="font-bold">
                        {contractType === ContractType.LIMITED ? 'محدد المدة' : 'غير محدد المدة'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">الأجر الفعلي: </span>
                      <span className="font-bold tabular-nums">{fmt(result.totalSalaryBasis)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 dark:text-slate-400">سبب الانتهاء: </span>
                      <span className="font-bold">{REASON_LABELS[terminationReason]}</span>
                    </div>
                    <div className="col-span-2 text-xs text-slate-500 dark:text-slate-400">
                      أساسي: {fmt(basicSalary)} · سكن: {fmt(housingAllowance)} · بدلات أخرى:{' '}
                      {fmt(otherAllowances)}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span>مكافأة نهاية الخدمة</span>
                      <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        +{fmt(result.endOfServiceReward)}
                      </span>
                    </div>
                    {result.leaveBalancePay > 0 && (
                      <div className="flex justify-between">
                        <span>بدل رصيد الإجازات ({unpaidLeaveDays} يوماً)</span>
                        <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          +{fmt(result.leaveBalancePay)}
                        </span>
                      </div>
                    )}
                    {result.unpaidWages > 0 && (
                      <div className="flex justify-between">
                        <span>أجور غير مدفوعة ({unpaidWageDays} يوماً)</span>
                        <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          +{fmt(result.unpaidWages)}
                        </span>
                      </div>
                    )}
                    {result.compensationM77 > 0 && (
                      <div className="flex justify-between">
                        <span>تعويض المادة 77</span>
                        <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          +{fmt(result.compensationM77)}
                        </span>
                      </div>
                    )}
                    {result.noticePeriodCompensation > 0 && (
                      <div className="flex justify-between">
                        <span>تعويض فترة الإشعار ({result.noticeDaysApplied} يوماً)</span>
                        <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          +{fmt(result.noticePeriodCompensation)}
                        </span>
                      </div>
                    )}
                    {result.noticePeriodCompensation < 0 && (
                      <div className="flex justify-between">
                        <span>خصم عدم الإشعار ({result.noticeDaysApplied} يوماً)</span>
                        <span className="font-bold tabular-nums text-red-700 dark:text-red-400">
                          -{fmt(Math.abs(result.noticePeriodCompensation))}
                        </span>
                      </div>
                    )}
                    {deductions.map(
                      (d) =>
                        d.amount > 0 && (
                          <div key={d.id} className="flex justify-between">
                            <span>{d.name || 'بند خصم'}</span>
                            <span className="font-bold tabular-nums text-red-700 dark:text-red-400">
                              -{fmt(d.amount)}
                            </span>
                          </div>
                        )
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setTimeout(() => window.print(), 120);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة عبر المتصفح</span>
              </button>
              <button
                type="button"
                onClick={() => downloadReportHtml(payload)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>تنزيل التقرير للطباعة / PDF</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
