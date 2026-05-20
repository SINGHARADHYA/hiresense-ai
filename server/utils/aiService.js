// ─── AI Service - Gemini API Integration ────────────────────
// Handles all AI-powered features: resume analysis, ATS scoring,
// skill extraction, candidate summary, and interview question generation.
//
// Uses Google Gemini API (free tier available).
// Falls back to mock responses if no API key is configured.

import config from '../config/env.js';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// ─── Call Gemini API ─────────────────────────────────────────
async function callGemini(prompt) {
  if (!config.geminiApiKey) {
    console.warn('⚠️  No GEMINI_API_KEY set. Using mock AI responses.');
    return null;
  }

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

    if (!response.ok) {
      const error = await response.text();
      console.error('Gemini API error:', error);
      return null;
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (error) {
    console.error('Gemini API call failed:', error.message);
    return null;
  }
}

// ─── Parse JSON from AI Response ─────────────────────────────
function parseJsonResponse(text) {
  if (!text) return null;
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    return JSON.parse(text);
  } catch {
    console.warn('Failed to parse AI JSON response, returning raw text');
    return null;
  }
}

// ─── Resume Analysis ─────────────────────────────────────────
// Analyzes parsed resume text and generates comprehensive report.
export async function analyzeResume(resumeText) {
  const prompt = `You are an expert ATS (Applicant Tracking System) analyzer. Analyze this resume and return a JSON response.

Resume Text:
${resumeText}

Return ONLY a valid JSON object with this exact structure:
{
  "atsScore": <number 0-100>,
  "skills": ["skill1", "skill2", ...],
  "experience": "<brief experience summary>",
  "education": "<education summary>",
  "strengths": ["strength1", "strength2", ...],
  "weaknesses": ["weakness1", "weakness2", ...],
  "suggestions": ["suggestion1", "suggestion2", ...],
  "summary": "<2-3 sentence professional summary>"
}`;

  const response = await callGemini(prompt);
  const parsed = parseJsonResponse(response);

  if (parsed) return parsed;

  // Mock response for development
  return {
    atsScore: Math.floor(Math.random() * 30) + 60,
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git'],
    experience: 'Software developer with multiple project experience',
    education: 'Bachelor\'s degree in Computer Science or related field',
    strengths: ['Technical skills diversity', 'Project experience', 'Problem solving'],
    weaknesses: ['Could add more quantifiable achievements', 'Consider adding certifications'],
    suggestions: [
      'Add metrics to your achievements (e.g., "improved performance by 40%")',
      'Include relevant certifications',
      'Add a professional summary section',
      'Use more action verbs',
    ],
    summary: 'A motivated professional with diverse technical skills and project experience. Shows strong potential for software development roles.',
  };
}

// ─── Skill Matching ──────────────────────────────────────────
// Compares candidate skills against job requirements.
export async function matchSkills(candidateSkills, jobSkills, jobDescription) {
  const prompt = `You are an expert recruiter. Compare these candidate skills against the job requirements and return a JSON analysis.

Candidate Skills: ${candidateSkills.join(', ')}
Required Job Skills: ${jobSkills.join(', ')}
Job Description: ${jobDescription}

Return ONLY a valid JSON object:
{
  "matchScore": <number 0-100>,
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "recommendation": "<brief recommendation>",
  "fitLevel": "Excellent|Good|Average|Below Average"
}`;

  const response = await callGemini(prompt);
  const parsed = parseJsonResponse(response);

  if (parsed) return parsed;

  // Mock response
  const matched = candidateSkills.filter((s) =>
    jobSkills.some((js) => js.toLowerCase().includes(s.toLowerCase()))
  );
  const missing = jobSkills.filter(
    (js) => !candidateSkills.some((s) => s.toLowerCase().includes(js.toLowerCase()))
  );

  const score = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 50;

  return {
    matchScore: score,
    matchedSkills: matched,
    missingSkills: missing,
    recommendation: score >= 70 ? 'Strong candidate for this role' : 'Consider upskilling in missing areas',
    fitLevel: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Average' : 'Below Average',
  };
}

