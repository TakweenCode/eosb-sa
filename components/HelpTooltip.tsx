import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HelpTooltipProps {
  content: string;
}

const HelpTooltip: React.FC<HelpTooltipProps> = ({ content }) => {
  const [show, setShow] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!show) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShow(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShow(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [show]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        aria-label="توضيح الحقل"
        aria-expanded={show}
        className="min-h-[36px] min-w-[36px] -my-2 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-emerald-600 dark:text-slate-500 dark:hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {show && (
        <div
          role="tooltip"
          className="fixed inset-x-4 bottom-20 sm:bottom-auto sm:inset-x-auto sm:absolute sm:top-full sm:right-0 sm:mt-2 z-50 sm:w-72 p-4 text-sm leading-relaxed text-slate-100 bg-slate-900 dark:bg-slate-800 border border-slate-700/80 rounded-2xl shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-right font-normal">{content}</p>
            <button
              type="button"
              onClick={() => setShow(false)}
              aria-label="إغلاق التوضيح"
              className="sm:hidden p-1 -mt-1 -ml-1 text-slate-400 hover:text-white rounded-lg shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpTooltip;
