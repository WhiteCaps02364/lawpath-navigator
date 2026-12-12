// Pure, display-only model for the Pre-Law Advising Report. It reshapes the
// student's inputs and the existing ScoringResult into the sections the report
// shows on screen and in the PDF. It does not change any scoring.
import { LawSchool, ScoringResult, StudentData } from '@/types/intake';
import { abaEmployment } from '@/data/abaEmployment';
import { abaAdmissions } from '@/data/abaAdmissions';
import { lawSchools } from '@/data/lawSchools';

// The single report data-year label follows the generated ABA First Year Class dataset.
export const ABA_DATA_YEAR = abaAdmissions.year;
export const JD_NEXT_URL = 'https://jdnext.org';
export const LSAT_URL = 'https://www.lsac.org/lsat/lsat-dates-deadlines-score-release-dates';
export const ABA_EMPLOYMENT_URL = 'https://www.abarequireddisclosures.org/employmentOutcomes';

export const REPORT_DISCLAIMER = `School figures are from ABA Standard 509 required disclosures (${ABA_DATA_YEAR}). "Where graduates practice" lists the three largest employment states and each state’s share of employed graduates from the ABA Employment Summary. This report is a statistical comparison to guide planning — it does not predict admission outcomes. Verify current figures at abarequireddisclosures.org.`;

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

const STATE_CODES: Record<string, string> = Object.fromEntries([
  ['Alabama','AL'], ['Alaska','AK'], ['Arizona','AZ'], ['Arkansas','AR'], ['California','CA'], ['Colorado','CO'],
  ['Connecticut','CT'], ['Delaware','DE'], ['District of Columbia','DC'], ['Florida','FL'], ['Georgia','GA'],
  ['Hawaii','HI'], ['Idaho','ID'], ['Illinois','IL'], ['Indiana','IN'], ['Iowa','IA'], ['Kansas','KS'],
  ['Kentucky','KY'], ['Louisiana','LA'], ['Maine','ME'], ['Maryland','MD'], ['Massachusetts','MA'],
  ['Michigan','MI'], ['Minnesota','MN'], ['Mississippi','MS'], ['Missouri','MO'], ['Montana','MT'],
  ['Nebraska','NE'], ['Nevada','NV'], ['New Hampshire','NH'], ['New Jersey','NJ'], ['New Mexico','NM'],
  ['New York','NY'], ['North Carolina','NC'], ['North Dakota','ND'], ['Ohio','OH'], ['Oklahoma','OK'],
  ['Oregon','OR'], ['Pennsylvania','PA'], ['Rhode Island','RI'], ['South Carolina','SC'], ['South Dakota','SD'],
  ['Tennessee','TN'], ['Texas','TX'], ['Utah','UT'], ['Vermont','VT'], ['Virginia','VA'], ['Washington','WA'],
  ['West Virginia','WV'], ['Wisconsin','WI'], ['Wyoming','WY'], ['Puerto Rico','PR'],
]);
export const stateCode = (state: string): string => STATE_CODES[state] ?? state;
export interface PracticeState { state: string; code: string; share: number; matchesPreferred: boolean }
export function schoolPracticeStates(id: string, preferred: string[]): PracticeState[] {
  const school = abaEmployment.schools.find(s => s.abaName === ABA_NAME_BY_ID[id]);
  if (!school || school.employed <= 0) return [];
  return school.topStates.slice(0, 3).map(s => ({ state: s.state, code: stateCode(s.state),
    share: s.employed / school.employed, matchesPreferred: preferred.some(p => p.toLowerCase() === s.state.toLowerCase()) }));
}
export function normalSchoolName(name: string): string {
  if (name === 'City University of New York, University of') return 'City University of New York';
  const location = name.match(/^(.+), \((.+)\) University of$/);
  if (location) return `University of ${location[1]} (${location[2]})`;
  const match = name.match(/^(.+), (The University of|University of the|University of|University at|The)$/);
  if (!match) return name;
  const [, place, prefix] = match;
  const campus = place.match(/^California-(.+)$/);
  return campus ? `${prefix} California, ${campus[1]}` : `${prefix} ${place}`;
}
export function percentilePosition(score: number | null, range: { p25: number; p50: number; p75: number }): string | null {
  if (score == null) return null;
  if (score < range.p25) return 'Below 25th';
  if (score < range.p50) return '25th to 50th';
  if (score <= range.p75) return '50th to 75th';
  return 'Above 75th';
}
export const noOtherSchools = (state: string): string => `No other schools list ${state} among their three largest employment states with at least 10% of employed graduates.`;

