import React from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import { COURSE_CATALOG_MAP } from '../data/courseCatalog';
import { WorkspaceTab } from '../types/ece423';
import { CourseId } from '../types/ece433';

export type AppTheme = 'light' | 'dark';

interface TopNavProps {
  course?: CourseId;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onStartCatQuiz: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS_423: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & History' },
  { id: WorkspaceTab.LABS, label: 'Signal Labs' },
  { id: WorkspaceTab.BENCH, label: 'Practical Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Formulas' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_433: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Op-Amps' },
  { id: WorkspaceTab.LABS, label: 'Control Labs' },
  { id: WorkspaceTab.BENCH, label: 'Control Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Matrices' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_471: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Lines' },
  { id: WorkspaceTab.LABS, label: 'Power Labs' },
  { id: WorkspaceTab.BENCH, label: 'Power Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Per-Unit' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_382: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & ISA' },
  { id: WorkspaceTab.LABS, label: 'MPU Labs' },
  { id: WorkspaceTab.BENCH, label: 'Z80 Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Timing' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_481: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Papers' },
  { id: WorkspaceTab.LABS, label: 'Interfacing Labs' },
  { id: WorkspaceTab.BENCH, label: 'Hardware Bench' },
  { id: WorkspaceTab.SOLVER, label: 'CAT II & Exam Solver' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_362: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Java/C++' },
  { id: WorkspaceTab.LABS, label: 'DSA Labs' },
  { id: WorkspaceTab.BENCH, label: 'Storage Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Examples' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_363: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Languages' },
  { id: WorkspaceTab.LABS, label: 'OOP Labs' },
  { id: WorkspaceTab.BENCH, label: 'Tri-Lang Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solver & Examples' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_341: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Proofs' },
  { id: WorkspaceTab.LABS, label: 'EM Wave Labs' },
  { id: WorkspaceTab.BENCH, label: 'Equations Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solvers & Examples' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_101: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Proofs' },
  { id: WorkspaceTab.LABS, label: 'Math Labs' },
  { id: WorkspaceTab.BENCH, label: 'Formula Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solvers & Examples' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

const NAV_ITEMS_103: { id: WorkspaceTab; label: string }[] = [
  { id: WorkspaceTab.SPRINT, label: 'Study Sprint' },
  { id: WorkspaceTab.THEORY, label: 'Theory & Proofs' },
  { id: WorkspaceTab.LABS, label: 'Math II Labs' },
  { id: WorkspaceTab.BENCH, label: 'Formula Bench' },
  { id: WorkspaceTab.SOLVER, label: 'Solvers & Examples' },
  { id: WorkspaceTab.QUIZ, label: 'Timed Quiz' },
];

export const TopNav: React.FC<TopNavProps> = ({
  course = 'ece423',
  activeTab,
  onSelectTab,
  onStartCatQuiz,
  theme,
  onToggleTheme,
  onOpenSearch,
}) => {
  const baseNavItems =
    course === 'tec103'
      ? NAV_ITEMS_103
      : course === 'tec101'
      ? NAV_ITEMS_101
      : course === 'ece341'
      ? NAV_ITEMS_341
      : course === 'coe363'
      ? NAV_ITEMS_363
      : course === 'coe362'
      ? NAV_ITEMS_362
      : course === 'ece382'
      ? NAV_ITEMS_382
      : course === 'ece481'
      ? NAV_ITEMS_481
      : course === 'ece471'
      ? NAV_ITEMS_471
      : course === 'ece433'
      ? NAV_ITEMS_433
      : NAV_ITEMS_423;
  const navItems: { id: WorkspaceTab; label: string }[] = [
    ...baseNavItems,
    { id: WorkspaceTab.NOTES, label: 'Notes' },
  ];
  const wordmark =
    course === 'tec103'
      ? 'TEC 103 Lab'
      : course === 'tec101'
      ? 'TEC 101 Lab'
      : course === 'ece341'
      ? 'ECE 341 Lab'
      : course === 'coe363'
      ? 'COE 363 Lab'
      : course === 'coe362'
      ? 'COE 362 Lab'
      : course === 'ece382'
      ? 'ECE 382 Lab'
      : course === 'ece481'
      ? 'ECE 481 Lab'
      : course === 'ece471'
      ? 'ECE 471 Lab'
      : course === 'ece433'
      ? 'ECE 433 Lab'
      : 'ECE 423 Lab';
  const yearLabel = COURSE_CATALOG_MAP[course].yearLabel;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-6 py-3.5">
        {/* Zone 1: Single-element wordmark + academic year */}
        <div className="flex items-baseline gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab(WorkspaceTab.SPRINT)}
            className="cursor-pointer text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
          >
            {wordmark}
          </button>
          <span className="hidden lg:inline text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
            · {yearLabel}
          </span>
        </div>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary workspace navigation"
          className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-[var(--text-muted)]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`cursor-pointer py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'border-sky-600 dark:border-sky-400 text-[var(--text-primary)] font-semibold'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Global search, theme toggle & primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search syllabus topics, labs, and solvers across all courses"
            title="Global Search (Ctrl+K / ⌘K)"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden xl:inline rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onStartCatQuiz}
            className="cursor-pointer rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Start CAT Quiz
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile workspace navigation"
        className="flex md:hidden items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-muted)] overflow-x-auto gap-4"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`cursor-pointer py-1 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-sky-700 dark:text-sky-400 font-semibold underline underline-offset-4'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
