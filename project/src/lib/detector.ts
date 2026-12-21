// NLP-based Fake Review Detection Engine
// Uses linguistic feature extraction + weighted scoring model
// Inspired by research on deceptive opinion spam detection (Ott et al., 2011)

// ──────────────────────────────────────────────────────────
// Lexicons & Feature Weights
// ──────────────────────────────────────────────────────────

const FAKE_INDICATORS = {
  // Overly promotional / brand-focused language
  promotional: [
    'amazing', 'incredible', 'unbelievable', 'phenomenal', 'extraordinary',
    'mind-blowing', 'game-changer', 'revolutionary', 'best ever', 'must have',
    'must buy', 'highly recommend', 'can\'t live without', 'changed my life',
    'life-changing', 'absolute best', 'nothing compares', 'hands down',
  ],
  // Generic / vague descriptors (lack specific product detail)
  generic: [
    'great', 'good', 'nice', 'awesome', 'fine', 'okay', 'ok',
    'cool', 'fun', 'interesting', 'lovely', 'wonderful', 'fantastic',
  ],
  // First-person narrative excess (fake reviews overuse personal storytelling)
  excessiveFirstPerson: [
    'i', 'me', 'my', 'mine', 'myself', 'we', 'our', 'us',
  ],
  // Overly positive without substance
  extremePositives: [
    'perfect', 'flawless', 'masterpiece', 'best', 'greatest',
    'outstanding', 'superb', 'magnificent', 'brilliant', 'exceptional',
  ],
};

const REAL_INDICATORS = {
  // Specific product mentions indicate genuine experience
  specificDetails: [
    'battery', 'price', 'quality', 'warranty', 'shipping', 'delivery',
    'size', 'color', 'material', 'weight', 'fit', 'comfort', 'durability',
    'performance', 'speed', 'screen', 'camera', 'sound', 'texture',
    'smell', 'taste', 'flavor', 'firmness', 'thickness', 'width',
    'install', 'setup', 'instructions', 'customer service', 'return',
    'refund', 'replacement', 'packaging', 'box', 'label',
  ],
  // Balanced / moderate language (real reviews are nuanced)
  moderateLanguage: [
    'however', 'but', 'although', 'though', 'while', 'despite',
    'slightly', 'somewhat', 'fairly', 'reasonably', 'adequate',
    'decent', 'acceptable', 'average', 'mediocre', 'could be better',
  ],
  // Negative or mixed sentiment (fake reviews rarely criticize)
  negativeIndicators: [
    'disappointed', 'broke', 'stopped working', 'poor', 'bad',
    'cheap', 'flimsy', 'overpriced', 'not worth', 'would not',
    'didn\'t', 'doesn\'t', 'problem', 'issue', 'defective', 'faulty',
    'returned', 'waste', 'regret', 'sorry', 'unfortunately',
  ],
  // Temporal / usage context (shows the reviewer actually used the product)
  temporalContext: [
    'after', 'weeks', 'months', 'days', 'year', 'first time',
    'since', 'been using', 'still', 'finally', 'eventually',
    'initially', 'later', 'update', 'follow-up',
  ],
};

// Punctuation / structural patterns common in fake reviews
const EXCLAMATION_THRESHOLD = 2; // 2+ exclamation marks = suspicious
const ALL_CAPS_RATIO_THRESHOLD = 0.15; // 15%+ words in ALL CAPS = suspicious

// ──────────────────────────────────────────────────────────
// Text Processing Utilities
// ──────────────────────────────────────────────────────────

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

function countOccurrences(words: string[], lexicon: string[]): number {
  const lexiconSet = new Set(lexicon);
  return words.filter((w) => lexiconSet.has(w)).length;
}

function countExclamationMarks(text: string): number {
  return (text.match(/!/g) || []).length;
}

function countAllCapsWords(text: string): number {
  const words = text.split(/\s+/).filter((w) => w.length > 2);
  return words.filter((w) => w === w.toUpperCase() && /[A-Z]/.test(w)).length;
}

function calculateSentiment(text: string): number {
  const words = tokenize(text);
  let score = 0;

  const positiveWords = [
    ...FAKE_INDICATORS.promotional, ...FAKE_INDICATORS.extremePositives,
    ...FAKE_INDICATORS.generic, ...REAL_INDICATORS.specificDetails,
  ];
  const negativeWords = REAL_INDICATORS.negativeIndicators;

  const posSet = new Set(positiveWords);
  const negSet = new Set(negativeWords);

  for (const word of words) {
    if (posSet.has(word)) score += 1;
    if (negSet.has(word)) score -= 1;
  }

  // Normalize to -100..100
  const maxAbs = Math.max(Math.abs(score), 1);
  return Math.round((score / maxAbs) * 100);
}

