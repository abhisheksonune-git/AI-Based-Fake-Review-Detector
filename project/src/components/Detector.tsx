import { useState } from 'react';
import {
  Search, Loader2, AlertTriangle, ShieldCheck, RotateCcw,
  TrendingUp, TrendingDown, FileText, Sparkles,
} from 'lucide-react';
import { detectFakeReview, type DetectionResult } from '@/lib/detector';
import { supabase } from '@/lib/supabase';
import type { AnalysisRecord } from '@/types';

const SAMPLE_REVIEWS = [
  {
    label: 'Fake Review Example',
    text: "AMAZING product!!! Best thing I have EVER bought!!! Highly recommend to everyone!!! Life-changing!!! Must buy now!!! 5 stars!!!",
  },
  {
    label: 'Real Review Example',
    text: "I've been using this for about 3 weeks now. The battery life is decent, lasting about 6 hours with moderate use. The screen quality is good for the price, though colors could be more vibrant. Shipping took 5 days which was acceptable. Overall a reasonable purchase.",
  },
  {
    label: 'Try a Mixed Review',
    text: "This is the most incredible product ever made! The battery lasts 6 hours and the screen is 6 inches. But the camera quality is poor and I returned it after 2 weeks. Still, absolutely phenomenal!",
  },
];

export function Detector() {
  const [reviewText, setReviewText] = useState('');
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (reviewText.trim().length < 10) {
      setError('Please enter at least 10 characters to analyze.');
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);
    setSavedId(null);

    // Simulate processing for realistic UX
    await new Promise((r) => setTimeout(r, 900));

    const detection = detectFakeReview(reviewText);
    setResult(detection);

    // Save to Supabase
    try {
      const { data, error: insertError } = await supabase
        .from('review_analyses')
        .insert({
          review_text: reviewText.trim(),
          is_fake: detection.isFake,
          confidence: detection.confidence,
          sentiment_score: detection.features.sentimentScore,
          features: detection.features as unknown as Record<string, number>,
          word_count: detection.features.wordCount,
        })
        .select('id')
        .single();

      if (!insertError && data) {
        setSavedId(data.id);
      }
    } catch {
      // Non-blocking — analysis still works without saving
    }

    setLoading(false);
  };

  const handleReset = () => {
    setReviewText('');
    setResult(null);
    setError(null);
    setSavedId(null);
  };

  const handleSample = (text: string) => {
    setReviewText(text);
    setResult(null);
    setError(null);
    setSavedId(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Fake Review Detector</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Paste a product review below and our NLP engine will analyze it for signs of deception.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <label className="block text-sm font-medium text-slate-300 mb-3">
            Product Review Text
          </label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Paste or type a product review here..."
            rows={6}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all resize-none text-sm leading-relaxed"
          />

          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-slate-500">
              {reviewText.trim().split(/\s+/).filter(Boolean).length} words · {reviewText.length} characters
            </span>
            {error && <span className="text-xs text-red-400">{error}</span>}
          </div>

          {/* Sample buttons */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs text-slate-500 self-center mr-1">Try a sample:</span>
            {SAMPLE_REVIEWS.map((sample) => (
              <button
                key={sample.label}
                onClick={() => handleSample(sample.text)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:bg-slate-700 hover:text-white transition-all"
              >
                {sample.label}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAnalyze}
              disabled={loading || reviewText.trim().length < 10}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analyze Review
                </>
              )}
            </button>
            {(result || reviewText) && (
              <button
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-700 text-slate-300 font-medium hover:bg-slate-800 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Verdict Card */}
            <div
              className={`rounded-2xl p-6 border-2 ${
                result.isFake
                  ? 'bg-red-950/40 border-red-500/40'
                  : 'bg-emerald-950/40 border-emerald-500/40'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    result.isFake
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {result.isFake ? (
                    <AlertTriangle className="w-7 h-7" />
                  ) : (
                    <ShieldCheck className="w-7 h-7" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className={`text-2xl font-bold ${result.isFake ? 'text-red-400' : 'text-emerald-400'}`}>
                      {result.isFake ? 'Likely Fake' : 'Likely Genuine'}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-slate-800 text-sm font-medium text-slate-300">
                      {result.confidence}% confidence
                    </span>
                    {savedId && (
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 text-xs flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Saved to history
                      </span>
                    )}
                  </div>
                  <p className="text-slate-300 text-sm mt-2 leading-relaxed">{result.summary}</p>
                </div>
              </div>

              {/* Score bars */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-red-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Fake Score
                    </span>
                    <span className="text-xs text-slate-400">{result.fakeScore}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full transition-all duration-700"
                      style={{ width: `${result.fakeScore}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Real Score
                    </span>
                    <span className="text-xs text-slate-400">{result.realScore}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700"
                      style={{ width: `${result.realScore}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: FileText, label: 'Word Count', value: result.features.wordCount },
                {
                  icon: result.features.sentimentScore >= 0 ? TrendingUp : TrendingDown,
                  label: 'Sentiment',
                  value: `${result.features.sentimentScore > 0 ? '+' : ''}${result.features.sentimentScore}`,
                  color: result.features.sentimentScore >= 0 ? 'text-emerald-400' : 'text-red-400',
                },
                { icon: AlertTriangle, label: 'Exclamation Marks', value: result.features.exclamationScore > 0 ? 'High' : 'Low' },
                { icon: Sparkles, label: 'Key Signals', value: result.featureBreakdown.filter(f => f.value > 40).length },
              ].map((stat) => (
                <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <stat.icon className={`w-5 h-5 mb-2 ${stat.color || 'text-slate-400'}`} />
                  <div className="text-lg font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Feature Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Feature Breakdown</h3>
              <p className="text-xs text-slate-500 mb-4">
                Each factor contributes to the final score. Red bars push toward "fake," green bars push toward "genuine."
              </p>
              <div className="space-y-3">
                {result.featureBreakdown.map((feature) => (
                  <div key={feature.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-300 flex items-center gap-1.5">
                        {feature.type === 'fake' ? (
                          <AlertTriangle className="w-3 h-3 text-red-400" />
                        ) : (
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        )}
                        {feature.label}
                      </span>
                      <span className="text-xs text-slate-400">{feature.value}%</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          feature.type === 'fake'
                            ? 'bg-gradient-to-r from-red-500/80 to-red-400'
                            : 'bg-gradient-to-r from-emerald-500/80 to-emerald-400'
                        }`}
                        style={{ width: `${Math.max(feature.value, 2)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
