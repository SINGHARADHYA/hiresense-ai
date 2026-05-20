// ─── Job Controller ──────────────────────────────────────────
// CRUD operations for job postings. Only recruiters can create/edit.

import prisma from '../config/database.js';

// ─── Create Job ─────────────────────────────────────────────
export const createJob = async (req, res, next) => {
  try {
    const { title, company, description, requirements, skills, location, salary, type, experience } = req.body;

    const job = await prisma.job.create({
      data: {
        title,
        company,
        description,
        requirements: requirements || [],
        skills: skills || [],
        location,
        salary,
        type: type || 'FULL_TIME',
        experience,
        recruiterId: req.user.id,
      },
      include: {
        recruiter: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully!',
      data: { job },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Jobs (Public) ──────────────────────────────────
export const getAllJobs = async (req, res, next) => {
  try {
    const { search, type, location, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter conditions
    const where = {
      status: 'OPEN',
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(type && { type }),
      ...(location && { location: { contains: location, mode: 'insensitive' } }),
    };

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          recruiter: {
            select: { id: true, name: true },
          },
          _count: {
            select: { applications: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.job.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Job ─────────────────────────────────────────
export const getJob = async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: {
        recruiter: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    res.json({
      success: true,
      data: { job },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Update Job (Recruiter Only) ────────────────────────────
export const updateJob = async (req, res, next) => {
  try {
    // Verify ownership
    const existingJob = await prisma.job.findUnique({
      where: { id: req.params.id },
    });

    if (!existingJob) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    if (existingJob.recruiterId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job.' });
    }

    const { title, company, description, requirements, skills, location, salary, type, experience, status } = req.body;

    const updatedJob = await prisma.job.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(company && { company }),
        ...(description && { description }),
        ...(requirements && { requirements }),
        ...(skills && { skills }),
        ...(location && { location }),
        ...(salary !== undefined && { salary }),
        ...(type && { type }),
        ...(experience && { experience }),
        ...(status && { status }),
      },
    });

    res.json({
      success: true,
      message: 'Job updated successfully!',
      data: { job: updatedJob },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Job (Recruiter Only) ────────────────────────────
export const deleteJob = async (req, res, next) => {
  try {
    const existingJob = await prisma.job.findUnique({
      where: { id: req.params.id },
    });

    if (!existingJob) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    if (existingJob.recruiterId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job.' });
    }

    await prisma.job.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      message: 'Job deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Recruiter's Jobs ───────────────────────────────────
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await prisma.job.findMany({
      where: { recruiterId: req.user.id },
      include: {
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { jobs },
    });
  } catch (error) {
    next(error);
  }
};

export default { createJob, getAllJobs, getJob, updateJob, deleteJob, getMyJobs };
