'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Award, Clock, RefreshCw, Home, CheckCircle, XCircle } from 'lucide-react';

interface QuizResults {
  score: number;
  totalQuestions: number;
  answers: number[];
  timeSpent: number;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function ResultsPage() {
  const [results, setResults] = useState<QuizResults | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [studentName, setStudentName] = useState('');
  const router = useRouter();

  useEffect(() => {
    const savedResults = localStorage.getItem('quizResults');
    const savedQuestions = localStorage.getItem('quizQuestions');
    const savedName = localStorage.getItem('studentName');

    if (!savedResults || !savedQuestions || !savedName) {
      router.push('/');
      return;
    }

    try {
      setResults(JSON.parse(savedResults));
      setQuestions(JSON.parse(savedQuestions));
      setStudentName(savedName);
    } catch (error) {
      router.push('/');
    }
  }, [router]);

  if (!results || !questions.length) {
    return <div>Loading...</div>;
  }

  const percentage = Math.round((results.score / results.totalQuestions) * 100);
  const timeSpentFormatted = Math.floor(results.timeSpent / 60) + ':' + 
    (results.timeSpent % 60).toString().padStart(2, '0');

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return "Outstanding! 🌟";
    if (percentage >= 80) return "Great job! 🎉";
    if (percentage >= 70) return "Well done! 👍";
    if (percentage >= 60) return "Good effort! 📚";
    return "Keep studying! 💪";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Results Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6 text-center">
          <Award className={`w-16 h-16 mx-auto mb-4 ${getScoreColor(percentage)}`} />
          <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-gray-600 mb-6">Great work, {studentName}!</p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className={`text-3xl font-bold ${getScoreColor(percentage)}`}>
                {percentage}%
              </div>
              <div className="text-sm text-gray-600">Score</div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-3xl font-bold text-gray-900">
                {results.score}/{results.totalQuestions}
              </div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <Clock className="w-6 h-6" />
                {timeSpentFormatted}
              </div>
              <div className="text-sm text-gray-600">Time</div>
            </div>
          </div>
          
          <p className="text-xl font-semibold mt-6 text-gray-700">
            {getScoreMessage(percentage)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={() => router.push('/notes')}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Try New Notes
            </Button>
            
            <Button
              variant="secondary"
              onClick={() => router.push('/')}
              className="flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>
        </div>

        {/* Question Review */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Question Review</h2>
          
          <div className="space-y-6">
            {questions.map((question, index) => {
              const userAnswer = results.answers[index];
              const isCorrect = userAnswer === question.correctAnswer;
              
              return (
                <div key={index} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start gap-3 mb-4">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-3">
                        {index + 1}. {question.question}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className={`p-3 rounded-lg ${
                              optionIndex === question.correctAnswer
                                ? 'bg-green-100 border border-green-300'
                                : optionIndex === userAnswer && userAnswer !== question.correctAnswer
                                ? 'bg-red-100 border border-red-300'
                                : 'bg-gray-50'
                            }`}
                          >
                            <span className="font-medium">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>{' '}
                            {option}
                            {optionIndex === question.correctAnswer && (
                              <span className="text-green-700 font-medium ml-2">✓ Correct</span>
                            )}
                            {optionIndex === userAnswer && userAnswer !== question.correctAnswer && (
                              <span className="text-red-700 font-medium ml-2">✗ Your answer</span>
                            )}
                          </div>
                        ))}
                      </div>
                      
                      {question.explanation && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <p className="text-sm text-blue-800">
                            <strong>Explanation:</strong> {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}