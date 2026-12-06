import { CourseId } from '../types/ece433';

export type CourseAcademicYear = 1 | 2 | 3 | 4 | 5;

export interface AcademicYearMeta {
  year: CourseAcademicYear;
  label: string;
  shortLabel: string;
  codePattern: string;
}

export const ACADEMIC_YEARS: AcademicYearMeta[] = [
  { year: 1, label: '1st Year', shortLabel: '1st Yr', codePattern: '1xx' },
  { year: 2, label: '2nd Year', shortLabel: '2nd Yr', codePattern: '2xx' },
  { year: 3, label: '3rd Year', shortLabel: '3rd Yr', codePattern: '3xx' },
  { year: 4, label: '4th Year', shortLabel: '4th Yr', codePattern: '4xx' },
  { year: 5, label: '5th Year', shortLabel: '5th Yr', codePattern: '5xx' },
];

/**
 * Derives the academic year (1st–5th Year) strictly from the leading digit of the
 * course number (e.g. TEC 101 -> 1, ECE 341 -> 3, ECE 471 -> 4).
 */
export function getCourseAcademicYear(courseCode: string): CourseAcademicYear {
  const match = courseCode.match(/\b([1-5])\d{2}\b/);
  if (match) {
    return Number(match[1]) as CourseAcademicYear;
  }
  return 1;
}

export function formatAcademicYearLabel(year: CourseAcademicYear): string {
  const found = ACADEMIC_YEARS.find((y) => y.year === year);
  return found ? found.label : `${year}th Year`;
}

export interface CourseCatalogEntry {
  id: CourseId;
  code: string;
  title: string;
  unitsLabel: string;
  year: CourseAcademicYear;
  yearLabel: string;
  activeButtonClass: string;
}

const RAW_COURSE_CATALOG: Omit<CourseCatalogEntry, 'year' | 'yearLabel'>[] = [
  {
    id: 'tec101',
    code: 'TEC 101',
    title: 'Basic Engineering Mathematics I',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-rose-700 text-white',
  },
  {
    id: 'tec103',
    code: 'TEC 103',
    title: 'Basic Engineering Mathematics II',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-orange-700 text-white',
  },
  {
    id: 'ece341',
    code: 'ECE 341',
    title: 'Electromagnetic Waves',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-teal-700 text-white',
  },
  {
    id: 'ece382',
    code: 'ECE 382',
    title: 'Microprocessor Systems',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-indigo-700 text-white',
  },
  {
    id: 'coe362',
    code: 'COE 362',
    title: 'Data Structures & Algorithms',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-violet-700 text-white',
  },
  {
    id: 'coe363',
    code: 'COE 363',
    title: 'Object-Oriented Programming',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-cyan-700 text-white',
  },
  {
    id: 'ece423',
    code: 'ECE 423',
    title: 'Digital Communication Systems',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-slate-900 dark:bg-sky-600 text-white',
  },
  {
    id: 'ece433',
    code: 'ECE 433',
    title: 'Control System II',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-sky-600 text-white',
  },
  {
    id: 'ece471',
    code: 'ECE 471',
    title: 'Electric Power Systems II',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-emerald-700 text-white',
  },
  {
    id: 'ece481',
    code: 'ECE 481',
    title: 'Microprocessor Interfacing',
    unitsLabel: '3 Units',
    activeButtonClass: 'bg-amber-700 text-white',
  },
];

export const COURSE_CATALOG: CourseCatalogEntry[] = RAW_COURSE_CATALOG.map((c) => {
  const year = getCourseAcademicYear(c.code);
  return {
    ...c,
    year,
    yearLabel: formatAcademicYearLabel(year),
  };
});

export const COURSE_CATALOG_MAP: Record<CourseId, CourseCatalogEntry> = Object.fromEntries(
  COURSE_CATALOG.map((c) => [c.id, c])
) as Record<CourseId, CourseCatalogEntry>;
