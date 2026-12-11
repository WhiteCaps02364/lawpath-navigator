// Pure, display-only model for the Pre-Law Advising Report. It reshapes the
// student's inputs and the existing ScoringResult into the sections the report
// shows on screen and in the PDF. It does not change any scoring.
import { LawSchool, ScoringResult, StudentData } from '@/types/intake';

// Update each year when the newest ABA 509 admission and employment data is loaded into src/data/lawSchools.ts.
export const ABA_DATA_YEAR = '2025';
export const JD_NEXT_URL = 'https://jdnext.org';
export const LSAT_URL = 'https://www.lsac.org/lsat/lsat-dates-deadlines-score-release-dates';
export const ABA_EMPLOYMENT_URL = 'https://www.abarequireddisclosures.org/employmentOutcomes';

export const REPORT_DISCLAIMER = `School figures are from ABA Standard 509 required disclosures (${ABA_DATA_YEAR}). "Employment" is total graduates employed (all job types), as a share of the class, ten months after graduation, from each school's ABA Employment Summary Report. "Where graduates practice" is the region where most graduates are employed. This report is a statistical comparison to guide planning — it does not predict admission outcomes. Verify current figures at abarequireddisclosures.org.`;

const STATE_TO_REGION: Record<string, string> = {
  'New York': 'Northeast', 'Massachusetts': 'Northeast', 'Connecticut': 'Northeast',
  'New Jersey': 'Northeast', 'Pennsylvania': 'Northeast', 'Maine': 'Northeast',
  'New Hampshire': 'Northeast', 'Vermont': 'Northeast', 'Rhode Island': 'Northeast',
  'District of Columbia': 'Northeast', 'Washington DC': 'Northeast', 'Maryland': 'Northeast', 'Delaware': 'Northeast',
  'California': 'California', 'Texas': 'Texas',
  'Illinois': 'Midwest', 'Michigan': 'Midwest', 'Ohio': 'Midwest', 'Indiana': 'Midwest',
  'Wisconsin': 'Midwest', 'Minnesota': 'Midwest', 'Missouri': 'Midwest', 'Iowa': 'Midwest',
  'Kansas': 'Midwest', 'Nebraska': 'Midwest',
  'Florida': 'Southeast', 'Georgia': 'Southeast', 'North Carolina': 'Southeast',
  'South Carolina': 'Southeast', 'Virginia': 'Southeast', 'Tennessee': 'Southeast',
  'Alabama': 'Southeast', 'Louisiana': 'Southeast', 'Mississippi': 'Southeast',
  'Kentucky': 'Southeast', 'West Virginia': 'Southeast', 'Arkansas': 'Southeast',
};

export function stateOverlapsSchool(state: string | undefined, school: LawSchool): boolean {
  if (!state || state === 'No preference') return false;
  return STATE_TO_REGION[state] === school.primaryPlacementRegion;
}

export interface ProfileItem { label: string; value: string }
export interface ComparisonRow {
  id: string; name: string;
  gpa: { p25: number; p50: number; p75: number; student: number | null };
  lsat: { p25: number; p50: number; p75: number; student: number | null };
  testPath: 'JD-Next accepted' | 'LSAT / GRE';
  practiceRegion: string;
  overlapsPreferred: boolean;
  employment: number;
}
export interface ActionGroup { title: string; items: string[] }
export interface RecommenderRow { relationship: string; strength: string; name: string }

export interface ReportModel {
  generatedOn: string;
  profile: ProfileItem[];
  readiness: { level: ScoringResult['readinessLevel']; segment: 1 | 2 | 3; why: string };
  strategy: { title: string; body: string; timeline: string };
  schoolSummary: { total: number; belowGpa25: number; belowLsat25: number | null; jdNextAccepted: number; unmatched: string[] };
  strengths: string[];
  toDiscuss: string[];
  rows: ComparisonRow[];
  preferredStates: string[];
  ownWords: { label: string; text: string }[];
  recommenders: RecommenderRow[];
  addendum: { needed: string; flags: string[]; text: string };
  agenda: string[];
  actionPlan: ActionGroup[];
}

