import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Maximize2,
  Search,
  Sliders,
  X,
} from 'lucide-react';
import {
  MPU_ESSAY_PROMPTS,
  MPU_MILESTONES,
  MPU_PRINCIPLES,
} from '../../data/mpuTheoryData';
import {
  MPU_MODULE_META,
  Z80_ISA_REFERENCE,
  Z80IsaEntry,
} from '../../data/mpuSyllabusData';
import {
  MpuCourseCode,
  MpuFailedAttempt,
  MpuLabType,
} from '../../types/microprocessor';
import { Z80InstructionModal } from './Z80InstructionModal';

interface MpuTheoryViewProps {
  course: MpuCourseCode;
  initialSubTab?: 'principles' | 'isa' | 'timeline' | 'essays';
  masteredEssays: string[];
  onToggleMasteredEssay: (id: string) => void;
  onRecordEssayFailure: (
    failure: Omit<MpuFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  onOpenLab: (lab: MpuLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
}

export const MpuTheoryView: React.FC<MpuTheoryViewProps> = ({
  course,
  initialSubTab = 'principles',
  masteredEssays,
  onToggleMasteredEssay,
  onRecordEssayFailure,
  onOpenLab,
  onOpenCalculator,
}) => {
  const is382 = course === 'ece382';
  const accentText = is382 ? 'text-indigo-700 dark:text-indigo-300' : 'text-amber-700 dark:text-amber-300';

  const [subTab, setSubTab] = useState<'principles' | 'isa' | 'timeline' | 'essays'>(
    initialSubTab
  );
  const [isaQuery, setIsaQuery] = useState('');
  const [isaCat, setIsaCat] = useState<string>('ALL');
  const [isaFlagFilter, setIsaFlagFilter] = useState<'all' | 'affects' | 'none' | 'stepper'>('all');
  const [selectedIsa, setSelectedIsa] = useState<Z80IsaEntry>(Z80_ISA_REFERENCE[0]);
  const [modalIsa, setModalIsa] = useState<Z80IsaEntry | null>(null);
  const [copiedExample, setCopiedExample] = useState(false);
  const [expandedEssays, setExpandedEssays] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const principles = useMemo(
    () => MPU_PRINCIPLES.filter((p) => p.course === course),
    [course]
  );
  const essays = useMemo(
    () => MPU_ESSAY_PROMPTS.filter((e) => e.course === course),
    [course]
  );
  const milestones = MPU_MILESTONES;

  const filteredIsa = useMemo(() => {
    const raw = isaQuery.trim().toLowerCase();
    const tokens = raw.split(/\s+/).filter(Boolean);

    const normalizeHexToken = (t: string) =>
      t.replace(/^0x/i, '').replace(/^([0-9a-f]{2,4})h$/i, '$1');

    return Z80_ISA_REFERENCE.filter((row) => {
      if (isaCat !== 'ALL' && row.category !== isaCat) return false;
      if (isaFlagFilter === 'affects' && row.flags.startsWith('None')) return false;
      if (isaFlagFilter === 'none' && !row.flags.startsWith('None')) return false;
      if (isaFlagFilter === 'stepper' && !row.stepperSupported) return false;
      if (tokens.length === 0) return true;

      const opcodeLower = row.opcode.toLowerCase();
      const opcodeNorm = opcodeLower.replace(/([0-9a-f]{2})h\b/g, '$1');
      const opcodeVariantsCompact = opcodeNorm
        .split('/')
        .map((part) => part.replace(/[^0-9a-f]/g, ''));

      const searchableText = [
        row.mnemonic,
        row.opcode,
        opcodeNorm,
        row.example,
        row.flags,
        row.summary,
        row.category,
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((token) => {
        const hexToken = normalizeHexToken(token);
        const compactToken = hexToken.replace(/[^0-9a-f]/g, '');
        return (
          searchableText.includes(token) ||
          (hexToken.length >= 2 && opcodeNorm.includes(hexToken)) ||
          (compactToken.length >= 2 &&
            opcodeVariantsCompact.some((variant) => variant.includes(compactToken)))
        );
      });
    });
  }, [isaQuery, isaCat, isaFlagFilter]);

  const activeIsa = useMemo(() => {
    if (filteredIsa.length === 0) return null;
    return (
      filteredIsa.find((row) => row.mnemonic === selectedIsa.mnemonic) ??
      filteredIsa[0]
    );
  }, [filteredIsa, selectedIsa]);

  const resetIsaFilters = () => {
    setIsaQuery('');
    setIsaCat('ALL');
    setIsaFlagFilter('all');
  };

  const openInstructionModal = (entry: Z80IsaEntry) => {
    setSelectedIsa(entry);
    setModalIsa(entry);
  };

  const modalIndex = useMemo(() => {
    if (!modalIsa) return -1;
    const idx = filteredIsa.findIndex((item) => item.mnemonic === modalIsa.mnemonic);
    if (idx !== -1) return idx;
    return Z80_ISA_REFERENCE.findIndex((item) => item.mnemonic === modalIsa.mnemonic);
  }, [filteredIsa, modalIsa]);

  const modalPool = useMemo(() => {
    if (!modalIsa) return filteredIsa;
    return filteredIsa.some((item) => item.mnemonic === modalIsa.mnemonic)
      ? filteredIsa
      : Z80_ISA_REFERENCE;
  }, [filteredIsa, modalIsa]);

  const handleCopyExample = (text: string) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedExample(true);
      window.setTimeout(() => setCopiedExample(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50">
            {is382
              ? 'ECE 382 Theory, Z80 Instruction Set & Architecture History'
              : 'ECE 481 Interfacing Theory, Z80 Instruction Set & Past Paper Essays'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {is382
              ? 'Physical bus mechanics, instruction vs data word flow, searchable Z80 Instruction Set reference, and written exam models.'
              : 'Full written model answers for CAT II Q2/Q4 and Final Exam Q1(a–b), Q3, Q4, Q5, Q6, Q7 plus Z80 opcode timing.'}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
          {[
            { id: 'principles', label: `Principles (${principles.length})` },
            { id: 'isa', label: `Instruction Set (${Z80_ISA_REFERENCE.length})` },
            { id: 'timeline', label: 'Architecture History' },
            { id: 'essays', label: `Past Paper Essays (${essays.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setSubTab(tab.id as 'principles' | 'isa' | 'timeline' | 'essays')
              }
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Principles */}
      {subTab === 'principles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {principles.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3.5"
            >
              <div className={`text-xs font-semibold ${accentText}`}>
                {MPU_MODULE_META[p.module].title}
              </div>
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{p.title}</h2>
              <div className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <p>
                  <strong className="text-slate-950 dark:text-slate-50">Plain-English Intuition:</strong>{' '}
                  {p.plainEnglishIntuition}
                </p>
                <p>
                  <strong className="text-slate-950 dark:text-slate-50">Hardware Mechanism:</strong>{' '}
                  {p.physicalMechanism}
                </p>
                <p>
                  <strong className="text-slate-950 dark:text-slate-50">Exam Importance:</strong> {p.whyItMatters}
                </p>
                <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 p-2.5 text-amber-950 dark:text-amber-100">
                  <strong>Common Misconception:</strong> {p.commonMisconception}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-slate-500 dark:text-slate-400">{p.pioneerHighlight}</span>
                <div className="flex gap-2">
                  {p.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(p.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span>Open Lab</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                  {p.recommendedCalc && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(p.recommendedCalc)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span>Solver</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Searchable Z80 Instruction Set Reference */}
      {subTab === 'isa' && (
        <div className="space-y-5">
          {/* Real-Time Mnemonic & Opcode Search Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[260px]">
                <label htmlFor="z80-isa-search" className="sr-only">
                  Search Z80 mnemonics and opcodes
                </label>
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="z80-isa-search"
                  type="text"
                  role="searchbox"
                  aria-label="Search Z80 mnemonics and opcodes"
                  value={isaQuery}
                  onChange={(e) => setIsaQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && isaQuery) {
                      setIsaQuery('');
                    }
                  }}
                  placeholder="Search Z80 mnemonics or hex opcodes in real time (e.g. LD, PUSH, DJNZ, C3H, F7, ED B0)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 pl-10 pr-9 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
                {isaQuery && (
                  <button
                    type="button"
                    aria-label="Clear instruction search"
                    onClick={() => setIsaQuery('')}
                    className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Flags' },
                  { id: 'affects', label: 'Updates Flags' },
                  { id: 'none', label: 'No Flags Affected' },
                  { id: 'stepper', label: 'In Stepper Lab' },
                ].map((ff) => (
                  <button
                    key={ff.id}
                    type="button"
                    onClick={() =>
                      setIsaFlagFilter(ff.id as 'all' | 'affects' | 'none' | 'stepper')
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
                      isaFlagFilter === ff.id
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {ff.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
              {[
                'ALL',
                'Load & Exchange',
                'Arithmetic & Logic',
                'Bit & Shift',
                'Branch & Stack',
                'I/O & Control',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIsaCat(cat)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold ${
                    isaCat === cat
                      ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <span className="ml-auto font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Showing {filteredIsa.length} of {Z80_ISA_REFERENCE.length}
              </span>
            </div>
          </div>

          {/* Instruction Inspector & Lab Bridge */}
          {activeIsa && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div>
                  <div className={`text-xs font-semibold ${accentText}`}>
                    Selected Instruction Inspector · {activeIsa.category}
                  </div>
                  <h2 className="font-mono text-lg font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                    {activeIsa.mnemonic}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{activeIsa.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openInstructionModal(activeIsa)}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
                    <span>Open Modal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyExample(activeIsa.example)}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {copiedExample ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span className="font-mono">
                      {copiedExample ? 'Copied!' : activeIsa.example}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLab(MpuLabType.Z80_STEPPER)}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 whitespace-nowrap"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Test in Z80 Stepper Lab</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs font-mono tabular-nums">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Hex Opcode</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{activeIsa.opcode}</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Length</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{activeIsa.bytes} B</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">M-Cycles</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{activeIsa.mCycles}</div>
                </div>
                <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/35 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-indigo-900 dark:text-indigo-200">T-States</div>
                  <div className="font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">{activeIsa.tStates}</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Time @ 1 MHz / 4 MHz</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                    {activeIsa.baseTStates.toFixed(0)} µs / {(activeIsa.baseTStates * 0.25).toFixed(2)} µs
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Stepper Lab</div>
                  <div
                    className={`font-sans font-bold mt-0.5 ${
                      activeIsa.stepperSupported ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {activeIsa.stepperSupported ? 'Supported' : 'Reference Only'}
                  </div>
                </div>
              </div>

              {/* 6-Bit Status Register Flag Effects Matrix */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <span className="font-sans font-semibold text-slate-700 dark:text-slate-300 mr-1">
                    Status Register (F):
                  </span>
                  {(
                    [
                      { key: 's', label: 'S (Sign)' },
                      { key: 'z', label: 'Z (Zero)' },
                      { key: 'h', label: 'H (Half-Carry)' },
                      { key: 'pv', label: 'P/V (Par/Ovf)' },
                      { key: 'n', label: 'N (Sub)' },
                      { key: 'c', label: 'C (Carry)' },
                    ] as const
                  ).map((fl) => {
                    const val = activeIsa.flagEffects[fl.key];
                    const active = val !== '–';
                    return (
                      <span
                        key={fl.key}
                        className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                          active
                            ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {fl.label}: <strong>{val}</strong>
                      </span>
                    );
                  })}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold">•</span> computed ·{' '}
                  <span className="font-mono font-semibold">0/1</span> forced ·{' '}
                  <span className="font-mono font-semibold">–</span> unaffected
                </span>
              </div>
            </div>
          )}

          {/* Filtered Instruction Set Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            {filteredIsa.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  No Z80 instructions match &ldquo;{isaQuery.trim() || isaCat}&rdquo;
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try searching by mnemonic (e.g. LD, DJNZ, CALL) or hex opcode (e.g. C3, F7H, ED B0).
                </p>
                <button
                  type="button"
                  onClick={resetIsaFilters}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset Search &amp; Filters</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-4 font-semibold">Mnemonic</th>
                      <th className="py-2.5 pr-4 font-semibold">Opcode</th>
                      <th className="py-2.5 pr-4 font-semibold">Bytes / M-Cycles</th>
                      <th className="py-2.5 pr-4 font-semibold">T-States</th>
                      <th className="py-2.5 pr-4 font-semibold">Flags (S Z H P/V N C)</th>
                      <th className="py-2.5 pr-3 font-semibold">Operation (Click any row for full modal)</th>
                      <th className="py-2.5 text-right font-semibold">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredIsa.map((row) => {
                      const isSelected = activeIsa?.mnemonic === row.mnemonic;
                      return (
                        <tr
                          key={row.mnemonic}
                          tabIndex={0}
                          role="button"
                          aria-label={`Inspect ${row.mnemonic} details`}
                          onClick={() => openInstructionModal(row)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openInstructionModal(row);
                            }
                          }}
                          className={`group cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-[-2px] ${
                            isSelected ? 'bg-indigo-50/80 dark:bg-indigo-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <td className="py-2.5 pr-4 font-mono font-bold text-slate-950 dark:text-slate-50 whitespace-nowrap">
                            {row.mnemonic}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {row.opcode}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap tabular-nums">
                            {row.bytes}B · {row.mCycles}
                          </td>
                          <td className="py-2.5 pr-4 font-mono font-semibold text-indigo-800 dark:text-indigo-300 whitespace-nowrap tabular-nums">
                            {row.tStates}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-[11px] text-amber-800 dark:text-amber-300 whitespace-nowrap">
                            {row.flags}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">{row.summary}</td>
                          <td className="py-2.5 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 opacity-80 group-hover:opacity-100">
                              <span>Details</span>
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Architecture History Timeline */}
      {subTab === 'timeline' && (
        <div className="space-y-4">
          {milestones.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className={`font-bold ${accentText}`}>{m.year}</span>
                  <span>·</span>
                  <span>{m.era}</span>
                  <span>·</span>
                  <span>{m.affiliation}</span>
                </div>
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">{m.breakthrough}</h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                  <strong>{m.pioneer}:</strong> {m.storyAndContext}
                </p>
                <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">{m.courseConnection}</div>
              </div>
              {m.recommendedLab && (
                <button
                  type="button"
                  onClick={() => onOpenLab(m.recommendedLab!)}
                  className="cursor-pointer shrink-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Explore in Lab →
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Past Paper & CAT II Model Essays */}
      {subTab === 'essays' && (
        <div className="space-y-4">
          {essays.map((essay) => {
            const mastered = masteredEssays.includes(essay.id);
            const open = Boolean(expandedEssays[essay.id]);
            return (
              <div
                key={essay.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold ${accentText}`}>{essay.catRelevance}</span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span className="text-slate-600 dark:text-slate-400">{essay.marksGuide}</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{essay.title}</h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{essay.question}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleMasteredEssay(essay.id)}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        mastered
                          ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {mastered ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                      )}
                      <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onRecordEssayFailure({
                          id: essay.id,
                          title: essay.title,
                          module: essay.module,
                          source: 'essay',
                          recommendedLab: essay.recommendedLab,
                          lastReason: 'Flagged written theory derivation for review',
                        })
                      }
                      className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Flag Weak</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedEssays((prev) => ({ ...prev, [essay.id]: !prev[essay.id] }))
                    }
                    className={`cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold ${accentText}`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{open ? 'Hide Model Answer & Key Points' : 'Reveal Model Answer & Key Points'}</span>
                  </button>

                  {essay.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(essay.recommendedLab!)}
                      className="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    >
                      Launch Companion Lab →
                    </button>
                  )}
                </div>

                {open && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">Marking Key Points</div>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                        {essay.keyPoints.map((kp) => (
                          <li key={kp}>{kp}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                      <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">Full Exam Model Answer</div>
                      <p className="whitespace-pre-line leading-relaxed text-slate-800 dark:text-slate-200">
                        {essay.modelAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalIsa && (
        <Z80InstructionModal
          entry={modalIsa}
          onClose={() => setModalIsa(null)}
          onOpenStepperLab={() => {
            setModalIsa(null);
            onOpenLab(MpuLabType.Z80_STEPPER);
          }}
          currentIndex={modalIndex >= 0 ? modalIndex : undefined}
          totalCount={modalPool.length}
          onPrev={
            modalPool.length > 1
              ? () => {
                  const prevIdx = (modalIndex - 1 + modalPool.length) % modalPool.length;
                  const target = modalPool[prevIdx];
                  setSelectedIsa(target);
                  setModalIsa(target);
                }
              : undefined
          }
          onNext={
            modalPool.length > 1
              ? () => {
                  const nextIdx = (modalIndex + 1) % modalPool.length;
                  const target = modalPool[nextIdx];
                  setSelectedIsa(target);
                  setModalIsa(target);
                }
              : undefined
          }
        />
      )}
    </div>
  );
};
