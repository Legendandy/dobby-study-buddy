export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface QuizSession {
  id: string;
  studentName: string;
  questions: QuizQuestion[];
  timeLimit: number; // in minutes
  startTime?: Date;
  endTime?: Date;
  score?: number;
}

export interface QuizResult {
  sessionId: string;
  score: number;
  totalQuestions: number;
  timeSpent: number;
  answers: number[];
}