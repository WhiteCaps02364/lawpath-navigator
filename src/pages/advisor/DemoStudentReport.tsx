import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getDemoStudent, DemoStudent } from '@/data/demoStudents';
import { StudentData } from '@/types/intake';
import { calculateScores } from '@/lib/scoringEngine';
import { ResultsView } from '@/components/results/ResultsView';
import { AdvisorNotes } from '@/components/advisor/AdvisorNotes';

// Illustrative intake for a demo student, so the demo uses the same shared report as real students.
function demoIntake(s: DemoStudent): StudentData {
  const [firstName, ...rest] = s.name.split(' ');
  const lsat = /LSAT (\d+)/.exec(s.testStatus)?.[1];
  return {
    firstName, lastName: rest.join(' '), schoolEmail: '', personalEmail: '',
    undergraduateInstitution: s.institution, graduationYear: new Date().getFullYear() + 1, lawSchoolOptIn: false,
    cumulativeGPA: s.gpa, majorGPA: s.gpa, majors: 'Public Policy', minors: '', currentYear: 'Junior',
    hasGraduateDegree: false,
    lsatScore: lsat ? Number(lsat) : undefined,
    jdNextScore: s.testStatus === 'JD-Next' ? 300 : undefined,
    testStatus: s.testStatus === 'No test' ? 'None' : 'Taken',
    testComfortLevel: 'Neutral',
    whyLawSchool: 'I want to use the law to help my community access fair representation.',
    practiceAreaInterest: ['Public Interest'], geographicPreference: 'No preference',
    geographicStrength: 'Preferred but flexible', firstChoiceState: 'North Carolina',
    intendedStartYear: new Date().getFullYear() + 2, applicationTimingIntent: 'Next cycle',
    recommenders: [
      { name: 'Prof. Adams', relationship: 'Professor', context: '', strength: 'Very strong' },
      { name: '', relationship: 'Other', context: '', strength: 'Unsure' },
      { name: '', relationship: 'Other', context: '', strength: 'Unsure' },
    ],
    relevantExperiences: 'Campus legal aid volunteer', personalStatementThemes: 'First-generation college student',
    riskFlags: ['None'], addendumNeeded: 'No',
    selectedSchools: ['duke', 'georgetown', 'virginia', 'vanderbilt'],
  } as unknown as StudentData;
}

export default function DemoStudentReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const s = id ? getDemoStudent(id) : undefined;
  const data = useMemo(() => (s ? demoIntake(s) : null), [s]);
  const results = useMemo(() => (data ? calculateScores(data) : null), [data]);
  if (!s || !data || !results) {
    return (
      <div>
        <button onClick={() => navigate('/advisor-dashboard/demo')} className="text-sm text-[#026062] underline">Back</button>
        <p className="mt-4 text-muted-foreground">Demo student not found.</p>
      </div>
    );
  }
  return (
    <div>
      <button onClick={() => navigate('/advisor-dashboard/demo')} className="inline-flex items-center gap-1 text-sm text-[#026062] mb-4 print:hidden" data-html2canvas-ignore="true">
        <ArrowLeft className="w-4 h-4" /> Back to demo dashboard
      </button>
      <div className="px-4 py-3 rounded-md text-sm mb-4 print:hidden" style={{ background: '#F8E9C2', color: '#5C4A1A' }}>
        Demo report for <strong>{s.name}</strong>. This data is illustrative and is not stored.
      </div>
      <ResultsView results={results} studentData={data} onStartOver={() => navigate('/advisor-dashboard/demo')} />
      <AdvisorNotes />
    </div>
  );
}
