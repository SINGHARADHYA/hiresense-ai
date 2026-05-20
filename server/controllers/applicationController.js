// ─── Application Controller ─────────────────────────────────
import prisma from '../config/database.js';
import { matchSkills, generateCandidateSummary } from '../utils/aiService.js';

export const applyForJob = async (req, res, next) => {
  try {
    const { jobId, resumeId, coverLetter } = req.body;
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    if (job.status !== 'OPEN') return res.status(400).json({ success: false, message: 'Job not accepting applications.' });

    const existing = await prisma.application.findUnique({
      where: { candidateId_jobId: { candidateId: req.user.id, jobId } },
    });
    if (existing) return res.status(409).json({ success: false, message: 'Already applied.' });

    let atsScore = null, matchScore = null, aiSummary = null;
    if (resumeId) {
      const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
      if (resume) {
        const skillMatch = await matchSkills(resume.skills || [], job.skills || [], job.description);
        matchScore = skillMatch.matchScore;
        atsScore = resume.atsScore;
        const summary = await generateCandidateSummary(resume.parsedText || '', `${job.title}: ${job.description}`);
        aiSummary = summary.summary;
      }
    }

    const application = await prisma.application.create({
      data: { candidateId: req.user.id, jobId, resumeId: resumeId || null, coverLetter, atsScore, matchScore, aiSummary },
      include: { job: { select: { id: true, title: true, company: true } } },
    });

    res.status(201).json({ success: true, message: 'Applied successfully!', data: { application } });
  } catch (error) { next(error); }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: { candidateId: req.user.id },
      include: {
        job: { select: { id: true, title: true, company: true, location: true, type: true, status: true } },
        resume: { select: { id: true, fileName: true, atsScore: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: { applications } });
  } catch (error) { next(error); }
};

export const getJobApplicants = async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({ where: { id: req.params.jobId } });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    if (job.recruiterId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const applicants = await prisma.application.findMany({
      where: { jobId: req.params.jobId },
      include: {
        candidate: { select: { id: true, name: true, email: true, skills: true, location: true } },
        resume: { select: { id: true, fileName: true, atsScore: true, skills: true, aiAnalysis: true } },
      },
      orderBy: [{ matchScore: 'desc' }, { atsScore: 'desc' }],
    });
    res.json({ success: true, data: { applicants, totalCount: applicants.length } });
  } catch (error) { next(error); }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const valid = ['PENDING', 'REVIEWED', 'SHORTLISTED', 'INTERVIEWED', 'ACCEPTED', 'REJECTED'];
    if (!valid.includes(status)) return res.status(400).json({ success: false, message: `Invalid status.` });

    const application = await prisma.application.findUnique({ where: { id: req.params.id }, include: { job: true } });
    if (!application) return res.status(404).json({ success: false, message: 'Not found.' });
    if (application.job.recruiterId !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const updated = await prisma.application.update({
      where: { id: req.params.id }, data: { status },
      include: { candidate: { select: { id: true, name: true, email: true } } },
    });
    res.json({ success: true, message: `Application ${status.toLowerCase()}.`, data: { application: updated } });
  } catch (error) { next(error); }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const rid = req.user.id;
    const [totalJobs, activeJobs, totalApps, statusCounts, recentApps] = await Promise.all([
      prisma.job.count({ where: { recruiterId: rid } }),
      prisma.job.count({ where: { recruiterId: rid, status: 'OPEN' } }),
      prisma.application.count({ where: { job: { recruiterId: rid } } }),
      prisma.application.groupBy({ by: ['status'], where: { job: { recruiterId: rid } }, _count: true }),
      prisma.application.findMany({
        where: { job: { recruiterId: rid } },
        include: { candidate: { select: { id: true, name: true, email: true } }, job: { select: { id: true, title: true } } },
        orderBy: { createdAt: 'desc' }, take: 5,
      }),
    ]);
    res.json({
      success: true,
      data: {
        stats: { totalJobs, activeJobs, totalApplications: totalApps, shortlisted: statusCounts.find(s => s.status === 'SHORTLISTED')?._count || 0 },
        statusDistribution: statusCounts.map(s => ({ status: s.status, count: s._count })),
        recentApplications: recentApps,
      },
    });
  } catch (error) { next(error); }
};
