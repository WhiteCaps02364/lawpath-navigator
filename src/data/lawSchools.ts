import { LawSchool } from '@/types/intake';
import { abaAdmissions } from '@/data/abaAdmissions';

type AdmissionsValues = Pick<LawSchool, 'gpa25' | 'gpa50' | 'gpa75' | 'lsat25' | 'lsat50' | 'lsat75'>;

function fromAba(abaName: string): AdmissionsValues {
  const a = abaAdmissions.schools.find(school => school.abaName === abaName);
  if (!a) throw new Error(`No ABA 509 admissions data found for ${abaName}`);
  return { gpa25: a.gpa25, gpa50: a.gpa50, gpa75: a.gpa75, lsat25: a.lsat25, lsat50: a.lsat50, lsat75: a.lsat75 };
}

export const lawSchools: LawSchool[] = [
  {
    id: 'yale', name: 'Yale Law School',
    ...fromAba('Yale University'),
    employmentRateTotal: 97.2, employmentRateFTJD: 89.1,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'stanford', name: 'Stanford Law School',
    ...fromAba('Stanford University'),
    employmentRateTotal: 96.8, employmentRateFTJD: 88.5,
    primaryPlacementRegion: 'California', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'harvard', name: 'Harvard Law School',
    ...fromAba('Harvard University'),
    employmentRateTotal: 97.5, employmentRateFTJD: 90.2,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'columbia', name: 'Columbia Law School',
    ...fromAba('Columbia University'),
    employmentRateTotal: 96.1, employmentRateFTJD: 87.3,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'chicago', name: 'University of Chicago Law School',
    ...fromAba('Chicago, The University of'),
    employmentRateTotal: 95.8, employmentRateFTJD: 86.9,
    primaryPlacementRegion: 'Midwest', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'nyu', name: 'New York University School of Law',
    ...fromAba('New York University'),
    employmentRateTotal: 95.5, employmentRateFTJD: 85.7,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'penn', name: 'University of Pennsylvania Carey Law School',
    ...fromAba('Pennsylvania, University of'),
    employmentRateTotal: 94.7, employmentRateFTJD: 84.2,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'virginia', name: 'University of Virginia School of Law',
    ...fromAba('Virginia, University of'),
    employmentRateTotal: 94.3, employmentRateFTJD: 83.8,
    primaryPlacementRegion: 'Southeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'michigan', name: 'University of Michigan Law School',
    ...fromAba('Michigan, University of'),
    employmentRateTotal: 93.8, employmentRateFTJD: 82.1,
    primaryPlacementRegion: 'Midwest', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'duke', name: 'Duke University School of Law',
    ...fromAba('Duke University'),
    employmentRateTotal: 94.1, employmentRateFTJD: 83.5,
    primaryPlacementRegion: 'Southeast', regionalPortability: 'National', acceptsJDNext: false,
  },
  {
    id: 'georgetown', name: 'Georgetown University Law Center',
    ...fromAba('Georgetown University'),
    employmentRateTotal: 91.2, employmentRateFTJD: 78.4,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'National', acceptsJDNext: true,
  },
  {
    id: 'texas', name: 'University of Texas School of Law',
    ...fromAba('Texas, University of'),
    employmentRateTotal: 92.5, employmentRateFTJD: 80.1,
    primaryPlacementRegion: 'Texas', regionalPortability: 'Regional', acceptsJDNext: false,
  },
  {
    id: 'ucla', name: 'UCLA School of Law',
    ...fromAba('California-Los Angeles, University of'),
    employmentRateTotal: 91.8, employmentRateFTJD: 79.6,
    primaryPlacementRegion: 'California', regionalPortability: 'Regional', acceptsJDNext: false,
  },
  {
    id: 'vanderbilt', name: 'Vanderbilt University Law School',
    ...fromAba('Vanderbilt University'),
    employmentRateTotal: 91.5, employmentRateFTJD: 79.3,
    primaryPlacementRegion: 'Southeast', regionalPortability: 'Regional', acceptsJDNext: true,
  },
  {
    id: 'washu', name: 'Washington University School of Law',
    ...fromAba('Washington University (St. Louis)'),
    employmentRateTotal: 90.2, employmentRateFTJD: 76.8,
    primaryPlacementRegion: 'Midwest', regionalPortability: 'Regional', acceptsJDNext: false,
  },
  {
    id: 'bu', name: 'Boston University School of Law',
    ...fromAba('Boston University'),
    employmentRateTotal: 88.7, employmentRateFTJD: 74.2,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'Regional', acceptsJDNext: false,
  },
  {
    id: 'gwu', name: 'George Washington University Law School',
    ...fromAba('George Washington University, The'),
    employmentRateTotal: 86.5, employmentRateFTJD: 71.3,
    primaryPlacementRegion: 'Northeast', regionalPortability: 'Regional', acceptsJDNext: true,
  },
  {
    id: 'asu', name: 'Arizona State University Sandra Day O\'Connor College of Law',
    ...fromAba('Arizona State University'),
    employmentRateTotal: 83.2, employmentRateFTJD: 67.1,
    primaryPlacementRegion: 'California', regionalPortability: 'Primarily Local', acceptsJDNext: true,
  },
  {
    id: 'smu', name: 'SMU Dedman School of Law',
    ...fromAba('Southern Methodist University'),
    employmentRateTotal: 82.1, employmentRateFTJD: 65.8,
    primaryPlacementRegion: 'Texas', regionalPortability: 'Primarily Local', acceptsJDNext: true,
  },
  {
    id: 'ufl', name: 'University of Florida Levin College of Law',
    ...fromAba('Florida, University of'),
    employmentRateTotal: 85.4, employmentRateFTJD: 70.2,
    primaryPlacementRegion: 'Southeast', regionalPortability: 'Primarily Local', acceptsJDNext: false,
  },
  {
    id: 'unm', name: 'University of New Mexico School of Law',
    ...fromAba('New Mexico, The University of'),
    employmentRateTotal: 81.0, employmentRateFTJD: 74.0,
    primaryPlacementRegion: 'Southwest', regionalPortability: 'Primarily Local', acceptsJDNext: false,
  },
];

export const sampleInstitutions = [
  'Harvard University', 'Stanford University', 'MIT', 'Yale University',
  'Princeton University', 'Columbia University', 'University of Chicago',
  'Duke University', 'University of Pennsylvania', 'Northwestern University',
  'UCLA', 'UC Berkeley', 'University of Michigan', 'NYU',
  'University of Virginia', 'University of Texas at Austin', 'Georgetown University',
  'University of Florida', 'Ohio State University', 'Penn State University',
  'University of Wisconsin', 'University of Washington', 'Boston University',
  'Arizona State University', 'SMU', 'Vanderbilt University',
  'George Washington University', 'Emory University', 'USC',
  'University of North Carolina', 'Other',
];
