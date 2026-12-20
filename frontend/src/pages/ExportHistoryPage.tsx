import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { api } from '@/services/api';

export const ExportHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/export/history')
      .then((res) => setHistory(res.data.data.history || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-midnight dark:text-white">Download & Export History</h1>
          <p className="text-xs text-slate-500 mt-1">All PDF, DOCX, and backup exports generated from your account.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card dark:border-white/10 dark:bg-slate-900">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">Loading history…</div>
          ) : history.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Download size={32} className="mx-auto text-slate-300" />
              <p className="text-sm font-semibold text-midnight dark:text-white">No downloads yet</p>
              <p className="text-xs text-slate-500">Open any CV in the Live Editor to export a watermark-free PDF or DOCX.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Resume</th>
                  <th className="px-4 py-3 font-semibold">Format</th>
                  <th className="px-4 py-3 font-semibold">Paper</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {history.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 font-semibold text-midnight dark:text-white flex items-center gap-2">
                      <FileText size={14} className="text-indigoBrand" /> {item.resumeTitle}
                    </td>
                    <td className="px-4 py-3 uppercase font-bold text-indigoBrand">{item.format}</td>
                    <td className="px-4 py-3 text-slate-500">{item.paperSize || 'A4'}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(item.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
};
