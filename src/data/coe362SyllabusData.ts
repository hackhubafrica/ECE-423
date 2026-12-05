import { DsaLabType, DsaModule, DsaSyllabusTopic } from '../types/coe362';

export const DSA_MODULE_META: Record<
  DsaModule,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  [DsaModule.ALGORITHMS_ADT]: {
    label: 'Algorithms & Data Abstraction',
    shortLabel: 'Algorithms & ADT',
    description:
      'Storing, searching, listing, and updating operations; asymptotic Big-O analysis; Abstract Data Types (ADTs) in Java and C++.',
  },
  [DsaModule.LINKED_STRUCTURES]: {
    label: 'Linear & Multi-Linked Structures',
    shortLabel: 'Linked Structures',
    description:
      'Singly, doubly, and circular linked lists alongside multi-linked structures such as sparse matrices, threaded lists, and adjacency lists.',
  },
  [DsaModule.GRAPHS_SEARCH_SORT]: {
    label: 'Graphs, Sorting & Searching',
    shortLabel: 'Graphs & Sort',
    description:
      'Graph representations and traversals (BFS, DFS, Dijkstra), plus comparison sorting and binary/hash searching techniques.',
  },
  [DsaModule.MEMORY_MANAGEMENT]: {
    label: 'Memory Management & Storage',
    shortLabel: 'Memory & Storage',
    description:
      'Stack vs. heap layout, dynamic allocation (First-Fit, Best-Fit, Worst-Fit), coalescing, fragmentation, and garbage collection.',
  },
  [DsaModule.FILE_HANDLING_DB]: {
    label: 'File Handling & Database Manipulation',
    shortLabel: 'Files & DB',
    description:
      'Sequential, direct (hashed), and indexed (ISAM / B+ tree) file organizations; record blocking, indexing, and database update operations.',
  },
};

