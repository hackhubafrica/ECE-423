import {
  DsaModule,
  DsaQuizQuestion,
  DsaWorkedExample,
} from '../types/coe362';

export const DSA_WORKED_EXAMPLES: DsaWorkedExample[] = [
  {
    id: 'ex-bigo-loop',
    module: DsaModule.ALGORITHMS_ADT,
    title: 'Loop & Recurrence Time Complexity Analysis',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'Determine the tight asymptotic time complexity Θ(·) for: (a) an outer loop running from i = 1 to n with an inner loop `j = i; while (j > 1) j /= 2;`, and (b) the recurrence T(n) = 2T(n/2) + n.',
    given: [
      'Part (a): Outer loop executes n times; inner halving loop executes ⌊log₂(i)⌋ iterations per i',
      'Part (b): Merge Sort divide-and-conquer recurrence T(n) = 2T(n/2) + n, T(1) = 1',
    ],
    find: ['Tight Big-Theta complexity of both fragments'],
    governingPrinciples: [
      'Sum of logarithms: ∑_{i=1..n} log₂(i) = log₂(n!) = Θ(n log n) via Stirling approximation',
      'Master Theorem Case 2: a = 2, b = 2, n^(log_b a) = n¹ matches f(n) = Θ(n) → Θ(n log n)',
    ],
    steps: [
      {
        label: 'Step 1 — Evaluate inner halving work',
        calculation: 'Inner loop runs ⌊log₂ i⌋ times because j halves each step.',
        note: 'Do NOT blindly multiply n × n; halving gives logarithmic inner work.',
      },
      {
        label: 'Step 2 — Sum across i = 1..n',
        calculation: 'T_a(n) = ∑ log₂(i) = log₂(n!) ≈ n log₂(n) − 1.44n = Θ(n log n)',
      },
      {
        label: 'Step 3 — Apply Master Theorem to Part (b)',
        calculation: 'n^(log₂ 2) = n¹ = f(n) → Case 2 gives T_b(n) = Θ(n log n)',
      },
    ],
    finalAnswer: 'Both (a) and (b) run in Θ(n log n) time.',
    examTrap: 'Halving or doubling an index (`j /= 2` or `j *= 2`) contributes O(log n), NOT O(n).',
  },
  {
    id: 'ex-dijkstra-trace',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    title: 'Dijkstra Shortest Path Trace on Weighted Graph',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'Starting at vertex A in our weighted graph (A–B:4, A–C:2, B–C:1, B–D:5, C–E:8, C–D:10, D–E:2, D–F:6, E–F:3), compute the shortest distance from A to F.',
    given: [
      'Edges: (A,B)=4, (A,C)=2, (B,C)=1, (B,D)=5, (C,E)=8, (C,D)=10, (D,E)=2, (D,F)=6, (E,F)=3',
      'Source vertex = A',
    ],
    find: ['Shortest path distance dist[F] and predecessor chain'],
    governingPrinciples: [
      'Greedy settlement: always extract unsettled vertex u with minimum dist[u]',
      'Edge relaxation: if dist[u] + w(u,v) < dist[v], update dist[v] = dist[u] + w(u,v)',
    ],
    steps: [
      {
        label: 'Init & Settle A (d=0)',
        calculation: 'dist[A]=0, dist[B]=4, dist[C]=2, others = ∞',
      },
      {
        label: 'Settle C (d=2)',
        calculation: 'Via C: dist[B] improves to min(4, 2+1)=3; dist[E]=2+8=10; dist[D]=2+10=12',
      },
      {
        label: 'Settle B (d=3) & D (d=8)',
        calculation: 'From B(3): dist[D]=min(12, 3+5)=8. Next settle D(8): dist[E]=min(10, 8+2)=10, dist[F]=8+6=14.',
      },
      {
        label: 'Settle E (d=10) & F (d=13)',
        calculation: 'From E(10): dist[F] = min(14, 10+3) = 13 via A → C → B → D → E → F.',
      },
    ],
    finalAnswer: 'Minimum distance A → F is 13 along path A → C → B → D → E → F.',
    examTrap: 'Do not stop when F is first discovered at distance 14 via D—wait until F is extracted/settled.',
  },
  {
    id: 'ex-heap-fit',
    module: DsaModule.MEMORY_MANAGEMENT,
    title: 'First-Fit vs. Best-Fit vs. Worst-Fit Heap Allocation',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'A heap has three free holes in order: Hole 1 = 192 KB, Hole 2 = 96 KB, Hole 3 = 304 KB. Sequential malloc requests arrive for 80 KB and then 180 KB. Compare First-Fit and Best-Fit.',
    given: ['Free holes: [192 KB, 96 KB, 304 KB]', 'Requests: Req1 = 80 KB, Req2 = 180 KB'],
    find: ['Placement outcome and external fragmentation for First-Fit vs. Best-Fit'],
    governingPrinciples: [
      'First-Fit selects the first free block with size ≥ request',
      'Best-Fit selects the smallest free block with size ≥ request',
    ],
    steps: [
      {
        label: 'First-Fit Placement',
        calculation: 'Req1(80) → Hole 1 (192 → 112 left). Req2(180) → skips 112 & 96, fits Hole 3 (304 → 124 left).',
        note: 'Both requests succeed; remaining holes: [112, 96, 124].',
      },
      {
        label: 'Best-Fit Placement',
        calculation: 'Req1(80) → Hole 2 (96 → 16 KB sliver left). Req2(180) → Hole 1 (192 → 12 KB sliver left).',
        note: 'Both requests succeed, leaving [12, 16, 304] with LargestFree = 304 KB!',
      },
    ],
    finalAnswer:
      'Best-Fit preserves the large 304 KB block here, though it created tiny 12 KB and 16 KB slivers; First-Fit left balanced 96–124 KB holes.',
    examTrap: 'Never report total free RAM without checking whether the LargestFreeHole satisfies the incoming contiguous request.',
  },
  {
    id: 'ex-file-blocking',
    module: DsaModule.FILE_HANDLING_DB,
    title: 'Disk Block Seeks: Sequential vs. Direct vs. Indexed File',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A database stores N = 120,000 fixed-length records (200 bytes each) on disk blocks of 4,096 bytes. Compare average block reads to find 1 record in: (a) Sequential file, (b) Direct Hashed file (90% hit in 1 seek, 10% 1 overflow seek), and (c) 2-level Indexed B+ tree file.',
    given: ['N = 120,000 records', 'Record size R = 200 B', 'Block size B_size = 4,096 B'],
    find: ['Blocking Factor (BFR), total data blocks B, and average disk block reads'],
    governingPrinciples: [
      'BFR = ⌊B_size / R⌋ (unspanned records per block)',
      'Total blocks B = ⌈N / BFR⌉',
    ],
    steps: [
      {
        label: 'Step 1 — Compute Blocking Factor & Total Blocks',
        calculation: 'BFR = ⌊4096 / 200⌋ = 20 records/block. Total blocks B = ⌈120,000 / 20⌉ = 6,000 blocks.',
      },
      {
        label: 'Step 2 — Sequential File Average Reads',
        calculation: 'Linear scan average = B / 2 = 6,000 / 2 = 3,000 block reads.',
      },
      {
        label: 'Step 3 — Direct Hashed & 2-Level Indexed Reads',
        calculation: 'Direct avg = 0.9(1) + 0.1(2) = 1.1 block reads. 2-level B+ tree = 2 index reads + 1 data leaf = 3 block reads.',
      },
    ],
    finalAnswer:
      'BFR = 20, B = 6,000 blocks. Average reads: Sequential = 3,000 · Indexed = 3 · Direct = 1.1.',
    examTrap: 'Always use floor `⌊BlockSize / RecordSize⌋` for unspanned records—a record cannot split across blocks unless explicitly spanned.',
  },
];

