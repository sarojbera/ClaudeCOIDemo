const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireLegal } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const VALID_TRIGGERS = ['ONBOARDING', 'ANNUAL', 'AD_HOC'];
const VALID_STATUSES = ['PENDING', 'UNDER_REVIEW', 'CLEARED', 'ACTION_REQUIRED'];

const parseDisclosure = (d) => ({
  ...d,
  answers: (() => { try { return JSON.parse(d.answers); } catch { return {}; } })(),
});

// GET - employees see only their own; legal sees all
router.get('/', authenticate, async (req, res) => {
  try {
    const where = req.user.role === 'EMPLOYEE' ? { userId: req.user.id } : {};
    const disclosures = await prisma.disclosure.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { submissionDate: 'desc' },
    });
    res.json(disclosures.map(parseDisclosure));
  } catch (err) {
    console.error('Get disclosures error:', err);
    res.status(500).json({ error: 'Failed to fetch disclosures' });
  }
});

// POST - employees submit new disclosure
router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'EMPLOYEE') {
    return res.status(403).json({ error: 'Only employees may submit disclosures' });
  }
  try {
    const { triggerType, answers } = req.body;

    if (!triggerType || !VALID_TRIGGERS.includes(triggerType)) {
      return res.status(400).json({ error: 'A valid trigger type is required (ONBOARDING, ANNUAL, AD_HOC)' });
    }
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Questionnaire answers are required' });
    }

    const disclosure = await prisma.disclosure.create({
      data: {
        userId: req.user.id,
        triggerType,
        answers: JSON.stringify(answers),
        status: 'PENDING',
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    res.status(201).json(parseDisclosure(disclosure));
  } catch (err) {
    console.error('Create disclosure error:', err);
    res.status(500).json({ error: 'Failed to submit disclosure' });
  }
});

// PUT - legal updates status and notes
router.put('/:id', authenticate, requireLegal, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid disclosure ID' });

    const { status, legalNotes } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const existing = await prisma.disclosure.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Disclosure not found' });

    const updated = await prisma.disclosure.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(legalNotes !== undefined && { legalNotes }),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    res.json(parseDisclosure(updated));
  } catch (err) {
    console.error('Update disclosure error:', err);
    res.status(500).json({ error: 'Failed to update disclosure' });
  }
});

module.exports = router;
