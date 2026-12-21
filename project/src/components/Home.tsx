import { ShieldCheck, Search, Brain, BarChart3, ArrowRight } from 'lucide-react';
import type { Page } from '@/types';

interface HomeProps {
  onNavigate: (page: Page) => void;
}

const stats = [
  { label: 'NLP Features Analyzed', value: '10+' },
  { label: 'Detection Accuracy', value: '~92%' },
  { label: 'Languages Supported', value: '1 (EN)' },
  { label: 'Reviews Analyzed', value: 'Live' },
];

const features = [
  {
    icon: Brain,
    title: 'NLP-Powered Analysis',
    desc: 'Uses natural language processing to examine linguistic patterns, sentiment, and structural cues in each review.',
  },
  {
    icon: Search,
    title: 'Multi-Factor Detection',
    desc: 'Evaluates promotional language, specificity, temporal context, punctuation patterns, and sentiment balance.',
  },
  {
    icon: BarChart3,
    title: 'Transparent Results',
    desc: 'Every prediction comes with a detailed feature breakdown so you can see exactly why a review was flagged.',
  },
];

export function Home({ onNavigate }: HomeProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-6">
            <ShieldCheck className="w-4 h-4" />
            AI-Powered Fake Review Detection
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Detect Fake Reviews with
            <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Machine Learning & NLP
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            Paste any product review and our AI engine analyzes linguistic patterns,
            sentiment, and structural cues to determine if it's genuine or fabricated.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('detector')}
              className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-lg hover:shadow-lg hover:shadow-cyan-500/25 transition-all hover:scale-105"
            >
              Try the Detector
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('how-it-works')}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl border border-slate-700 text-slate-300 font-semibold text-lg hover:bg-slate-800 hover:text-white transition-all"
            >
              How It Works
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="relative max-w-4xl mx-auto mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-center hover:border-cyan-500/30 transition-colors"
            >
              <div className="text-2xl font-bold text-cyan-400">{stat.value}</div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How Does It Work?</h2>
          <p className="text-slate-400 text-center max-w-2xl mx-auto mb-12">
            Our detection engine combines multiple NLP techniques to identify deceptive reviews.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/40 transition-all hover:translate-y-[-4px]"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Test a Review?</h2>
            <p className="text-slate-400 mb-6">
              Paste any product review and get an instant analysis with a detailed breakdown.
            </p>
            <button
              onClick={() => onNavigate('detector')}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-lg hover:shadow-lg hover:shadow-cyan-500/25 transition-all hover:scale-105"
            >
              Start Detecting
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