export interface ProfileItem { label: string; value: string }
export interface ProfileGroup { title: string; items: ProfileItem[] }
export interface ComparisonRow {
  id: string; name: string;
  gpa: { p25: number; p50: number; p75: number; student: number | null };
  lsat: { p25: number; p50: number; p75: number; student: number | null };
  testPath: 'JD-Next accepted' | 'LSAT';
  practiceStates: PracticeState[];
  employment: number;
}
export interface ActionGroup { title: string; items: string[] }
export interface RecommenderRow { relationship: string; strength: string; name: string }

export interface ReportModel {
  generatedOn: string;
  profile: ProfileItem[];
  profileGroups: ProfileGroup[];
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
  guidance: ReportGuidance;
  placement: { title: string; states: string[]; rows: PlacementRow[]; statesWithoutRows: string[]; dataYear: string } | null;
}

export interface GuidanceBlock { heading: string; paragraphs: string[] }
export interface ReportGuidance {
  timeline: { title: string; body: string };
  testStrategy: { body: string; jdNextSchools: string[] };
  recommender: string[];
  strengthen: GuidanceBlock[] | null; // only for Needs Preparation
}


const NP = 'Not provided';
const v = (x: unknown) => (x === undefined || x === null || String(x).trim() === '' ? NP : String(x).trim());

// Display-only trace of getReadiness's predicates and bounded, one-step adjustments.
// The scorer remains the authority for the final level; this never feeds back into it.
export function readinessReason(sd: StudentData): string {
  const levels = ['Needs Preparation', 'Developing', 'High'];
  let index = sd.cumulativeGPA >= 3.7 ? 2 : sd.cumulativeGPA >= 3.3 ? 1 : 0;
  const parts = [`GPA ${sd.cumulativeGPA.toFixed(2)} sets the starting level at ${levels[index]}`];
  const down = [
    sd.testStatus === 'None' && (sd.plannedTestTiming === 'Within 3 months' || sd.plannedTestTiming === '6 months') ? 'no test with testing planned within six months' : '',
    (sd.riskFlags ?? []).filter(f => f && f !== 'None').length >= 2 ? 'multiple academic risk flags' : '',
    sd.whyLawSchool.length < 50 ? 'a motivation statement under 50 characters' : '',
  ].filter(Boolean);
  if (down.length) {
    parts.push(`${formatList(down)} ${index > 0 ? 'moves it down one step' : 'leaves it at the lowest level'}`);
    index = Math.max(0, index - 1);
  }
  const up = [
    sd.lsatScore && sd.lsatScore >= 165 ? `LSAT ${sd.lsatScore}` : '',
    sd.jdNextScore && sd.jdNextScore >= 300 ? `JD-Next ${sd.jdNextScore}` : '',
    sd.hasGraduateDegree && sd.graduateGPA && sd.graduateGPA >= 3.5 ? `graduate GPA ${sd.graduateGPA.toFixed(2)}` : '',
    sd.whyLawSchool.length >= 100 && sd.practiceAreaInterest.length > 0 && !sd.practiceAreaInterest.includes('Unsure') ? 'a clear motivation statement with specific practice interests' : '',
  ].filter(Boolean);
  if (up.length) parts.push(`${formatList(up)} ${index < 2 ? 'moves it up one step' : 'leaves it at the highest level'}`);
  return `${parts.join('; ')}.`;
}