export const DSA_QUIZ_BANK: DsaQuizQuestion[] = [
  {
    id: 'q362-1',
    module: DsaModule.ALGORITHMS_ADT,
    topic: 'Types of Algorithms (Store/Search/List/Update)',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which data structure delivers O(1) average time for storing, searching, and updating by key, yet CANNOT list records in sorted key order in O(n) time without extra sorting?',
    options: [
      'Hash Table',
      'Balanced Binary Search Tree (AVL / Red-Black)',
      'Sorted Dynamic Array',
      'Doubly Linked List (sorted)',
    ],
    correctIndex: 0,
    formulaHint: 'Hashing scatters keys pseudo-randomly across buckets via h(k) mod M.',
    explanation:
      'A Hash Table achieves O(1) average store, search, and update, but hashing destroys key ordering so sorted listing requires extracting and sorting all n keys in O(n log n).',
  },
  {
    id: 'q362-2',
    module: DsaModule.ALGORITHMS_ADT,
    topic: 'ADT Representation in Java vs. C++',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'When implementing a Stack or List ADT, how do Java and C++ primarily differ in storing generic user-defined objects inside a linked node?',
    options: [
      'Java stores object references (pointers to heap objects) managed by GC; C++ can embed value structs inline or hold raw/smart pointers requiring explicit destructor/RAII lifetime management',
      'C++ cannot support generic ADTs without garbage collection',
      'Java stores all linked list nodes contiguously on the stack frame',
      'Both Java and C++ force manual `free()` calls for every unlinked node',
    ],
    correctIndex: 0,
    formulaHint: 'ADT separates interface from memory ownership semantics.',
    explanation:
      'Java objects live on the GC-managed heap accessed via references, whereas C++ templates let nodes embed values directly by value or own heap memory via pointers/RAII.',
  },
  {
    id: 'q362-3',
    module: DsaModule.ALGORITHMS_ADT,
    topic: 'Big-O Complexity Analysis',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'What is the worst-case time complexity of inserting 1 element at index 0 of a sorted contiguous array of n integers vs. inserting at the head of a singly linked list?',
    options: [
      'Sorted array: O(n) · Singly linked list: O(1)',
      'Sorted array: O(log n) · Singly linked list: O(n)',
      'Sorted array: O(1) · Singly linked list: O(1)',
      'Sorted array: O(n log n) · Singly linked list: O(log n)',
    ],
    correctIndex: 0,
    formulaHint: 'Contiguous memory requires shifting all n elements; head pointer takes 2 pointer assignments.',
    explanation:
      'Prepending to an array shifts all n existing elements one slot right (O(n)), whereas prepending to a linked list only updates `newNode->next = head; head = newNode` in O(1).',
  },
  {
    id: 'q362-4',
    module: DsaModule.LINKED_STRUCTURES,
    topic: 'Linearly Linked Lists (Singly vs Doubly)',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Given ONLY a pointer `p` to an interior node (not the tail) in a singly linked list vs. a doubly linked list, what is the time complexity to delete node `p` using standard predecessor relinking?',
    options: [
      'O(n) in singly linked list (must scan from head for predecessor) vs. O(1) in doubly linked list (`p->prev` known)',
      'O(1) in both singly and doubly linked lists',
      'O(n) in both singly and doubly linked lists',
      'O(log n) in doubly linked lists',
    ],
    correctIndex: 0,
    formulaHint: 'Deletion updates predecessor.next; doubly linked nodes already hold predecessor in prev.',
    explanation:
      'Singly linked lists only point forward, requiring an O(n) traversal from `head` to find `prev`. Doubly linked lists store `p->prev`, enabling immediate O(1) unlinking.',
  },
  {
    id: 'q362-5',
    module: DsaModule.LINKED_STRUCTURES,
    topic: 'Multi-Linked Structures',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'Which scenario best exemplifies a multi-linked data structure rather than a simple doubly linked list?',
    options: [
      'A sparse matrix where each non-zero node contains both `nextInRow` and `nextInCol` pointers for orthogonal traversal',
      'A circular buffer implemented inside a fixed array',
      'A singly linked stack supporting only push and pop',
      'A doubly linked playlist traversing one song list forward and backward',
    ],
    correctIndex: 0,
    formulaHint: 'Multi-linked nodes belong simultaneously to two or more distinct logical chains.',
    explanation:
      'A doubly linked list maintains reverse pointers on ONE sequence, whereas a sparse matrix (or student-course mesh) links each node across separate row and column chains.',
  },
  {
    id: 'q362-6',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    topic: 'Graph Adjacency Representations',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'For a sparse directed graph with V = 10,000 vertices and E = 25,000 edges, which representation uses dramatically less memory and why?',
    options: [
      'Adjacency List: O(V + E) space (~35k entries) vs. Adjacency Matrix O(V²) (100M entries)',
      'Adjacency Matrix: O(V) space vs. Adjacency List O(E²)',
      'Both require identical Θ(V²) memory',
      'Sequential array of edges requires O(1) neighbor enumeration',
    ],
    correctIndex: 0,
    formulaHint: 'Compare 10,000² = 10⁸ against 10,000 + 25,000.',
    explanation:
      'An adjacency matrix allocates V² cells regardless of edge sparsity, whereas a multi-linked adjacency list allocates only O(V + E) nodes.',
  },
  {
    id: 'q362-7',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    topic: 'Graph Traversal (BFS vs DFS vs Dijkstra)',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which auxiliary data structures natively drive Breadth-First Search (BFS), Depth-First Search (DFS), and Dijkstra’s Shortest Path respectively?',
    options: [
      'BFS: FIFO Queue · DFS: LIFO Stack · Dijkstra: Min-Priority Queue',
      'BFS: LIFO Stack · DFS: FIFO Queue · Dijkstra: Hash Table',
      'BFS: Priority Queue · DFS: Circular Queue · Dijkstra: Stack',
      'All three require a FIFO Queue',
    ],
    correctIndex: 0,
    formulaHint: 'Level-order = FIFO; deep backtracking = LIFO; minimum cumulative weight = Min-Heap.',
    explanation:
      'BFS visits vertices in order of hop distance using a FIFO Queue, DFS explores deepest branches via a LIFO Stack (or call stack), and Dijkstra extracts minimum distance via a Min-Priority Queue.',
  },
  {
    id: 'q362-8',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    topic: 'Sorting & Searching Complexity',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'Which sorting algorithm guarantees O(n log n) worst-case time AND preserves relative order of equal keys (stability), making it ideal for external/database multi-key sorting?',
    options: [
      'Merge Sort',
      'Quick Sort (last-element pivot)',
      'Heap Sort',
      'Insertion Sort',
    ],
    correctIndex: 0,
    formulaHint: 'Quick Sort is O(n²) worst-case & unstable; Heap Sort is unstable.',
    explanation:
      'Merge Sort guarantees Θ(n log n) across all inputs and is stable when merging `left[i] <= right[j]` first.',
  },
  {
    id: 'q362-9',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    topic: 'Binary Search & Hashing Load Factor',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'A hash table of M = 11 buckets uses `h(k) = k mod 11` with linear probing. Keys 22, 33, and 44 are inserted in order. Which bucket index receives key 44?',
    options: [
      'Bucket 2 (probes 0 occupied by 22, 1 occupied by 33, lands at 2)',
      'Bucket 0 (overwrites 22)',
      'Bucket 4',
      'Bucket 10',
    ],
    correctIndex: 0,
    formulaHint: '22 mod 11 = 0, 33 mod 11 = 0, 44 mod 11 = 0.',
    explanation:
      'All three keys hash to 0. Key 22 takes bucket 0, key 33 probes +1 to bucket 1, and key 44 probes +2 to bucket 2 (demonstrating primary clustering).',
  },
  {
    id: 'q362-10',
    module: DsaModule.MEMORY_MANAGEMENT,
    topic: 'Memory Allocation Fit Strategies',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'Given free heap blocks of sizes [100 KB, 500 KB, 200 KB, 300 KB], where does a 212 KB request get placed under First-Fit vs. Best-Fit?',
    options: [
      'First-Fit → 500 KB block · Best-Fit → 300 KB block',
      'First-Fit → 300 KB block · Best-Fit → 500 KB block',
      'Both choose 300 KB',
      'Best-Fit → 200 KB block',
    ],
    correctIndex: 0,
    formulaHint: 'First-Fit picks the earliest hole ≥ 212 KB; Best-Fit picks the smallest hole ≥ 212 KB.',
    explanation:
      '100 KB is too small, so First-Fit picks 500 KB immediately. Best-Fit inspects all holes ≥ 212 KB (500 KB and 300 KB) and chooses 300 KB (smallest leftover = 88 KB).',
  },
  {
    id: 'q362-11',
    module: DsaModule.MEMORY_MANAGEMENT,
    topic: 'Coalescing & Dangling Pointers',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'What two memory bugs occur in manual C++ heap management when (1) a pointer is `delete`d without setting it to `nullptr` and later dereferenced, versus (2) overwriting the sole pointer to allocated heap memory without calling `delete`?',
    options: [
      '(1) Dangling pointer (use-after-free) and (2) Memory leak',
      '(1) Stack overflow and (2) Internal fragmentation',
      '(1) External fragmentation and (2) Cache miss',
      '(1) Memory leak and (2) Dangling pointer',
    ],
    correctIndex: 0,
    formulaHint: 'Freeing early = dangling pointer; never freeing unreachable memory = leak.',
    explanation:
      'Dereferencing freed memory is a dangling pointer (use-after-free), while losing the last reference to unfreed memory creates a memory leak.',
  },
  {
    id: 'q362-12',
    module: DsaModule.FILE_HANDLING_DB,
    topic: 'Sequential vs. Direct vs. Indexed Files',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which file organization supports BOTH fast O(log_f B) single-record key lookup AND efficient sorted range listing (`WHERE key BETWEEN 1000 AND 1500`) without full-file scans?',
    options: [
      'Indexed / ISAM (B+ Tree) File',
      'Unordered Heap File',
      'Direct Hashed File',
      'Sequential Unindexed Tape File',
    ],
    correctIndex: 0,
    formulaHint: 'B+ tree leaves link data blocks sequentially while upper levels index keys hierarchically.',
    explanation:
      'An Indexed / B+ Tree file locates the starting leaf block in O(log_f B) seeks and then scans linked leaf blocks sequentially for the range.',
  },
  {
    id: 'q362-13',
    module: DsaModule.FILE_HANDLING_DB,
    topic: 'Database Storage & Blocking Factor',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'A disk block holds 4,096 bytes and each fixed-length student database record is 512 bytes. How many blocks are required to store 800 unspanned records?',
    options: [
      '100 blocks (BFR = 8 records/block; 800 / 8 = 100)',
      '800 blocks',
      '128 blocks',
      '50 blocks',
    ],
    correctIndex: 0,
    formulaHint: 'BFR = ⌊4096 / 512⌋ = 8; Blocks = ⌈800 / BFR⌉.',
    explanation:
      'Exactly 8 records of 512 bytes fit per 4,096-byte block (BFR = 8), so 800 records occupy ⌈800 / 8⌉ = 100 disk blocks.',
  },
  {
    id: 'q362-14',
    module: DsaModule.FILE_HANDLING_DB,
    topic: 'Direct File Manipulation & Hashing',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'In Java and C++, which standard APIs allow a program to jump directly to byte offset `recordIndex * sizeof(Record)` inside a direct-access binary file without reading preceding records?',
    options: [
      'Java `RandomAccessFile.seek(pos)` / C++ `fstream::seekg(pos)` & `seekp(pos)`',
      'Java `Scanner.nextLine()` / C++ `std::getline()`',
      'Sequential `BufferedReader` only',
      'Stack `push_back()`',
    ],
    correctIndex: 0,
    formulaHint: 'Direct file handling relies on random-access byte offset seeking.',
    explanation:
      '`RandomAccessFile.seek()` in Java and `seekg`/`seekp` in C++ reposition the OS file descriptor directly to a computed record offset.',
  },
];

