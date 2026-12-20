import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '@/store/useToastStore';

export const ToastContainer: React.FC = () => {
  const { toasts, dismiss } = useToastStore();

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-paper backdrop-blur-md ${
              t.type === 'success'
                ? 'border-emerald-200 bg-white/95 text-emerald-800 dark:border-emerald-800 dark:bg-slate-900/95 dark:text-emerald-300'
                : t.type === 'error'
                ? 'border-rose-200 bg-white/95 text-rose-800 dark:border-rose-800 dark:bg-slate-900/95 dark:text-rose-300'
                : 'border-indigoBrand/20 bg-white/95 text-midnight dark:border-indigoBrand/30 dark:bg-slate-900/95 dark:text-slate-100'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />}
            {t.type === 'error' && <AlertCircle size={18} className="shrink-0 text-rose-500" />}
            {t.type === 'info' && <Info size={18} className="shrink-0 text-indigoBrand" />}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