const practiceAreaSubjects: Record<string, string> = {
  'Litigation': 'political science, philosophy, rhetoric, or constitutional law courses',
  'Corporate': 'business, economics, finance, or accounting courses',
  'Public Interest': 'sociology, public policy, social work, or human rights courses',
  'Criminal': 'criminal justice, sociology, psychology, or constitutional law courses',
  'IP': 'STEM, engineering, computer science, or intellectual property courses',
  'Unsure': 'humanities, social sciences, or writing-intensive courses',
};
const practiceAreaLegalWork: Record<string, string> = {
  'Litigation': 'Given your interest in litigation, consider paralegal roles at litigation firms, public defender offices, or court clerk positions. These roles will expose you directly to the kind of work you want to do.',
  'Corporate': 'Given your interest in corporate law, structured paralegal programs at major law firms are worth pursuing. Firms like Cravath, Skadden, and Sullivan & Cromwell run programs specifically for college graduates planning to attend law school.',
  'Public Interest': 'Given your interest in public interest law, consider roles at legal aid organizations, the ACLU, NAACP Legal Defense Fund, public defender offices, or government legal departments. AmeriCorps Legal programs are also a strong pathway.',
  'Criminal': 'Given your interest in criminal law, public defender investigator or paralegal roles and district attorney office positions provide direct exposure to criminal procedure and case strategy.',
  'IP': 'Given your interest in intellectual property, patent agent assistant or IP paralegal roles — particularly for students with STEM backgrounds — are a strong fit.',
  'Unsure': 'Since you are still exploring practice areas, any structured paralegal or legal assistant role will provide meaningful exposure. The goal at this stage is direct contact with legal work — the specialization can come later.',
};
function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}
const plain = (t: string) => t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/⚠️\s*/g, '').trim();

// ABA Employment Summary school name for each built-in school and selected unmatched IDs.
export const ABA_NAME_BY_ID: Record<string, string> = {
  yale: 'Yale University', stanford: 'Stanford University', harvard: 'Harvard University', columbia: 'Columbia University',
  chicago: 'Chicago, The University of', nyu: 'New York University', penn: 'Pennsylvania, University of',
  virginia: 'Virginia, University of', michigan: 'Michigan, University of', duke: 'Duke University',
  georgetown: 'Georgetown University', texas: 'Texas, University of', ucla: 'California-Los Angeles, University of',
  vanderbilt: 'Vanderbilt University', washu: 'Washington University (St. Louis)', bu: 'Boston University',
  gwu: 'George Washington University, The', asu: 'Arizona State University', smu: 'Southern Methodist University',
  ufl: 'Florida, University of', unm: 'New Mexico, The University of',
};

export interface PlacementRow {
  state: string; school: string; employedInState: number; employedTotal: number; share: number;
  gpaMedian: number | null; lsatMedian: number | null; testTag: 'JD-Next Accepted' | 'LSAT Required' | null;
}
export const PLACEMENT_INTRO = 'Based on ABA 509 employment data, these schools place graduates in your preferred states and are not on your current list. This is a reference list, not a recommendation or a prediction.';

export function joinStates(states: string[], conj = 'or'): string {
  if (states.length <= 1) return states[0] ?? '';
  return `${states.slice(0, -1).join(', ')} ${conj} ${states[states.length - 1]}`;
}

export function placementSectionTitle(states: string[]): string {
  const stateList = states.length > 2
    ? `${states.slice(0, -1).join(', ')}, and ${states[states.length - 1]}`
    : joinStates(states, 'and');
  return `Other Law Schools That Place Graduates in ${stateList}`;
}

