import { describe, it, expect } from 'vitest';
import { buildReportModel, readinessReason, placementSectionTitle, schoolPracticeStates, stateCode, normalSchoolName, percentilePosition, buildPlacementByState } from '@/lib/reportModel';
import { calculateScores } from '@/lib/scoringEngine';
import { StudentData } from '@/types/intake';

const base: StudentData = {
  firstName: 'Jordan', lastName: 'Rivera', schoolEmail: 'j@unm.edu', personalEmail: '',
  undergraduateInstitution: 'University of New Mexico', graduationYear: 2027, lawSchoolOptIn: false,
  cumulativeGPA: 3.2, majorGPA: 3.4, majors: 'Political Science', minors: '', currentYear: 'Senior',
  hasGraduateDegree: false, lsatScore: 165, testStatus: 'Taken', testComfortLevel: 'Neutral',
  whyLawSchool: 'I want to work in civil rights litigation to protect voting rights in my community.',
  practiceAreaInterest: ['Litigation', 'Public Interest'], geographicPreference: 'No preference',
  geographicStrength: 'Preferred but flexible', firstChoiceState: 'New Mexico', secondChoiceState: 'Colorado',
  intendedStartYear: 2028, applicationTimingIntent: 'Next cycle',
  recommenders: [
    { name: 'Dr. Lee', relationship: 'Professor', context: '', strength: 'Very strong' },
    { name: 'Sam Ortiz', relationship: 'Employer', context: '', strength: 'Average' },
    { name: '', relationship: 'Other', context: '', strength: 'Unsure' },
  ],
  relevantExperiences: 'Legal aid volunteer', personalStatementThemes: 'Growing up near the border',
  riskFlags: ['Low early GPA'], addendumNeeded: 'Yes',
  selectedSchools: ['harvard', 'stanford', 'nyu', 'unm', 'asu'],
};

describe('report model', () => {
  const m = buildReportModel(base, calculateScores(base));
  it('counts schools below the GPA and LSAT 25th percentile', () => {
    expect(m.schoolSummary.total).toBe(5);
    expect(m.schoolSummary.belowGpa25).toBe(4);
    expect(m.schoolSummary.belowLsat25).toBe(3);
    expect(m.schoolSummary.jdNextAccepted).toBe(1);
  });
  it('lists schools with no ABA data instead of dropping them', () => {
    const sd = { ...base, selectedSchools: ['harvard', 'not-a-school'] };
    const unmatched = buildReportModel(sd, calculateScores(sd));
    expect(unmatched.schoolSummary.unmatched).toEqual(['not-a-school']);
  });
  it('has a 4–5 item agenda and three action-plan groups', () => {
    expect(m.agenda.length).toBeGreaterThanOrEqual(4);
    expect(m.agenda.length).toBeLessThanOrEqual(5);
    expect(m.actionPlan.map(g => g.title)).toEqual(['Now (next 30 days)', 'This semester', 'Before applying']);
  });
  it('shows blank recommenders as Not provided', () => {
    expect(m.recommenders[2]).toEqual({ name: 'Not provided', relationship: 'Not provided', strength: 'Not provided' });
  });
  it('labels only the report profile school as College/University', () => {
    expect(m.profile[0]).toEqual({ label: 'College/University', value: 'University of New Mexico' });
  });
});

describe('readiness factor explanation', () => {
  it('explains Jordan’s GPA starting level and LSAT adjustment without changing the result', () => {
    expect(readinessReason(base)).toBe('GPA 3.20 sets the starting level at Needs Preparation; LSAT 165 moves it up one step.');
    expect(calculateScores(base).readinessLevel).toBe('Developing');
  });
  it.each([
    [3.2, 'Needs Preparation'], [3.3, 'Developing'], [3.7, 'High'],
  ])('explains the unadjusted starting level for GPA %s', (gpa, level) => {
    const sd = { ...base, cumulativeGPA: gpa, lsatScore: undefined };
    expect(readinessReason(sd)).toBe(`GPA ${gpa.toFixed(2)} sets the starting level at ${level}.`);
    expect(calculateScores(sd).readinessLevel).toBe(level);
  });
  it.each([
    [{ testStatus: 'None', plannedTestTiming: '6 months' }, 'no test with testing planned within six months'],
    [{ riskFlags: ['Low early GPA', 'Academic probation'] }, 'multiple academic risk flags'],
    [{ whyLawSchool: 'Unsure' }, 'a motivation statement under 50 characters'],
  ])('explains each downgrade factor %j', (changes, reason) => {
    const sd = { ...base, cumulativeGPA: 3.4, lsatScore: undefined, ...changes } as StudentData;
    expect(readinessReason(sd)).toContain(`${reason} moves it down one step`);
    expect(calculateScores(sd).readinessLevel).toBe('Needs Preparation');
  });
  it.each([
    [{ jdNextScore: 300 }, 'JD-Next 300'],
    [{ hasGraduateDegree: true, graduateGPA: 3.5 }, 'graduate GPA 3.50'],
    [{ whyLawSchool: 'Civil rights litigation is my goal because I want to protect voting rights and fair treatment in my community.' }, 'a clear motivation statement with specific practice interests'],
  ])('explains each alternative upgrade factor %j', (changes, reason) => {
    const sd = { ...base, lsatScore: undefined, ...changes };
    expect(readinessReason(sd)).toContain(`${reason} moves it up one step`);
    expect(calculateScores(sd).readinessLevel).toBe('Developing');
  });
  it('combines factors into one downgrade and one upgrade, in scoring order', () => {
    const sd = { ...base, cumulativeGPA: 3.4, riskFlags: ['Low early GPA', 'Academic probation'], whyLawSchool: 'Unsure', jdNextScore: 300 } as StudentData;
    expect(readinessReason(sd)).toBe('GPA 3.40 sets the starting level at Developing; multiple academic risk flags and a motivation statement under 50 characters moves it down one step; LSAT 165 and JD-Next 300 moves it up one step.');
    expect(calculateScores(sd).readinessLevel).toBe('Developing');
  });
  it('explains capped adjustments at the lowest and highest levels', () => {
    expect(readinessReason({ ...base, lsatScore: undefined, whyLawSchool: 'Unsure' })).toContain('leaves it at the lowest level');
    expect(readinessReason({ ...base, cumulativeGPA: 3.7 })).toContain('leaves it at the highest level');
  });
});

