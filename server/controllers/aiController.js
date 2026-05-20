// ─── AI Controller ───────────────────────────────────────────
import prisma from '../config/database.js';
import { generateInterviewQuestions, analyzeResume, matchSkills } from '../utils/aiService.js';

export const getInterviewQuestions = async (req, res, next) => {
  try {
    const { jobTitle, skills, difficulty } = req.body;
    if (!jobTitle) return res.status(400).json({ success: false, message: 'jobTitle is required.' });
    const result = await generateInterviewQuestions(jobTitle, skills || [], difficulty || 'medium');

    // Save to DB
    const report = await prisma.interviewReport.create({
      data: {
        jobTitle,
        questions: result.questions,
        difficulty: difficulty || 'medium',
        candidateId: req.user.id,
      },
    });

    res.json({ success: true, data: { report: { ...report, questions: result.questions } } });
  } catch (error) { next(error); }
};

export const getMyInterviews = async (req, res, next) => {
  try {
    const reports = await prisma.interviewReport.findMany({
      where: { candidateId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: { reports } });
  } catch (error) { next(error); }
};

export const reAnalyzeResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findUnique({ where: { id: req.params.resumeId } });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    if (resume.candidateId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const analysis = await analyzeResume(resume.parsedText || '');
    const updated = await prisma.resume.update({
      where: { id: req.params.resumeId },
      data: { atsScore: analysis.atsScore, skills: analysis.skills || [], aiAnalysis: analysis },
    });
    res.json({ success: true, data: { resume: updated } });
  } catch (error) { next(error); }
};

export const getJobRecommendations = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const userSkills = user?.skills || [];

    if (userSkills.length === 0) {
      return res.json({ success: true, data: { jobs: [], message: 'Upload a resume to get recommendations.' } });
    }

    // Find jobs where any required skill matches user's skills
    const jobs = await prisma.job.findMany({
      where: {
        status: 'OPEN',
        skills: { hasSome: userSkills },
      },
      include: { recruiter: { select: { name: true } }, _count: { select: { applications: true } } },
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: { jobs } });
  } catch (error) { next(error); }
};
