import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ReviewAnalysis {
  id: string;
  review_text: string;
  is_fake: boolean;
  confidence: number;
  sentiment_score: number;
  features: Record<string, number>;
  word_count: number;
  created_at: string;
}
