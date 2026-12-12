import { describe, it, expect } from 'vitest';
import { buildReportModel, placementSectionTitle } from '@/lib/reportModel';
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
    expect(m.schoolSummary.total).toBe(4);
    expect(m.schoolSummary.belowGpa25).toBe(4);
    expect(m.schoolSummary.belowLsat25).toBe(3);
    expect(m.schoolSummary.jdNextAccepted).toBe(1);
  });
  it('lists schools with no ABA data instead of dropping them', () => {
    expect(m.schoolSummary.unmatched).toEqual(['unm']);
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
    expect(m.toDiscuss.some(item => item.includes(title))).toBe(true);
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
    expect(rows.some(r => r.school === 'Colorado, University of')).toBe(true);
  });
  it('is hidden when no preferred states are chosen', () => {
    const sd = { ...base, firstChoiceState: 'No preference', secondChoiceState: undefined };
    expect(buildReportModel(sd, calculateScores(sd)).placement).toBeNull();
  });
});
