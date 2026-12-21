import {
  Brain, Search, FileText, Sparkles, CheckCircle2,
  ArrowRight, Code2, Database, Cpu,
} from 'lucide-react';

const steps = [
  {
    icon: FileText,
    title: '1. Text Input',
    desc: 'The user submits a product review for analysis. The text is cleaned and tokenized — split into individual words for processing.',
  },
  {
    icon: Search,
    title: '2. Feature Extraction',
    desc: 'The engine extracts 10+ linguistic features: promotional language, generic descriptors, first-person pronoun frequency, extreme positives, specific product details, moderate/balanced language, negative sentiment, temporal context, exclamation patterns, and ALL CAPS usage.',
  },
  {
    icon: Brain,
    title: '3. NLP Scoring',
    desc: 'Each feature is normalized to a 0-100 score. Weighted scoring combines fake indicators (promotional language, extreme positivity, excessive punctuation) against real indicators (product specificity, balanced sentiment, usage context).',
  },
  {
    icon: Sparkles,
    title: '4. Classification',
    desc: 'The weighted scores produce a final fake score and real score. If the fake score exceeds 55%, the review is classified as likely fake. The confidence is the higher of the two scores.',
  },
  {
    icon: CheckCircle2,
    title: '5. Transparent Output',
    desc: 'Every prediction includes a detailed feature breakdown so users can see exactly which factors contributed to the verdict. Results are saved to the cloud for historical reference.',
  },
];

const techStack = [
  {
    icon: Code2,
    title: 'Python + scikit-learn',
    desc: 'The ML model is trained using TF-IDF vectorization and Logistic Regression on a labeled dataset of real and fake reviews.',
  },
  {
    icon: Cpu,
    title: 'NLP Feature Engineering',
    desc: 'Hand-crafted linguistic features complement the TF-IDF vectors: exclamation ratio, ALL CAPS ratio, first-person pronoun ratio, and average word length.',
  },
  {
    icon: Database,
    title: 'Supabase Backend',
    desc: 'Analysis results are persisted in a PostgreSQL database with row-level security, enabling real-time history tracking across sessions.',
  },
];

const fakeIndicators = [
  'Excessive promotional language ("amazing", "incredible", "life-changing")',
  'Generic descriptors without specific product mentions',
  'High frequency of first-person pronouns (I, me, my)',
  'Extreme positive sentiment without nuance',
  'Multiple exclamation marks and ALL CAPS text',
  'Very short reviews with exaggerated positivity',
];

const realIndicators = [
  'Specific product details (battery life, price, material, size)',
  'Moderate or balanced language ("however", "but", "decent")',
  'Negative or mixed sentiment (real reviews often criticize)',
  'Temporal context ("after 3 weeks", "been using for a month")',
  'Mention of shipping, warranty, returns, or customer service',
  'Longer reviews with specific usage scenarios',
];

export function HowItWorks() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">How the Detection Works</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Our system uses Natural Language Processing (NLP) and Machine Learning techniques
            to identify deceptive product reviews.
          </p>
        </div>

        {/* Process Steps */}
        <div className="space-y-4 mb-16">
          {steps.map((step, i) => (
            <div key={step.title} className="relative">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex gap-5 items-start hover:border-cyan-500/30 transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center flex-shrink-0">
                  <step.icon className="w-6 h-6 text-cyan-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1.5">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
              {i < steps.length - 1 && (
                <div className="flex justify-center my-1">
                  <ArrowRight className="w-5 h-5 text-slate-700 rotate-90" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Indicators Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <div className="bg-red-950/30 border border-red-500/30 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-400" />
              Fake Review Indicators
            </h3>
            <ul className="space-y-3">
              {fakeIndicators.map((indicator) => (
                <li key={indicator} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                  {indicator}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Genuine Review Indicators
            </h3>
            <ul className="space-y-3">
              {realIndicators.map((indicator) => (
                <li key={indicator} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                  {indicator}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tech Stack */}
        <div>
          <h2 className="text-2xl font-bold mb-6 text-center">Technology Stack</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {techStack.map((tech) => (
              <div
                key={tech.title}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/30 transition-all"
              >
                <tech.icon className="w-8 h-8 text-cyan-400 mb-3" />
                <h3 className="text-base font-semibold mb-2">{tech.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
