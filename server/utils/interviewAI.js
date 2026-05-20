// ─── Interview AI Service ────────────────────────────────────
// Dedicated AI service for interactive interview features.
// Handles question generation, answer evaluation, MCQ creation,
// and final assessment reports using Gemini API.

import config from '../config/env.js';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// ─── Retry with Exponential Backoff ─────────────────────────
async function callGeminiWithRetry(prompt, maxRetries = 3) {
  if (!config.geminiApiKey || config.geminiApiKey === 'your-gemini-api-key-here') {
    console.warn('⚠️  No GEMINI_API_KEY set. Using mock AI responses.');
    return null;
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${config.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            maxOutputTokens: 4096,
          },
        }),
      });

      if (response.status === 429 && attempt < maxRetries) {
        const waitTime = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.warn(`⏳ Rate limited. Retrying in ${Math.round(waitTime)}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(r => setTimeout(r, waitTime));
        continue;
      }

      if (!response.ok) {
        const error = await response.text();
        console.error('Gemini API error:', error);
        return null;
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (error) {
      console.error(`Gemini call failed (attempt ${attempt + 1}):`, error.message);
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
  }
  return null;
}

// ─── Parse JSON from AI Response ─────────────────────────────
function parseJson(text) {
  if (!text) return null;
  try {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match) return JSON.parse(match[1]);
    return JSON.parse(text);
  } catch {
    console.warn('Failed to parse AI JSON:', text?.substring(0, 200));
    return null;
  }
}

// ─── Generate Text Interview Questions ───────────────────────
export async function generateTextQuestions(jobTitle, skills = [], difficulty = 'medium', count = 5) {
  const prompt = `You are an expert technical interviewer conducting a ${difficulty} difficulty interview for a "${jobTitle}" position.
Skills to focus on: ${skills.length > 0 ? skills.join(', ') : 'general skills relevant to the role'}

Generate exactly ${count} interview questions. Mix technical, behavioral, and situational questions.

Return ONLY valid JSON:
{
  "questions": [
    {
      "id": 1,
      "question": "<interview question>",
      "type": "technical|behavioral|situational",
      "difficulty": "${difficulty}",
      "keyPoints": ["point1", "point2", "point3"],
      "skill": "<related skill>"
    }
  ]
}`;

  const response = await callGeminiWithRetry(prompt);
  const parsed = parseJson(response);
  if (parsed?.questions) return parsed;

  // Mock fallback
  return {
    questions: [
      { id: 1, question: `Tell me about your experience with ${skills[0] || jobTitle}.`, type: 'behavioral', difficulty, keyPoints: ['Specific examples', 'Impact', 'Learning'], skill: skills[0] || 'General' },
      { id: 2, question: `How would you design a scalable system for a ${jobTitle} project?`, type: 'technical', difficulty, keyPoints: ['Architecture', 'Scalability', 'Trade-offs'], skill: 'System Design' },
      { id: 3, question: 'Describe a time you had to debug a critical production issue.', type: 'situational', difficulty, keyPoints: ['Process', 'Tools used', 'Resolution'], skill: 'Problem Solving' },
      { id: 4, question: `What are the best practices you follow in ${skills[1] || 'your work'}?`, type: 'technical', difficulty, keyPoints: ['Standards', 'Quality', 'Efficiency'], skill: skills[1] || 'Best Practices' },
      { id: 5, question: 'How do you handle disagreements with team members about technical decisions?', type: 'behavioral', difficulty, keyPoints: ['Communication', 'Compromise', 'Data-driven'], skill: 'Teamwork' },
    ],
  };
}

// ─── Evaluate a Single Answer ────────────────────────────────
export async function evaluateAnswer(question, answer, jobTitle) {
  const prompt = `You are an expert interviewer evaluating an answer for a "${jobTitle}" interview.

Question: "${question}"
Candidate's Answer: "${answer}"

Evaluate the answer and return ONLY valid JSON:
{
  "score": <number 1-10>,
  "feedback": "<specific constructive feedback in 2-3 sentences>",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "rating": "Excellent|Good|Average|Below Average|Poor"
}`;

  const response = await callGeminiWithRetry(prompt);
  const parsed = parseJson(response);
  if (parsed) return parsed;

  // Mock fallback
  const score = Math.floor(Math.random() * 4) + 5;
  return {
    score,
    feedback: 'Your answer demonstrates understanding of the topic. Consider providing more specific examples and quantifying your impact.',
    strengths: ['Shows relevant knowledge', 'Clear communication'],
    improvements: ['Add specific examples', 'Quantify achievements'],
    rating: score >= 8 ? 'Excellent' : score >= 6 ? 'Good' : 'Average',
  };
}

// ─── Generate MCQ Questions ──────────────────────────────────
export async function generateMCQQuestions(jobTitle, skills = [], difficulty = 'medium', count = 10) {
  const prompt = `You are creating a ${difficulty} difficulty MCQ quiz for a "${jobTitle}" position.
Skills: ${skills.length > 0 ? skills.join(', ') : 'general skills relevant to the role'}

Generate exactly ${count} multiple-choice questions. Each must have exactly 4 options with only one correct answer.

Return ONLY valid JSON:
{
  "questions": [
    {
      "id": 1,
      "question": "<question text>",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correctAnswer": 0,
      "explanation": "<brief explanation of why the correct answer is right>",
      "skill": "<related skill>",
      "difficulty": "${difficulty}"
    }
  ]
}

IMPORTANT: correctAnswer is the zero-based index of the correct option.`;

  const response = await callGeminiWithRetry(prompt);
  const parsed = parseJson(response);
  if (parsed?.questions) return parsed;

  // Mock fallback
  return {
    questions: Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      question: `Sample ${difficulty} question ${i + 1} about ${skills[i % skills.length] || jobTitle}?`,
      options: [`A) Option 1`, `B) Option 2`, `C) Option 3`, `D) Option 4`],
      correctAnswer: Math.floor(Math.random() * 4),
      explanation: 'This is a mock question. Configure GEMINI_API_KEY for real questions.',
      skill: skills[i % Math.max(skills.length, 1)] || 'General',
      difficulty,
    })),
  };
}

// ─── Generate Final Assessment Report ────────────────────────
export async function generateFinalAssessment(jobTitle, questionsAndAnswers, interviewType) {
  const qaText = questionsAndAnswers.map((qa, i) =>
    `Q${i + 1}: ${qa.question}\nAnswer: ${qa.answer}\nScore: ${qa.score}/10`
  ).join('\n\n');

  const prompt = `You are an expert interviewer providing a final assessment for a "${jobTitle}" ${interviewType} interview.

