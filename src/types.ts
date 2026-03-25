export interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'short' | 'long';
  options?: string[];
  correctAnswer: string;
  marks: number;
  difficulty: 'easy' | 'medium' | 'hard';
  unit: number;
}

export interface MockTest {
  id: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  units: number[];
  questions: Question[];
  duration: number;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface ConceptImage {
  id: string;
  topic: string;
  imageUrl: string;
  description: string;
}

export interface StudyMaterial {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'txt';
  size: string;
  status: 'processing' | 'processed';
  keywords: string[];
  topics: string[];
  content?: string;
  summary?: string;
  flashcards?: Flashcard[];
}

export interface PerformanceStat {
  unit: string;
  score: number;
  color: string;
}

export interface RecommendedVideo {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  channelTitle?: string;
}

export interface GameChallenge {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  rewardXP: number;
  enemyName: string;
  enemyHealth: number;
}

export interface PlayerStats {
  level: number;
  xp: number;
  health: number;
  maxHealth: number;
  streak: number;
  inventory: string[];
}

export interface PredictedQuestion {
  id: string;
  question: string;
  answer: string;
  probability: number;
  reasoning: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  amount: string;
  deadline: string;
  description: string;
  eligibility: string[];
  requirements: string[];
  category: string;
  websiteUrl?: string;
}

export interface ScholarshipApplication {
  id: string;
  scholarshipId: string;
  status: 'draft' | 'submitted' | 'accepted' | 'rejected';
  essayDraft?: string;
  notes?: string;
  lastModified: string;
}
