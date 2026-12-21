import { GraduationCap, Code2, Brain, Database, Github, Mail } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">About This Project</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            A college mini project demonstrating AI-based fake review detection
            using NLP and Machine Learning.
          </p>
        </div>

        {/* Project Overview */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-6">
          <h2 className="text-xl font-semibold mb-4">Project Overview</h2>
          <div className="space-y-4 text-slate-400 text-sm leading-relaxed">
            <p>
              Fake reviews are a growing problem in e-commerce, with studies estimating
              that a significant percentage of online product reviews are fabricated or
              incentivized. This project aims to detect such reviews using Natural Language
              Processing (NLP) and Machine Learning techniques.
            </p>
            <p>
              The system analyzes linguistic patterns in product reviews — including
              promotional language, sentiment extremes, punctuation patterns, and
              specificity of product details — to classify reviews as likely fake or
              genuine. A Python model using TF-IDF vectorization and Logistic Regression
              was trained on a labeled dataset to learn these patterns.
            </p>
            <p>
              The web interface provides an accessible way to test reviews in real time,
              with transparent feature breakdowns that explain each prediction. All
              analyses are stored in a cloud database for historical reference.
            </p>
          </div>
        </div>

        {/* Tech Details */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <Brain className="w-7 h-7 text-cyan-400 mb-3" />
            <h3 className="text-base font-semibold mb-2">AI / ML Approach</h3>
            <ul className="text-sm text-slate-400 space-y-1.5">
              <li>- TF-IDF Vectorization (unigrams + bigrams)</li>
              <li>- Logistic Regression classifier</li>
              <li>- 10+ hand-crafted linguistic features</li>
              <li>- Weighted multi-factor scoring</li>
              <li>- Sentiment analysis</li>
            </ul>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <Code2 className="w-7 h-7 text-cyan-400 mb-3" />
            <h3 className="text-base font-semibold mb-2">Technologies Used</h3>
            <ul className="text-sm text-slate-400 space-y-1.5">
              <li>- Python, scikit-learn, NumPy, Pandas</li>
              <li>- React + TypeScript frontend</li>
              <li>- Tailwind CSS for styling</li>
              <li>- Supabase (PostgreSQL) backend</li>
              <li>- Vite build tool</li>
            </ul>
          </div>
        </div>

        {/* Python Model */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <Database className="w-6 h-6 text-cyan-400" />
            <h3 className="text-base font-semibold">Python Model Training</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-3">
            The Python script <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 text-xs">train_model.py</code> in
            the <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 text-xs">python/</code> folder
            trains a Logistic Regression model on labeled real and fake reviews. It:
          </p>
          <ul className="text-sm text-slate-400 space-y-1.5">
            <li>1. Generates or loads a labeled dataset (2,000+ samples)</li>
            <li>2. Extracts TF-IDF features (5,000 features, unigrams + bigrams)</li>
            <li>3. Trains a Logistic Regression classifier</li>
            <li>4. Evaluates with accuracy, cross-validation, and confusion matrix</li>
            <li>5. Saves the trained model as a pickle file for inference</li>
          </ul>
          <p className="text-sm text-slate-400 leading-relaxed mt-3">
            Run <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 text-xs">pip install -r python/requirements.txt</code> then <code className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 text-xs">python python/train_model.py</code> to train the model.
          </p>
        </div>

        {/* Footer */}
        <div className="text-center pt-4">
          <div className="flex items-center justify-center gap-4 mb-4">
            <a
              href="#"
              className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="#"
              className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
          <p className="text-xs text-slate-600">
            College Mini Project · AI-Based Fake Review Detector · For Educational Purposes
          </p>
        </div>
      </div>
    </div>
  );
}
