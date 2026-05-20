// ─── Interview Controller ────────────────────────────────────
// Handles all AI interview modes: Text, MCQ, and Video interviews.

import prisma from '../config/database.js';
import {
  generateTextQuestions,
  evaluateAnswer,
  generateMCQQuestions,
  generateFinalAssessment,
} from '../utils/interviewAI.js';

// ─── Start a Text Interview ──────────────────────────────────
export const startTextInterview = async (req, res, next) => {
  try {
    const { jobTitle, skills, difficulty, questionCount } = req.body;
    if (!jobTitle) return res.status(400).json({ success: false, message: 'jobTitle is required.' });

    const skillsArr = Array.isArray(skills) ? skills : (skills || '').split(',').map(s => s.trim()).filter(Boolean);
    const count = Math.min(Math.max(parseInt(questionCount) || 5, 3), 15);
    const diff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

    const result = await generateTextQuestions(jobTitle, skillsArr, diff, count);

    const report = await prisma.interviewReport.create({
      data: {
        jobTitle,
        questions: result.questions,
        difficulty: diff,
        candidateId: req.user.id,
        answers: null,
        feedback: null,
        score: null,
      },
    });

    res.json({
      success: true,
      data: {
        interviewId: report.id,
        questions: result.questions,
        jobTitle,
        difficulty: diff,
        totalQuestions: result.questions.length,
      },
    });
  } catch (error) { next(error); }
};

// ─── Evaluate a Single Answer ────────────────────────────────
export const submitAnswer = async (req, res, next) => {
  try {
    const { interviewId, questionIndex, question, answer } = req.body;
    if (!answer || !question) {
      return res.status(400).json({ success: false, message: 'question and answer are required.' });
    }

    const report = await prisma.interviewReport.findUnique({ where: { id: interviewId } });
    if (!report) return res.status(404).json({ success: false, message: 'Interview not found.' });
    if (report.candidateId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const evaluation = await evaluateAnswer(question, answer, report.jobTitle);

    // Store answer + feedback
    const existingAnswers = (report.answers || []);
    const existingFeedback = (report.feedback || []);
    existingAnswers[questionIndex] = answer;
    existingFeedback[questionIndex] = evaluation;

    await prisma.interviewReport.update({
      where: { id: interviewId },
      data: { answers: existingAnswers, feedback: existingFeedback },
    });

    res.json({ success: true, data: { evaluation, questionIndex } });
  } catch (error) { next(error); }
};

// ─── Complete Interview & Get Final Assessment ───────────────
export const completeInterview = async (req, res, next) => {
  try {
    const { interviewId } = req.body;
    const report = await prisma.interviewReport.findUnique({ where: { id: interviewId } });
    if (!report) return res.status(404).json({ success: false, message: 'Interview not found.' });
    if (report.candidateId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const questions = report.questions || [];
    const answers = report.answers || [];
    const feedback = report.feedback || [];

    const qaData = questions.map((q, i) => ({
      question: q.question,
      answer: answers[i] || 'Not answered',
      score: feedback[i]?.score || 0,
    }));

    const assessment = await generateFinalAssessment(report.jobTitle, qaData, 'text');

    await prisma.interviewReport.update({
      where: { id: interviewId },
      data: { score: assessment.overallScore, feedback: { questionFeedback: feedback, finalAssessment: assessment } },
    });

    res.json({ success: true, data: { assessment, interviewId } });
  } catch (error) { next(error); }
};

// ─── Start MCQ Interview ─────────────────────────────────────
export const startMCQInterview = async (req, res, next) => {
  try {
    const { jobTitle, skills, difficulty, questionCount } = req.body;
    if (!jobTitle) return res.status(400).json({ success: false, message: 'jobTitle is required.' });

    const skillsArr = Array.isArray(skills) ? skills : (skills || '').split(',').map(s => s.trim()).filter(Boolean);
    const count = Math.min(Math.max(parseInt(questionCount) || 10, 5), 20);
    const diff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

    const result = await generateMCQQuestions(jobTitle, skillsArr, diff, count);

    const report = await prisma.interviewReport.create({
      data: {
        jobTitle,
        questions: result.questions,
        difficulty: diff,
        candidateId: req.user.id,
      },
    });

    // Send questions WITHOUT correctAnswer to prevent cheating
    const safeQuestions = result.questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      skill: q.skill,
      difficulty: q.difficulty,
    }));

    res.json({
      success: true,
      data: { interviewId: report.id, questions: safeQuestions, jobTitle, difficulty: diff },
    });
  } catch (error) { next(error); }
};

// ─── Submit MCQ Answers ──────────────────────────────────────
export const submitMCQAnswers = async (req, res, next) => {
  try {
    const { interviewId, answers } = req.body; // answers = [0, 2, 1, 3, ...]
    const report = await prisma.interviewReport.findUnique({ where: { id: interviewId } });
    if (!report) return res.status(404).json({ success: false, message: 'Interview not found.' });
    if (report.candidateId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const questions = report.questions || [];
    let correct = 0;
    const results = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) correct++;
      return {
        questionId: q.id,
        question: q.question,
        selectedAnswer: answers[i],
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        options: q.options,
      };
    });

    const score = Math.round((correct / questions.length) * 100);
    const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B+' : score >= 60 ? 'B' : score >= 50 ? 'C' : 'F';

    await prisma.interviewReport.update({
      where: { id: interviewId },
      data: {
        answers,
        score,
        feedback: {
          results,
          correct,
          total: questions.length,
          grade,
          percentage: score,
        },
      },
    });

    res.json({
      success: true,
      data: { results, correct, total: questions.length, score, grade, interviewId },
    });
  } catch (error) { next(error); }
};

// ─── Start Video Interview (same as text but marked as video) ─
export const startVideoInterview = async (req, res, next) => {
  try {
    const { jobTitle, skills, difficulty, questionCount } = req.body;
    if (!jobTitle) return res.status(400).json({ success: false, message: 'jobTitle is required.' });

    const skillsArr = Array.isArray(skills) ? skills : (skills || '').split(',').map(s => s.trim()).filter(Boolean);
    const count = Math.min(Math.max(parseInt(questionCount) || 5, 3), 10);
    const diff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

    const result = await generateTextQuestions(jobTitle, skillsArr, diff, count);

    const report = await prisma.interviewReport.create({
      data: {
        jobTitle: `[VIDEO] ${jobTitle}`,
        questions: result.questions,
        difficulty: diff,
        candidateId: req.user.id,
      },
    });

    res.json({
      success: true,
      data: { interviewId: report.id, questions: result.questions, jobTitle, difficulty: diff },
    });
  } catch (error) { next(error); }
};

// ─── Get Interview by ID ─────────────────────────────────────
export const getInterviewById = async (req, res, next) => {
  try {
    const report = await prisma.interviewReport.findUnique({ where: { id: req.params.id } });
    if (!report) return res.status(404).json({ success: false, message: 'Interview not found.' });
    if (report.candidateId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });
    res.json({ success: true, data: { report } });
  } catch (error) { next(error); }
};

// ─── Get All Interviews for User ─────────────────────────────
export const getAllInterviews = async (req, res, next) => {
  try {
    const reports = await prisma.interviewReport.findMany({
      where: { candidateId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ success: true, data: { reports } });
  } catch (error) { next(error); }
};
