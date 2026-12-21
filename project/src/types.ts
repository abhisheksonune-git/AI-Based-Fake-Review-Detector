export type Page = 'home' | 'detector' | 'history' | 'how-it-works' | 'about';

export interface AnalysisRecord {
  id: string;
  review_text: string;
  is_fake: boolean;
  confidence: number;
  sentiment_score: number;
  features: Record<string, number>;
  word_count: number;
  created_at: string;
}