// Up to `perState` schools not on the student's list, ranked by share of employed graduates in each state.
// The ABA file lists only each school's three largest employment states, so a school appears for a state only when it is one of those.
export function buildPlacementByState(preferred: string[], selectedIds: string[], perState = 5): PlacementRow[] {
  const selectedAba = new Set(selectedIds.map(id => ABA_NAME_BY_ID[id]).filter(Boolean));
  const idByAba = Object.fromEntries(Object.entries(ABA_NAME_BY_ID).map(([id, n]) => [n, id]));
  const rows: PlacementRow[] = [];
  for (const state of preferred) {
    const matches = abaEmployment.schools
      .filter(sc => !selectedAba.has(sc.abaName) && sc.employed > 0)
      .map(sc => ({ sc, hit: sc.topStates.find(t => t.state.toLowerCase() === state.toLowerCase()) }))
      .filter(x => x.hit)
      .map(({ sc, hit }) => {
        const known = lawSchools.find(l => l.id === idByAba[sc.abaName]);
        const admissions = abaAdmissions.schools.find(a => a.abaName === sc.abaName);
        const acceptsJDNext = known ? known.acceptsJDNext : admissions ? admissions.jdNextEnrollees > 0 : null;
        return {
          state, school: normalSchoolName(known?.name ?? sc.abaName), employedInState: hit!.employed, employedTotal: sc.employed,
          share: hit!.employed / sc.employed,
          gpaMedian: admissions?.gpa50 ?? null, lsatMedian: admissions?.lsat50 ?? null,
          testTag: acceptsJDNext == null ? null : acceptsJDNext ? 'JD-Next Accepted' : 'LSAT Required',
        } as PlacementRow;
      })
      .filter(row => row.share >= 0.10)
      .sort((a, b) => b.share - a.share)
      .slice(0, Math.min(perState, 5));
    rows.push(...matches);
  }
  return rows;
}

export function buildGuidance(sd: StudentData, r: ScoringResult, now: Date = new Date()): ReportGuidance {
  const areas = sd.practiceAreaInterest ?? [];
  const specific = areas.filter(a => a !== 'Unsure');
  const uni = sd.undergraduateInstitution?.trim() || 'your undergraduate institution';
  let opening = r.recommenderGuidance ?? '';
  if (r.recommenderStudentType === 'current') {
    opening = opening.replace(/You are currently enrolled[^.]*\./, `You are currently enrolled at ${uni} — this is the best time to secure strong academic letters.`);
  }
  const recommender = opening.split('\n').map(plain).filter(Boolean);
  if (specific.length) recommender.push(`Given your interest in ${formatList(specific)}, consider approaching professors in ${practiceAreaSubjects[specific[0]]} who can speak directly to your analytical and writing abilities.`);

  let strengthen: GuidanceBlock[] | null = null;
  if (r.readinessLevel === 'Needs Preparation') {
    const graduated = sd.currentYear === 'Alumni / Recent Graduate' || sd.currentYear === 'Graduate Student';
    const yearsToGrad = sd.graduationYear - now.getFullYear();
    const primary = specific[0] ?? 'Unsure';
    const work = [
      'Applicants with direct legal experience consistently produce stronger applications. A paralegal or legal assistant role does three things for you: it demonstrates genuine commitment to a legal career, it gives you specific, credible material for your personal statement, and it signals to admissions committees that you understand what you are getting into.',
      practiceAreaLegalWork[primary],
    ];
    if (graduated) work.push('For applicants who have already graduated, legal work experience carries even more weight — it becomes the primary signal that you have used your time intentionally and are genuinely committed to a legal career.');
    strengthen = [{ heading: 'Get Legal Work Experience', paragraphs: work }];
    if (!graduated && yearsToGrad >= 2) {
      strengthen.push({ heading: 'Use the Time to Raise Your GPA', paragraphs: [`With ${yearsToGrad * 2} semesters remaining before graduation, you have a real opportunity to improve your academic record. Law schools look at GPA trends — a strong finish can meaningfully offset a weaker start. Focus on your most rigorous courses, seek academic support where needed, and let your upward trajectory tell part of your story.`] });
    } else if (!graduated) {
      strengthen.push({ heading: 'Finish Strong', paragraphs: ["You don't have enough time remaining to dramatically change your GPA, but a strong final year still matters. Law schools notice upward trends. Focus on performing well in your remaining courses, and let your personal statement address your academic trajectory directly."] });
    }
    strengthen.push({ heading: 'Invest in Your Admissions Test Preparation', paragraphs: ['A strong test score can partially offset a lower GPA. Use your remaining time to prepare thoroughly. JD-Next is worth considering — it allows you to demonstrate law school readiness through structured coursework rather than a single timed exam, and a strong score can serve as a compelling addendum even at schools that require the LSAT.'] });
  }

  return {
    timeline: { title: r.timelineRecommendation, body: r.timelineRationale },
    testStrategy: { body: r.testRecommendation, jdNextSchools: r.jdNextSchools ?? [] },
    recommender,
    strengthen,
  };
}

