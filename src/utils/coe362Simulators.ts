export interface GraphNodePos {
  id: string;
  x: number;
  y: number;
}

export interface GraphEdgeSpec {
  from: string;
  to: string;
  weight: number;
}

export const SAMPLE_GRAPH_NODES: GraphNodePos[] = [
  { id: 'A', x: 70, y: 120 },
  { id: 'B', x: 200, y: 48 },
  { id: 'C', x: 200, y: 192 },
  { id: 'D', x: 350, y: 48 },
  { id: 'E', x: 350, y: 192 },
  { id: 'F', x: 480, y: 120 },
];

export const SAMPLE_GRAPH_EDGES: GraphEdgeSpec[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'E', weight: 8 },
  { from: 'C', to: 'D', weight: 10 },
  { from: 'D', to: 'E', weight: 2 },
  { from: 'D', to: 'F', weight: 6 },
  { from: 'E', to: 'F', weight: 3 },
];

export interface GraphStep {
  step: number;
  current: string;
  visited: string[];
  frontier: string[];
  distances: Record<string, number>;
  treeEdges: string[];
  note: string;
}

export function runGraphTraversal(
  mode: 'bfs' | 'dfs' | 'dijkstra',
  startId = 'A'
): GraphStep[] {
  const adj: Record<string, { to: string; weight: number }[]> = {};
  SAMPLE_GRAPH_NODES.forEach((n) => {
    adj[n.id] = [];
  });
  SAMPLE_GRAPH_EDGES.forEach((e) => {
    adj[e.from].push({ to: e.to, weight: e.weight });
    adj[e.to].push({ to: e.from, weight: e.weight });
  });
  Object.keys(adj).forEach((k) => {
    adj[k].sort((a, b) => a.to.localeCompare(b.to));
  });

  const steps: GraphStep[] = [];
  const edgeKey = (u: string, v: string) => (u < v ? `${u}-${v}` : `${v}-${u}`);

  if (mode === 'bfs') {
    const visited = new Set<string>([startId]);
    const order: string[] = [];
    const queue: string[] = [startId];
    const treeEdges: string[] = [];
    const dist: Record<string, number> = { [startId]: 0 };

    while (queue.length > 0) {
      const u = queue.shift()!;
      order.push(u);
      for (const nb of adj[u]) {
        if (!visited.has(nb.to)) {
          visited.add(nb.to);
          queue.push(nb.to);
          dist[nb.to] = (dist[u] ?? 0) + 1;
          treeEdges.push(edgeKey(u, nb.to));
        }
      }
      steps.push({
        step: steps.length + 1,
        current: u,
        visited: [...order],
        frontier: [...queue],
        distances: { ...dist },
        treeEdges: [...treeEdges],
        note: `Dequeue ${u}; enqueue unvisited neighbors (${queue.join(', ') || 'none'}).`,
      });
    }
    return steps;
  }

  if (mode === 'dfs') {
    const visited = new Set<string>();
    const order: string[] = [];
    const stack: { node: string; parent: string | null }[] = [{ node: startId, parent: null }];
    const treeEdges: string[] = [];
    const dist: Record<string, number> = { [startId]: 0 };

    while (stack.length > 0) {
      const { node: u, parent } = stack.pop()!;
      if (visited.has(u)) continue;
      visited.add(u);
      order.push(u);
      if (parent) {
        treeEdges.push(edgeKey(parent, u));
        dist[u] = (dist[parent] ?? 0) + 1;
      }
      const neighbors = [...adj[u]].reverse();
      for (const nb of neighbors) {
        if (!visited.has(nb.to)) {
          stack.push({ node: nb.to, parent: u });
        }
      }
      steps.push({
        step: steps.length + 1,
        current: u,
        visited: [...order],
        frontier: stack.map((s) => s.node),
        distances: { ...dist },
        treeEdges: [...treeEdges],
        note: `Visit ${u} via LIFO stack; remaining frontier: [${stack.map((s) => s.node).join(', ')}].`,
      });
    }
    return steps;
  }

  // Dijkstra shortest path
  const dist: Record<string, number> = {};
  const parent: Record<string, string | null> = {};
  SAMPLE_GRAPH_NODES.forEach((n) => {
    dist[n.id] = n.id === startId ? 0 : Infinity;
    parent[n.id] = null;
  });
  const settled: string[] = [];
  const settledSet = new Set<string>();
  const treeEdges: string[] = [];

  while (settledSet.size < SAMPLE_GRAPH_NODES.length) {
    let best: string | null = null;
    let bestDist = Infinity;
    for (const n of SAMPLE_GRAPH_NODES) {
      if (!settledSet.has(n.id) && dist[n.id] < bestDist) {
        bestDist = dist[n.id];
        best = n.id;
      }
    }
    if (!best) break;
    settledSet.add(best);
    settled.push(best);
    const p = parent[best];
    if (p) treeEdges.push(edgeKey(p, best));

    const relaxed: string[] = [];
    for (const nb of adj[best]) {
      if (!settledSet.has(nb.to)) {
        const alt = dist[best] + nb.weight;
        if (alt < dist[nb.to]) {
          dist[nb.to] = alt;
          parent[nb.to] = best;
          relaxed.push(`${nb.to}=${alt}`);
        }
      }
    }
    const unsettled = SAMPLE_GRAPH_NODES.map((n) => n.id).filter(
      (id) => !settledSet.has(id) && Number.isFinite(dist[id])
    );
    steps.push({
      step: steps.length + 1,
      current: best,
      visited: [...settled],
      frontier: unsettled,
      distances: { ...dist },
      treeEdges: [...treeEdges],
      note:
        relaxed.length > 0
          ? `Settle ${best} (d=${bestDist}); relaxed edges: ${relaxed.join(', ')}.`
          : `Settle ${best} (d=${bestDist}); no shorter paths found.`,
    });
  }
  return steps;
}