Interview Results:
${qaText}

Generate a comprehensive final assessment. Return ONLY valid JSON:
{
  "overallScore": <number 0-100>,
  "grade": "A+|A|A-|B+|B|B-|C+|C|C-|D|F",
  "summary": "<3-4 sentence overall assessment>",
  "topStrengths": ["strength1", "strength2", "strength3"],
  "areasToImprove": ["area1", "area2", "area3"],
  "recommendation": "<1-2 sentence hiring recommendation>",
  "readinessLevel": "Interview Ready|Needs Practice|Needs Significant Improvement"
}`;

  const response = await callGeminiWithRetry(prompt);
  const parsed = parseJson(response);
  if (parsed) return parsed;

  // Mock fallback
  const avgScore = questionsAndAnswers.reduce((sum, qa) => sum + (qa.score || 5), 0) / questionsAndAnswers.length;
  const overall = Math.round(avgScore * 10);
  return {
    overallScore: overall,
    grade: overall >= 90 ? 'A+' : overall >= 80 ? 'A' : overall >= 70 ? 'B+' : overall >= 60 ? 'B' : 'C',
    summary: `The candidate showed ${overall >= 70 ? 'strong' : 'moderate'} performance across the interview questions. Overall demonstrated ${overall >= 70 ? 'good' : 'some'} understanding of the core concepts.`,
    topStrengths: ['Technical knowledge', 'Communication skills', 'Problem-solving approach'],
    areasToImprove: ['Could provide more specific examples', 'Deepen understanding of advanced topics', 'Practice explaining complex concepts simply'],
    recommendation: overall >= 70 ? 'Candidate shows strong potential and is recommended for further evaluation.' : 'Candidate should focus on strengthening core skills before proceeding.',
    readinessLevel: overall >= 75 ? 'Interview Ready' : overall >= 50 ? 'Needs Practice' : 'Needs Significant Improvement',
  };
}

export default {
  generateTextQuestions,
  evaluateAnswer,
  generateMCQQuestions,
  generateFinalAssessment,
};
