import { useEffect, useState } from 'react';
import {
  History, Trash2, AlertTriangle, ShieldCheck, Loader2,
  Calendar, RefreshCw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AnalysisRecord } from '@/types';

export function HistoryPage() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('review_analyses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchError) throw fetchError;
      setRecords((data || []) as AnalysisRecord[]);
    } catch {
      setError('Unable to load history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('review_analyses').delete().eq('id', id);
      setRecords(records.filter((r) => r.id !== id));
    } catch {
      // ignore
    }
  };

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <History className="w-7 h-7 text-cyan-400" />
              Analysis History
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              All reviews analyzed in this session, stored in the cloud.
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 text-sm hover:bg-slate-800 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
            <p className="text-slate-400 text-sm">Loading analysis history...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-500/40 rounded-xl p-6 text-center">
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={fetchHistory}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-white text-sm hover:bg-slate-700 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <History className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-300 mb-2">No Analyses Yet</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">
              Go to the Detector page and analyze a review to see it appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div
                key={record.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
                          record.is_fake
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {record.is_fake ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <ShieldCheck className="w-3 h-3" />
                        )}
                        {record.is_fake ? 'Fake' : 'Genuine'}
                      </div>
                      <span className="text-xs text-slate-500">
                        {Math.round(record.confidence)}% confidence
                      </span>
                      <span className="text-xs text-slate-600 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(record.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                      "{record.review_text}"
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span>{record.word_count} words</span>
                      <span className={record.sentiment_score >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                        Sentiment: {record.sentiment_score > 0 ? '+' : ''}{record.sentiment_score}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(record.id)}
                    className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
