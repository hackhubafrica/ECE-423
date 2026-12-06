import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Network,
  Search,
  X,
} from 'lucide-react';
import { COURSE_CATALOG_MAP } from '../../data/courseCatalog';
import {
  COURSE_RELATIONS,
  KNOWLEDGE_NODES,
  KNOWLEDGE_NODE_MAP,
} from '../../data/knowledgeGraphData';
import { CourseId } from '../../types/ece433';
import { EngineeringTrack } from '../../types/knowledgeGraph';

interface KnowledgeGraphModalProps {
  isOpen: boolean;
  initialCourse: CourseId;
  initialTopicId?: string;
  onClose: () => void;
  onInspectTopic: (topicId: string) => void;
  onSwitchCourse: (course: CourseId) => void;
  onJumpToCourseTopic: (course: CourseId, topicId: string) => void;
}

interface CourseGraphNodePos {
  id: CourseId;
  x: number;
  y: number;
}

const COURSE_POSITIONS: CourseGraphNodePos[] = [
  // Row 0: 1st Year Core Math Foundation
  { id: 'tec101', x: 185, y: 90 },
  { id: 'tec103', x: 525, y: 90 },
  // Row 1: Hardware & Embedded
  { id: 'ece382', x: 185, y: 205 },
  { id: 'ece481', x: 525, y: 205 },
  // Row 2: Software Core
  { id: 'coe362', x: 185, y: 315 },
  { id: 'coe363', x: 525, y: 315 },
  // Row 3: Waves & Digital Comms
  { id: 'ece341', x: 185, y: 425 },
  { id: 'ece423', x: 525, y: 425 },
  // Row 4: Control & Power Systems
  { id: 'ece433', x: 185, y: 535 },
  { id: 'ece471', x: 525, y: 535 },
];

interface CourseGraphEdge {
  from: CourseId;
  to: CourseId;
  kind: 'prerequisite' | 'related';
  label: string;
}

const COURSE_EDGES: CourseGraphEdge[] = [
  {
    from: 'tec101',
    to: 'tec103',
    kind: 'prerequisite',
    label: 'Direct Prerequisite (Functions, Hyperbolics & Matrices → Calculus II & ODEs)',
  },
  {
    from: 'tec103',
    to: 'ece341',
    kind: 'prerequisite',
    label: 'Complex Phasors, Euler Formula & Wave ODEs → Maxwell Fields',
  },
  {
    from: 'tec103',
    to: 'ece423',
    kind: 'prerequisite',
    label: 'Euler Circular Exponential & Taylor Series → Fourier & Modulation',
  },
  {
    from: 'tec103',
    to: 'ece433',
    kind: 'prerequisite',
    label: 'Constant-Coeff ODEs & Particular Integrals → Control Dynamics',
  },
  {
    from: 'tec103',
    to: 'ece471',
    kind: 'prerequisite',
    label: 'Complex Phasors, Taylor Linearization & ODEs → Grid & Faults',
  },
  {
    from: 'tec101',
    to: 'ece341',
    kind: 'prerequisite',
    label: 'Vectors, Hyperbolics & Eigenvalues → Maxwell Fields',
  },
  {
    from: 'tec101',
    to: 'ece433',
    kind: 'prerequisite',
    label: 'Partial Fractions, Matrices & Eigenvalues → State-Space',
  },
  {
    from: 'tec101',
    to: 'ece471',
    kind: 'prerequisite',
    label: 'Gauss/LU Solvers & Logs → Grid Y_bus & Line Parameters',
  },
  {
    from: 'tec101',
    to: 'coe362',
    kind: 'related',
    label: 'Sets, Matrices & Log Scaling',
  },
  {
    from: 'ece382',
    to: 'ece481',
    kind: 'prerequisite',
    label: 'Direct Prerequisite (Buses, Stack & 74LS138)',
  },
  {
    from: 'coe362',
    to: 'coe363',
    kind: 'prerequisite',
    label: 'Core Pairing (ADTs, Heap & Pointers)',
  },
  {
    from: 'ece341',
    to: 'ece423',
    kind: 'prerequisite',
    label: 'Physical Layer Waves → RF Links',
  },
  {
    from: 'ece341',
    to: 'ece471',
    kind: 'prerequisite',
    label: 'Skin Effect & Fresnel → Surge Lattice',
  },
  {
    from: 'ece433',
    to: 'ece471',
    kind: 'prerequisite',
    label: 'PI/Integral Loops → Grid AGC Droop',
  },
  {
    from: 'ece382',
    to: 'coe362',
    kind: 'related',
    label: 'Stack & Byte Memory Model',
  },
  {
    from: 'ece481',
    to: 'coe363',
    kind: 'related',
    label: 'Interrupts ↔ Event Loops',
  },
  {
    from: 'ece481',
    to: 'ece423',
    kind: 'related',
    label: 'ADC/DAC Quantization & Serial I/O',
  },
  {
    from: 'ece481',
    to: 'ece433',
    kind: 'related',
    label: 'Embedded Actuation & PID',
  },
];