export interface SortStep {
  array: number[];
  highlightIndices: number[];
  sortedIndices: number[];
  comparisons: number;
  swaps: number;
  note: string;
}

export function generateSortTrace(
  algo: 'insertion' | 'merge' | 'quick',
  initial: number[]
): SortStep[] {
  const arr = [...initial];
  const steps: SortStep[] = [
    {
      array: [...arr],
      highlightIndices: [],
      sortedIndices: [],
      comparisons: 0,
      swaps: 0,
      note: 'Initial unsorted array loaded.',
    },
  ];
  let comparisons = 0;
  let swaps = 0;

  if (algo === 'insertion') {
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0 && arr[j] > key) {
        comparisons += 1;
        arr[j + 1] = arr[j];
        swaps += 1;
        steps.push({
          array: [...arr],
          highlightIndices: [j, j + 1],
          sortedIndices: Array.from({ length: i }, (_, k) => k),
          comparisons,
          swaps,
          note: `Shift ${arr[j]} right to insert key ${key}.`,
        });
        j -= 1;
      }
      if (j >= 0) comparisons += 1;
      arr[j + 1] = key;
      steps.push({
        array: [...arr],
        highlightIndices: [j + 1],
        sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
        comparisons,
        swaps,
        note: `Inserted ${key} at sorted prefix index ${j + 1}.`,
      });
    }
    return steps;
  }

  if (algo === 'merge') {
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      mergeSort(l, mid);
      mergeSort(mid + 1, r);

      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        if (left[i] <= right[j]) {
          arr[k] = left[i++];
        } else {
          arr[k] = right[j++];
        }
        swaps += 1;
        steps.push({
          array: [...arr],
          highlightIndices: [k],
          sortedIndices: l === 0 && r === arr.length - 1 ? Array.from({ length: k + 1 }, (_, x) => x) : [],
          comparisons,
          swaps,
          note: `Merged ${arr[k]} into slice [${l}..${r}] at index ${k}.`,
        });
        k += 1;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        swaps += 1;
        k += 1;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        swaps += 1;
        k += 1;
      }
      steps.push({
        array: [...arr],
        highlightIndices: Array.from({ length: r - l + 1 }, (_, idx) => l + idx),
        sortedIndices: l === 0 && r === arr.length - 1 ? Array.from({ length: arr.length }, (_, x) => x) : [],
        comparisons,
        swaps,
        note: `Completed merge of subarray [${l}..${r}].`,
      });
    };
    mergeSort(0, arr.length - 1);
    return steps;
  }

  // Quick sort (Lomuto partition)
  const fixed = new Set<number>();
  const quickSort = (low: number, high: number) => {
    if (low > high) return;
    if (low === high) {
      fixed.add(low);
      return;
    }
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      comparisons += 1;
      if (arr[j] <= pivot) {
        i += 1;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps += 1;
        }
        steps.push({
          array: [...arr],
          highlightIndices: [i, j, high],
          sortedIndices: Array.from(fixed),
          comparisons,
          swaps,
          note: `Partition pivot=${pivot}: placed ${arr[i]} ≤ ${pivot} at index ${i}.`,
        });
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    swaps += 1;
    const pIdx = i + 1;
    fixed.add(pIdx);
    steps.push({
      array: [...arr],
      highlightIndices: [pIdx],
      sortedIndices: Array.from(fixed),
      comparisons,
      swaps,
      note: `Pivot ${pivot} settled at final sorted position ${pIdx}.`,
    });
    quickSort(low, pIdx - 1);
    quickSort(pIdx + 1, high);
  };
  quickSort(0, arr.length - 1);
  steps.push({
    array: [...arr],
    highlightIndices: [],
    sortedIndices: Array.from({ length: arr.length }, (_, x) => x),
    comparisons,
    swaps,
    note: 'Quick Sort complete — all pivots settled.',
  });
  return steps;
}

