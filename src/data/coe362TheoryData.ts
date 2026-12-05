import {
  DsaEssayPrompt,
  DsaFlashcard,
  DsaLabType,
  DsaMilestone,
  DsaModule,
  DsaPrinciple,
} from '../types/coe362';

export const DSA_PRINCIPLES: DsaPrinciple[] = [
  {
    id: 'p-adt-rep',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Data Abstraction: Interface vs. Concrete Representation',
    plainEnglishIntuition:
      'An Abstract Data Type (ADT) promises WHAT operations exist (push, pop, lookup, update) without locking callers into HOW bytes sit in RAM.',
    mechanism:
      'Separating specification from representation lets engineers swap an unsorted array for a balanced B+ tree or hash table without rewriting application logic.',
    javaCppNote:
      'Java enforces abstraction via `interface List<E>` and reference objects (`ArrayList`, `LinkedList`); C++ achieves compile-time polymorphism via templates and class access specifiers (`private:` representation).',
    commonMisconception:
      'Thinking an Array and a Linked List are different ADTs—both implement the List ADT, with opposing Big-O costs for indexing vs. splicing.',
    pioneerHighlight: 'Barbara Liskov (1974) · CLU & Liskov Substitution Principle',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'p-alg-ops',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'The Four Core Algorithmic Operations: Store, Search, List & Update',
    plainEnglishIntuition:
      'Every database or in-memory structure optimizes a subset of storing new records, searching by key, listing ranges in order, and updating existing values.',
    mechanism:
      'No single structure wins all four simultaneously: hashing achieves O(1) store/search/update but loses sorted O(n) listing; sorted arrays give O(log n) search and sequential listing but pay O(n) on store.',
    javaCppNote:
      'In Java, `HashMap` excels at Store/Search/Update while `TreeMap` preserves sorted Listing; in C++, compare `std::unordered_map` against `std::map` (Red-Black Tree).',
    commonMisconception:
      'Assuming O(1) average hash lookup always beats O(log n) sorted structures even when range queries (`SELECT WHERE id BETWEEN 100 AND 200`) are required.',
    pioneerHighlight: 'Donald Knuth (1968–1973) · The Art of Computer Programming Vol. 1 & 3',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'p-multi-linked',
    module: DsaModule.LINKED_STRUCTURES,
    title: 'Multi-Linked Structures & Orthogonal Cross-Chains',
    plainEnglishIntuition:
      'Instead of storing duplicate copies for different query paths, a single node carries multiple independent `next` pointers to belong to several lists at once.',
    mechanism:
      'A sparse matrix entry `{row, col, val, nextRow, nextCol}` or a Student–Course enrollment node links simultaneously along a student chain and a course roster chain.',
    javaCppNote:
      'C++ explicitly tracks raw/smart pointers (`Node* nextRow; Node* nextCol;`) requiring careful dual-unlink before `delete`; Java uses object references (`Node nextRow, nextCol;`) where unlinking lets GC reclaim unreachable nodes.',
    commonMisconception:
      'Updating only one pointer chain during deletion—which leaves a ghost reference in the orthogonal chain and corrupts listings.',
    pioneerHighlight: 'Alan Perlis & Charles Thornton (1960) · Threaded Tree & Multi-List Concepts',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'p-graph-search',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Graph Representations & BFS / DFS / Dijkstra Traversals',
    plainEnglishIntuition:
      'Sparse graphs live cleanly in multi-linked adjacency lists; BFS expands level-by-level via a queue, DFS dives deep via a stack, and Dijkstra prioritizes minimum cumulative edge weight.',
    mechanism:
      'Adjacency lists require Θ(V + E) memory versus Θ(V²) for an adjacency matrix. BFS guarantees shortest hop counts on unweighted graphs; Dijkstra relaxes edges monotonically when all weights ≥ 0.',
    javaCppNote:
      'C++ pairs `vector<vector<pair<int,int>>>` with `std::priority_queue`; Java uses `List<List<Edge>>` with `PriorityQueue<Node>` and custom comparators.',
    commonMisconception:
      'Running standard Dijkstra on graphs with negative edge weights, where a later negative edge can invalidate an already-settled vertex distance.',
    pioneerHighlight: 'Edsger W. Dijkstra (1959) · Shortest Path Algorithm',
    recommendedLab: DsaLabType.GRAPH_TRAVERSAL,
  },
  {
    id: 'p-memory-fit',
    module: DsaModule.MEMORY_MANAGEMENT,
    title: 'Heap Allocation Strategies, Coalescing & Fragmentation',
    plainEnglishIntuition:
      'Dynamic heaps split large free holes into allocated chunks plus smaller remainders; without coalescing freed neighbors, tiny unusable slivers accumulate.',
    mechanism:
      'First-Fit takes the earliest sufficient hole (fast, clusters holes near low addresses); Best-Fit minimizes leftover waste per split (creates tiny unallocatable slivers); Worst-Fit leaves large remainders.',
    javaCppNote:
      'C++ exposes `new`/`delete` and `malloc`/`free` directly over free-lists where missing `delete` leaks RAM; Java relies on automatic generational mark-sweep/compacting GC that eliminates external fragmentation.',
    commonMisconception:
      'Assuming 300 KB of total free RAM guarantees a 250 KB allocation will succeed—if split across three 100 KB holes, external fragmentation blocks the request.',
    pioneerHighlight: 'John McCarthy (1960) & Donald Knuth · Mark-Sweep GC & Boundary-Tag Coalescing',
    recommendedLab: DsaLabType.MEMORY_ALLOCATOR,
    recommendedCalc: 'heap_frag_calc',
  },
  {
    id: 'p-file-org',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Sequential, Direct (Hashed) & Indexed File Storage Techniques',
    plainEnglishIntuition:
      'Disk seeks cost ~10,000× more time than RAM reads, so file structures minimize block transfers by choosing between contiguous scanning, direct hash calculation, or tree directories.',
    mechanism:
      'Sequential files pack sorted records tightly by Blocking Factor (BFR) for batch runs; Direct files compute `Bucket = h(key) mod M` in 1 seek; Indexed/ISAM files traverse a compact sparse index tree into ordered leaf blocks.',
    javaCppNote:
      'C++ uses `std::fstream` with `.seekg(offset)` / `.seekp(offset)` over fixed-byte `struct` records; Java uses `RandomAccessFile` / `FileChannel` for direct byte-offset file manipulation.',
    commonMisconception:
      'Thinking direct-hashed files work well for ordered reporting—hash functions destroy sort order, forcing full table scans for range queries.',
    pioneerHighlight: 'Rudolf Bayer & Edward McCreight (1972) · B-Tree & Indexed Disk Storage',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'file_io_calc',
  },
];

