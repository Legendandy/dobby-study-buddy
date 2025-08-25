'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { BookOpen, Clock, Award } from 'lucide-react';

export default function HomePage() {
  const [studentName, setStudentName] = useState('');
  const router = useRouter();

  const handleGetStarted = () => {
    if (studentName.trim()) {
      localStorage.setItem('studentName', studentName);
      router.push('/notes');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Study Buddy
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Transform your class notes into interactive quizzes with AI
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Paste Notes</h3>
              <p className="text-sm text-gray-600">Upload your class notes and let AI do the work</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <Clock className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Timed Quizzes</h3>
              <p className="text-sm text-gray-600">Practice under exam conditions with time limits</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <Award className="w-8 h-8 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Instant Results</h3>
              <p className="text-sm text-gray-600">Get immediate feedback and explanations</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-center mb-6">Ready to get started?</h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                What's your name?
              </label>
              <input
                type="text"
                id="name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                onKeyPress={(e) => e.key === 'Enter' && handleGetStarted()}
              />
            </div>
            
            <Button
              onClick={handleGetStarted}
              disabled={!studentName.trim()}
              size="lg"
              className="w-full"
            >
              Get Started 🚀
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}