export const DSA_SYLLABUS_TOPICS: DsaSyllabusTopic[] = [
  {
    id: 'dsa-alg-ops',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Types of Algorithms: Storing, Searching, Listing & Updating',
    keyFormula: 'Store O(1) vs O(n) · Search O(log n) · List O(n)',
    catPriority: 'Critical',
    summary:
      'Compare how arrays, linked lists, trees, and hash tables trade off insertion (storing), lookup (searching), traversal (listing), and in-place modification (updating).',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'dsa-adt-abstraction',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Data Abstraction & Representation in Java vs. C++',
    keyFormula: 'ADT = Specification (Interface) + Representation (Impl)',
    catPriority: 'Critical',
    summary:
      'Separate logical operations (List, Stack, Queue, Map) from physical layout—Java object references and interfaces vs. C++ templates, structs, raw pointers, and RAII.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'dsa-asymptotic',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Asymptotic Time & Space Analysis (Big-O, Θ, Ω)',
    keyFormula: 'T(n) = aT(n/b) + f(n)',
    catPriority: 'Exam Core',
    summary:
      'Analyze loop bounds, nested iterations, and divide-and-conquer recurrences to predict worst-case, average-case, and memory scaling.',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'dsa-linear-linked',
    module: DsaModule.LINKED_STRUCTURES,
    title: 'Linearly Linked Lists (Singly, Doubly & Circular)',
    keyFormula: 'Insert/Delete at Node O(1) · Random Access O(n)',
    catPriority: 'Critical',
    summary:
      'Master head/tail pointer invariants, sentinel dummy nodes, O(1) splice operations, and bidirectional traversal without contiguous reallocation.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'dsa-multi-linked',
    module: DsaModule.LINKED_STRUCTURES,
    title: 'Multi-Linked Structures (Sparse Matrices, Generalized Lists & Cross-Links)',
    keyFormula: 'Node = { row, col, val, nextRow, nextCol }',
    catPriority: 'Critical',
    summary:
      'Construct nodes participating in two or more independent chains simultaneously—such as student-course enrollment meshes, sparse matrices, and threaded trees.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'dsa-graph-repr',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Graph Representations: Adjacency Matrix vs. Adjacency List',
    keyFormula: 'Matrix O(V²) · Adj List O(V + E)',
    catPriority: 'Critical',
    summary:
      'Choose between O(1) edge-check adjacency matrices for dense graphs and O(V + E) multi-linked adjacency lists for sparse networks.',
    recommendedLab: DsaLabType.GRAPH_TRAVERSAL,
  },
  {
    id: 'dsa-graph-traversal',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Graph Traversals & Shortest Paths (BFS, DFS & Dijkstra)',
    keyFormula: 'BFS / DFS O(V + E) · Dijkstra O((V + E) log V)',
    catPriority: 'Exam Core',
    summary:
      'Trace FIFO queue wave expansion in BFS, LIFO recursion/stack backtracking in DFS, cycle detection, and greedy edge relaxation in Dijkstra.',
    recommendedLab: DsaLabType.GRAPH_TRAVERSAL,
  },
  {
    id: 'dsa-sorting',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Sorting Techniques: Insertion, Merge, Quick & Heap Sort',
    keyFormula: 'Merge O(n log n) stable · Quick O(n log n) avg / O(n²) worst',
    catPriority: 'Critical',
    summary:
      'Evaluate comparison-based sorting algorithms by stability, auxiliary space, cache locality, pivot partitioning, and nearly-sorted input behavior.',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'dsa-searching',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Searching Techniques: Linear, Binary, Interpolation & Hash Tables',
    keyFormula: 'Binary O(log n) · Hash Avg O(1), α = n / m',
    catPriority: 'High',
    summary:
      'Compare ordered binary/interpolation search with open-addressing (linear probing) and separate-chaining hash lookups under load factor growth.',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'hash_load_calc',
  },
  {
    id: 'dsa-memory-alloc',
    module: DsaModule.MEMORY_MANAGEMENT,
    title: 'Dynamic Memory Allocation: First-Fit, Best-Fit & Worst-Fit',
    keyFormula: 'External Frag = 1 − (LargestFree / TotalFree)',
    catPriority: 'Critical',
    summary:
      'Simulate free-list block placement strategies, block splitting, and adjacent boundary-tag coalescing in C++ heap allocators.',
    recommendedLab: DsaLabType.MEMORY_ALLOCATOR,
    recommendedCalc: 'heap_frag_calc',
  },
  {
    id: 'dsa-gc-safety',
    module: DsaModule.MEMORY_MANAGEMENT,
    title: 'Memory Leaks, Dangling Pointers, Reference Counting & Mark-Sweep GC',
    keyFormula: 'C++ manual free / RAII vs. Java Mark-and-Sweep GC',
    catPriority: 'High',
    summary:
      'Contrast C++ deterministic destruction (`new`/`delete`, smart pointers) with Java generational tracing garbage collection and reference-cycle handling.',
    recommendedLab: DsaLabType.MEMORY_ALLOCATOR,
    recommendedCalc: 'heap_frag_calc',
  },
  {
    id: 'dsa-seq-files',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Sequential File Handling & Batch Master-Transaction Updates',
    keyFormula: 'Search Avg = B / 2 blocks · Batch Update = O(N + M)',
    catPriority: 'Critical',
    summary:
      'Analyze sorted sequential record storage, blocking factors (BFR), single-record search latency, and master-file merge updates.',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'file_io_calc',
  },
  {
    id: 'dsa-direct-files',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Direct (Random / Hashed) File Organization & Overflow Buckets',
    keyFormula: 'Bucket = h(key) mod M · Direct Seek = 1–2 block reads',
    catPriority: 'Critical',
    summary:
      'Map primary keys directly to disk block addresses via hashing, handling bucket overflow chains and high-speed random record updates.',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'hash_load_calc',
  },
  {
    id: 'dsa-indexed-files',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Indexed Files, ISAM & B+ Tree Multi-Level Indexing',
    keyFormula: 'Index Reads ≈ ⌈log_fanout(B)⌉ + 1 data block',
    catPriority: 'Exam Core',
    summary:
      'Combine sparse cylinder/block index directories with sequential data leaves for both fast range queries and O(log_m n) point lookups.',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'file_io_calc',
  },
  {
    id: 'dsa-db-manipulation',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Database Record Manipulation & Storage Techniques',
    keyFormula: 'BFR = ⌊BlockSize / RecordSize⌋ · CRUD Indexing Trade-off',
    catPriority: 'High',
    summary:
      'Design fixed-length vs. variable-length slotted record pages, secondary inverted indexes, and update-in-place vs. append-only database storage.',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'file_io_calc',
  },
];

