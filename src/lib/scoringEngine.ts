import {
  StudentData, ScoringResult, ReadinessLevel, SchoolAssessment,
  SchoolClassification, GeographicAlignment, ListComposition, LawSchool, GeographicRegion,
} from '@/types/intake';
import { lawSchools } from '@/data/lawSchools';

const currentYear = new Date().getFullYear();

function hasTestScore(data: StudentData): boolean {
  return !!(data.lsatScore || data.jdNextScore || data.greScore);
}

// Graduated, or finishing within one academic term (graduating by the end of
// next spring when we're already in the fall term).
function graduatesWithinOneTerm(data: StudentData): boolean {
  if (hasGraduated(data)) return true;
  const month = new Date().getMonth(); // 0-based
  if (data.graduationYear === currentYear) return true;
  return data.graduationYear === currentYear + 1 && month >= 7;
}

function hasGraduated(data: StudentData): boolean {
  return data.graduationYear < currentYear || data.currentYear === 'Alumni / Recent Graduate';
}

const STATE_TO_REGION: Record<string, string> = {
  // Northeast
  'Connecticut': 'Northeast', 'Maine': 'Northeast', 'Massachusetts': 'Northeast',
  'New Hampshire': 'Northeast', 'New Jersey': 'Northeast', 'New York': 'Northeast',
  'Pennsylvania': 'Northeast', 'Rhode Island': 'Northeast', 'Vermont': 'Northeast',
  'Washington DC': 'Northeast', 'Maryland': 'Northeast', 'Delaware': 'Northeast',
  // Southeast
  'Alabama': 'Southeast', 'Arkansas': 'Southeast', 'Florida': 'Southeast',
  'Georgia': 'Southeast', 'Kentucky': 'Southeast', 'Louisiana': 'Southeast',
  'Mississippi': 'Southeast', 'North Carolina': 'Southeast', 'South Carolina': 'Southeast',
  'Tennessee': 'Southeast', 'Virginia': 'Southeast', 'West Virginia': 'Southeast',
  // Midwest
  'Illinois': 'Midwest', 'Indiana': 'Midwest', 'Iowa': 'Midwest', 'Kansas': 'Midwest',
  'Michigan': 'Midwest', 'Minnesota': 'Midwest', 'Missouri': 'Midwest', 'Nebraska': 'Midwest',
  'North Dakota': 'Midwest', 'Ohio': 'Midwest', 'South Dakota': 'Midwest', 'Wisconsin': 'Midwest',
  // Texas
  'Texas': 'Texas',
  // California
  'California': 'California',
  // Southwest
  'Arizona': 'Southwest', 'Colorado': 'Southwest', 'New Mexico': 'Southwest',
  'Nevada': 'Southwest', 'Utah': 'Southwest',
  // Pacific Northwest
  'Alaska': 'Pacific Northwest', 'Hawaii': 'Pacific Northwest', 'Idaho': 'Pacific Northwest',
  'Montana': 'Pacific Northwest', 'Oregon': 'Pacific Northwest', 'Washington': 'Pacific Northwest',
  'Wyoming': 'Pacific Northwest',
  // Oklahoma — not currently in the list, add as Southeast adjacent
  'Oklahoma': 'Southeast',
};

function getRegionForState(state: string | undefined | null): string | null {
  if (!state || state === '' || state === 'No preference') return null;
  return STATE_TO_REGION[state.trim()] ?? null;
}

function getRegionForPreference(pref: GeographicRegion): string[] {
  const map: Record<string, string[]> = {
    'Northeast': ['Northeast'],
    'California': ['California'],
    'Texas': ['Texas'],
    'Midwest': ['Midwest'],
    'Southeast': ['Southeast'],
    'No preference': [],
  };
  return map[pref] || [];
}

function classifySchool(gpa: number, school: LawSchool): SchoolClassification {
  if (gpa < school.gpa25) return 'Reach';
  if (Math.abs(gpa - school.gpa50) <= 0.1) return 'Target';
  if (gpa > school.gpa75) return 'Safety';
  if (gpa >= school.gpa25 && gpa < school.gpa50 - 0.1) return 'Reach';
  return 'Target';
}