describe('2025 ABA First Year Class admissions data', () => {
  it('uses the published Harvard GPA and LSAT percentiles in the comparison table', () => {
    const harvard = buildReportModel(base, calculateScores(base)).rows.find(row => row.id === 'harvard');
    expect(harvard?.gpa).toMatchObject({ p25: 3.89, p50: 3.96, p75: 4.00, student: 3.2 });
    expect(harvard?.lsat).toMatchObject({ p25: 171, p50: 174, p75: 176, student: 165 });
  });
  it('uses the published Arizona State GPA and LSAT percentiles in the comparison table', () => {
    const asu = buildReportModel(base, calculateScores(base)).rows.find(row => row.id === 'asu');
    expect(asu?.gpa).toMatchObject({ p25: 3.58, p50: 3.91, p75: 3.98 });
    expect(asu?.lsat).toMatchObject({ p25: 158, p50: 165, p75: 167 });
  });
  it('matches the existing UNM selection ID to its published ABA percentiles', () => {
    const model = buildReportModel(base, calculateScores(base));
    const unm = model.rows.find(row => row.id === 'unm');
    expect(unm?.gpa).toMatchObject({ p25: 3.12, p50: 3.56, p75: 3.82 });
    expect(unm?.lsat).toMatchObject({ p25: 154, p50: 157, p75: 161 });
    expect(model.schoolSummary.unmatched).toEqual([]);
  });
  it('fills placement-table admissions values from the same ABA dataset', () => {
    const rows = buildReportModel(base, calculateScores(base)).placement!.rows;
    const colorado = rows.find(row => row.school === 'University of Colorado');
    expect(colorado).toMatchObject({ gpaMedian: 3.81, lsatMedian: 164, testTag: 'LSAT Required' });
    for (const row of rows) {
      expect(row.gpaMedian).not.toBeNull();
      expect(row.lsatMedian).not.toBeNull();
      expect(row.testTag).not.toBeNull();
    }
  });
});

describe('placement section title and cross-references', () => {
  it.each([
    [['New Mexico'], 'Other Law Schools That Place Graduates in New Mexico'],
    [['New Mexico', 'Colorado'], 'Other Law Schools That Place Graduates in New Mexico and Colorado'],
    [['New Mexico', 'Colorado', 'Utah'], 'Other Law Schools That Place Graduates in New Mexico, Colorado, and Utah'],
  ])('formats the title for %j', (states, title) => {
    expect(placementSectionTitle(states)).toBe(title);
  });
  it('uses the full section title in the discussion bullet and meeting agenda', () => {
    const m = buildReportModel(base, calculateScores(base));
    const title = 'Other Law Schools That Place Graduates in New Mexico and Colorado';
    expect(m.placement!.title).toBe(title);
    const noMatch = { ...base, selectedSchools: ['harvard'] };
    expect(buildReportModel(noMatch, calculateScores(noMatch)).toDiscuss.some(item => item.includes(title))).toBe(true);
    expect(m.toDiscuss.some(item => item.startsWith('None of the selected'))).toBe(false);
    expect(m.agenda.some(item => item.includes(title))).toBe(true);
  });
});

