// ─── Database Seed ───────────────────────────────────────────
// Seeds the database with sample data for development/testing.
// Run with: npm run db:seed

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample recruiter
  const hashedPassword = await bcrypt.hash('password123', 12);

  const recruiter = await prisma.user.upsert({
    where: { email: 'recruiter@hiresense.com' },
    update: {},
    create: {
      name: 'Sarah Johnson',
      email: 'recruiter@hiresense.com',
      password: hashedPassword,
      role: 'RECRUITER',
      location: 'San Francisco, CA',
      bio: 'Senior Technical Recruiter at TechCorp',
    },
  });

  // Create sample candidate
  const candidate = await prisma.user.upsert({
    where: { email: 'candidate@hiresense.com' },
    update: {},
    create: {
      name: 'Alex Developer',
      email: 'candidate@hiresense.com',
      password: hashedPassword,
      role: 'CANDIDATE',
      location: 'New York, NY',
      bio: 'Full Stack Developer with 3 years of experience',
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'PostgreSQL'],
    },
  });

  // Create sample jobs
  const jobs = await Promise.all([
    prisma.job.create({
      data: {
        title: 'Senior React Developer',
        company: 'TechCorp',
        description: 'We are looking for an experienced React developer to join our frontend team.',
        requirements: ['5+ years of React experience', 'TypeScript proficiency', 'State management expertise'],
        skills: ['React', 'TypeScript', 'Redux', 'Node.js', 'GraphQL'],
        location: 'San Francisco, CA',
        salary: '$120,000 - $160,000',
        type: 'FULL_TIME',
        experience: '5+ years',
        recruiterId: recruiter.id,
      },
    }),
    prisma.job.create({
      data: {
        title: 'Full Stack Engineer',
        company: 'StartupXYZ',
        description: 'Join our fast-growing startup as a full stack engineer.',
        requirements: ['3+ years full stack experience', 'Cloud services knowledge'],
        skills: ['JavaScript', 'React', 'Node.js', 'PostgreSQL', 'AWS'],
        location: 'Remote',
        salary: '$100,000 - $140,000',
        type: 'REMOTE',
        experience: '3+ years',
        recruiterId: recruiter.id,
      },
    }),
    prisma.job.create({
      data: {
        title: 'Python Backend Developer',
        company: 'DataFlow Inc',
        description: 'Build scalable backend services with Python and FastAPI.',
        requirements: ['Strong Python skills', 'API design experience', 'Database optimization'],
        skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Redis'],
        location: 'Austin, TX',
        salary: '$110,000 - $150,000',
        type: 'FULL_TIME',
        experience: '3-5 years',
        recruiterId: recruiter.id,
      },
    }),
  ]);

  console.log('✅ Seed complete!');
  console.log(`   Recruiter: recruiter@hiresense.com / password123`);
  console.log(`   Candidate: candidate@hiresense.com / password123`);
  console.log(`   Jobs created: ${jobs.length}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
