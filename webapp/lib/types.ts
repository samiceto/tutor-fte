export interface ChapterMeta {
  id: string;
  title: string;
  order: number;
  tier: string;
  next_id: string | null;
  previous_id: string | null;
}

export interface ChaptersResponse {
  chapters: ChapterMeta[];
}

export interface Chapter extends ChapterMeta {
  content: string;
}

export interface QuizQuestion {
  index: number;
  text: string;
  options: string[];
}

export interface Quiz {
  id: string;
  chapter_id: string;
  questions: QuizQuestion[];
  passing_score: number;
}

export interface QuizResult {
  quiz_id: string;
  user_id: string;
  score: number;
  passed: boolean;
  correct_answers: string[];
  graded_at: string;
}

export interface CompletedChapter {
  chapter_id: string;
  chapter_title: string;
  completed_at: string;
  quiz_score: number | null;
}

export interface ProgressSummary {
  user_id: string;
  completed_chapters: string[];
  quiz_scores: Record<string, number>;
  streak_days: number;
  last_active_date: string | null;
  total_chapters: number;
}

export interface AccessCheck {
  access: "granted" | "denied";
  user_id: string;
  chapter_id: string;
  tier: string;
  reason?: string;
}

export interface SearchResult {
  id: string;
  chapter_id: string;
  text: string;
  score: number;
}

export interface SearchResponse {
  sections: SearchResult[];
  query: string;
}

export interface GradeRequest {
  question_index: number;
  answer_text: string;
}

export interface GradeResponse {
  quiz_id: string;
  question_index: number;
  score: number;
  correct_elements: string[];
  missing_elements: string[];
  explanation: string;
  estimated_cost_usd: number;
}

export interface ChapterRecommendation {
  chapter_id: string;
  chapter_title: string;
  rationale: string;
}

export interface LearningPathResponse {
  user_id: string;
  recommendations: ChapterRecommendation[];
  estimated_cost_usd: number;
}

export interface UsageRecord {
  id: number;
  feature: "assessments" | "learning_path";
  prompt_tokens: number;
  completion_tokens: number;
  estimated_cost_usd: number;
  created_at: string;
}

export interface UsageResponse {
  user_id: string;
  total_cost_usd: number;
  records: UsageRecord[];
}

export interface UserSession {
  userId: string;
  userTier: "free" | "premium" | null;
}

export interface TierStatus {
  user_id: string;
  tier: "free" | "premium";
  premium_until: string | null;
  seconds_remaining: number;
  premium_used: boolean;
  can_upgrade: boolean;
}

export interface UpgradeResult {
  user_id: string;
  tier: "premium";
  premium_until: string;
  seconds_remaining: number;
}

export type ApiError =
  | { type: "premium_required"; message: string }
  | { type: "not_found"; message: string }
  | { type: "llm_unavailable"; message: string }
  | { type: "backend_unavailable"; message: string }
  | { type: "validation_error"; message: string };

export interface QuizFormState {
  answers: Record<number, string>;
  submitted: boolean;
  result: QuizResult | null;
}