export const ALGORITHM_OPS_ROWS = [
  {
    structure: 'Unsorted Array',
    store: 'O(1) append (O(n) resize)',
    search: 'O(n) linear scan',
    list: 'O(n) cache-friendly',
    update: 'O(1) by index / O(n) by key',
  },
  {
    structure: 'Sorted Array',
    store: 'O(n) shift elements',
    search: 'O(log n) binary search',
    list: 'O(n) already ordered',
    update: 'O(log n) + O(n) re-sort',
  },
  {
    structure: 'Singly / Doubly Linked List',
    store: 'O(1) at head/tail',
    search: 'O(n) pointer chase',
    list: 'O(n) sequential follow',
    update: 'O(1) given node ptr / O(n) by key',
  },
  {
    structure: 'Hash Table (Chaining)',
    store: 'O(1) avg (O(n) worst)',
    search: 'O(1) avg',
    list: 'O(n + m) unordered',
    update: 'O(1) avg by key',
  },
  {
    structure: 'Balanced BST / B+ Tree',
    store: 'O(log n)',
    search: 'O(log n)',
    list: 'O(n) sorted in-order',
    update: 'O(log n)',
  },
];

export const SORT_COMPLEXITY_ROWS = [
  {
    algorithm: 'Insertion Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1) in-place',
    stable: 'Yes (Stable)',
  },
  {
    algorithm: 'Merge Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n) auxiliary',
    stable: 'Yes (Stable)',
  },
  {
    algorithm: 'Quick Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n) stack',
    stable: 'No (Unstable)',
  },
  {
    algorithm: 'Heap Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1) in-place',
    stable: 'No (Unstable)',
  },
];

export const FILE_ORG_COMPARISON_ROWS = [
  {
    org: 'Sequential File',
    randomSearch: 'Slow — O(B) blocks (avg B/2)',
    rangeListing: 'Fastest — contiguous scan',
    insertUpdate: 'Batch merge / rewrite file',
    bestUseCase: 'Payroll runs, audit logs, batch archiving',
  },
  {
    org: 'Direct (Hashed) File',
    randomSearch: 'Fastest — 1 to 2 disk seeks via h(k)',
    rangeListing: 'Very slow — keys scattered across buckets',
    insertUpdate: 'O(1) in-place bucket update + overflow',
    bestUseCase: 'ATM account lookup by exact ID, point queries',
  },
  {
    org: 'Indexed / ISAM File',
    randomSearch: 'Fast — O(log_f B) index levels + 1 leaf',
    rangeListing: 'Fast — follow linked leaf blocks in order',
    insertUpdate: 'Update index + split B+ leaf / overflow',
    bestUseCase: 'SQL database primary & secondary indexes',
  },
];

export const COE362_STUDY_TIMELINE = [
  {
    slot: 'Block 1 · 20 min',
    focus: 'ADTs, Storing/Searching/Listing/Updating & Complexity',
    action: 'Compare Java vs. C++ data representations and drill Big-O loop & recurrence bounds.',
  },
  {
    slot: 'Block 2 · 25 min',
    focus: 'Linearly Linked & Multi-Linked Structures',
    action: 'Step pointer rewiring in singly/doubly linked lists and 2D sparse-matrix cross-links.',
  },
  {
    slot: 'Block 3 · 25 min',
    focus: 'Graphs (BFS/DFS/Dijkstra), Sorting & Searching',
    action: 'Trace graph traversal queues, Quick/Merge sort partitions, and hash collision probing.',
  },
  {
    slot: 'Block 4 · 20 min',
    focus: 'Memory Management & File Handling (Seq / Direct / Indexed)',
    action: 'Run First-Fit vs. Best-Fit heap allocation and measure disk block seeks across file types.',
  },
];