export interface SearchStep {
  low: number;
  high: number;
  probe: number;
  comparisons: number;
  foundIndex: number | null;
  note: string;
}

export function generateSearchTrace(
  algo: 'linear' | 'binary',
  arr: number[],
  target: number
): SearchStep[] {
  const steps: SearchStep[] = [];
  let comparisons = 0;

  if (algo === 'linear') {
    for (let i = 0; i < arr.length; i++) {
      comparisons += 1;
      const hit = arr[i] === target;
      steps.push({
        low: 0,
        high: arr.length - 1,
        probe: i,
        comparisons,
        foundIndex: hit ? i : null,
        note: hit
          ? `Match! Found ${target} at index ${i} after ${comparisons} comparisons.`
          : `Checked index ${i} (${arr[i]} ≠ ${target}).`,
      });
      if (hit) return steps;
    }
    steps.push({
      low: 0,
      high: arr.length - 1,
      probe: -1,
      comparisons,
      foundIndex: null,
      note: `Target ${target} not present after scanning all ${arr.length} elements.`,
    });
    return steps;
  }

  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    if (arr[mid] === target) {
      steps.push({
        low,
        high,
        probe: mid,
        comparisons,
        foundIndex: mid,
        note: `Binary Search HIT: arr[${mid}] = ${target} in ${comparisons} comparisons.`,
      });
      return steps;
    }
    const goRight = arr[mid] < target;
    steps.push({
      low,
      high,
      probe: mid,
      comparisons,
      foundIndex: null,
      note: goRight
        ? `arr[${mid}]=${arr[mid]} < ${target} → discard left half, search [${mid + 1}..${high}].`
        : `arr[${mid}]=${arr[mid]} > ${target} → discard right half, search [${low}..${mid - 1}].`,
    });
    if (goRight) low = mid + 1;
    else high = mid - 1;
  }
  steps.push({
    low,
    high,
    probe: -1,
    comparisons,
    foundIndex: null,
    note: `Search bounds crossed (low > high); ${target} not in sorted array.`,
  });
  return steps;
}

export type AllocationStrategy = 'first_fit' | 'best_fit' | 'worst_fit';

export interface HeapBlock {
  id: string;
  startKb: number;
  sizeKb: number;
  status: 'free' | 'allocated';
  label: string;
}