function getGeoAlignment(
  school: LawSchool,
  firstChoiceState?: string,
  secondChoiceState?: string,
  thirdChoiceState?: string
): { alignment: GeographicAlignment; note: string } {
  if (!firstChoiceState || firstChoiceState === '' || firstChoiceState === 'No preference') {
    return { alignment: 'Aligned', note: `No location preference indicated. ${school.name} places graduates primarily in ${school.primaryPlacementRegion}.` };
  }

  const firstRegion = getRegionForState(firstChoiceState);
  const secondRegion = getRegionForState(secondChoiceState);
  const thirdRegion = getRegionForState(thirdChoiceState);
  const placement = school.primaryPlacementRegion;

  if (firstRegion && firstRegion === placement) {
    return {
      alignment: 'Aligned',
      note: `${school.name} aligns well with your first-choice state (${firstChoiceState}) — most graduates practice in the ${placement} region.`,
    };
  }

  if ((secondRegion && secondRegion === placement) || (thirdRegion && thirdRegion === placement)) {
    const matchedState = secondRegion === placement ? secondChoiceState : thirdChoiceState;
    return {
      alignment: 'Partially Misaligned',
      note: `${school.name} primarily places graduates in ${placement}, which matches your secondary preference (${matchedState}) but not your first-choice state (${firstChoiceState}).`,
    };
  }

  return {
    alignment: 'Misaligned',
    note: `${school.name} primarily places graduates in ${placement}, which does not match your preferred state (${firstChoiceState}). Regional law schools often have concentrated local placement networks.`,
  };
}

function getReadiness(data: StudentData): { level: ReadinessLevel; explanation: string } {
  const graduated = hasGraduated(data);
  let base: ReadinessLevel;
  if (data.cumulativeGPA >= 3.7) base = 'High';
  else if (data.cumulativeGPA >= 3.3) base = 'Developing';
  else base = 'Needs Preparation';

  const levels: ReadinessLevel[] = ['Needs Preparation', 'Developing', 'High'];
  let idx = levels.indexOf(base);

  // Downgrade conditions
  const noTestApplyingSoon = data.testStatus === 'None' &&
    (data.plannedTestTiming === 'Within 3 months' || data.plannedTestTiming === '6 months');
  const meaningfulFlags = data.riskFlags.filter(f => f !== 'None' && f !== undefined && f !== null);
  const multipleRiskFlags = meaningfulFlags.length >= 2;
  const vagueMotivation = data.whyLawSchool.length < 50;

  if (noTestApplyingSoon || multipleRiskFlags || vagueMotivation) {
    idx = Math.max(0, idx - 1);
  }

  // Upgrade conditions
  const strongLSAT = data.lsatScore && data.lsatScore >= 165;
  const strongJDNext = data.jdNextScore && data.jdNextScore >= 300;
  const strongGradDegree = data.hasGraduateDegree && data.graduateGPA && data.graduateGPA >= 3.5;
  const clearMotivation = data.whyLawSchool.length >= 100 && data.practiceAreaInterest.length > 0 && !data.practiceAreaInterest.includes('Unsure');

  if (strongLSAT || strongJDNext || strongGradDegree || clearMotivation) {
    idx = Math.min(2, idx + 1);
  }

  const level = levels[idx];
  const explanations: Record<ReadinessLevel, string> = {
    'High': `With a ${data.cumulativeGPA.toFixed(2)} GPA${strongLSAT ? ` and a ${data.lsatScore} LSAT` : ''}, you are competitively positioned for your target schools.`,
    'Developing': graduated
      ? 'Your academic record is already established. Focus on test preparation, relevant work experience, and strong recommender strategy to strengthen your application significantly.'
      : `Your ${data.cumulativeGPA.toFixed(2)} GPA shows a solid academic foundation. Strategic preparation can strengthen your application significantly.`,
    'Needs Preparation': graduated
      ? 'Your academic record is already established, so test preparation and relevant legal work experience are the primary levers available to improve your outcomes.'
      : 'Your current academic profile suggests additional preparation will improve your outcomes. This is a starting point, not a ceiling.',
  };

  return { level, explanation: explanations[level] };
}