// ─── Generate Interview Questions ────────────────────────────
// Creates role-specific interview questions based on job and candidate profile.
export async function generateInterviewQuestions(jobTitle, skills, difficulty = 'medium') {
  const prompt = `You are an expert technical interviewer. Generate interview questions for a ${jobTitle} position.

Required Skills: ${skills.join(', ')}
Difficulty Level: ${difficulty}

Return ONLY a valid JSON object:
{
  "questions": [
    {
      "id": 1,
      "question": "<interview question>",
      "type": "technical|behavioral|situational",
      "difficulty": "easy|medium|hard",
      "expectedAnswer": "<brief expected answer or key points>",
      "skill": "<related skill>"
    }
  ]
}

Generate exactly 10 questions with a mix of types.`;

  const response = await callGemini(prompt);
  const parsed = parseJsonResponse(response);

  if (parsed) return parsed;

  // Mock questions
  return {
    questions: [
      { id: 1, question: `Explain your experience with ${skills[0] || 'your primary technology'}.`, type: 'technical', difficulty: 'easy', expectedAnswer: 'Should demonstrate practical knowledge and hands-on experience.', skill: skills[0] || 'General' },
      { id: 2, question: 'Describe a challenging project you worked on and how you overcame obstacles.', type: 'behavioral', difficulty: 'medium', expectedAnswer: 'Look for problem-solving skills, perseverance, and teamwork.', skill: 'Problem Solving' },
      { id: 3, question: `How would you design a scalable ${jobTitle.toLowerCase()} system?`, type: 'technical', difficulty: 'hard', expectedAnswer: 'Should discuss architecture, scalability, and best practices.', skill: 'System Design' },
      { id: 4, question: 'Tell me about a time you had to learn a new technology quickly.', type: 'behavioral', difficulty: 'easy', expectedAnswer: 'Should show adaptability and learning agility.', skill: 'Adaptability' },
      { id: 5, question: `What are the best practices for ${skills[1] || 'writing clean code'}?`, type: 'technical', difficulty: 'medium', expectedAnswer: 'Should mention SOLID principles, testing, documentation.', skill: skills[1] || 'Best Practices' },
      { id: 6, question: 'How do you handle disagreements with team members?', type: 'behavioral', difficulty: 'medium', expectedAnswer: 'Look for communication skills and emotional intelligence.', skill: 'Communication' },
      { id: 7, question: `Given a scenario where the ${jobTitle.toLowerCase()} system goes down in production, walk me through your debugging process.`, type: 'situational', difficulty: 'hard', expectedAnswer: 'Should show systematic debugging approach and calm under pressure.', skill: 'Debugging' },
      { id: 8, question: 'How do you prioritize tasks when working on multiple projects?', type: 'situational', difficulty: 'easy', expectedAnswer: 'Should demonstrate time management and prioritization skills.', skill: 'Time Management' },
      { id: 9, question: `What is your approach to testing in ${skills[0] || 'software development'}?`, type: 'technical', difficulty: 'medium', expectedAnswer: 'Should discuss unit testing, integration testing, TDD.', skill: 'Testing' },
      { id: 10, question: 'Where do you see yourself in 5 years in this career?', type: 'behavioral', difficulty: 'easy', expectedAnswer: 'Look for ambition aligned with role growth.', skill: 'Career Growth' },
    ],
  };
}

// ─── Generate Candidate Summary ──────────────────────────────
// Creates AI-powered summary of a candidate for recruiters.
export async function generateCandidateSummary(resumeText, jobDescription) {
  const prompt = `You are a recruitment AI assistant. Analyze this candidate's resume against the job description and create a brief recruiter-friendly summary.

Resume:
${resumeText}

Job Description:
${jobDescription}

Return ONLY a valid JSON object:
{
  "summary": "<3-4 sentence summary for the recruiter>",
  "keyHighlights": ["highlight1", "highlight2", "highlight3"],
  "concerns": ["concern1", "concern2"],
  "overallRating": "<Highly Recommended|Recommended|Consider|Not Recommended>"
}`;

  const response = await callGemini(prompt);
  const parsed = parseJsonResponse(response);

  if (parsed) return parsed;

  return {
    summary: 'Candidate shows relevant technical skills and project experience. Background aligns with several job requirements. Further evaluation recommended through interview process.',
    keyHighlights: ['Relevant technical skills', 'Project experience', 'Educational background'],
    concerns: ['Limited industry experience', 'May need onboarding support'],
    overallRating: 'Recommended',
  };
}

export default {
  analyzeResume,
  matchSkills,
  generateInterviewQuestions,
  generateCandidateSummary,
};
