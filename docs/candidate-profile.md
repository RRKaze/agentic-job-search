# Candidate Profile V1

Candidate Profile V1 is occupation-neutral. It records the information needed to compare a person with an opportunity without assuming that the person works in software engineering.

## Profile sections

- Professional identity: headline and summary.
- Career goals: target roles, level, industries, locations, work arrangement, and employment type.
- Career background: education for new graduates or recent work context for experienced workers.
- Qualifications: skills, methods, specialties, work authorization, and sponsorship needs.
- Documents: LinkedIn, portfolio or professional website, and pasted resume text.
- Evidence: sourced accomplishment statements with an explicit verification status.

The career-stage choice adapts which background questions are emphasized. It does not restrict which professions or roles a person can pursue. All role, industry, skill, and evidence fields accept occupation-neutral language.

## Evidence safety

Evidence can be `Unverified`, `NeedsReview`, or `Verified`. A source should identify where the claim can be checked, such as a resume, transcript, portfolio, certification, performance review, or manager feedback. Future resume tailoring and confirmed candidate claims must use verified evidence only.

The profile page never creates accomplishments from job descriptions or inferred experience. Users explicitly enter and classify their own evidence.

## Reviewed resume import

The first import input is pasted resume text already stored in the private profile. **Preview bullets** extracts only explicit bullet or numbered lines, preserves their wording, and omits exact duplicates of existing evidence. A bullet that wraps onto following lines (as pasted PDF text often does) stays one statement when the next line is indented deeper or starts in lowercase; blank lines, headings, and other prose end it, so a statement is not truncated into a different claim. It does not interpret prose, infer skills, or generate new claims. The user selects statements to add to the editable profile draft and then saves the profile separately. Imported statements have category `Resume`, source `Pasted resume`, and status `NeedsReview`; they do not count as verified scoring evidence until the user reviews and changes their status. File upload, PDF/DOCX extraction, and semantic claim extraction remain outside this first slice.

## Ownership and API

`GET /api/candidate-profile` and `PUT /api/candidate-profile` operate only on the signed-in account's profile. Mutations require the same custom request header used by other browser writes. The backend validates lengths, allowed preference values, year and experience ranges, URL schemes, evidence count, and required evidence content.

The profile and its evidence are persisted in PostgreSQL. Resume text is stored as account-owned profile data. File upload is intentionally deferred until private document storage, content validation, and retention rules are designed.

## Scoring integration

Each job evaluation now preserves the profile fields used by scoring and immutable copies of verified evidence attached to its positive factors. Historical explanations therefore remain inspectable after the profile changes. See [versioned job evaluations](scoring-evaluations.md).

Deterministic v2 uses profile goals, preferences, skills, work authorization, sponsorship need, and verified evidence when scoring an opportunity. The same job can therefore receive a different result after the profile changes, while evaluation history preserves both versions. The active behavior is covered by the versioned scoring fixture set.
