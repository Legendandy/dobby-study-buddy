'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Clock, ChevronRight, ArrowLeft } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function QuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [quizStarted, setQuizStarted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    const savedQuestions = localStorage.getItem('quizQuestions');
    const studentName = localStorage.getItem('studentName');
    
    if (!savedQuestions || !studentName) {
      router.push('/');
      return;
    }

    try {
      const parsedQuestions = JSON.parse(savedQuestions);
      setQuestions(parsedQuestions);
      setAnswers(new Array(parsedQuestions.length).fill(-1));
    } catch (error) {
      toast.error('Failed to load quiz questions');
      router.push('/notes');
    }
  }, [router]);

  useEffect(() => {
    if (!quizStarted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
    toast.success('Quiz started! Good luck! 🍀');
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...answers];
      newAnswers[currentQuestion] = selectedAnswer;
      setAnswers(newAnswers);
      setSelectedAnswer(null);

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        // If this question was already answered, show the previous answer
        if (newAnswers[currentQuestion + 1] !== -1) {
          setSelectedAnswer(newAnswers[currentQuestion + 1]);
        }
      } else {
        handleSubmitQuiz();
      }
    }
  };

  const handleSubmitQuiz = () => {
    const finalAnswers = [...answers];
    if (selectedAnswer !== null && currentQuestion < questions.length) {
      finalAnswers[currentQuestion] = selectedAnswer;
    }

    // Calculate score
    const score = finalAnswers.reduce((total, answer, index) => {
      return total + (answer === questions[index].correctAnswer ? 1 : 0);
    }, 0);

    // Store results
    localStorage.setItem('quizResults', JSON.stringify({
      score,
      totalQuestions: questions.length,
      answers: finalAnswers,
      timeSpent: 600 - timeLeft
    }));

    router.push('/results');
  };

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Ready for your quiz? 🎯</h1>
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-center gap-2 text-gray-600">
              <Clock className="w-5 h-5" />
              <span>10 minutes • {questions.length} questions</span>
            </div>
            <p className="text-sm text-gray-600">
              Once you start, the timer will begin. You can submit early or it will auto-submit when time runs out.
            </p>
          </div>
          
          <div className="space-y-3">
            <Button onClick={handleStartQuiz} size="lg" className="w-full">
              Start Quiz
            </Button>
            <Button
              variant="secondary"
              onClick={() => router.push('/notes')}
              className="w-full"
            >
              Back to Notes
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return <div>Loading...</div>;
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Toaster position="top-right" />
      
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-semibold">
              Question {currentQuestion + 1} of {questions.length}
            </h1>
            <div className="flex items-center gap-2 text-lg font-mono">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className={timeLeft < 60 ? 'text-red-600' : 'text-gray-900'}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold mb-8 leading-relaxed">
            {question.question}
          </h2>

          <div className="space-y-3 mb-8">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedAnswer === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedAnswer === index
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedAnswer === index && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span>{String.fromCharCode(65 + index)}. {option}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <Button
              variant="secondary"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={handleSubmitQuiz}
              >
                Submit Quiz
              </Button>
              
              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="flex items-center gap-2"
              >
                {currentQuestion === questions.length - 1 ? 'Finish' : 'Next'}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}