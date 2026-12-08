import type { CandidateEvidence } from './candidate-profile.model';

// Glyph bullets may touch the text (common in PDF copy); hyphen, asterisk, en dash and numbers need a space.
const bullet = /^(\s*)(?:[•●▪◦○■▸►·]\s*|[-*–]\s+|\d+[.)]\s+)(\S.*)$/u;
const startsLowercase = /^\p{Ll}/u;
const normalized = (value: string) => value.replace(/\s+/g, ' ').trim();
const identity = (value: string) => normalized(value).toLocaleLowerCase();
const indentOf = (line: string) => line.length - line.trimStart().length;

type OpenBullet = { indent: number; parts: string[] };

/**
 * Explicit bullet statements from pasted resume text, with wrapped lines joined back together.
 * A following non-bullet line continues the open bullet only when it is indented deeper than the
 * bullet or starts in lowercase; blank lines, headings and other prose end it. Wording is preserved.
 */
export function resumeEvidenceCandidates(resumeText: string, existing: CandidateEvidence[]): string[] {
  const bullets: string[] = [];
  let open: OpenBullet | null = null;
  const close = () => { if (open) bullets.push(normalized(open.parts.join(' '))); open = null; };

  for (const line of resumeText.split(/\r?\n/)) {
    const match = line.match(bullet);
    if (match) {
      close();
      open = { indent: match[1].length, parts: [match[2]] };
      continue;
    }
    const text = line.trim();
    if (open && text && (indentOf(line) > open.indent || startsLowercase.test(text))) {
      open.parts.push(text);
      continue;
    }
    close();
  }
  close();

  const seen = new Set(existing.map((item) => identity(item.statement)));
  return bullets.filter((statement) => {
    const key = identity(statement);
    if (statement.length < 20 || statement.length > 1200 || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function reviewedResumeEvidence(statements: string[]): CandidateEvidence[] {
  return statements.map((statement) => ({
    category: 'Resume', statement, verificationStatus: 'NeedsReview', source: 'Pasted resume'
  }));
}
