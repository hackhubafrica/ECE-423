import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Database,
  GitFork,
  HardDrive,
  ListTree,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  StepForward,
  Trash2,
} from 'lucide-react';
import { DsaLabType } from '../../types/coe362';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import {
  allocateHeapBlock,
  AllocationStrategy,
  computeHeapMetrics,
  freeHeapBlock,
  generateSearchTrace,
  generateSortTrace,
  HeapBlock,
  INITIAL_HEAP_BLOCKS,
  runGraphTraversal,
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
} from '../../utils/coe362Simulators';

interface DsaLabsViewProps {
  activeLab: DsaLabType;
  onSelectLab: (lab: DsaLabType) => void;
  onOpenTheory: (subTab?: 'principles' | 'timeline' | 'essays') => void;
  highlightTarget?: SearchHighlightTarget | null;
}

const LAB_CATALOG: { id: DsaLabType; title: string; subtitle: string }[] = [
  {
    id: DsaLabType.LINKED_LIST_MULTI,
    title: '1. Linear & Multi-Linked Structures',
    subtitle: 'Singly/Doubly linked pointer rewiring & 2D sparse cross-links',
  },
  {
    id: DsaLabType.GRAPH_TRAVERSAL,
    title: '2. Graph Traversals & Shortest Path',
    subtitle: 'BFS queue, DFS stack & Dijkstra greedy edge relaxation',
  },
  {
    id: DsaLabType.SORT_SEARCH,
    title: '3. Sorting & Searching Lab',
    subtitle: 'Insertion, Merge & Quick Sort + Linear vs. Binary Search',
  },
  {
    id: DsaLabType.MEMORY_ALLOCATOR,
    title: '4. Dynamic Memory & Heap Allocator',
    subtitle: 'First-Fit, Best-Fit, Worst-Fit, coalescing & fragmentation',
  },
  {
    id: DsaLabType.FILE_HANDLING,
    title: '5. Sequential, Direct & Indexed Files',
    subtitle: 'Compare disk block seeks across Store, Search, List & Update',
  },
];

interface SparseCell {
  r: number;
  c: number;
  val: number;
}

interface DbFileRecord {
  key: number;
  name: string;
  credits: number;
}

const INITIAL_DB_RECORDS: DbFileRecord[] = [
  { key: 102, name: 'Ada L.', credits: 18 },
  { key: 107, name: 'Grace H.', credits: 15 },
  { key: 112, name: 'Donald K.', credits: 21 },
  { key: 118, name: 'Barbara L.', credits: 16 },
  { key: 124, name: 'Edsger D.', credits: 19 },
  { key: 131, name: 'Tony H.', credits: 17 },
  { key: 139, name: 'Rudolf B.', credits: 20 },
];

