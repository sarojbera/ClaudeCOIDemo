require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const onboardingAnswers = {
  q1: { answer: 'no', explanation: '' },
  q2: { answer: 'yes', explanation: 'I do occasional freelance web development consulting on weekends, typically 5-10 hours per month for small businesses unrelated to our industry.' },
  q3: { answer: 'no', explanation: '' },
  q4: { answer: 'no', explanation: '' },
  q5: { answer: 'yes', explanation: 'Received a $150 team dinner from Acme Supplies at their annual partner conference in March 2024.' },
  q6: { answer: 'no', explanation: '' },
  q7: { answer: 'no', explanation: '' },
};

const annualAnswers = {
  q1: { answer: 'no', explanation: '' },
  q2: { answer: 'yes', explanation: 'Continued freelance web consulting as disclosed at onboarding. No change in scope or client base.' },
  q3: { answer: 'no', explanation: '' },
  q4: { answer: 'no', explanation: '' },
  q5: { answer: 'no', explanation: '' },
  q6: { answer: 'no', explanation: '' },
  q7: { answer: 'no', explanation: '' },
};

async function main() {
  console.log('🌱 Seeding database...');

  const employeeHash = await bcrypt.hash('password123', 12);
  const legalHash = await bcrypt.hash('admin123', 12);

  const employee = await prisma.user.upsert({
    where: { email: 'john.doe@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: employeeHash,
      role: 'EMPLOYEE',
    },
  });

  await prisma.user.upsert({
    where: { email: 'legal.admin@example.com' },
    update: {},
    create: {
      name: 'Sarah Chen',
      email: 'legal.admin@example.com',
      passwordHash: legalHash,
      role: 'LEGAL',
    },
  });

  const existingCount = await prisma.disclosure.count({ where: { userId: employee.id } });

  if (existingCount === 0) {
    await prisma.disclosure.create({
      data: {
        userId: employee.id,
        triggerType: 'ONBOARDING',
        status: 'CLEARED',
        answers: JSON.stringify(onboardingAnswers),
        legalNotes: 'Freelance consulting is non-competitive and does not conflict with employment duties. Gift from Acme Supplies is within the $200 policy limit and was a group event. Employee is cleared for employment. No further action required.',
        submissionDate: new Date('2024-01-15T10:30:00Z'),
      },
    });

    await prisma.disclosure.create({
      data: {
        userId: employee.id,
        triggerType: 'ANNUAL',
        status: 'UNDER_REVIEW',
        answers: JSON.stringify(annualAnswers),
        legalNotes: 'Annual review in progress. Verifying continued compliance with outside consulting arrangement disclosed at onboarding.',
        submissionDate: new Date('2025-01-20T09:15:00Z'),
      },
    });
  }

  console.log('\n✅ Seed complete!\n');
  console.log('📋 Test Credentials:');
  console.log('   Employee:  john.doe@example.com    /  password123');
  console.log('   Legal:     legal.admin@example.com /  admin123\n');
}

main()
  .catch((err) => { console.error('Seed failed:', err); process.exit(1); })
  .finally(() => prisma.$disconnect());