// ──────────────────────────────────────────────────────────
// Feature Extraction
// ──────────────────────────────────────────────────────────

export interface DetectionFeatures {
  promotionalScore: number;      // 0-100: higher = more fake-like
  genericScore: number;          // 0-100
  firstPersonExcess: number;     // 0-100
  extremePositiveScore: number;  // 0-100
  specificDetailScore: number;   // 0-100: higher = more real-like
  moderateLanguageScore: number; // 0-100: higher = more real-like
  negativeMentionScore: number;  // 0-100: higher = more real-like
  temporalContextScore: number;  // 0-100: higher = more real-like
  exclamationScore: number;      // 0-100: higher = more fake-like
  allCapsScore: number;           // 0-100: higher = more fake-like
  wordCount: number;
  sentimentScore: number;
}

export interface DetectionResult {
  isFake: boolean;
  confidence: number;       // 0-100
  fakeScore: number;        // 0-100
  realScore: number;        // 0-100
  features: DetectionFeatures;
  featureBreakdown: { label: string; value: number; type: 'fake' | 'real' }[];
  summary: string;
}

export function detectFakeReview(reviewText: string): DetectionResult {
  const text = reviewText.trim();
  const words = tokenize(text);
  const wordCount = words.length;
  const sentimentScore = calculateSentiment(text);

  // Handle edge cases
  if (wordCount < 3) {
    return {
      isFake: false,
      confidence: 30,
      fakeScore: 20,
      realScore: 80,
      features: {
        promotionalScore: 0, genericScore: 0, firstPersonExcess: 0,
        extremePositiveScore: 0, specificDetailScore: 0, moderateLanguageScore: 0,
        negativeMentionScore: 0, temporalContextScore: 0, exclamationScore: 0,
        allCapsScore: 0, wordCount, sentimentScore,
      },
      featureBreakdown: [],
      summary: 'Review is too short to analyze reliably. More text is needed for accurate detection.',
    };
  }

  // ── Extract raw counts ──
  const promoCount = countOccurrences(words, FAKE_INDICATORS.promotional);
  const genericCount = countOccurrences(words, FAKE_INDICATORS.generic);
  const firstPersonCount = countOccurrences(words, FAKE_INDICATORS.excessiveFirstPerson);
  const extremePosCount = countOccurrences(words, FAKE_INDICATORS.extremePositives);
  const specificCount = countOccurrences(words, REAL_INDICATORS.specificDetails);
  const moderateCount = countOccurrences(words, REAL_INDICATORS.moderateLanguage);
  const negativeCount = countOccurrences(words, REAL_INDICATORS.negativeIndicators);
  const temporalCount = countOccurrences(words, REAL_INDICATORS.temporalContext);
  const exclamCount = countExclamationMarks(text);
  const allCapsCount = countAllCapsWords(text);

  // ── Normalize to 0-100 scores ──
  const normalize = (count: number, threshold: number) =>
    Math.min(100, Math.round((count / threshold) * 100));

  const promotionalScore = normalize(promoCount, 2);
  const genericScore = normalize(genericCount, 4);
  const firstPersonExcess = normalize(firstPersonCount, Math.max(6, wordCount * 0.15));
  const extremePositiveScore = normalize(extremePosCount, 2);
  const specificDetailScore = normalize(specificCount, 2);
  const moderateLanguageScore = normalize(moderateCount, 1);
  const negativeMentionScore = normalize(negativeCount, 1);
  const temporalContextScore = normalize(temporalCount, 1);
  const exclamationScore = exclamCount >= EXCLAMATION_THRESHOLD
    ? Math.min(100, exclamCount * 25) : 0;
  const allCapsScore = wordCount > 0
    ? Math.min(100, Math.round((allCapsCount / wordCount) * 100 * (1 / ALL_CAPS_RATIO_THRESHOLD)))
    : 0;

  const features: DetectionFeatures = {
    promotionalScore,
    genericScore,
    firstPersonExcess,
    extremePositiveScore,
    specificDetailScore,
    moderateLanguageScore,
    negativeMentionScore,
    temporalContextScore,
    exclamationScore,
    allCapsScore,
    wordCount,
    sentimentScore,
  };

  // ── Weighted scoring ──
  // Fake indicators push score toward fake; real indicators push toward real
  const fakeWeights = {
    promotional: 0.20,
    generic: 0.12,
    firstPerson: 0.08,
    extremePositive: 0.15,
    exclamation: 0.10,
    allCaps: 0.10,
  };

  const realWeights = {
    specificDetail: 0.20,
    moderateLanguage: 0.12,
    negativeMention: 0.10,
    temporalContext: 0.08,
  };

  let fakeRaw =
    promotionalScore * fakeWeights.promotional +
    genericScore * fakeWeights.generic +
    firstPersonExcess * fakeWeights.firstPerson +
    extremePositiveScore * fakeWeights.extremePositive +
    exclamationScore * fakeWeights.exclamation +
    allCapsScore * fakeWeights.allCaps;

  let realRaw =
    specificDetailScore * realWeights.specificDetail +
    moderateLanguageScore * realWeights.moderateLanguage +
    negativeMentionScore * realWeights.negativeMention +
    temporalContextScore * realWeights.temporalContext;

  // Extremely positive sentiment with no specific details is suspicious
  if (sentimentScore > 60 && specificDetailScore < 30) {
    fakeRaw += 10;
  }
  // Very short reviews with extreme positives are suspicious
  if (wordCount < 15 && (extremePositiveScore > 50 || promotionalScore > 50)) {
    fakeRaw += 8;
  }
  // Long reviews with mixed sentiment and details tend to be real
  if (wordCount > 40 && (moderateLanguageScore > 30 || negativeMentionScore > 30)) {
    realRaw += 8;
  }

  // Normalize to 0-100
  const total = fakeRaw + realRaw;
  const fakeScore = total > 0 ? Math.round((fakeRaw / total) * 100) : 50;
  const realScore = 100 - fakeScore;

  const isFake = fakeScore > 55;
  const confidence = Math.max(fakeScore, realScore);

  // ── Feature breakdown for UI ──
  const featureBreakdown: { label: string; value: number; type: 'fake' | 'real' }[] = ([
    { label: 'Promotional Language', value: promotionalScore, type: 'fake' as const },
    { label: 'Generic Descriptors', value: genericScore, type: 'fake' as const },
    { label: 'Excessive First-Person', value: firstPersonExcess, type: 'fake' as const },
    { label: 'Extreme Positives', value: extremePositiveScore, type: 'fake' as const },
    { label: 'Exclamation Marks', value: exclamationScore, type: 'fake' as const },
    { label: 'ALL CAPS Usage', value: allCapsScore, type: 'fake' as const },
    { label: 'Specific Product Details', value: specificDetailScore, type: 'real' as const },
    { label: 'Moderate / Balanced Language', value: moderateLanguageScore, type: 'real' as const },
    { label: 'Negative / Mixed Sentiment', value: negativeMentionScore, type: 'real' as const },
    { label: 'Temporal / Usage Context', value: temporalContextScore, type: 'real' as const },
  ] as { label: string; value: number; type: 'fake' | 'real' }[]).sort((a, b) => b.value - a.value);

  // ── Human-readable summary ──
  let summary: string;
  if (isFake) {
    const topFakes = featureBreakdown.filter((f) => f.type === 'fake' && f.value > 40).map((f) => f.label);
    if (topFakes.length > 0) {
      summary = `This review shows strong indicators of being fake. Key red flags: ${topFakes.slice(0, 3).join(', ').toLowerCase()}. The language pattern is typical of fabricated or incentivized reviews.`;
    } else {
      summary = 'This review has several characteristics commonly found in fake reviews, including promotional language patterns and lack of specific product details.';
    }
  } else {
    const topReals = featureBreakdown.filter((f) => f.type === 'real' && f.value > 40).map((f) => f.label);
    if (topReals.length > 0) {
      summary = `This review appears genuine. It contains ${topReals.slice(0, 3).join(', ').toLowerCase()}, which are typical of authentic customer experiences.`;
    } else {
      summary = 'This review shows patterns consistent with genuine customer feedback, including balanced language and specific product references.';
    }
  }

  return {
    isFake,
    confidence,
    fakeScore,
    realScore,
    features,
    featureBreakdown,
    summary,
  };
}