export const DSA_MILESTONES: DsaMilestone[] = [
  {
    id: 'm-neumann',
    year: '1945',
    yearNumeric: 1945,
    era: '1940s–1950s',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    pioneer: 'John von Neumann',
    affiliation: 'IAS / EDVAC Project',
    breakthrough: 'Merge Sort & Sequential External Sorting',
    storyAndContext:
      'Designed Merge Sort for sorting massive punched-card and magnetic tape files that exceeded internal memory capacity.',
    coe362Connection:
      'Forms the mathematical backbone of O(n log n) stable sorting and sequential external tape/disk file merging.',
    recommendedLab: DsaLabType.SORT_SEARCH,
  },
  {
    id: 'm-dijkstra',
    year: '1959',
    yearNumeric: 1959,
    era: '1940s–1950s',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    pioneer: 'Edsger W. Dijkstra',
    affiliation: 'Mathematisch Centrum, Amsterdam',
    breakthrough: 'Shortest-Path Graph Algorithm',
    storyAndContext:
      'Formulated in 20 minutes to find the shortest railway route across 64 Dutch cities without pencil and paper.',
    coe362Connection:
      'Demonstrates greedy priority-queue relaxation over adjacency-list graph structures.',
    recommendedLab: DsaLabType.GRAPH_TRAVERSAL,
  },
  {
    id: 'm-hoare',
    year: '1961',
    yearNumeric: 1961,
    era: '1960s–1970s',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    pioneer: 'C. A. R. Hoare',
    affiliation: 'Elliott Brothers / Moscow State Univ.',
    breakthrough: 'Quicksort In-Place Partitioning',
    storyAndContext:
      'Needed to sort Russian-English dictionary phrases cleanly in small magnetic core memory and discovered pivot partitioning.',
    coe362Connection:
      'Illustrates divide-and-conquer recurrence analysis T(n) = 2T(n/2) + O(n) vs. O(n²) degenerate pivot cases.',
    recommendedLab: DsaLabType.SORT_SEARCH,
  },
  {
    id: 'm-bayer',
    year: '1972',
    yearNumeric: 1972,
    era: '1960s–1970s',
    module: DsaModule.FILE_HANDLING_DB,
    pioneer: 'Rudolf Bayer & Edward McCreight',
    affiliation: 'Boeing Scientific Research Labs',
    breakthrough: 'B-Tree Multi-Way Disk Indexing',
    storyAndContext:
      'Balanced high-fanout disk page trees so database lookups stay within 3–4 disk seeks even across millions of records.',
    coe362Connection:
      'Powers modern indexed file systems, SQL database storage engines, and dynamic ISAM equivalents.',
    recommendedLab: DsaLabType.FILE_HANDLING,
  },
  {
    id: 'm-liskov',
    year: '1974',
    yearNumeric: 1974,
    era: '1960s–1970s',
    module: DsaModule.ALGORITHMS_ADT,
    pioneer: 'Barbara Liskov',
    affiliation: 'MIT CSAIL',
    breakthrough: 'Formal Abstract Data Types (ADTs)',
    storyAndContext:
      'Defined programming abstractions in CLU that encapsulated internal memory layouts behind strict behavioral operations.',
    coe362Connection:
      'Directly underpins Java interfaces/generics and C++ class templates taught in COE 362.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
];

export const DSA_ESSAY_PROMPTS: DsaEssayPrompt[] = [
  {
    id: 'essay-multi-linked',
    module: DsaModule.LINKED_STRUCTURES,
    catRelevance: 'CAT High-Yield',
    title: 'Multi-Linked Structures vs. Linearly Linked Lists',
    question:
      'Distinguish between a linearly linked list and a multi-linked structure. Using a sparse matrix or university student-course enrollment system as an example, sketch the node structure in C++ or Java and explain the pointer cost of deleting an entry.',
    marksGuide: '10 Marks: Definitions (2) + Node Struct/Class (3) + Dual-Chain Diagram Logic (3) + Deletion Complexity (2)',
    keyPoints: [
      'Linearly linked list has a single traversal chain (next pointer; doubly adds prev along the same sequence).',
      'Multi-linked structure gives each node two or more independent pointer fields belonging to orthogonal lists.',
      'Example: Sparse matrix node stores {row, col, value, nextInRow, nextInCol}.',
      'Deleting an entry requires updating both its horizontal predecessor and vertical predecessor pointers—O(rowLen + colLen) without back-pointers, or O(1) with doubly cross-linked lists.',
    ],
    modelAnswer:
      'A linearly linked list organizes nodes along a single linear order using `next` (and optionally `prev`) links. A multi-linked structure embeds multiple independent pointer chains inside each node so data can be traversed along multiple dimensions without duplicating records. In a sparse matrix, `struct SparseNode { int r, c; double val; SparseNode *right, *down; };` links non-zero elements by row via `right` and by column via `down`. Deleting `(r, c)` requires locating both its row predecessor (updating `prevRow->right = target->right`) and column predecessor (updating `prevCol->down = target->down`), preventing dangling references or broken traversals.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'essay-file-org',
    module: DsaModule.FILE_HANDLING_DB,
    catRelevance: 'Final Exam Core',
    title: 'Comparing Sequential, Direct & Indexed File Handling',
    question:
      'Compare Sequential, Direct (Hashed), and Indexed file organizations with respect to: (a) storing/inserting records, (b) searching for a single key, (c) listing a sorted range, and (d) updating records in a database system.',
    marksGuide: '12 Marks: 3 marks per file organization across all 4 algorithmic operations',
    keyPoints: [
      'Sequential: Fast O(B) contiguous range listing and batch updates; slow O(B/2) average random search; inserts require merging/rewriting.',
      'Direct (Hashed): O(1) block seek for exact key search and in-place update via h(key); cannot list sorted ranges without sorting.',
      'Indexed (ISAM / B+ Tree): Small index directory gives O(log_f B) point search and ordered leaf links enable fast range listing.',
      'Database engines combine B+ tree indexes with slotted data pages to balance CRUD updates and query speed.',
    ],
    modelAnswer:
      'Sequential files place records contiguously in sorted key order, maximizing disk throughput for full-file listing and batch master-transaction updates, while single-key random searches average B/2 block reads. Direct files compute a physical bucket address `h(key) mod M`, achieving 1–2 disk seeks for storing, searching, and updating individual records, though ordered range listing is inefficient and hash collisions require overflow chains. Indexed files maintain a sparse or multi-level B+ tree index pointing to ordered data blocks, supporting both fast logarithmic key search/update and sequential leaf-linked range listing.',
    recommendedLab: DsaLabType.FILE_HANDLING,
  },
  {
    id: 'essay-memory-mgmt',
    module: DsaModule.MEMORY_MANAGEMENT,
    catRelevance: 'CAT High-Yield',
    title: 'Dynamic Memory Allocation, Fragmentation & Java vs. C++',
    question:
      'Explain internal vs. external fragmentation in heap memory management. Compare First-Fit, Best-Fit, and Worst-Fit placement strategies, and contrast C++ manual allocation against Java garbage collection.',
    marksGuide: '10 Marks: Fragmentation types (3) + Three Fit Strategies (4) + C++ vs Java (3)',
    keyPoints: [
      'Internal fragmentation: wasted space inside an allocated block (alignment padding or fixed block rounding).',
      'External fragmentation: free memory exists in aggregate but is split into non-contiguous holes too small for a request; mitigated by boundary-tag coalescing and compaction.',
      'First-Fit (fastest scan), Best-Fit (tightest fit, creates tiny slivers), Worst-Fit (splits largest hole).',
      'C++ requires explicit `delete` / RAII smart pointers (risk of memory leaks or dangling pointers); Java tracing/compacting GC prevents dangling pointers and defragments heap objects.',
    ],
    modelAnswer:
      'Internal fragmentation occurs when an allocator assigns a fixed or aligned chunk larger than requested, leaving unused bytes inside the block. External fragmentation occurs when total free RAM exceeds a request, yet no single contiguous free hole is big enough. First-Fit scans from the heap base for the first sufficient hole; Best-Fit searches for the smallest sufficient hole, often leaving unusable slivers; Worst-Fit picks the largest hole to preserve usable remainders. Coalescing merges adjacent freed blocks immediately. In C++, forgetting `delete` leaks heap memory and freeing early leaves dangling pointers, whereas Java’s tracing garbage collector reclaims unreachable objects and compacts live references automatically at the cost of GC pause overhead.',
    recommendedLab: DsaLabType.MEMORY_ALLOCATOR,
  },
];

export const DSA_FLASHCARDS: DsaFlashcard[] = [
  {
    id: 'fc-alg-ops',
    syllabusTopicId: 'dsa-alg-ops',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Algorithm Operations Trade-Off',
    catPriority: 'Critical',
    formulaDisplay: 'Hash: O(1) Store/Search · B+ Tree: O(log n) Store/Search + O(n) Sorted List',
    variableLegend: [
      'Store = insert new element/record',
      'Search = locate element by primary key',
      'List = traverse all or a sorted range',
      'Update = modify value or key-linked record',
    ],
    promptQuestion:
      'Why does no single data structure dominate all four operations (storing, searching, listing, updating)?',
    practicalApplication:
      'Databases pair primary B+ trees (sorted listing + range search) with hash indexes (instant point lookups).',
    complexityConsequence:
      'Maintaining sorted order lowers Search to O(log n) but forces O(n) element shifts on array Store/Update.',
    examTrap: 'Remember: O(1) hash lookup does NOT support O(log n + k) ordered range listing.',
    recommendedLab: DsaLabType.SORT_SEARCH,
    recommendedCalc: 'complexity_analyzer',
  },
  {
    id: 'fc-multi-link',
    syllabusTopicId: 'dsa-multi-linked',
    module: DsaModule.LINKED_STRUCTURES,
    title: 'Multi-Linked Structure Invariant',
    catPriority: 'Critical',
    formulaDisplay: 'Node = { data, ptrChainA, ptrChainB, ... }',
    variableLegend: [
      'ptrChainA = e.g. nextStudent in a course',
      'ptrChainB = e.g. nextCourse for a student',
    ],
    promptQuestion:
      'What makes a multi-linked structure fundamentally different from a doubly linked list?',
    practicalApplication:
      'Sparse matrices, student-course registration meshes, and multi-attribute database indexes.',
    complexityConsequence:
      'Avoids O(R×C) zero padding in sparse matrices while allowing O(nonzeros) traversal by either row or column.',
    examTrap: 'A doubly linked list traverses ONE logical sequence forward/back; a multi-linked structure weaves MULTIPLE distinct sequences.',
    recommendedLab: DsaLabType.LINKED_LIST_MULTI,
  },
  {
    id: 'fc-graph-bfs-dfs',
    syllabusTopicId: 'dsa-graph-traversal',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'BFS vs. DFS vs. Dijkstra',
    catPriority: 'Exam Core',
    formulaDisplay: 'BFS (Queue) · DFS (Stack) · Dijkstra (Min-Heap Priority Queue)',
    variableLegend: [
      'V = number of vertices, E = number of edges',
      'BFS / DFS complexity with Adj List: O(V + E)',
      'Dijkstra complexity with Binary Heap: O((V + E) log V)',
    ],
    promptQuestion:
      'Which traversal guarantees minimum edge hops vs. minimum weighted path cost?',
    practicalApplication:
      'Routing protocols (OSPF uses Dijkstra), social-network degree search (BFS), and cycle/topological sort (DFS).',
    complexityConsequence:
      'Using an Adjacency Matrix degrades BFS/DFS to O(V²) even when the graph is sparse.',
    examTrap: 'BFS finds shortest paths ONLY for unweighted graphs; weighted graphs require Dijkstra (if weights ≥ 0).',
    recommendedLab: DsaLabType.GRAPH_TRAVERSAL,
  },
  {
    id: 'fc-mem-frag',
    syllabusTopicId: 'dsa-memory-alloc',
    module: DsaModule.MEMORY_MANAGEMENT,
    title: 'External Fragmentation & Coalescing',
    catPriority: 'Critical',
    formulaDisplay: 'External Frag = 1 − (LargestFreeHole / TotalFreeMemory)',
    variableLegend: [
      'LargestFreeHole = max contiguous free block size',
      'TotalFreeMemory = sum of all free holes in heap',
    ],
    promptQuestion:
      'How do boundary tags enable O(1) free-block coalescing upon deallocation?',
    practicalApplication:
      'C++ `malloc`/`free` allocators merge freed chunks with physically adjacent left/right free neighbors.',
    complexityConsequence:
      'Without coalescing, repeated alloc/free cycles shatter the heap into tiny unusable fragments.',
    examTrap: 'Internal fragmentation wastes bytes INSIDE an allocated block; external fragmentation strands bytes BETWEEN blocks.',
    recommendedLab: DsaLabType.MEMORY_ALLOCATOR,
    recommendedCalc: 'heap_frag_calc',
  },
  {
    id: 'fc-file-org',
    syllabusTopicId: 'dsa-indexed-files',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Sequential vs. Direct vs. Indexed File I/O',
    catPriority: 'Exam Core',
    formulaDisplay: 'Seq Avg = B/2 seeks · Direct = 1–2 seeks · Indexed = ⌈log_f B⌉ + 1',
    variableLegend: [
      'B = total data blocks = ⌈N / BFR⌉',
      'BFR = Blocking Factor = ⌊BlockSize / RecordSize⌋',
      'f = index fanout entries per index block',
    ],
    promptQuestion:
      'Why do database storage engines prefer Indexed (B+ Tree) files over pure Sequential or pure Direct files?',
    practicalApplication:
      'Supports both fast point lookups (`WHERE id = 420`) and ordered range scans (`WHERE id >= 400 ORDER BY id`).',
    complexityConsequence:
      'A 3-level B+ tree with fanout f = 200 indexes 8,000,000 blocks in just 4 disk page reads.',
    examTrap: 'Sequential files have fast O(N+M) batch updates but terrible O(B) random single-record updates.',
    recommendedLab: DsaLabType.FILE_HANDLING,
    recommendedCalc: 'file_io_calc',
  },
];