export const KnowledgeGraphModal: React.FC<KnowledgeGraphModalProps> = ({
  isOpen,
  initialCourse,
  initialTopicId,
  onClose,
  onInspectTopic,
  onSwitchCourse,
  onJumpToCourseTopic,
}) => {
  const [selectedCourse, setSelectedCourse] = useState<CourseId>(initialCourse);
  const [trackFilter, setTrackFilter] = useState<'all' | EngineeringTrack>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedCourse(initialCourse);
  }, [initialCourse, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const posMap = useMemo(
    () => Object.fromEntries(COURSE_POSITIONS.map((p) => [p.id, p])) as Record<CourseId, CourseGraphNodePos>,
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return KNOWLEDGE_NODES.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.courseCode.toLowerCase().includes(q) ||
        (n.keyFormula && n.keyFormula.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [searchQuery]);

  if (!isOpen) return null;

  const selectedMeta = COURSE_RELATIONS[selectedCourse];
  const selectedCourseTopics = KNOWLEDGE_NODES.filter(
    (n) => n.course === selectedCourse
  );
  const highlightedTopic = initialTopicId ? KNOWLEDGE_NODE_MAP[initialTopicId] : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Engineering Knowledge Graph"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40"
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-6 py-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-300">
              <Network className="h-4 w-4" />
              <span>Interactive Cross-Course Knowledge Graph</span>
            </div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              How Your 9 Engineering Courses &amp; Concepts Interconnect
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any topic or formula..."
                className="w-56 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close knowledge graph"
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                'all',
                'Math & Physics Core',
                'Hardware & Embedded',
                'Software & CS',
                'Waves & Comms',
                'Control & Power',
              ] as const
            ).map((trk) => (
              <button
                key={trk}
                type="button"
                onClick={() => setTrackFilter(trk)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                  trackFilter === trk
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {trk === 'all' ? 'All 9 Courses' : trk}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 bg-teal-600" />
              <span>Prerequisite → Follow-On</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-slate-400 dark:border-slate-600" />
              <span>Shared Concepts ↔</span>
            </span>
          </div>
        </div>

        {/* Two-Zone Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left SVG Map */}
          <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 flex flex-col justify-between gap-3">
            {searchResults.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                  <span>Matching Topics ({searchResults.length})</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="cursor-pointer text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline"
                  >
                    Back to Map
                  </button>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  {searchResults.map((res) => (
                    <div
                      key={res.id}
                      className="flex items-center justify-between gap-3 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-sky-700 dark:text-sky-300">
                          {res.courseCode} · {res.moduleLabel}
                        </div>
                        <div className="font-bold text-slate-950 dark:text-slate-50">{res.title}</div>
                        {res.keyFormula && (
                          <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            {res.keyFormula}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onInspectTopic(res.id);
                          onClose();
                        }}
                        className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                      >
                        Preview
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 720 605"
                  className="w-full h-auto min-w-[540px]"
                  role="img"
                  aria-label="Course dependency diagram"
                >
                  <defs>
                    <marker
                      id="kg-arrow-prereq"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e" />
                    </marker>
                    <marker
                      id="kg-arrow-dim"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--theme-grid-dot)" />
                    </marker>
                  </defs>

                  {/* Track Column Headers */}
                  <text
                    x="185"
                    y="32"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold"
                  >
                    Foundational / Companion Courses
                  </text>
                  <text
                    x="525"
                    y="32"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold"
                  >
                    Applied &amp; Interfacing Courses
                  </text>

                  {/* Edges */}
                  {COURSE_EDGES.map((edge, idx) => {
                    const p1 = posMap[edge.from];
                    const p2 = posMap[edge.to];
                    const fromMeta = COURSE_RELATIONS[edge.from];
                    const toMeta = COURSE_RELATIONS[edge.to];
                    const touchesSelected =
                      edge.from === selectedCourse || edge.to === selectedCourse;
                    const matchesTrack =
                      trackFilter === 'all' ||
                      fromMeta.track === trackFilter ||
                      toMeta.track === trackFilter;

                    // Offset start/end outside node rectangles (width ~220, height ~64)
                    let x1 = p1.x;
                    let y1 = p1.y;
                    let x2 = p2.x;
                    let y2 = p2.y;
                    let pathD = '';

                    if (p1.y === p2.y) {
                      x1 = p1.x + 112;
                      x2 = p2.x - 116;
                      pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
                    } else if (p1.x === p2.x) {
                      const dir = p2.y > p1.y ? 1 : -1;
                      const sideOffset = p1.x < 350 ? -95 : 95;
                      const curveOffset = p1.x < 350 ? -155 : 155;
                      x1 = p1.x + sideOffset;
                      x2 = p2.x + sideOffset;
                      y1 = p1.y + dir * 32;
                      y2 = p2.y - dir * 34;
                      const ctrlX = p1.x + curveOffset;
                      pathD = `M ${x1} ${y1} Q ${ctrlX} ${(y1 + y2) / 2} ${x2} ${y2}`;
                    } else {
                      x1 = p1.x + 110;
                      x2 = p2.x - 114;
                      if (p1.x > p2.x) {
                        x1 = p1.x - 110;
                        x2 = p2.x + 114;
                      }
                      const mx = (x1 + x2) / 2;
                      pathD = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                    }

                    const active = touchesSelected && matchesTrack;
                    return (
                      <path
                        key={idx}
                        d={pathD}
                        fill="none"
                        stroke={
                          active
                            ? edge.kind === 'prerequisite'
                              ? '#0f766e'
                              : 'var(--theme-muted)'
                            : 'var(--theme-border)'
                        }
                        strokeWidth={active ? (edge.kind === 'prerequisite' ? 2.5 : 1.75) : 1.25}
                        strokeDasharray={edge.kind === 'related' ? '5 4' : undefined}
                        opacity={active ? 1 : 0.45}
                        markerEnd={
                          edge.kind === 'prerequisite'
                            ? active
                              ? 'url(#kg-arrow-prereq)'
                              : 'url(#kg-arrow-dim)'
                            : undefined
                        }
                      />
                    );
                  })}

                  {/* Course Nodes */}
                  {COURSE_POSITIONS.map((pos) => {
                    const meta = COURSE_RELATIONS[pos.id];
                    const isSelected = selectedCourse === pos.id;
                    const matchesTrack =
                      trackFilter === 'all' || meta.track === trackFilter;
                    const isDirectlyConnected = COURSE_EDGES.some(
                      (e) =>
                        (e.from === selectedCourse && e.to === pos.id) ||
                        (e.to === selectedCourse && e.from === pos.id)
                    );
                    const dimmed = !matchesTrack || (!isSelected && !isDirectlyConnected);

                    return (
                      <g
                        key={pos.id}
                        transform={`translate(${pos.x - 110}, ${pos.y - 34})`}
                        onClick={() => setSelectedCourse(pos.id)}
                        className="cursor-pointer"
                        opacity={matchesTrack ? (dimmed ? 0.65 : 1) : 0.25}
                      >
                        <rect
                          width="220"
                          height="68"
                          rx="10"
                          fill="var(--theme-surface)"
                          stroke={isSelected ? meta.accentHex : isDirectlyConnected ? '#0f766e' : 'var(--theme-border)'}
                          strokeWidth={isSelected ? 2.5 : isDirectlyConnected ? 1.75 : 1}
                        />
                        <text
                          x="14"
                          y="22"
                          fill={meta.accentHex}
                          className="text-[11px] font-mono font-bold"
                        >
                          {meta.code} · {COURSE_CATALOG_MAP[pos.id].yearLabel}
                        </text>
                        <text
                          x="14"
                          y="41"
                          fill="var(--theme-text)"
                          className="text-[12.5px] font-bold"
                        >
                          {meta.shortName}
                        </text>
                        <text
                          x="14"
                          y="56"
                          fill="var(--theme-muted)"
                          className="text-[10px]"
                        >
                          {isSelected ? 'Selected Course' : 'Click to inspect links'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            {highlightedTopic && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Focused Concept: </span>
                  <span className="font-bold text-slate-950 dark:text-slate-50">
                    {highlightedTopic.courseCode} · {highlightedTopic.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onInspectTopic(highlightedTopic.id);
                    onClose();
                  }}
                  className="cursor-pointer font-semibold text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap"
                >
                  Open Preview
                </button>
              </div>
            )}
          </div>

          {/* Right Inspector Panel */}
          <div className="lg:col-span-5 p-6 space-y-5 bg-white dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className={`text-xs font-bold ${selectedMeta.accentBadgeClass}`}>
                  {selectedMeta.code} · {COURSE_CATALOG_MAP[selectedCourse].yearLabel} · {selectedMeta.track}
                </div>
                <h3 className="mt-0.5 text-lg font-bold text-slate-950 dark:text-slate-50">
                  {selectedMeta.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSwitchCourse(selectedCourse);
                  onClose();
                }}
                className={`cursor-pointer inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${selectedMeta.accentButtonClass}`}
              >
                <span>Open Course</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Connected Bridges */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                <Compass className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" />
                <span>Direct Course Connections</span>
              </div>
              {[...selectedMeta.upstream, ...selectedMeta.downstream, ...selectedMeta.sibling]
                .length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No linked courses.</p>
              ) : (
                <div className="space-y-2">
                  {[
                    ...selectedMeta.upstream,
                    ...selectedMeta.downstream,
                    ...selectedMeta.sibling,
                  ].map((b) => {
                    const target = COURSE_RELATIONS[b.course];
                    return (
                      <div
                        key={`${b.relationType}-${b.course}`}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-950 dark:text-slate-50">{b.badgeLabel}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedCourse(b.course)}
                            className="cursor-pointer font-semibold text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap"
                          >
                            Focus {target.code}
                          </button>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{b.bridgeSummary}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Clickable Topics in Selected Course */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                <BookOpen className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300" />
                <span>
                  Topics in {selectedMeta.code} ({selectedCourseTopics.length})
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
                {selectedCourseTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onInspectTopic(topic.id);
                        onClose();
                      }}
                      className="cursor-pointer text-left font-semibold text-sky-800 dark:text-sky-300 hover:text-sky-950 dark:hover:text-sky-100 underline decoration-dotted underline-offset-4"
                    >
                      {topic.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToCourseTopic(selectedCourse, topic.id);
                        onClose();
                      }}
                      className="cursor-pointer text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
                    >
                      Jump →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
