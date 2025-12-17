export interface QuizOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: number;
  text: string;
  options: QuizOption[];
  userAnswer: string | null;
}

export interface QuizState {
  questions: QuizQuestion[];
  isSubmitted: boolean;
  score: number;
}