export const DsaLabsView: React.FC<DsaLabsViewProps> = ({
  activeLab,
  onSelectLab,
  onOpenTheory,
  highlightTarget,
}) => {
  const [highlightedLabId, setHighlightedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'coe362') {
      setHighlightedLabId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`coe362-lab-card-${highlightTarget.targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      const clearTimer = window.setTimeout(() => {
        setHighlightedLabId((cur) => (cur === highlightTarget.targetId ? null : cur));
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [highlightTarget]);

  // 1. Linked List & Multi-Linked State
  const [linkMode, setLinkMode] = useState<'linear' | 'multi'>('linear');
  const [isDoubly, setIsDoubly] = useState(true);
  const [listItems, setListItems] = useState<number[]>([14, 29, 42, 68]);
  const [listValInput, setListValInput] = useState('55');
  const [listHighlightIdx, setListHighlightIdx] = useState<number | null>(null);
  const [listNote, setListNote] = useState(
    'Ready: insert at head/tail in O(1), search or delete by key in O(n).'
  );

  const [sparseCells, setSparseCells] = useState<SparseCell[]>([
    { r: 0, c: 1, val: 9 },
    { r: 0, c: 3, val: 4 },
    { r: 1, c: 0, val: 7 },
    { r: 1, c: 3, val: 2 },
    { r: 2, c: 1, val: 5 },
    { r: 2, c: 2, val: 8 },
  ]);
  const [traceAxis, setTraceAxis] = useState<'row' | 'col'>('row');
  const [traceIndex, setTraceIndex] = useState(0);

  // 2. Graph Traversal State
  const [graphMode, setGraphMode] = useState<'bfs' | 'dfs' | 'dijkstra'>('bfs');
  const [graphStart, setGraphStart] = useState('A');
  const graphSteps = useMemo(
    () => runGraphTraversal(graphMode, graphStart),
    [graphMode, graphStart]
  );
  const [graphStepIdx, setGraphStepIdx] = useState(0);
  const safeGraphIdx = Math.min(graphStepIdx, Math.max(0, graphSteps.length - 1));
  const currentGraphStep = graphSteps[safeGraphIdx];

  // 3. Sort & Search State
  const [sortSearchMode, setSortSearchMode] = useState<'sort' | 'search'>('sort');
  const [sortAlgo, setSortAlgo] = useState<'insertion' | 'merge' | 'quick'>('quick');
  const [sortInput, setSortInput] = useState<number[]>([48, 19, 72, 11, 63, 35, 84, 27]);
  const sortTrace = useMemo(() => generateSortTrace(sortAlgo, sortInput), [sortAlgo, sortInput]);
  const [sortStepIdx, setSortStepIdx] = useState(0);
  const safeSortIdx = Math.min(sortStepIdx, Math.max(0, sortTrace.length - 1));
  const currentSortStep = sortTrace[safeSortIdx];

  const [searchAlgo, setSearchAlgo] = useState<'linear' | 'binary'>('binary');
  const [searchTarget, setSearchTarget] = useState('48');
  const sortedSearchArray = useMemo(() => [11, 19, 27, 35, 48, 63, 72, 84, 91, 96], []);
  const searchTrace = useMemo(() => {
    const t = Number.parseInt(searchTarget, 10);
    return generateSearchTrace(searchAlgo, sortedSearchArray, Number.isFinite(t) ? t : 48);
  }, [searchAlgo, sortedSearchArray, searchTarget]);
  const [searchStepIdx, setSearchStepIdx] = useState(0);
  const safeSearchIdx = Math.min(searchStepIdx, Math.max(0, searchTrace.length - 1));
  const currentSearchStep = searchTrace[safeSearchIdx];

  // 4. Memory Allocator State
  const [allocStrategy, setAllocStrategy] = useState<AllocationStrategy>('first_fit');
  const [coalesceEnabled, setCoalesceEnabled] = useState(true);
  const [heapBlocks, setHeapBlocks] = useState<HeapBlock[]>(INITIAL_HEAP_BLOCKS);
  const [allocSizeInput, setAllocSizeInput] = useState('112');
  const [allocLabelInput, setAllocLabelInput] = useState('NodeBatch');
  const [allocFeedback, setAllocFeedback] = useState(
    'Click any allocated block to free it, or request a new allocation from the free holes.'
  );
  const heapMetrics = useMemo(() => computeHeapMetrics(heapBlocks), [heapBlocks]);

  // 5. File Handling State
  const [fileRecords, setFileRecords] = useState<DbFileRecord[]>(INITIAL_DB_RECORDS);
  const [fileKeyInput, setFileKeyInput] = useState('124');
  const [fileNameInput, setFileNameInput] = useState('Grace M.');
  const [fileCreditsInput, setFileCreditsInput] = useState('18');
  const [fileReport, setFileReport] = useState<{
    op: string;
    seqSeeks: number;
    directSeeks: number;
    indexedSeeks: number;
    detail: string;
  }>({
    op: 'Search Key 124',
    seqSeeks: 3,
    directSeeks: 1,
    indexedSeeks: 2,
    detail:
      'Sequential scanned blocks 1→3 until key 124; Direct hashed 124 mod 5 = Bucket 4 (1 seek); Indexed checked 1 directory block + 1 leaf block (2 seeks).',
  });

  // Linked list helpers
  const parseListVal = () => {
    const v = Number.parseInt(listValInput, 10);
    return Number.isFinite(v) ? v : 0;
  };

  const handleInsertHead = () => {
    const v = parseListVal();
    setListItems((prev) => [v, ...prev.slice(0, 9)]);
    setListHighlightIdx(0);
    setListNote(`Inserted ${v} at head in O(1): newNode.next = oldHead; head = newNode.`);
  };

  const handleInsertTail = () => {
    const v = parseListVal();
    setListItems((prev) => {
      const next = [...prev.slice(0, 9), v];
      setListHighlightIdx(next.length - 1);
      return next;
    });
    setListNote(`Appended ${v} at tail in O(1) using tail pointer: tail.next = newNode.`);
  };

  const handleSearchList = () => {
    const v = parseListVal();
    const idx = listItems.indexOf(v);
    setListHighlightIdx(idx >= 0 ? idx : null);
    setListNote(
      idx >= 0
        ? `Search HIT: found ${v} at node #${idx + 1} after ${idx + 1} pointer hops.`
        : `Search MISS: traversed all ${listItems.length} nodes without finding ${v}.`
    );
  };

  const handleDeleteList = () => {
    const v = parseListVal();
    const idx = listItems.indexOf(v);
    if (idx < 0) {
      setListHighlightIdx(null);
      setListNote(`Delete skipped: key ${v} not present in list.`);
      return;
    }
    setListItems((prev) => prev.filter((_, i) => i !== idx));
    setListHighlightIdx(null);
    setListNote(
      isDoubly
        ? `Deleted node ${v}: relinked prev.next = target.next and next.prev = target.prev.`
        : `Deleted node ${v} after scanning ${idx + 1} nodes for predecessor to relink pred.next.`
    );
  };

  const toggleSparseCell = (r: number, c: number) => {
    setSparseCells((prev) => {
      const exists = prev.find((cell) => cell.r === r && cell.c === c);
      if (exists) return prev.filter((cell) => !(cell.r === r && cell.c === c));
      return [...prev, { r, c, val: ((r + 1) * 3 + c * 2) % 9 + 1 }].sort(
        (a, b) => a.r - b.r || a.c - b.c
      );
    });
  };

  // File handling derived structures
  const sortedRecords = useMemo(
    () => [...fileRecords].sort((a, b) => a.key - b.key),
    [fileRecords]
  );
  const seqBlocks = useMemo(() => {
    const blocks: DbFileRecord[][] = [];
    for (let i = 0; i < sortedRecords.length; i += 2) {
      blocks.push(sortedRecords.slice(i, i + 2));
    }
    return blocks;
  }, [sortedRecords]);

  const directBuckets = useMemo(() => {
    const buckets: DbFileRecord[][] = [[], [], [], [], []];
    sortedRecords.forEach((rec) => {
      buckets[Math.abs(rec.key) % 5].push(rec);
    });
    return buckets;
  }, [sortedRecords]);

  const runFileOp = (op: 'store' | 'search' | 'list' | 'update') => {
    const k = Number.parseInt(fileKeyInput, 10) || 120;
    const creds = Number.parseInt(fileCreditsInput, 10) || 18;
    const bucketIdx = Math.abs(k) % 5;

    if (op === 'search') {
      const idx = sortedRecords.findIndex((r) => r.key === k);
      const seqBlockIdx = idx >= 0 ? Math.floor(idx / 2) + 1 : seqBlocks.length;
      const bucketDepth = directBuckets[bucketIdx].length;
      const overflowExtra = bucketDepth > 2 ? 1 : 0;
      setFileReport({
        op: `Search Key ${k}`,
        seqSeeks: Math.max(1, seqBlockIdx),
        directSeeks: 1 + overflowExtra,
        indexedSeeks: 2,
        detail:
          idx >= 0
            ? `Found ${sortedRecords[idx].name} (${sortedRecords[idx].credits} cr). Seq checked ${seqBlockIdx} block(s); Direct hashed ${k}%5=${bucketIdx}; Indexed read directory + leaf block ${seqBlockIdx}.`
            : `Key ${k} missing. Seq scanned ${seqBlocks.length} blocks; Direct checked Bucket ${bucketIdx}; Indexed checked directory only (or 1 leaf).`,
      });
    } else if (op === 'store') {
      if (fileRecords.some((r) => r.key === k)) {
        setFileReport({
          op: `Store Key ${k} (Duplicate)`,
          seqSeeks: seqBlocks.length,
          directSeeks: 1,
          indexedSeeks: 2,
          detail: `Key ${k} already exists. Use Update to modify credits or pick a new key.`,
        });
        return;
      }
      const next = [...fileRecords, { key: k, name: fileNameInput.trim() || `Student ${k}`, credits: creds }];
      setFileRecords(next);
      setFileReport({
        op: `Store Key ${k}`,
        seqSeeks: seqBlocks.length * 2 + 1,
        directSeeks: 2,
        indexedSeeks: 3,
        detail: `Sequential must rewrite ~all ${seqBlocks.length} sorted blocks; Direct appends to Bucket ${bucketIdx} (1 read + 1 write); Indexed updates leaf block + directory.`,
      });
    } else if (op === 'list') {
      setFileReport({
        op: 'List All Records in Key Order',
        seqSeeks: seqBlocks.length,
        directSeeks: 5 + seqBlocks.length,
        indexedSeeks: 1 + seqBlocks.length,
        detail: `Sequential reads ${seqBlocks.length} contiguous blocks in order! Direct must read all 5 hash buckets AND sort in RAM.`,
      });
    } else {
      const exists = fileRecords.some((r) => r.key === k);
      if (exists) {
        setFileRecords((prev) =>
          prev.map((r) => (r.key === k ? { ...r, credits: creds } : r))
        );
      }
      setFileReport({
        op: `Update Key ${k} → ${creds} cr`,
        seqSeeks: seqBlocks.length + 1,
        directSeeks: 2,
        indexedSeeks: 3,
        detail: exists
          ? `Updated key ${k} credits to ${creds}. Direct jumped straight to Bucket ${bucketIdx} (read + write = 2 I/Os); Indexed read directory + updated leaf.`
          : `Key ${k} not found to update.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            COE 362 Interactive Data Structures &amp; Algorithms Labs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Step through pointer rewiring, graph traversals, sorting/searching traces, dynamic heap
            allocation, and sequential/direct/indexed file I/O.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenTheory('essays')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0 whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Theory &amp; Exam Essays</span>
        </button>
      </div>

      {/* 5-Lab Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {LAB_CATALOG.map((item) => {
          const active = activeLab === item.id;
          const isHighlighted = highlightedLabId === item.id;
          return (
            <button
              key={item.id}
              id={`coe362-lab-card-${item.id}`}
              type="button"
              onClick={() => onSelectLab(item.id)}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-violet-600 bg-violet-50/70 dark:bg-violet-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              } ${
                isHighlighted
                  ? 'ring-2 ring-violet-500 dark:ring-violet-400 ring-offset-1 dark:ring-offset-slate-950'
                  : ''
              }`}
            >
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{item.title}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-2xl transition-all ${
          highlightedLabId === activeLab
            ? 'ring-2 ring-violet-500/80 dark:ring-violet-400/80 ring-offset-2 dark:ring-offset-slate-950 p-1 -m-1'
            : ''
        }`}
      >

      {/* LAB 1: LINEAR & MULTI-LINKED STRUCTURES */}
      {activeLab === DsaLabType.LINKED_LIST_MULTI && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <ListTree className="h-5 w-5 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Linearly Linked Lists &amp; Multi-Linked Sparse Matrix Lab
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Switch between 1D singly/doubly pointer chains and a 2D multi-linked sparse grid
                  sharing horizontal (`nextRow`) and vertical (`nextCol`) pointers.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setLinkMode('linear')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  linkMode === 'linear' ? 'bg-violet-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Linearly Linked List
              </button>
              <button
                type="button"
                onClick={() => setLinkMode('multi')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  linkMode === 'multi' ? 'bg-violet-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Multi-Linked Sparse Matrix
              </button>
            </div>
          </div>

          {linkMode === 'linear' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Key Value:
                    <input
                      type="number"
                      value={listValInput}
                      onChange={(e) => setListValInput(e.target.value)}
                      className="ml-2 w-20 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleInsertHead}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Store Head O(1)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleInsertTail}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-violet-300 dark:border-violet-700/70 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/50 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Store Tail O(1)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSearchList}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search O(n)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteList}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDoubly((d) => !d)}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                >
                  Chain Mode: {isDoubly ? 'Doubly Linked (prev ↔ next)' : 'Singly Linked (next →)'}
                </button>
              </div>

              {/* Visual Node Chain */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-5">
                {listItems.length === 0 ? (
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">head → NULL (empty list)</div>
                ) : (
                  <div className="flex items-center gap-2 min-w-max">
                    <div className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                      HEAD
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    {listItems.map((val, idx) => {
                      const hit = listHighlightIdx === idx;
                      return (
                        <React.Fragment key={`${idx}-${val}`}>
                          <div
                            className={`rounded-lg border px-3 py-2 font-mono text-xs ${
                              hit
                                ? 'border-violet-600 bg-violet-600 text-white'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <div className="text-[10px] opacity-75">
                              {isDoubly ? 'prev | data | next' : 'data | next'}
                            </div>
                            <div className="text-sm font-bold tabular-nums mt-0.5">{val}</div>
                          </div>
                          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                            {isDoubly && idx < listItems.length - 1 ? '⇄' : '→'}
                          </span>
                        </React.Fragment>
                      );
                    })}
                    <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
                      NULL
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-violet-200 dark:border-violet-800/70 bg-violet-50/50 dark:bg-violet-950/30 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold text-violet-900 dark:text-violet-200">Pointer Trace: </span>
                {listNote}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  Click any matrix cell `(Row, Col)` to insert or unlink a non-zero multi-linked node
                  with orthogonal <span className="font-mono font-semibold">nextRow</span> &amp;{' '}
                  <span className="font-mono font-semibold">nextCol</span> pointers.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTraceAxis('row');
                      setTraceIndex((i) => (i + 1) % 3);
                    }}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      traceAxis === 'row'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Trace Row Chain (R{traceAxis === 'row' ? traceIndex : 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTraceAxis('col');
                      setTraceIndex((i) => (i + 1) % 4);
                    }}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      traceAxis === 'col'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Trace Col Chain (C{traceAxis === 'col' ? traceIndex : 0})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                  <table className="w-full border-collapse text-center font-mono text-xs">
                    <thead>
                      <tr className="text-slate-500 dark:text-slate-400">
                        <th className="p-2 text-left">Head</th>
                        {[0, 1, 2, 3].map((c) => (
                          <th
                            key={c}
                            className={`p-2 ${
                              traceAxis === 'col' && traceIndex === c ? 'text-emerald-700 dark:text-emerald-300 font-bold' : ''
                            }`}
                          >
                            ColHead[{c}]
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[0, 1, 2].map((r) => (
                        <tr key={r} className="border-t border-slate-100 dark:border-slate-800">
                          <td
                            className={`p-2 text-left font-bold ${
                              traceAxis === 'row' && traceIndex === r
                                ? 'text-indigo-700 dark:text-indigo-300'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            RowHead[{r}]
                          </td>
                          {[0, 1, 2, 3].map((c) => {
                            const found = sparseCells.find((cell) => cell.r === r && cell.c === c);
                            const onActiveChain =
                              found &&
                              ((traceAxis === 'row' && r === traceIndex) ||
                                (traceAxis === 'col' && c === traceIndex));
                            return (
                              <td key={c} className="p-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleSparseCell(r, c)}
                                  className={`cursor-pointer w-full rounded-md border py-2.5 transition-colors ${
                                    onActiveChain
                                      ? traceAxis === 'row'
                                        ? 'border-indigo-600 bg-indigo-600 text-white font-bold'
                                        : 'border-emerald-600 bg-emerald-600 text-white font-bold'
                                      : found
                                        ? 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold'
                                        : 'border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                                  }`}
                                >
                                  {found ? `(${r},${c}): ${found.val}` : '0'}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5 text-xs">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    Active Multi-Linked Pointer Chain ({traceAxis === 'row' ? `Row ${traceIndex}` : `Col ${traceIndex}`})
                  </div>
                  <div className="font-mono text-slate-800 dark:text-slate-200 break-words">
                    {traceAxis === 'row' ? `RowHead[${traceIndex}]` : `ColHead[${traceIndex}]`}
                    {sparseCells
                      .filter((cell) =>
                        traceAxis === 'row' ? cell.r === traceIndex : cell.c === traceIndex
                      )
                      .map((cell) => ` → [(${cell.r},${cell.c})=${cell.val}]`)
                      .join('')}{' '}
                    → NULL
                  </div>
                  <div className="text-slate-600 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200 dark:border-slate-800">
                    Stored <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{sparseCells.length}</span>{' '}
                    multi-linked nodes out of 12 total matrix slots—zero entries consume 0 heap nodes.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LAB 2: GRAPH TRAVERSALS */}
      {activeLab === DsaLabType.GRAPH_TRAVERSAL && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <GitFork className="h-5 w-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Graph Representations, BFS, DFS &amp; Dijkstra Shortest Path
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Step through FIFO queue breadth-first expansion, LIFO stack depth-first search,
                  and greedy weighted distance relaxation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
                {(
                  [
                    { id: 'bfs', label: 'BFS (Queue)' },
                    { id: 'dfs', label: 'DFS (Stack)' },
                    { id: 'dijkstra', label: 'Dijkstra Shortest' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setGraphMode(m.id);
                      setGraphStepIdx(0);
                    }}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      graphMode === m.id ? 'bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Start Vertex:</span>
              {SAMPLE_GRAPH_NODES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setGraphStart(n.id);
                    setGraphStepIdx(0);
                  }}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono font-bold ${
                    graphStart === n.id
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {n.id}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGraphStepIdx(0)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Step 1</span>
              </button>
              <button
                type="button"
                disabled={safeGraphIdx >= graphSteps.length - 1}
                onClick={() => setGraphStepIdx((i) => Math.min(graphSteps.length - 1, i + 1))}
                className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 whitespace-nowrap"
              >
                <span>Next Vertex</span>
                <StepForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setGraphStepIdx(Math.max(0, graphSteps.length - 1))}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Finish
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4">
              <svg viewBox="0 0 550 240" className="w-full h-auto max-h-[260px]">
                {SAMPLE_GRAPH_EDGES.map((e) => {
                  const n1 = SAMPLE_GRAPH_NODES.find((n) => n.id === e.from)!;
                  const n2 = SAMPLE_GRAPH_NODES.find((n) => n.id === e.to)!;
                  const key = e.from < e.to ? `${e.from}-${e.to}` : `${e.to}-${e.from}`;
                  const activeEdge = currentGraphStep?.treeEdges.includes(key);
                  const mx = (n1.x + n2.x) / 2;
                  const my = (n1.y + n2.y) / 2;
                  return (
                    <g key={key}>
                      <line
                        x1={n1.x}
                        y1={n1.y}
                        x2={n2.x}
                        y2={n2.y}
                        stroke={activeEdge ? '#0284c7' : 'var(--theme-border)'}
                        strokeWidth={activeEdge ? 3 : 1.75}
                      />
                      <rect
                        x={mx - 11}
                        y={my - 9}
                        width={22}
                        height={18}
                        rx={4}
                        fill="var(--theme-surface)"
                        stroke={activeEdge ? '#0284c7' : 'var(--theme-chart-grid)'}
                      />
                      <text
                        x={mx}
                        y={my + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                        fill={activeEdge ? '#0369a1' : 'var(--theme-muted)'}
                      >
                        {e.weight}
                      </text>
                    </g>
                  );
                })}

                {SAMPLE_GRAPH_NODES.map((node) => {
                  const isCurrent = currentGraphStep?.current === node.id;
                  const isVisited = currentGraphStep?.visited.includes(node.id);
                  const d = currentGraphStep?.distances[node.id];
                  const distLabel =
                    d === undefined || !Number.isFinite(d) ? '∞' : String(d);
                  return (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={22}
                        fill={isCurrent ? '#0284c7' : isVisited ? 'var(--theme-emerald-bg)' : 'var(--theme-surface)'}
                        stroke={isCurrent ? '#0369a1' : isVisited ? '#059669' : '#94a3b8'}
                        strokeWidth={isCurrent ? 3 : 2}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill={isCurrent ? 'var(--theme-surface)' : 'var(--theme-text)'}
                      >
                        {node.id}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 36}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="var(--theme-wire)"
                      >
                        {graphMode === 'dijkstra' ? `d=${distLabel}` : `hop=${distLabel}`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-950 dark:text-slate-50">
                Step {safeGraphIdx + 1} of {graphSteps.length} · Current: {currentGraphStep?.current}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{currentGraphStep?.note}</p>

              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5 font-mono">
                <div>
                  <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">Visited Order: </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    [{currentGraphStep?.visited.join(' → ')}]
                  </span>
                </div>
                <div>
                  <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">
                    {graphMode === 'bfs' ? 'FIFO Queue: ' : graphMode === 'dfs' ? 'LIFO Stack: ' : 'Candidate Frontier: '}
                  </span>
                  <span className="font-bold text-sky-700 dark:text-sky-300">
                    [{currentGraphStep?.frontier.join(', ') || 'empty'}]
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: SORTING & SEARCHING */}
      {activeLab === DsaLabType.SORT_SEARCH && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Search className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Sorting &amp; Searching Step-by-Step Visualizer
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Observe element comparisons, pivot partitioning, merges, and O(log n) binary search
                  interval halving.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSortSearchMode('sort')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sortSearchMode === 'sort' ? 'bg-emerald-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Sorting Algorithms
              </button>
              <button
                type="button"
                onClick={() => setSortSearchMode('search')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sortSearchMode === 'search' ? 'bg-emerald-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Linear vs. Binary Search
              </button>
            </div>
          </div>

          {sortSearchMode === 'sort' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
                  {(
                    [
                      { id: 'insertion', label: 'Insertion Sort' },
                      { id: 'merge', label: 'Merge Sort' },
                      { id: 'quick', label: 'Quick Sort' },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setSortAlgo(a.id);
                        setSortStepIdx(0);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                        sortAlgo === a.id ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...sortInput].sort(() => Math.random() - 0.5);
                      setSortInput(next);
                      setSortStepIdx(0);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>Shuffle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortStepIdx(0)}
                    className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={safeSortIdx >= sortTrace.length - 1}
                    onClick={() => setSortStepIdx((s) => Math.min(sortTrace.length - 1, s + 1))}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 whitespace-nowrap"
                  >
                    <span>Next Step</span>
                    <StepForward className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortStepIdx(sortTrace.length - 1)}
                    className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    Run to End
                  </button>
                </div>
              </div>

              {/* Array Bar Chart */}
              <div className="grid grid-cols-8 gap-2 items-end h-44 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4">
                {currentSortStep?.array.map((val, idx) => {
                  const isActive = currentSortStep.highlightIndices.includes(idx);
                  const isSorted = currentSortStep.sortedIndices.includes(idx);
                  return (
                    <div key={idx} className="flex flex-col items-center justify-end h-full gap-1">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        {val}
                      </span>
                      <div
                        style={{ height: `${Math.max(18, val)}%` }}
                        className={`w-full rounded-t-md border transition-all ${
                          isActive
                            ? 'border-amber-600 bg-amber-400'
                            : isSorted
                              ? 'border-emerald-600 bg-emerald-500'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs">
                <span className="text-slate-700 dark:text-slate-300">{currentSortStep?.note}</span>
                <div className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  Step {safeSortIdx + 1}/{sortTrace.length} · Comparisons:{' '}
                  {currentSortStep?.comparisons} · Writes/Swaps: {currentSortStep?.swaps}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchAlgo('binary');
                        setSearchStepIdx(0);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                        searchAlgo === 'binary' ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Binary Search O(log n)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchAlgo('linear');
                        setSearchStepIdx(0);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                        searchAlgo === 'linear' ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Linear Scan O(n)
                    </button>
                  </div>

                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Key:
                    <input
                      type="number"
                      value={searchTarget}
                      onChange={(e) => {
                        setSearchTarget(e.target.value);
                        setSearchStepIdx(0);
                      }}
                      className="ml-2 w-20 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchStepIdx(0)}
                    className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    Step 1
                  </button>
                  <button
                    type="button"
                    disabled={safeSearchIdx >= searchTrace.length - 1}
                    onClick={() => setSearchStepIdx((s) => Math.min(searchTrace.length - 1, s + 1))}
                    className="cursor-pointer rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                  >
                    Next Probe
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {sortedSearchArray.map((val, idx) => {
                  const inWindow =
                    currentSearchStep &&
                    idx >= currentSearchStep.low &&
                    idx <= currentSearchStep.high;
                  const isProbe = currentSearchStep?.probe === idx;
                  const isFound = currentSearchStep?.foundIndex === idx;
                  return (
                    <div
                      key={val}
                      className={`rounded-lg border p-2.5 text-center font-mono ${
                        isFound
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : isProbe
                            ? 'border-amber-600 bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100'
                            : inWindow
                              ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                              : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      <div className="text-[10px]">[{idx}]</div>
                      <div className="text-sm font-bold tabular-nums">{val}</div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold">Probe #{safeSearchIdx + 1}: </span>
                {currentSearchStep?.note} (Comparisons: {currentSearchStep?.comparisons})
              </div>
            </div>
          )}
        </div>
      )}

      {/* LAB 4: MEMORY MANAGEMENT & HEAP ALLOCATOR */}
      {activeLab === DsaLabType.MEMORY_ALLOCATOR && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <HardDrive className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Dynamic Heap Memory Manager (First-Fit, Best-Fit &amp; Worst-Fit)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Allocate blocks inside a 1,024 KB contiguous heap, free blocks in place, and see
                  how neighbor coalescing prevents external fragmentation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCoalesceEnabled((c) => !c)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  coalesceEnabled
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                Auto-Coalesce Adjacent Holes: {coalesceEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeapBlocks(INITIAL_HEAP_BLOCKS);
                  setAllocFeedback('Reset heap to initial fragmented layout.');
                }}
                className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                Reset Heap
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 gap-1">
              {(
                [
                  { id: 'first_fit', label: 'First-Fit' },
                  { id: 'best_fit', label: 'Best-Fit' },
                  { id: 'worst_fit', label: 'Worst-Fit' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAllocStrategy(s.id)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                    allocStrategy === s.id
                      ? 'bg-amber-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={allocLabelInput}
                onChange={(e) => setAllocLabelInput(e.target.value)}
                placeholder="Label"
                className="w-28 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={16}
                max={1024}
                step={16}
                value={allocSizeInput}
                onChange={(e) => setAllocSizeInput(e.target.value)}
                className="w-20 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">KB</span>
              <button
                type="button"
                onClick={() => {
                  const sz = Math.max(16, Number.parseInt(allocSizeInput, 10) || 64);
                  const res = allocateHeapBlock(heapBlocks, allocStrategy, sz, allocLabelInput);
                  setHeapBlocks(res.blocks);
                  setAllocFeedback(res.message);
                }}
                className="cursor-pointer rounded-md bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 whitespace-nowrap"
              >
                malloc({allocSizeInput} KB)
              </button>
            </div>
          </div>

          {/* Contiguous Heap Strip */}
          <div className="space-y-2">
            <div className="flex w-full overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 min-h-[76px]">
              {heapBlocks.map((blk) => {
                const widthPct = (blk.sizeKb / heapMetrics.totalKb) * 100;
                const isFree = blk.status === 'free';
                return (
                  <button
                    key={blk.id}
                    type="button"
                    disabled={isFree}
                    onClick={() => {
                      setHeapBlocks((prev) => freeHeapBlock(prev, blk.id, coalesceEnabled));
                      setAllocFeedback(
                        `Freed ${blk.label} (${blk.sizeKb} KB). ${
                          coalesceEnabled
                            ? 'Adjacent free holes coalesced.'
                            : 'Coalescing OFF — adjacent free holes left fragmented.'
                        }`
                      );
                    }}
                    style={{ width: `${widthPct}%` }}
                    title={isFree ? `Free Hole: ${blk.sizeKb} KB` : `Click to free ${blk.label} (${blk.sizeKb} KB)`}
                    className={`flex flex-col items-center justify-center border-r border-slate-200 dark:border-slate-800 px-1 py-2 text-center transition-colors last:border-r-0 ${
                      isFree
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 cursor-default'
                        : 'bg-slate-800 text-white hover:bg-rose-700 cursor-pointer'
                    }`}
                  >
                    <span className="text-[10px] font-semibold truncate max-w-full">
                      {isFree ? 'FREE' : blk.label}
                    </span>
                    <span className="font-mono text-[11px] font-bold tabular-nums">
                      {blk.sizeKb}K
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any dark allocated block above to call <span className="font-mono">free()</span> and inspect coalescing behavior.
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Used / Free RAM</div>
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                {heapMetrics.totalUsedKb} / {heapMetrics.totalFreeKb} KB
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Largest Free Hole</div>
              <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {heapMetrics.largestFreeKb} KB
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Free Hole Count</div>
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                {heapMetrics.freeHoleCount} holes
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">External Fragmentation</div>
              <div
                className={`font-mono text-sm font-bold tabular-nums ${
                  heapMetrics.externalFragPct > 35 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-950 dark:text-slate-50'
                }`}
              >
                {heapMetrics.externalFragPct.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
            {allocFeedback}
          </div>
        </div>
      )}

      {/* LAB 5: FILE HANDLING & STORAGE TECHNIQUES */}
      {activeLab === DsaLabType.FILE_HANDLING && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  File Handling Lab: Sequential vs. Direct vs. Indexed Files
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Execute Store, Search, List, and Update operations on the same database records and
                  compare physical disk block layout and I/O seeks.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFileRecords(INITIAL_DB_RECORDS)}
              className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0"
            >
              Reset Records
            </button>
          </div>

          {/* Database Manipulation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Key:
                <input
                  type="number"
                  value={fileKeyInput}
                  onChange={(e) => setFileKeyInput(e.target.value)}
                  className="ml-1.5 w-20 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono font-semibold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Name:
                <input
                  type="text"
                  value={fileNameInput}
                  onChange={(e) => setFileNameInput(e.target.value)}
                  className="ml-1.5 w-28 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-medium text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Credits:
                <input
                  type="number"
                  value={fileCreditsInput}
                  onChange={(e) => setFileCreditsInput(e.target.value)}
                  className="ml-1.5 w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono font-semibold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => runFileOp('store')}
                className="cursor-pointer rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Store (Insert)
              </button>
              <button
                type="button"
                onClick={() => runFileOp('search')}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                Search Key
              </button>
              <button
                type="button"
                onClick={() => runFileOp('list')}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                List Sorted
              </button>
              <button
                type="button"
                onClick={() => runFileOp('update')}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                Update Credits
              </button>
            </div>
          </div>

          {/* Seek Comparison Strip */}
          <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-950 dark:text-indigo-100">
                Last Operation: {fileReport.op}
              </span>
              <div className="flex flex-wrap gap-3 font-mono text-xs font-bold tabular-nums">
                <span className="text-slate-800 dark:text-slate-200">Sequential: {fileReport.seqSeeks} I/Os</span>
                <span className="text-emerald-700 dark:text-emerald-300">Direct: {fileReport.directSeeks} I/Os</span>
                <span className="text-indigo-700 dark:text-indigo-300">Indexed: {fileReport.indexedSeeks} I/Os</span>
              </div>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">{fileReport.detail}</p>
          </div>

          {/* Three Side-by-Side Physical Organizations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                1. Sequential File (BFR = 2 / Block)
              </div>
              {seqBlocks.map((blk, idx) => (
                <div key={idx} className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-xs">
                  <div className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Block {idx + 1}
                  </div>
                  {blk.map((r) => (
                    <div key={r.key} className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
                      [{r.key}] {r.name} · {r.credits}cr
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                2. Direct File (h(k) = k mod 5)
              </div>
              {directBuckets.map((bkt, idx) => (
                <div key={idx} className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-xs">
                  <div className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                    Bucket {idx} {bkt.length > 2 ? '(Overflow!)' : ''}
                  </div>
                  {bkt.length === 0 ? (
                    <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500">empty slot</div>
                  ) : (
                    bkt.map((r) => (
                      <div key={r.key} className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
                        [{r.key}] {r.name} · {r.credits}cr
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                3. Indexed File (Sparse Directory → Leaf)
              </div>
              <div className="rounded border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-900 p-2.5 space-y-1.5">
                <div className="font-mono text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                  Index Block (Max Key per Data Block)
                </div>
                {seqBlocks.map((blk, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between font-mono text-[11px] text-slate-800 dark:text-slate-200 border-t border-slate-100 dark:border-slate-800 pt-1"
                  >
                    <span>Key ≤ {blk[blk.length - 1]?.key}</span>
                    <span>→ Data Block {idx + 1}</span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Point lookups binary-search the compact Index Block in RAM, then jump directly to 1
                data block; range scans walk sequential blocks from that leaf forward.
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