export const INITIAL_HEAP_BLOCKS: HeapBlock[] = [
  { id: 'blk-1', startKb: 0, sizeKb: 160, status: 'allocated', label: 'OS / Vector[64]' },
  { id: 'blk-2', startKb: 160, sizeKb: 192, status: 'free', label: 'Free Hole A' },
  { id: 'blk-3', startKb: 352, sizeKb: 128, status: 'allocated', label: 'Graph AdjList' },
  { id: 'blk-4', startKb: 480, sizeKb: 96, status: 'free', label: 'Free Hole B' },
  { id: 'blk-5', startKb: 576, sizeKb: 144, status: 'allocated', label: 'B+ Index Cache' },
  { id: 'blk-6', startKb: 720, sizeKb: 304, status: 'free', label: 'Free Hole C' },
];

export function allocateHeapBlock(
  blocks: HeapBlock[],
  strategy: AllocationStrategy,
  sizeKb: number,
  label: string
): { blocks: HeapBlock[]; success: boolean; message: string } {
  const candidates = blocks
    .map((b, idx) => ({ b, idx }))
    .filter(({ b }) => b.status === 'free' && b.sizeKb >= sizeKb);

  if (candidates.length === 0) {
    return {
      blocks,
      success: false,
      message: `Allocation failed (${sizeKb} KB): no single contiguous free hole is large enough (external fragmentation).`,
    };
  }

  let chosen = candidates[0];
  if (strategy === 'best_fit') {
    chosen = candidates.reduce((best, cur) =>
      cur.b.sizeKb < best.b.sizeKb ? cur : best
    );
  } else if (strategy === 'worst_fit') {
    chosen = candidates.reduce((worst, cur) =>
      cur.b.sizeKb > worst.b.sizeKb ? cur : worst
    );
  }

  const next = [...blocks];
  const target = chosen.b;
  const newId = `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const allocated: HeapBlock = {
    id: newId,
    startKb: target.startKb,
    sizeKb,
    status: 'allocated',
    label: label.trim() || `malloc(${sizeKb}K)`,
  };

  if (target.sizeKb === sizeKb) {
    next.splice(chosen.idx, 1, allocated);
  } else {
    const remainder: HeapBlock = {
      id: `${target.id}-rem-${Math.floor(Math.random() * 1000)}`,
      startKb: target.startKb + sizeKb,
      sizeKb: target.sizeKb - sizeKb,
      status: 'free',
      label: 'Free Hole',
    };
    next.splice(chosen.idx, 1, allocated, remainder);
  }

  return {
    blocks: next,
    success: true,
    message: `${strategy.replace('_', '-').toUpperCase()} placed ${allocated.label} (${sizeKb} KB) at offset ${target.startKb} KB (chosen from ${candidates.length} eligible holes).`,
  };
}

export function freeHeapBlock(
  blocks: HeapBlock[],
  blockId: string,
  coalesce: boolean
): HeapBlock[] {
  const updated: HeapBlock[] = blocks.map((b) =>
    b.id === blockId ? { ...b, status: 'free', label: 'Freed Hole' } : b
  );
  if (!coalesce) return updated;

  const merged: HeapBlock[] = [];
  for (const blk of updated) {
    const prev = merged[merged.length - 1];
    if (prev && prev.status === 'free' && blk.status === 'free') {
      prev.sizeKb += blk.sizeKb;
      prev.label = 'Coalesced Free';
    } else {
      merged.push({ ...blk });
    }
  }
  return merged;
}

export function computeHeapMetrics(blocks: HeapBlock[]) {
  const totalKb = blocks.reduce((acc, b) => acc + b.sizeKb, 0);
  const freeBlocks = blocks.filter((b) => b.status === 'free');
  const totalFreeKb = freeBlocks.reduce((acc, b) => acc + b.sizeKb, 0);
  const totalUsedKb = totalKb - totalFreeKb;
  const largestFreeKb = freeBlocks.reduce((m, b) => Math.max(m, b.sizeKb), 0);
  const externalFragPct =
    totalFreeKb > 0 ? ((totalFreeKb - largestFreeKb) / totalFreeKb) * 100 : 0;
  return {
    totalKb,
    totalFreeKb,
    totalUsedKb,
    largestFreeKb,
    freeHoleCount: freeBlocks.length,
    externalFragPct,
  };
}
