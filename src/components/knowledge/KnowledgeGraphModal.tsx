import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Network,
  Search,
  X,
} from 'lucide-react';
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
  // Row 1: Hardware & Embedded + Software & CS
  { id: 'ece382', x: 185, y: 105 },
  { id: 'ece481', x: 525, y: 105 },
  // Row 2: Software Core
  { id: 'coe362', x: 185, y: 225 },
  { id: 'coe363', x: 525, y: 225 },
  // Row 3: Waves & Digital Comms
  { id: 'ece341', x: 185, y: 345 },
  { id: 'ece423', x: 525, y: 345 },
  // Row 4: Control & Power Systems
  { id: 'ece433', x: 185, y: 465 },
  { id: 'ece471', x: 525, y: 465 },
];

interface CourseGraphEdge {
  from: CourseId;
  to: CourseId;
  kind: 'prerequisite' | 'related';
  label: string;
}

const COURSE_EDGES: CourseGraphEdge[] = [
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
  const [trackFilter, setTrackFilter] = useState<'all' | Exclude<EngineeringTrack, 'Math & Physics Core'>>('all');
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

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
              <Network className="h-4 w-4" />
              <span>Interactive Cross-Course Knowledge Graph</span>
            </div>
            <h2 className="text-lg font-bold text-slate-950">
              How Your 8 Engineering Courses &amp; Concepts Interconnect
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any topic or formula..."
                className="w-56 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close knowledge graph"
              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-slate-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                'all',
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
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {trk === 'all' ? 'All 8 Courses' : trk}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 bg-teal-600" />
              <span>Prerequisite → Follow-On</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-slate-400" />
              <span>Shared Concepts ↔</span>
            </span>
          </div>
        </div>

        {/* Two-Zone Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left SVG Map */}
          <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-3">
            {searchResults.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span>Matching Topics ({searchResults.length})</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="cursor-pointer text-xs font-semibold text-sky-700 hover:underline"
                  >
                    Back to Map
                  </button>
                </div>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                  {searchResults.map((res) => (
                    <div
                      key={res.id}
                      className="flex items-center justify-between gap-3 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-sky-700">
                          {res.courseCode} · {res.moduleLabel}
                        </div>
                        <div className="font-bold text-slate-950">{res.title}</div>
                        {res.keyFormula && (
                          <div className="font-mono text-[11px] text-slate-600">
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
                        className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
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
                  viewBox="0 0 720 555"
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
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#cbd5e1" />
                    </marker>
                  </defs>

                  {/* Track Column Headers */}
                  <text
                    x="185"
                    y="32"
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-semibold"
                  >
                    Foundational / Companion Courses
                  </text>
                  <text
                    x="525"
                    y="32"
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-semibold"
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
                      x1 = p1.x - 95;
                      x2 = p2.x - 95;
                      y1 = p1.y + dir * 32;
                      y2 = p2.y - dir * 34;
                      const ctrlX = p1.x - 155;
                      pathD = `M ${x1} ${y1} Q ${ctrlX} ${(y1 + y2) / 2} ${x2} ${y2}`;
                    } else {
                      x1 = p1.x + 110;
                      x2 = p2.x - 114;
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
                              : '#475569'
                            : '#cbd5e1'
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
                          fill="#ffffff"
                          stroke={isSelected ? meta.accentHex : isDirectlyConnected ? '#0f766e' : '#cbd5e1'}
                          strokeWidth={isSelected ? 2.5 : isDirectlyConnected ? 1.75 : 1}
                        />
                        <text
                          x="14"
                          y="22"
                          fill={meta.accentHex}
                          className="text-[11px] font-mono font-bold"
                        >
                          {meta.code} · {meta.track}
                        </text>
                        <text
                          x="14"
                          y="41"
                          fill="#0f172a"
                          className="text-[12.5px] font-bold"
                        >
                          {meta.shortName}
                        </text>
                        <text
                          x="14"
                          y="56"
                          fill="#64748b"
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
              <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                <div>
                  <span className="text-slate-500">Focused Concept: </span>
                  <span className="font-bold text-slate-950">
                    {highlightedTopic.courseCode} · {highlightedTopic.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onInspectTopic(highlightedTopic.id);
                    onClose();
                  }}
                  className="cursor-pointer font-semibold text-sky-700 hover:underline whitespace-nowrap"
                >
                  Open Preview
                </button>
              </div>
            )}
          </div>

          {/* Right Inspector Panel */}
          <div className="lg:col-span-5 p-6 space-y-5 bg-white">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className={`text-xs font-bold ${selectedMeta.accentBadgeClass}`}>
                  {selectedMeta.code} · {selectedMeta.track}
                </div>
                <h3 className="mt-0.5 text-lg font-bold text-slate-950">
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
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Compass className="h-3.5 w-3.5 text-teal-700" />
                <span>Direct Course Connections</span>
              </div>
              {[...selectedMeta.upstream, ...selectedMeta.downstream, ...selectedMeta.sibling]
                .length === 0 ? (
                <p className="text-xs text-slate-500">No linked courses.</p>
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
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-950">{b.badgeLabel}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedCourse(b.course)}
                            className="cursor-pointer font-semibold text-sky-700 hover:underline whitespace-nowrap"
                          >
                            Focus {target.code}
                          </button>
                        </div>
                        <p className="text-slate-600 leading-relaxed">{b.bridgeSummary}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Clickable Topics in Selected Course */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <BookOpen className="h-3.5 w-3.5 text-sky-700" />
                <span>
                  Topics in {selectedMeta.code} ({selectedCourseTopics.length})
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200">
                {selectedCourseTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onInspectTopic(topic.id);
                        onClose();
                      }}
                      className="cursor-pointer text-left font-semibold text-sky-800 hover:text-sky-950 underline decoration-dotted underline-offset-4"
                    >
                      {topic.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToCourseTopic(selectedCourse, topic.id);
                        onClose();
                      }}
                      className="cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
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