const NP = 'Not provided';
const v = (x: unknown) => (x === undefined || x === null || String(x).trim() === '' ? NP : String(x).trim());

function firstSentence(t: string): string {
  const m = t.match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}

export function buildReportModel(sd: StudentData, r: ScoringResult, now: Date = new Date()): ReportModel {
  const schools = r.schoolAssessments.map(a => a.school);
  const gpa = Number(sd.cumulativeGPA) || 0;
  const lsat = sd.lsatScore && sd.lsatScore > 0 ? sd.lsatScore : null;
  const preferredStates = [sd.firstChoiceState, sd.secondChoiceState, sd.thirdChoiceState]
    .filter((s): s is string => !!s && s !== 'No preference');
  const flags = (sd.riskFlags ?? []).filter(f => f && f !== 'None');

  const tests: string[] = [];
  if (sd.lsatScore) tests.push(`LSAT ${sd.lsatScore}${sd.lsatDate ? ` (${sd.lsatDate})` : ''}`);
  if (sd.greScore) tests.push(`GRE ${sd.greScore}${sd.greDate ? ` (${sd.greDate})` : ''}`);
  if (tests.length === 0) tests.push(sd.testStatus === 'Planned' ? `Planned${sd.plannedTestTiming ? ` — ${sd.plannedTestTiming}` : ''}` : 'None on file');

  const profile: ProfileItem[] = [
    { label: 'Institution', value: v(sd.undergraduateInstitution) },
    { label: 'Graduation', value: `${v(sd.graduationYear)} · ${v(sd.currentYear)}` },
    { label: 'Intended start', value: sd.intendedStartYear ? String(sd.intendedStartYear) : 'Not sure yet' },
    { label: 'Application timing', value: v(sd.applicationTimingIntent) },
    { label: 'Cumulative GPA', value: gpa ? gpa.toFixed(2) : NP },
    { label: 'Major GPA', value: sd.majorGPA ? Number(sd.majorGPA).toFixed(2) : NP },
    { label: 'Major / Minor', value: `${v(sd.majors)} / ${sd.minors?.trim() ? sd.minors : 'None'}` },
    { label: 'Testing', value: tests.join('; ') },
    { label: 'JD-Next', value: sd.jdNextScore ? `${sd.jdNextScore}${sd.jdNextDate ? ` (${sd.jdNextDate})` : ''}` : 'None on file' },
    { label: 'Practice interests', value: (sd.practiceAreaInterest ?? []).join(', ') || NP },
    { label: 'Preferred states', value: preferredStates.join(', ') || 'No preference' },
    { label: 'Résumé / Addendum', value: `Résumé: not on file · Addendum: ${v(sd.addendumNeeded)}` },
  ];

  const segment = r.readinessLevel === 'High' ? 3 : r.readinessLevel === 'Developing' ? 2 : 1;

  const belowGpa25 = schools.filter(s => gpa < s.gpa25).length;
  const belowLsat25 = lsat ? schools.filter(s => lsat < s.lsat25).length : null;
  const jdNextAccepted = schools.filter(s => s.acceptsJDNext).length;

  const recs = (sd.recommenders ?? []);
  const named = recs.filter(x => x.name?.trim());
  const hasProfessor = named.some(x => x.relationship === 'Professor');

  const strengths: string[] = [];
  const toDiscuss: string[] = [];
  const aboveMedianGpa = schools.filter(s => gpa >= s.gpa50).length;
  if (schools.length && aboveMedianGpa > 0) strengths.push(`GPA is at or above the published median at ${aboveMedianGpa} of ${schools.length} selected schools.`);
  if (lsat && schools.length) {
    const atMed = schools.filter(s => lsat >= s.lsat50).length;
    if (atMed > 0) strengths.push(`LSAT is at or above the published median at ${atMed} of ${schools.length} selected schools.`);
  }
  if (sd.jdNextScore) strengths.push(`JD-Next score on file (${sd.jdNextScore}).`);
  if (hasProfessor) strengths.push('An academic (professor) recommender is identified.');
  if ((sd.whyLawSchool ?? '').trim().length >= 50) strengths.push('Motivation statement is written and specific enough to build on.');
  if ((sd.relevantExperiences ?? '').trim().length >= 20) strengths.push('Relevant experiences are described.');
  if (preferredStates.length && schools.some(s => preferredStates.some(st => stateOverlapsSchool(st, s)))) strengths.push('At least one selected school places most graduates in a preferred region.');
  if (strengths.length === 0) strengths.push('Intake completed — a full profile is on file to review together.');

  if (schools.length && belowGpa25 > 0) toDiscuss.push(`GPA is below the published 25th percentile at ${belowGpa25} of ${schools.length} selected schools.`);
  if (belowLsat25) toDiscuss.push(`LSAT is below the published 25th percentile at ${belowLsat25} of ${schools.length} selected schools.`);
  if (!sd.lsatScore && !sd.greScore && !sd.jdNextScore) toDiscuss.push('No admissions test score on file yet — testing path to be decided.');
  if (!hasProfessor) toDiscuss.push('No professor recommender identified yet.');
  if (recs.length - named.length > 0) toDiscuss.push(`${recs.length - named.length} recommender slot(s) left blank.`);
  if (flags.length) toDiscuss.push(`Academic history noted: ${flags.join(', ')}.`);
  if (sd.addendumNeeded === 'Yes' || sd.addendumNeeded === 'Unsure') toDiscuss.push(`Addendum: ${sd.addendumNeeded === 'Yes' ? 'student plans to include one' : 'student is unsure whether one is needed'}.`);
  if (preferredStates.length && schools.length && !schools.some(s => preferredStates.some(st => stateOverlapsSchool(st, s)))) toDiscuss.push('None of the selected schools place most graduates in a preferred region.');
  if ((sd.personalStatementThemes ?? '').trim().length < 20) toDiscuss.push('Personal statement themes are not yet developed.');
  if (r.unmatchedSchools?.length) toDiscuss.push(`No ABA 509 data on file for: ${r.unmatchedSchools.join(', ')}.`);
  if (toDiscuss.length === 0) toDiscuss.push('No specific flags from the intake — use the meeting to confirm goals and timing.');

  const rows: ComparisonRow[] = schools.map(s => ({
    id: s.id, name: s.name,
    gpa: { p25: s.gpa25, p50: s.gpa50, p75: s.gpa75, student: gpa || null },
    lsat: { p25: s.lsat25, p50: s.lsat50, p75: s.lsat75, student: lsat },
    testPath: s.acceptsJDNext ? 'JD-Next accepted' : 'LSAT / GRE',
    practiceRegion: s.primaryPlacementRegion,
    overlapsPreferred: preferredStates.some(st => stateOverlapsSchool(st, s)),
    employment: s.employmentRateTotal,
  }));

  const ownWords = [
    { label: 'Why law school', text: v(sd.whyLawSchool) },
    { label: 'Relevant experiences', text: v(sd.relevantExperiences) },
    { label: 'Personal statement themes', text: v(sd.personalStatementThemes) },
  ];

  const recommenders: RecommenderRow[] = [0, 1, 2].map(i => {
    const x = recs[i];
    const filled = x && x.name?.trim();
    return {
      name: filled ? x.name.trim() : NP,
      relationship: filled ? x.relationship : NP,
      strength: filled ? x.strength : NP,
    };
  });

  // Meeting agenda in the student's voice (4–5 items)
  const agenda: string[] = [];
  if (!sd.lsatScore && !sd.greScore && !sd.jdNextScore) agenda.push('I want to decide between JD-Next and the LSAT for the schools on my list.');
  else if (belowLsat25) agenda.push(`I'd like to talk through whether to retake the LSAT, since my score is below the 25th percentile at ${belowLsat25} of my schools.`);
  if (belowGpa25 > 0) agenda.push(`I'd like to review my school list — my GPA is below the 25th percentile at ${belowGpa25} of ${schools.length} schools.`);
  if (!hasProfessor) agenda.push('I need help figuring out which professor to ask for a recommendation.');
  if (flags.length || sd.addendumNeeded === 'Yes' || sd.addendumNeeded === 'Unsure') agenda.push('I want to discuss whether and how to write an addendum about my academic history.');
  if ((sd.whyLawSchool ?? '').trim().length < 80 || (sd.practiceAreaInterest ?? []).includes('Unsure')) agenda.push("I'd like to talk through my career goals and why I want to go to law school.");
  if ((sd.personalStatementThemes ?? '').trim().length < 20) agenda.push("I'd like help choosing themes for my personal statement.");
  const fillers = [
    `I want to confirm my timeline for applying ${sd.applicationTimingIntent === 'Not sure' ? '— I\'m not sure which cycle yet' : `(${(sd.applicationTimingIntent ?? '').toLowerCase()})`}.`,
    'I want to plan my personal statement around my strongest experiences.',
    "I'd like to go over where each school's graduates tend to practice.",
    'I want to agree on next steps before our next meeting.',
  ];
  for (const f of fillers) { if (agenda.length >= 4) break; if (!agenda.includes(f)) agenda.push(f); }
  agenda.splice(5);

  // Action plan grouped by time
  const now30: string[] = [];
  const semester: string[] = [];
  const before: string[] = [];
  if (!sd.lsatScore && !sd.greScore && !sd.jdNextScore) now30.push('Choose a testing path (JD-Next or LSAT) and register.');
  if (!hasProfessor) now30.push('Identify a professor who can write an academic recommendation and ask them.');
  now30.push('Share this report with your pre-law advisor and schedule a meeting.');
  semester.push("Review your school list against each school's published GPA and LSAT ranges with your advisor.");
  if ((sd.personalStatementThemes ?? '').trim().length < 20) semester.push('Begin drafting your personal statement around the experience that drives your interest in law.');
  else semester.push('Draft your personal statement from the themes you listed.');
  if (flags.length) semester.push('Draft an addendum addressing your academic history, framed as growth.');
  if (sd.testStatus === 'Planned') semester.push('Prepare for and sit your planned admissions test.');
  if (r.readinessLevel === 'Needs Preparation') before.push('Pursue legal work experience related to your practice area interest.');
  before.push('Confirm recommenders and send them your résumé and statement draft.');
  before.push("Verify each school's current 509 figures at abarequireddisclosures.org.");
  before.push('Finalize your school list and application timeline.');
  const actionPlan: ActionGroup[] = [
    { title: 'Now (next 30 days)', items: now30 },
    { title: 'This semester', items: semester },
    { title: 'Before applying', items: before },
  ];

  return {
    generatedOn: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    profile,
    readiness: { level: r.readinessLevel, segment, why: firstSentence(r.readinessExplanation) },
    strategy: { title: r.strategyRecommendation, body: r.strategyExplanation, timeline: `${r.timelineRecommendation}. ${r.timelineRationale}` },
    schoolSummary: { total: schools.length, belowGpa25, belowLsat25, jdNextAccepted, unmatched: r.unmatchedSchools ?? [] },
    strengths, toDiscuss, rows, preferredStates, ownWords, recommenders,
    addendum: { needed: v(sd.addendumNeeded), flags, text: sd.addendumText?.trim() || '' },
    agenda, actionPlan,
  };
}

// Position on a 0–100 scale for range bars
export const GPA_SCALE = { min: 2.5, max: 4.0 };
export const LSAT_SCALE = { min: 140, max: 180 };
export function pct(value: number, scale: { min: number; max: number }): number {
  return Math.max(0, Math.min(100, ((value - scale.min) / (scale.max - scale.min)) * 100));
}
