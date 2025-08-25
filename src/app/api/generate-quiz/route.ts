import { NextRequest, NextResponse } from 'next/server';
import { FireworksService } from '@/lib/fireworks';

export async function POST(request: NextRequest) {
  try {
    const { notes, questionCount = 10 } = await request.json();

    if (!notes || notes.trim().length === 0) {
      return NextResponse.json(
        { error: 'Notes are required' },
        { status: 400 }
      );
    }

    console.log('Generating quiz with notes length:', notes.length);
    console.log('Question count:', questionCount);

    const fireworks = new FireworksService();
    const questions = await fireworks.generateQuizFromNotes(notes, questionCount);

    console.log('Generated questions:', questions?.length || 0);

    if (!questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'No questions were generated from the notes' },
        { status: 500 }
      );
    }

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Quiz generation error:', error);
    
    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }

    // Return more specific error information in development
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    return NextResponse.json(
      { 
        error: 'Failed to generate quiz',
        ...(isDevelopment && { details: error instanceof Error ? error.message : 'Unknown error' })
      },
      { status: 500 }
    );
  }
}