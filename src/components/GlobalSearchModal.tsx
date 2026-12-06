import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Search,
  Sliders,
  X,
} from 'lucide-react';
import { COURSE_CATALOG_MAP } from '../data/courseCatalog';
import {
  COURSE_SEARCH_META,
  getGlobalSearchItems,
  GlobalSearchCategory,
  GlobalSearchItem,
  searchGlobalCatalog,
} from '../data/globalSearchData';
import { CourseId } from '../types/ece433';

interface GlobalSearchModalProps {
  isOpen: boolean;
  activeCourse: CourseId;
  onClose: () => void;
  onSelectResult: (item: GlobalSearchItem) => void;
}

const CATEGORY_LABELS: Record<GlobalSearchCategory, string> = {
  topic: 'Syllabus Topic',
  lab: 'Interactive Lab',
  solver: 'Step-by-Step Solver',
};

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  activeCourse,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlobalSearchCategory>('all');
  const [courseScope, setCourseScope] = useState<'all' | 'current'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const totalCounts = useMemo(() => {
    const all = getGlobalSearchItems();
    return {
      all: all.length,
      topic: all.filter((i) => i.category === 'topic').length,
      lab: all.filter((i) => i.category === 'lab').length,
      solver: all.filter((i) => i.category === 'solver').length,
    };
  }, []);

  const results = useMemo(
    () =>
      searchGlobalCatalog(query, {
        category,
        courseFilter: courseScope === 'current' ? activeCourse : 'all',
        activeCourse,
      }),
    [query, category, courseScope, activeCourse]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category, courseScope]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 15);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-search-idx="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectResult(results[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, onClose, onSelectResult]);

  if (!isOpen) return null;

  const currentCourseMeta = COURSE_SEARCH_META[activeCourse];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Course Search"
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-16"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
        aria-hidden="true"
      />

      {/* Search Palette Panel */}
      <div className="relative z-10 flex max-h-[82vh] w-full max-w-[780px] flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
          <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syllabus topics, labs, simulators, or solvers across all 9 courses..."
            className="w-full bg-transparent text-sm text-slate-950 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="cursor-pointer rounded-md p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 shrink-0"
          >
            Esc
          </button>
        </div>

        {/* Category & Course Scope Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: `All (${totalCounts.all})` },
                { id: 'topic', label: `Topics (${totalCounts.topic})` },
                { id: 'lab', label: `Labs (${totalCounts.lab})` },
                { id: 'solver', label: `Solvers (${totalCounts.solver})` },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setCourseScope('all')}
              className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                courseScope === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
              }`}
            >
              All 9 Courses
            </button>
            <button
              type="button"
              onClick={() => setCourseScope('current')}
              className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                courseScope === 'current'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
              }`}
            >
              {currentCourseMeta.code} Only
            </button>
          </div>
        </div>

        {/* Search Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {results.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No matching topics, labs, or solvers found
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try keywords like &ldquo;Partial Fractions&rdquo;, &ldquo;Eigenvalues&rdquo;, &ldquo;Nyquist&rdquo;, &ldquo;PID&rdquo;, &ldquo;WLS&rdquo;, &ldquo;74LS138&rdquo;, or &ldquo;Skin Depth&rdquo;.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const courseMeta = COURSE_SEARCH_META[item.course];
              const Icon =
                item.category === 'topic'
                  ? BookOpen
                  : item.category === 'lab'
                  ? Sliders
                  : Calculator;

              return (
                <button
                  key={item.id}
                  type="button"
                  data-search-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectResult(item);
                    onClose();
                  }}
                  className={`cursor-pointer w-full px-4 py-3 text-left transition-colors flex items-start justify-between gap-4 ${
                    isSelected
                      ? 'bg-sky-50/80 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`mt-0.5 rounded-lg border p-2 shrink-0 ${
                        isSelected
                          ? 'border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className={courseMeta.accentClass}>{item.courseCode}</span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {COURSE_CATALOG_MAP[item.course].yearLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                        {item.course === activeCourse && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="text-sky-600 dark:text-sky-400">Current Course</span>
                          </>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-slate-950 dark:text-slate-50 truncate">
                        {item.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                        {item.subtitle}
                      </p>
                      {item.formula && (
                        <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate pt-0.5">
                          {item.formula}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    <span>Jump</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span aria-hidden="true">·</span>
            <span>Enter Open &amp; Highlight</span>
            <span aria-hidden="true">·</span>
            <span>Esc Close</span>
          </div>
          <span className="tabular-nums">
            Showing {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  );
};
