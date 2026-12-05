import React from 'react';
import { WorkspaceTab } from '../types/ece423';
import { CourseId } from '../types/ece433';

interface TopNavProps {
  course?: CourseId;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onStartCatQuiz: () => void;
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

export const TopNav: React.FC<TopNavProps> = ({
  course = 'ece423',
  activeTab,
  onSelectTab,
  onStartCatQuiz,
}) => {
  const navItems =
    course === 'ece341'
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
  const wordmark =
    course === 'ece341'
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

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-6 py-3.5">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab(WorkspaceTab.SPRINT)}
          className="cursor-pointer text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
        >
          {wordmark}
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary workspace navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-600"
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
                    ? 'border-sky-600 text-slate-950 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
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
        className="flex md:hidden items-center justify-between border-t border-slate-100 px-4 py-2 text-xs font-medium text-slate-600 overflow-x-auto gap-4"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`cursor-pointer py-1 whitespace-nowrap shrink-0 ${
                isActive ? 'text-sky-700 font-semibold underline underline-offset-4' : 'text-slate-600'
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
