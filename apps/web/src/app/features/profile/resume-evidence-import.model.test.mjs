import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumeEvidenceCandidates, reviewedResumeEvidence } from './resume-evidence-import.model.ts';

test('previews only explicit resume bullets without inventing or rewriting claims', () => {
  const resume = [
    'FICTIONAL RESUME',
    'Experience',
    '• Coordinated a fictional research team across three projects.',
    '- Built fictional reporting workflows with SQL and Python.',
    'Summary text is not promoted to evidence.',
    '1. Documented fictional customer support patterns for a team.',
    '• Short skill',
  ].join('\n');

  assert.deepEqual(resumeEvidenceCandidates(resume, []), [
    'Coordinated a fictional research team across three projects.',
    'Built fictional reporting workflows with SQL and Python.',
    'Documented fictional customer support patterns for a team.'
  ]);
});

test('keeps wrapped bullet lines together so a statement is never truncated', () => {
  const resume = [
    'Experience',
    '• Reduced fictional report generation time for the analytics',
    '  team by moving batch jobs to a queue.',
    '• Led a fictional migration of billing data to PostgreSQL',
    'with zero reported data loss.',
    'Education',
    '- Completed a fictional certificate in technical writing.',
    '',
    'continued prose after a blank line is not attached.'
  ].join('\n');

  assert.deepEqual(resumeEvidenceCandidates(resume, []), [
    'Reduced fictional report generation time for the analytics team by moving batch jobs to a queue.',
    'Led a fictional migration of billing data to PostgreSQL with zero reported data loss.',
    'Completed a fictional certificate in technical writing.'
  ]);
});

test('recognizes common pasted bullet glyphs, including a glyph without a following space', () => {
  const resume = [
    '◦ Maintained fictional onboarding docs for new hires.',
    '· Organized fictional weekly design reviews.',
    '•Wrote fictional integration tests for the payments flow.',
    '-Not a bullet without a space after a hyphen marker.'
  ].join('\n');

  assert.deepEqual(resumeEvidenceCandidates(resume, []), [
    'Maintained fictional onboarding docs for new hires.',
    'Organized fictional weekly design reviews.',
    'Wrote fictional integration tests for the payments flow.'
  ]);
});

test('applies the length limit to the joined statement', () => {
  const resume = `• ${'a'.repeat(15)}\n  ${'b'.repeat(10)}\n• ${'c'.repeat(700)}\n  ${'d'.repeat(600)}`;
  assert.deepEqual(resumeEvidenceCandidates(resume, []), [`${'a'.repeat(15)} ${'b'.repeat(10)}`]);
});

test('excludes existing and repeated evidence statements', () => {
  const statement = 'Documented fictional customer support patterns for a team.';
  assert.deepEqual(resumeEvidenceCandidates(`• ${statement}\n- ${statement.toUpperCase()}`, [
    { category: 'Resume', statement, verificationStatus: 'NeedsReview', source: 'Pasted resume' }
  ]), []);
});

test('selected statements remain unverified until separately reviewed', () => {
  const statement = 'Built fictional reporting workflows with SQL and Python.';
  assert.deepEqual(reviewedResumeEvidence([statement]), [
    { category: 'Resume', statement, verificationStatus: 'NeedsReview', source: 'Pasted resume' }
  ]);
  assert.deepEqual(reviewedResumeEvidence([]), []);
});