export function buildReportModel(sd: StudentData, r: ScoringResult, now: Date = new Date()): ReportModel {
  const schools = r.schoolAssessments.map(a => a.school);
  const gpa = Number(sd.cumulativeGPA) || 0;
  const lsat = sd.lsatScore && sd.lsatScore > 0 ? sd.lsatScore : null;
  const preferredStates = [sd.firstChoiceState, sd.secondChoiceState, sd.thirdChoiceState]
    .filter((s): s is string => !!s && s !== 'No preference');
  const flags = (sd.riskFlags ?? []).filter(f => f && f !== 'None');

  const profileGroups: ProfileGroup[] = [
    { title: 'Background', items: [
    { label: 'College/University', value: v(sd.undergraduateInstitution) },
    { label: 'Graduation', value: `${v(sd.graduationYear)} · ${v(sd.currentYear)}` },
    { label: 'Major / Minor', value: `${v(sd.majors)} / ${sd.minors?.trim() ? sd.minors : 'None'}` },
    { label: 'Cumulative GPA', value: gpa ? gpa.toFixed(2) : NP },
    { label: 'Major GPA', value: sd.majorGPA ? Number(sd.majorGPA).toFixed(2) : NP },
    ] },
    { title: 'Testing', items: [
      { label: 'LSAT', value: sd.lsatScore ? `${sd.lsatScore}${sd.lsatDate ? ` (${sd.lsatDate})` : ''}` : 'Not taken' },
      { label: 'JD-Next score', value: sd.jdNextScore ? String(sd.jdNextScore) : 'None on file' },
    ] },
    { title: 'Plans', items: [
      { label: 'Intended Start', value: sd.intendedStartYear ? String(sd.intendedStartYear) : 'Not sure yet' },
      { label: 'Application Timing', value: v(sd.applicationTimingIntent) },
      { label: 'Practice Interests', value: (sd.practiceAreaInterest ?? []).join(', ') || NP },
      { label: 'Preferred States', value: preferredStates.map(stateCode).join(', ') || 'No preference' },
    ] },
    { title: 'Application status', items: [
      { label: 'Résumé', value: 'Not on file' },
      { label: 'Addendum', value: v(sd.addendumNeeded) },
    ] },
  ];
  const profile = profileGroups.flatMap(group => group.items);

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
  const practiceMatches = schools.flatMap(s => schoolPracticeStates(s.id, preferredStates).filter(st => st.matchesPreferred).map(st => ({ school: normalSchoolName(s.name), ...st })));
  for (const match of practiceMatches) strengths.push(`${match.school} places ${Math.round(match.share * 100)}% of employed graduates in ${match.state}.`);
  if (strengths.length === 0) strengths.push('Intake completed — a full profile is on file to review together.');

  if (schools.length && belowGpa25 > 0) toDiscuss.push(`GPA is below the published 25th percentile at ${belowGpa25} of ${schools.length} selected schools.`);
  if (belowLsat25) toDiscuss.push(`LSAT is below the published 25th percentile at ${belowLsat25} of ${schools.length} selected schools.`);
  if (!sd.lsatScore && !sd.greScore && !sd.jdNextScore) toDiscuss.push('No admissions test score on file yet — testing path to be decided.');
  if (!hasProfessor) toDiscuss.push('No professor recommender identified yet.');
  if (recs.length - named.length > 0) toDiscuss.push(`${recs.length - named.length} recommender slot(s) left blank.`);
  if (flags.length) toDiscuss.push(`Academic history noted: ${flags.join(', ')}.`);
  if (sd.addendumNeeded === 'Yes' || sd.addendumNeeded === 'Unsure') toDiscuss.push(`Addendum: ${sd.addendumNeeded === 'Yes' ? 'student plans to include one' : 'student is unsure whether one is needed'}.`);
  if (preferredStates.length && schools.length && practiceMatches.length === 0 && schools.every(s => schoolPracticeStates(s.id, preferredStates).length > 0)) toDiscuss.push(`None of the selected schools list a preferred state among their three largest employment states — see ${placementSectionTitle(preferredStates)}.`);
  if ((sd.personalStatementThemes ?? '').trim().length < 20) toDiscuss.push('Personal statement themes are not yet developed.');
  if (r.unmatchedSchools?.length) toDiscuss.push(`No ABA 509 data on file for: ${r.unmatchedSchools.join(', ')}.`);
  if (toDiscuss.length === 0) toDiscuss.push('No specific flags from the intake — use the meeting to confirm goals and timing.');

  const rows: ComparisonRow[] = schools.map(s => ({
    id: s.id, name: normalSchoolName(s.name),
    gpa: { p25: s.gpa25, p50: s.gpa50, p75: s.gpa75, student: gpa || null },
    lsat: { p25: s.lsat25, p50: s.lsat50, p75: s.lsat75, student: lsat },
    testPath: s.acceptsJDNext ? 'JD-Next accepted' : 'LSAT',
    practiceStates: schoolPracticeStates(s.id, preferredStates),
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

  // "Your Meeting Agenda" (4–5 items), addressed to the student, shared by student and advisor
  const agenda: string[] = [];
  if (!sd.lsatScore && !sd.greScore && !sd.jdNextScore) agenda.push('Compare JD-Next and the LSAT for the schools on your list and choose a testing path with your advisor.');
  else if (belowLsat25) agenda.push(`Review your LSAT against the published ranges and decide with your advisor whether to retake — your score is below the 25th percentile at ${belowLsat25} of your schools.`);
  if (belowGpa25 > 0) agenda.push(`Review your school list with your advisor — your GPA is below the published 25th percentile at ${belowGpa25} of ${schools.length} schools.`);
  if (preferredStates.length) agenda.push(`Review the “${placementSectionTitle(preferredStates)}” section with your advisor.`);
  if (!hasProfessor) agenda.push('Identify a professor who can write an academic recommendation and plan how to ask.');
  if (flags.length || sd.addendumNeeded === 'Yes' || sd.addendumNeeded === 'Unsure') agenda.push('Decide with your advisor whether to write an addendum about your academic history, and how to frame it.');
  if ((sd.whyLawSchool ?? '').trim().length < 80 || (sd.practiceAreaInterest ?? []).includes('Unsure')) agenda.push('Talk through your career goals and why you want to go to law school.');
  if ((sd.personalStatementThemes ?? '').trim().length < 20) agenda.push('Choose themes for your personal statement with your advisor.');
  const fillers = [
    `Confirm your application timeline ${sd.applicationTimingIntent === 'Not sure' ? '— including which cycle to apply in' : `(${(sd.applicationTimingIntent ?? '').toLowerCase()})`}.`,
    'Plan your personal statement around your strongest experiences.',
    "Go over where each school's graduates tend to practice.",
    'Agree on next steps before your next meeting.',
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
    profile, profileGroups,
    readiness: { level: r.readinessLevel, segment, why: readinessReason(sd) },
    strategy: { title: r.strategyRecommendation, body: r.strategyExplanation, timeline: `${r.timelineRecommendation}. ${r.timelineRationale}` },
    schoolSummary: { total: schools.length, belowGpa25, belowLsat25, jdNextAccepted, unmatched: r.unmatchedSchools ?? [] },
    strengths, toDiscuss, rows, preferredStates, ownWords, recommenders,
    addendum: { needed: v(sd.addendumNeeded), flags, text: sd.addendumText?.trim() || '' },
    agenda, actionPlan,
    guidance: buildGuidance(sd, r, now),
    placement: (() => {
      if (!preferredStates.length) return null;
      const rows = buildPlacementByState(preferredStates, sd.selectedSchools ?? []);
      return { title: placementSectionTitle(preferredStates), states: preferredStates, rows, statesWithoutRows: preferredStates.filter(st => !rows.some(x => x.state === st)), dataYear: abaEmployment.year };
    })(),
  };
}

// Position on a 0–100 scale for range bars
export const GPA_SCALE = { min: 2.5, max: 4.0 };
export const LSAT_SCALE = { min: 140, max: 180 };
export function pct(value: number, scale: { min: number; max: number }): number {
  return Math.max(0, Math.min(100, ((value - scale.min) / (scale.max - scale.min)) * 100));
}
