// ─── Resume Controller ───────────────────────────────────────
// Handles resume upload, PDF parsing, and AI analysis.

import prisma from '../config/database.js';
import { parseResumePDF } from '../utils/resumeParser.js';
import { analyzeResume } from '../utils/aiService.js';
import path from 'path';

// ─── Upload & Analyze Resume ────────────────────────────────
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file.',
      });
    }

    // Parse PDF to extract text
    const parsed = await parseResumePDF(req.file.path);

    // Run AI analysis on the extracted text
    const analysis = await analyzeResume(parsed.text);

    // Save resume to database
    const resume = await prisma.resume.create({
      data: {
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        parsedText: parsed.text,
        skills: analysis.skills || [],
        experience: analysis.experience || '',
        education: analysis.education || '',
        atsScore: analysis.atsScore || 0,
        aiAnalysis: analysis,
        candidateId: req.user.id,
      },
    });

    // Also update user's skills array
    await prisma.user.update({
      where: { id: req.user.id },
      data: { skills: analysis.skills || [] },
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully!',
      data: {
        resume: {
          id: resume.id,
          fileName: resume.fileName,
          fileSize: resume.fileSize,
          atsScore: resume.atsScore,
          skills: resume.skills,
          experience: resume.experience,
          education: resume.education,
          aiAnalysis: resume.aiAnalysis,
          createdAt: resume.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Resumes for Current User ───────────────────────
export const getMyResumes = async (req, res, next) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { candidateId: req.user.id },
      select: {
        id: true,
        fileName: true,
        fileSize: true,
        atsScore: true,
        skills: true,
        experience: true,
        education: true,
        aiAnalysis: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { resumes },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Resume by ID ───────────────────────────────────────
export const getResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.',
      });
    }

    // Only the owner or a recruiter can view
    if (resume.candidateId !== req.user.id && req.user.role !== 'RECRUITER') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this resume.',
      });
    }

    res.json({
      success: true,
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Resume ──────────────────────────────────────────
export const deleteResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
    });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    if (resume.candidateId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await prisma.resume.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      message: 'Resume deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export default { uploadResume, getMyResumes, getResume, deleteResume };