export interface DsaCodeSnippet {
  id: string;
  title: string;
  module: DsaModule;
  summary: string;
  javaCode: string;
  cppCode: string;
}

export const DSA_CODE_SNIPPETS: DsaCodeSnippet[] = [
  {
    id: 'code-multi-linked',
    title: 'Multi-Linked Sparse Matrix / Enrollment Node',
    module: DsaModule.LINKED_STRUCTURES,
    summary:
      'Each node sits simultaneously on a horizontal row list (`nextRow`) and vertical column list (`nextCol`).',
    javaCode: `class SparseNode {
    int row, col;
    double value;
    SparseNode nextRow; // horizontal chain
    SparseNode nextCol; // vertical chain

    SparseNode(int r, int c, double val) {
        this.row = r; this.col = c; this.value = val;
    }
}
// Java GC reclaims unlinked nodes automatically
// once both rowHead and colHead chains unlink target.`,
    cppCode: `struct SparseNode {
    int row, col;
    double value;
    SparseNode* nextRow = nullptr; // horizontal chain
    SparseNode* nextCol = nullptr; // vertical chain
};

// C++ must relink BOTH chains before manual delete:
void unlinkNode(SparseNode* prevR, SparseNode* prevC, SparseNode* target) {
    if (prevR) prevR->nextRow = target->nextRow;
    if (prevC) prevC->nextCol = target->nextCol;
    delete target; // prevents memory leak
}`,
  },
  {
    id: 'code-graph-bfs',
    title: 'Adjacency-List Graph BFS Traversal',
    module: DsaModule.GRAPHS_SEARCH_SORT,
    summary:
      'Breadth-first traversal in O(V + E) using an adjacency list and FIFO queue.',
    javaCode: `void bfs(int start, List<List<Integer>> adj) {
    boolean[] visited = new boolean[adj.size()];
    Queue<Integer> q = new ArrayDeque<>();
    visited[start] = true;
    q.offer(start);

    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v : adj.get(u)) {
            if (!visited[v]) {
                visited[v] = true;
                q.offer(v);
            }
        }
    }
}`,
    cppCode: `void bfs(int start, const std::vector<std::vector<int>>& adj) {
    std::vector<bool> visited(adj.size(), false);
    std::queue<int> q;
    visited[start] = true;
    q.push(start);

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
}`,
  },
  {
    id: 'code-direct-file',
    title: 'Direct File Record Seek & Update (Java & C++)',
    module: DsaModule.FILE_HANDLING_DB,
    summary:
      'O(1) direct random-access file read and update using fixed-size record byte offsets.',
    javaCode: `void updateBalance(RandomAccessFile raf, int acctSlot, double delta) throws IOException {
    final int RECORD_BYTES = 16; // 4B id + 8B balance + 4B flags
    long offset = (long) acctSlot * RECORD_BYTES;
    raf.seek(offset);
    int id = raf.readInt();
    double bal = raf.readDouble();
    raf.seek(offset + 4); // jump directly to balance field
    raf.writeDouble(bal + delta);
}`,
    cppCode: `struct AccountRec { int id; double balance; int flags; };

void updateBalance(std::fstream& file, int acctSlot, double delta) {
    std::streamoff offset = static_cast<std::streamoff>(acctSlot) * sizeof(AccountRec);
    AccountRec rec{};
    file.seekg(offset, std::ios::beg);
    file.read(reinterpret_cast<char*>(&rec), sizeof(rec));
    rec.balance += delta;
    file.seekp(offset, std::ios::beg);
    file.write(reinterpret_cast<const char*>(&rec), sizeof(rec));
}`,
  },
];
