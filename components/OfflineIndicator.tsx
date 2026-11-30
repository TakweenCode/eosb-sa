import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:left-4 z-40 flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-amber-600 dark:bg-amber-700 px-3.5 py-2.5 text-xs font-bold text-white shadow-lg print:hidden"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>وضع عدم الاتصال — تعمل الحاسبة بالكامل دون إنترنت</span>
    </div>
  );
};