describe('report guidance sections', () => {
  it('always includes timeline, test strategy and recommender strategy', () => {
    const m = buildReportModel(base, calculateScores(base));
    expect(m.guidance.timeline.title.length).toBeGreaterThan(0);
    expect(m.guidance.testStrategy.body.length).toBeGreaterThan(0);
    expect(m.guidance.recommender.length).toBeGreaterThan(0);
  });
  it('shows "How to Strengthen" only for Needs Preparation, without GPA-raising advice for a student graduating within a year', () => {
    const r = calculateScores(base);
    const np = buildReportModel(base, { ...r, readinessLevel: 'Needs Preparation' }, new Date('2026-12-11'));
    expect(np.guidance.strengthen).not.toBeNull();
    expect(np.guidance.strengthen!.some(b => /Raise Your GPA/.test(b.heading))).toBe(false);
    const hi = buildReportModel(base, { ...r, readinessLevel: 'High' });
    expect(hi.guidance.strengthen).toBeNull();
  });
});

describe('shared meeting agenda', () => {
  it('addresses the student directly, not in the first person', () => {
    const m = buildReportModel(base, calculateScores(base));
    for (const a of m.agenda) expect(a).not.toMatch(/\bI('d| want| need)\b/);
  });
});

describe('schools that place graduates in preferred states', () => {
  it('lists unselected schools only, ranked by in-state share, at most 5 per state', () => {
    const m = buildReportModel(base, calculateScores(base));
    const rows = m.placement!.rows;
    for (const st of ['New Mexico', 'Colorado']) {
      const sub = rows.filter(r => r.state === st);
      expect(sub.length).toBeLessThanOrEqual(5);
      for (let i = 1; i < sub.length; i++) expect(sub[i - 1].share).toBeGreaterThanOrEqual(sub[i].share);
    }
    expect(rows.some(r => /New Mexico, The University of/.test(r.school))).toBe(false); // unm is selected
    expect(rows.some(r => r.school === 'University of Colorado')).toBe(true);
  });
  it('is hidden when no preferred states are chosen', () => {
    const sd = { ...base, firstChoiceState: 'No preference', secondChoiceState: undefined };
    expect(buildReportModel(sd, calculateScores(sd)).placement).toBeNull();
  });
});


describe('actual ABA employment-state presentation', () => {
  it('uses UNM and ASU employment counts, not regional metadata', () => {
    expect(schoolPracticeStates('unm', ['New Mexico', 'Colorado'])).toEqual([
      { state: 'New Mexico', code: 'NM', share: 66 / 81, matchesPreferred: true },
      { state: 'Arizona', code: 'AZ', share: 2 / 81, matchesPreferred: false },
      { state: 'California', code: 'CA', share: 2 / 81, matchesPreferred: false },
    ]);
    expect(schoolPracticeStates('asu', [])[0]).toMatchObject({ state: 'Arizona', code: 'AZ', share: 181 / 272 });
  });
  it('does not guess missing state data or non-state abbreviations', () => {
    expect(schoolPracticeStates('missing', ['New Mexico'])).toEqual([]);
    expect(stateCode('Foreign')).toBe('Foreign');
    expect(stateCode('District of Columbia')).toBe('DC');
  });
  it('adds a preferred-state strength and suppresses the no-match discussion for Jordan', () => {
    const model = buildReportModel(base, calculateScores(base));
    expect(model.strengths).toContain('University of New Mexico School of Law places 81% of employed graduates in New Mexico.');
    expect(model.toDiscuss.some(t => t.startsWith('None of the selected'))).toBe(false);
  });
  it('shows no-match discussion only for schools without a preferred top-three state', () => {
    const sd = { ...base, selectedSchools: ['harvard'] };
    expect(buildReportModel(sd, calculateScores(sd)).toDiscuss.some(t => t.startsWith('None of the selected schools list a preferred state'))).toBe(true);
  });
  it('filters at an unrounded 10% and never exceeds five schools per state', () => {
    const rows = buildPlacementByState(['Colorado'], [], 20);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThanOrEqual(5);
    expect(rows.every(r => r.share >= 0.1)).toBe(true);
    expect(rows.some(r => r.school === 'The University of Kansas')).toBe(false);
  });
  it.each([
    ['Denver, University of', 'University of Denver'],
    ['Kansas, The University of', 'The University of Kansas'],
    ['Pacific, University of the', 'University of the Pacific'],
    ['George Washington University, The', 'The George Washington University'],
    ['California-Berkeley, University of', 'University of California, Berkeley'],
  ])('normalizes %s', (name, expected) => expect(normalSchoolName(name)).toBe(expected));
  it.each([
    [3.1, 'Below 25th'], [3.2, '25th to 50th'], [3.5, '50th to 75th'], [3.8, '50th to 75th'], [3.9, 'Above 75th'], [null, null],
  ])('labels the neutral percentile position for %s', (score, label) => {
    expect(percentilePosition(score, { p25: 3.2, p50: 3.5, p75: 3.8 })).toBe(label);
  });
});