function getStrategy(data: StudentData, readiness: ReadinessLevel): { recommendation: string; explanation: string } {
  const needsPrep = readiness === 'Needs Preparation';
  const vagueMotivation = data.whyLawSchool.length < 50;
  const unsurePractice = data.practiceAreaInterest.includes('Unsure');
  const longTimeline = data.plannedTestTiming === '12+ months' && data.testStatus === 'None';

  if (needsPrep || (vagueMotivation && unsurePractice) || longTimeline) {
    const areas = data.practiceAreaInterest.filter(a => a !== 'Unsure');
    if (areas.includes('Litigation')) {
      return {
        recommendation: 'Consider Legal Employment Before Applying',
        explanation: 'Given your interest in litigation, working as a paralegal at a litigation firm or in a court clerk position would strengthen both your application and your conviction. Applicants with direct legal experience consistently produce stronger personal statements and more informed school selections.',
      };
    }
    if (areas.includes('Corporate')) {
      return {
        recommendation: 'Consider Legal Employment Before Applying',
        explanation: 'Your interest in corporate law pairs well with a pre-law business paralegal role or BigLaw early-talent program. This experience builds both credentials and clarity.',
      };
    }
    if (areas.includes('Public Interest') || areas.includes('Criminal')) {
      return {
        recommendation: 'Consider Legal Employment Before Applying',
        explanation: 'Public interest and criminal law benefit enormously from frontline experience. Legal aid organizations, government agencies, and nonprofit legal teams actively seek pre-law candidates.',
      };
    }
    return {
      recommendation: 'Gain Clarity Before Committing',
      explanation: 'Before investing in test prep and applications, consider informational interviews with practicing attorneys and general legal assistant roles. This will sharpen your motivation and help you choose the right schools.',
    };
  }

  if (data.testStatus === 'None' && data.testComfortLevel === 'Prefer to avoid') {
    return {
      recommendation: 'Explore JD-Next as Your Testing Path',
      explanation: 'Based on your preference to avoid traditional standardized testing, JD-Next may be an excellent alternative. Several of your target schools accept JD-Next as a standalone substitute for the LSAT.',
    };
  }

  if (readiness === 'High') {
    return {
      recommendation: 'Proceed with Confidence',
      explanation: 'Your academic profile and preparation level position you well. Focus on refining your school list, securing strong recommenders, and crafting a compelling personal statement.',
    };
  }

  return {
    recommendation: 'Strengthen and Apply',
    explanation: hasTestScore(data)
      ? 'You have a solid foundation. Focus on building your recommender relationships and developing a personal statement that clearly articulates your motivation for law school.'
      : 'You have a solid foundation. Focus on test preparation, building your recommender relationships, and developing a personal statement that clearly articulates your motivation for law school.',
  };
}

function getTimeline(data: StudentData): { recommendation: string; rationale: string } {
  if (data.intendedStartYear === null) {
    return {
      recommendation: 'Define your timeline',
      rationale: 'You indicated you are not yet sure when you want to start law school. Establishing a target start year is an important first step — it determines your application cycle, test preparation window, and how much time you have to strengthen your profile.',
    };
  }
  const yearsUntilStart = data.intendedStartYear - currentYear;
  const graduated = graduatesWithinOneTerm(data);

  if (yearsUntilStart >= 2) {
    return {
      recommendation: 'You have time — use it strategically',
      rationale: graduated
        ? `With ${yearsUntilStart} years until your intended start, focus on gaining relevant legal work experience, building strong professional recommender relationships, and preparing thoroughly for your admissions test.`
        : `With ${yearsUntilStart} years until your intended start, focus on raising your GPA, gaining relevant experience, and preparing thoroughly for your admissions test.`,
    };
  }

  return {
    recommendation: 'Begin preparation now',
    rationale: graduated
      ? 'Plan to take your admissions test at least 6–9 months before your application deadline. Focus on building your strongest possible application — test preparation and recommender strategy should be your immediate priorities.'
      : 'Focus on finishing strong academically, securing strong recommenders, and beginning your admissions test preparation. Early applicants statistically receive more favorable scholarship offers.',
  };
}

