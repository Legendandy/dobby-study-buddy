import axios from 'axios';

const FIREWORKS_BASE_URL = 'https://api.fireworks.ai/inference/v1';

export class FireworksService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.FIREWORKS_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('FIREWORKS_API_KEY is not set in environment variables');
    }
  }

  async generateQuizFromNotes(notes: string, questionCount: number = 10): Promise<any> {
    // Truncate notes if too long to avoid token limits
    const maxNotesLength = 3000;
    const truncatedNotes = notes.length > maxNotesLength 
      ? notes.substring(0, maxNotesLength) + '...'
      : notes;

    const prompt = `
You are Dobby, an AI assistant that creates quiz questions from class notes.

Convert the following notes into ${questionCount} multiple choice questions. 
Each question should have 4 options (A, B, C, D) with only one correct answer.

IMPORTANT: Respond with ONLY valid JSON, no extra text or explanations.

Format your response exactly like this:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Brief explanation of why this is correct"
  }
]

Notes to convert:
${truncatedNotes}

Remember:
- Make questions that test understanding, not just memorization
- Ensure all 4 options are plausible
- correctAnswer should be the index (0, 1, 2, or 3)
- Keep explanations brief but helpful
- Respond with ONLY the JSON array, nothing else
`;

    try {
      console.log('Making request to Fireworks API...');
      
      const response = await axios.post(
        `${FIREWORKS_BASE_URL}/chat/completions`,
        {
          model: 'accounts/sentientfoundation-serverless/models/dobby-mini-unhinged-plus-llama-3-1-8b',
          messages: [
            {
              role: 'system',
              content: 'You are Dobby, a helpful AI that creates educational quizzes from notes. Always respond with valid JSON only, no additional text.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30 second timeout
        }
      );

      console.log('Received response from Fireworks API');
      
      if (!response.data || !response.data.choices || !response.data.choices[0]) {
        throw new Error('Invalid response structure from Fireworks API');
      }

      const content = response.data.choices[0].message.content;
      console.log('Raw API response:', content);

      if (!content) {
        throw new Error('Empty response from Fireworks API');
      }

      // Clean the response - remove any markdown formatting or extra text
      let cleanContent = content.trim();
      
      // Remove markdown code blocks if present
      cleanContent = cleanContent.replace(/```json\s*/, '').replace(/```\s*$/, '');
      
      // Find JSON array in the response
      const jsonStart = cleanContent.indexOf('[');
      const jsonEnd = cleanContent.lastIndexOf(']') + 1;
      
      if (jsonStart === -1 || jsonEnd === 0) {
        throw new Error('No valid JSON array found in response');
      }
      
      const jsonString = cleanContent.substring(jsonStart, jsonEnd);
      console.log('Extracted JSON:', jsonString);

      try {
        const questions = JSON.parse(jsonString);
        
        if (!Array.isArray(questions)) {
          throw new Error('Response is not an array');
        }
        
        if (questions.length === 0) {
          throw new Error('No questions generated');
        }

        // Validate question structure
        for (let i = 0; i < questions.length; i++) {
          const q = questions[i];
          if (!q.question || !q.options || !Array.isArray(q.options) || 
              q.options.length !== 4 || typeof q.correctAnswer !== 'number') {
            throw new Error(`Invalid question structure at index ${i}`);
          }
        }

        console.log(`Successfully generated ${questions.length} questions`);
        return questions;
        
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Failed to parse:', jsonString);
        throw new Error('Invalid JSON format in API response');
      }

    } catch (error) {
      console.error('Fireworks API Error Details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        status: axios.isAxiosError(error) ? error.response?.status : 'No status',
        data: axios.isAxiosError(error) ? error.response?.data : 'No response data'
      });

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('Invalid Fireworks API key');
        } else if (error.response?.status === 429) {
          throw new Error('API rate limit exceeded');
        } else if (error.response?.status === 500) {
          throw new Error('Fireworks API server error');
        }
      }

      throw new Error(`Failed to generate quiz questions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}