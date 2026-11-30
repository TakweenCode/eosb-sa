import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  CheckCircle2,
  Smartphone,
  Share,
  MoreVertical,
  ShieldAlert,
  ExternalLink,
  Sun,
  Moon,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Theme } from '../hooks/useTheme';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const TelegramIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal / Mobile Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full sm:max-w-lg max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Mobile drag handle indicator */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <h2
                id="settings-modal-title"
                className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
              >
                الإعدادات والمعلومات
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق النافذة"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
              {/* Theme Switch Row */}
              <section className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    مظهر التطبيق
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {theme === 'dark' ? 'الوضع الداكن مفعّل حالياً' : 'الوضع الفاتح مفعّل حالياً'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4 text-amber-400" />
                      <span>الوضع الفاتح</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-emerald-700" />
                      <span>الوضع الداكن</span>
                    </>
                  )}
                </button>
              </section>

              {/* Install App Section */}
              <section className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <h3 className="text-base font-extrabold">تثبيت التطبيق</h3>
                </div>

                {isInstalled ? (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-sm font-bold">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>التطبيق مثبّت بالفعل ويعمل كتطبيق مستقل على جهازك.</span>
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={install}
                    className="w-full min-h-[48px] flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm shadow-sm transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    <span>تثبيت التطبيق على الشاشة الرئيسية</span>
                  </button>
                ) : null}

                <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <div
                    className={`p-3.5 rounded-2xl border ${
                      isIOS
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60'
                    }`}
                  >
                    <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-1">
                      <Share className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>طريقة التثبيت في آيفون (Safari):</span>
                    </p>
                    <p>
                      افتح التطبيق في متصفح Safari، ثم اضغط على أيقونة{' '}
                      <strong className="text-slate-900 dark:text-white">المشاركة</strong> في شريط المتصفح واختر{' '}
                      <strong className="text-slate-900 dark:text-white">إضافة إلى الصفحة الرئيسية</strong>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-1">
                      <MoreVertical className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>طريقة التثبيت في أندرويد (Chrome):</span>
                    </p>
                    <p>
                      اضغط على زر التثبيت المباشر أعلاه عند ظهوره، أو افتح قائمة المتصفح (⋮) واختر{' '}
                      <strong className="text-slate-900 dark:text-white">تثبيت التطبيق</strong> أو{' '}
                      <strong className="text-slate-900 dark:text-white">إضافة إلى الشاشة الرئيسية</strong>.
                    </p>
                  </div>
                </div>
              </section>

              {/* Contact Developer Section */}
              <section className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  التواصل مع المطوّر
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  للملاحظات والاقتراحات والاستفسارات أو طلب تطبيقك الخاص.
                </p>
                <a
                  href="https://t.me/salehapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#229ED9]/10 hover:bg-[#229ED9]/20 dark:bg-[#229ED9]/15 dark:hover:bg-[#229ED9]/25 border border-[#229ED9]/30 text-[#0077b5] dark:text-[#38bdf8] font-bold text-sm transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <TelegramIcon className="w-6 h-6 text-[#229ED9] shrink-0" />
                    <span dir="ltr">@salehapp</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0">
                    <span>فتح تيليجرام</span>
                    <ExternalLink className="w-4 h-4" />
                  </span>
                </a>
              </section>

              {/* Disclaimer Section */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <h3 className="text-base font-extrabold">إخلاء المسؤولية</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  هذا التطبيق أداة حسابية استرشادية تقديرية تم إعدادها استناداً إلى الأحكام العامة في نظام العمل السعودي (بما في ذلك المواد 77 و84 و85 و87 و111)، ولا يُعد مستنداً قانونياً أو مالياً ملزماً. قد تختلف المستحقات الفعلية باختلاف نصوص عقد العمل، اللوائح الداخلية للمنشأة، البدلات المتغيرة، أو احتساب منصة قوى والموارد البشرية. يُنصح بمراجعة المختصين قبل اتخاذ أي قرارات تعاقدية أو قانونية. تتم جميع العمليات الحسابية محلياً على جهازك دون جمع أو إرسال أي بيانات شخصية.
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