function getRecommenderGuidance(data: StudentData): {
  guidance: string;
  studentType: 'current' | 'recent' | 'non-traditional';
  hasAcademic: boolean;
} {
  const hasAcademic = data.recommenders.some(r => r.relationship === 'Professor');
  const yearsSinceGrad = currentYear - data.graduationYear;
  let studentType: 'current' | 'recent' | 'non-traditional';

  if (data.graduationYear >= currentYear) {
    studentType = 'current';
  } else if (yearsSinceGrad <= 2) {
    studentType = 'recent';
  } else {
    studentType = 'non-traditional';
  }

  const guidanceMap = {
    current: `You are currently enrolled — this is the best time to secure strong academic letters. Approach professors from rigorous courses where you contributed actively. Ask whether they can write you a **strong** letter (the word matters). Request they file a contemporaneous letter with your registrar now — it will remain credible even if you apply years later.`,
    recent: `As a recent graduate, academic recommenders remain your priority. Contact professors from your strongest courses before too much time passes. Employer recommenders can supplement but should not replace academic letters at this stage.`,
    'non-traditional': `Having been out of school for several years, your strongest recommenders are likely employers, supervisors, or mentors who can speak to your intellectual curiosity, analytical thinking, and work ethic with specific examples. If you have a former professor who remembers you well, they remain valuable — reach out.`,
  };

  let guidance = guidanceMap[studentType];
  if (!hasAcademic) {
    guidance += '\n\n⚠️ **You have not listed a professor as a recommender.** Most law schools expect at least one strong academic letter. This should be a priority discussion with your advisor.';
  }

  return { guidance, studentType, hasAcademic };
}

