'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, FileText, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function NotesPage() {
  const [studentName, setStudentName] = useState('');
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const name = localStorage.getItem('studentName');
    if (!name) {
      router.push('/');
    } else {
      setStudentName(name);
    }
  }, [router]);

  const handleGenerateQuiz = async () => {
    if (!notes.trim()) {
      toast.error('Please paste your notes first!');
      return;
    }

    setIsGenerating(true);
    
    try {
      console.log('Sending request to generate quiz...');
      
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes, questionCount: 10 }),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        // Get detailed error information
        let errorMessage = 'Failed to generate quiz';
        
        try {
          // First, get the response text
          const responseText = await response.text();
          console.error('Raw error response:', responseText);
          
          // Try to parse it as JSON
          try {
            const errorData = JSON.parse(responseText);
            console.error('API Error Response:', errorData);
            errorMessage = errorData.error || errorMessage;
            
            // Show additional details in development
            if (errorData.details) {
              console.error('Error details:', errorData.details);
              errorMessage += ` (${errorData.details})`;
            }
          } catch (jsonParseError) {
            // If it's not JSON, use the raw text
            errorMessage = `Server error (${response.status}): ${responseText.substring(0, 100)}`;
          }
        } catch (textError) {
          // If we can't even get text, use a generic error
          errorMessage = `Server error (${response.status}): Unable to read response`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('Quiz data received:', data);
      
      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('No valid questions received from server');
      }
      
      // Store quiz data
      localStorage.setItem('quizQuestions', JSON.stringify(data.questions));
      localStorage.setItem('originalNotes', notes);
      
      toast.success('Quiz generated successfully!');
      router.push('/quiz');
    } catch (error) {
      console.error('Quiz generation error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Toaster position="top-right" />
      
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="secondary"
            onClick={() => router.push('/')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {studentName}! 👋
          </h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold">Paste Your Class Notes</h2>
          </div>
          
          <div className="space-y-4">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your class notes here... The more detailed your notes, the better the quiz questions will be!"
              rows={15}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            />
            
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                {notes.length} characters • Recommended: 500+ characters for best results
              </p>
              
              <Button
                onClick={handleGenerateQuiz}
                disabled={isGenerating || !notes.trim()}
                className="flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Quiz...
                  </>
                ) : (
                  'Generate Quiz 🎯'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}