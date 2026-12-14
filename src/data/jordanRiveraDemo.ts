import { StudentData } from '@/types/intake';

// Fictional, illustrative intake used by the public sample report and report tests.
export const jordanRiveraDemo: StudentData = {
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