export function calculateScores(data: StudentData): ScoringResult {
  if (!data.cumulativeGPA || data.cumulativeGPA <= 0 || data.cumulativeGPA > 4.0) {
    // Return a safe default rather than calculating with invalid GPA
    throw new Error('Invalid GPA: must be between 0.01 and 4.0');
  }
  const { level: readinessLevel, explanation: readinessExplanation } = getReadiness(data);
  const { recommendation: strategyRecommendation, explanation: strategyExplanation } = getStrategy(data, readinessLevel);
  const { recommendation: timelineRecommendation, rationale: timelineRationale } = getTimeline(data);
  const { guidance: recommenderGuidance, studentType: recommenderStudentType, hasAcademic: hasAcademicRecommender } = getRecommenderGuidance(data);

  // School assessments
  const selectedSchoolObjects = data.selectedSchools
    .map(id => lawSchools.find(s => s.id === id))
    .filter((s): s is LawSchool => !!s);
  const unmatchedSchools = data.selectedSchools.filter(id => !lawSchools.some(s => s.id === id));

  const schoolAssessments: SchoolAssessment[] = selectedSchoolObjects.map(school => {
    const classification = classifySchool(data.cumulativeGPA, school);
    const { alignment, note } = getGeoAlignment(
      school,
      data.firstChoiceState,
      data.secondChoiceState,
      data.thirdChoiceState,
    );
    return { school, classification, geoAlignment: alignment, geoNote: note };
  });

  // List composition
  const reachCount = schoolAssessments.filter(a => a.classification === 'Reach').length;
  const safetyCount = schoolAssessments.filter(a => a.classification === 'Safety').length;
  const total = schoolAssessments.length || 1;

  let listComposition: ListComposition = 'Healthy';
  let listCompositionNote = 'Your selected schools span a range of GPA medians relative to your profile. This section is a statistical comparison of your GPA against published ABA 509 percentiles — it is not a prediction of admission outcomes.';

  if (reachCount / total >= 0.7) {
    listComposition = 'Overreaching';
    listCompositionNote = 'For most of your selected schools, the published GPA median sits above your GPA. This section is a statistical comparison of your GPA against published ABA 509 percentiles — it is not a prediction of admission outcomes.';
  } else if (safetyCount / total >= 0.5) {
    listComposition = 'Underreaching';
    listCompositionNote = 'For most of your selected schools, the published GPA median sits below your GPA. This section is a statistical comparison of your GPA against published ABA 509 percentiles — it is not a prediction of admission outcomes.';
  }

  // JD-Next vs LSAT
  const jdNextSchools = selectedSchoolObjects.filter(s => s.acceptsJDNext).map(s => s.name);
  const lsatRequiredSchools = selectedSchoolObjects.filter(s => !s.acceptsJDNext).map(s => s.name);

  let testRecommendation = '';
  if (jdNextSchools.length > 0 && lsatRequiredSchools.length > 0) {
    testRecommendation = `Your school list includes both JD-Next-accepting schools (${jdNextSchools.length}) and LSAT-required schools (${lsatRequiredSchools.length}). If you pursue JD-Next only, you can apply to ${jdNextSchools.join(', ')}. To keep all options open, the LSAT covers every school on your list.`;
  } else if (jdNextSchools.length > 0 && lsatRequiredSchools.length === 0) {
    testRecommendation = 'All of your selected schools accept JD-Next as a standalone alternative to the LSAT. This gives you flexibility in choosing your testing path.';
  } else {
    testRecommendation = 'All of your selected schools require the LSAT (or GRE). Plan your test preparation accordingly.';
  }

  // Career path note (conditional)
  let careerPathNote: string | undefined;
  if (readinessLevel === 'Needs Preparation' || data.whyLawSchool.length < 50 ||
    (data.plannedTestTiming === '12+ months' && data.testStatus === 'None')) {
    const area = data.practiceAreaInterest.find(a => a !== 'Unsure') || 'general';
    const pathMap: Record<string, string> = {
      'Litigation': 'Consider paralegal roles at litigation firms or court clerk positions to build direct courtroom exposure.',
      'Corporate': 'Business paralegal roles and BigLaw early-talent programs are excellent entry points for corporate law aspirants.',
      'Public Interest': 'Legal aid organizations, government agencies, and nonprofit legal teams actively seek pre-law candidates.',
      'Criminal': 'District attorney offices, public defender offices, and criminal defense firms often hire pre-law assistants.',
      'IP': 'Patent firms and tech company legal departments value candidates with technical backgrounds.',
      'general': 'Informational interviews with practicing attorneys and general legal assistant roles can help clarify your path.',
    };
    careerPathNote = pathMap[area] || pathMap['general'];
  }

  // Action plan
  const actionPlan: string[] = [];
  if (data.testStatus === 'None') {
    actionPlan.push('Register for an admissions test (LSAT or JD-Next) within the next 3 months.');
  }
  if (!hasAcademicRecommender) {
    actionPlan.push('Identify and approach a professor who can write a strong academic recommendation letter.');
  }
  const meaningfulActionFlags = data.riskFlags.filter(f => f !== 'None' && f !== undefined && f !== null);
  if (meaningfulActionFlags.length > 0) {
    actionPlan.push('Prepare an addendum addressing your academic history — frame it as growth, not excuse.');
  }
  actionPlan.push('Review your School Profile Comparison with your advisor and discuss how your GPA sits against each school\'s published percentiles.');
  if (data.personalStatementThemes.length < 20) {
    actionPlan.push('Begin drafting your personal statement — start with the specific experience that drives your interest in law.');
  }
  actionPlan.push('Schedule a meeting with your pre-law advisor to review these results together.');

  return {
    readinessLevel, readinessExplanation,
    strategyRecommendation, strategyExplanation,
    timelineRecommendation, timelineRationale,
    schoolAssessments, unmatchedSchools, listComposition, listCompositionNote,
    actionPlan, recommenderGuidance, recommenderStudentType, hasAcademicRecommender,
    careerPathNote, testRecommendation, jdNextSchools, lsatRequiredSchools,
  };
}
