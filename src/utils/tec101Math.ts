// Deterministic computation engines for TEC 101 Basic Engineering Mathematics I

export interface SetOperationResult {
  universal: number[];
  setA: number[];
  setB: number[];
  union: number[];
  intersection: number[];
  complementA: number[];
  complementB: number[];
  diffAB: number[];
  diffBA: number[];
  symDiff: number[];
  deMorganUnionLHS: number[];
  deMorganUnionRHS: number[];
  deMorganVerified: boolean;
}

export function evaluateSetOperations(
  universal: number[],
  rawA: number[],
  rawB: number[]
): SetOperationResult {
  const uSet = Array.from(new Set(universal)).sort((x, y) => x - y);
  const uLookup = new Set(uSet);
  const aSet = new Set(rawA.filter((x) => uLookup.has(x)));
  const bSet = new Set(rawB.filter((x) => uLookup.has(x)));

  const union = uSet.filter((x) => aSet.has(x) || bSet.has(x));
  const intersection = uSet.filter((x) => aSet.has(x) && bSet.has(x));
  const complementA = uSet.filter((x) => !aSet.has(x));
  const complementB = uSet.filter((x) => !bSet.has(x));
  const diffAB = uSet.filter((x) => aSet.has(x) && !bSet.has(x));
  const diffBA = uSet.filter((x) => bSet.has(x) && !aSet.has(x));
  const symDiff = uSet.filter((x) => aSet.has(x) !== bSet.has(x));

  const unionLookup = new Set(union);
  const deMorganUnionLHS = uSet.filter((x) => !unionLookup.has(x));
  const compALookup = new Set(complementA);
  const compBLookup = new Set(complementB);
  const deMorganUnionRHS = uSet.filter((x) => compALookup.has(x) && compBLookup.has(x));
  const deMorganVerified =
    deMorganUnionLHS.length === deMorganUnionRHS.length &&
    deMorganUnionLHS.every((v, idx) => v === deMorganUnionRHS[idx]);

  return {
    universal: uSet,
    setA: Array.from(aSet).sort((x, y) => x - y),
    setB: Array.from(bSet).sort((x, y) => x - y),
    union,
    intersection,
    complementA,
    complementB,
    diffAB,
    diffBA,
    symDiff,
    deMorganUnionLHS,
    deMorganUnionRHS,
    deMorganVerified,
  };
}

export interface PartialFractionResult {
  valid: boolean;
  caseLabel: string;
  p: number;
  q: number;
  r1: number;
  r2: number;
  coeffA: number;
  coeffB: number;
  expandedDenomB: number;
  expandedDenomC: number;
  decompositionText: string;
  steps: string[];
}

/**
 * Solves (p*x + q) / ((x - r1)(x - r2)) into A/(x - r1) + B/(x - r2),
 * automatically handling repeated linear roots when r1 === r2:
 * A/(x - r1) + B/(x - r1)^2
 */
export function solvePartialFractions(
  p: number,
  q: number,
  r1: number,
  r2: number
): PartialFractionResult {
  const expandedDenomB = -(r1 + r2);
  const expandedDenomC = r1 * r2;

  if (Math.abs(r1 - r2) < 1e-9) {
    // Repeated factor (x - r1)^2 => p*x + q = A(x - r1) + B => A = p, B = p*r1 + q
    const coeffA = p;
    const coeffB = p * r1 + q;
    return {
      valid: true,
      caseLabel: 'Repeated Linear Factor (x − r)²',
      p,
      q,
      r1,
      r2,
      coeffA,
      coeffB,
      expandedDenomB,
      expandedDenomC,
      decompositionText: `${coeffA.toFixed(3)} / (x ${r1 >= 0 ? '−' : '+'} ${Math.abs(r1)}) + ${coeffB.toFixed(3)} / (x ${r1 >= 0 ? '−' : '+'} ${Math.abs(r1)})²`,
      steps: [
        `Denominator has repeated root r = ${r1}: (x ${r1 >= 0 ? '−' : '+'} ${Math.abs(r1)})²`,
        `Identity: ${p}x + (${q}) = A(x − (${r1})) + B`,
        `Equate x¹ coefficient: A = ${p.toFixed(3)}`,
        `Substitute x = ${r1}: B = ${p}(${r1}) + (${q}) = ${coeffB.toFixed(3)}`,
      ],
    };
  }

  const coeffA = (p * r1 + q) / (r1 - r2);
  const coeffB = (p * r2 + q) / (r2 - r1);
  return {
    valid: true,
    caseLabel: 'Distinct Linear Factors (x − r₁)(x − r₂)',
    p,
    q,
    r1,
    r2,
    coeffA,
    coeffB,
    expandedDenomB,
    expandedDenomC,
    decompositionText: `${coeffA.toFixed(3)} / (x ${r1 >= 0 ? '−' : '+'} ${Math.abs(r1)}) + ${coeffB.toFixed(3)} / (x ${r2 >= 0 ? '−' : '+'} ${Math.abs(r2)})`,
    steps: [
      `Factorized denominator: x² + (${expandedDenomB})x + (${expandedDenomC}) = (x − (${r1}))(x − (${r2}))`,
      `Cover-up / Heaviside identity: ${p}x + (${q}) = A(x − (${r2})) + B(x − (${r1}))`,
      `Set x = ${r1}: A = (${p}·${r1} + (${q})) / (${r1} − (${r2})) = ${coeffA.toFixed(4)}`,
      `Set x = ${r2}: B = (${p}·${r2} + (${q})) / (${r2} − (${r1})) = ${coeffB.toFixed(4)}`,
    ],
  };
}

export interface SyntheticDivisionResult {
  coeffs: number[]; // [a3, a2, a1, a0] for a3 x^3 + a2 x^2 + a1 x + a0
  divisorRoot: number; // c for (x - c)
  quotientCoeffs: number[]; // [q2, q1, q0]
  remainder: number;
  isFactor: boolean;
  pAtRoot: number;
}

export function evaluateCubicSyntheticDivision(
  a3: number,
  a2: number,
  a1: number,
  a0: number,
  c: number
): SyntheticDivisionResult {
  const q2 = a3;
  const q1 = a2 + q2 * c;
  const q0 = a1 + q1 * c;
  const remainder = a0 + q0 * c;
  const pAtRoot = a3 * c * c * c + a2 * c * c + a1 * c + a0;
  return {
    coeffs: [a3, a2, a1, a0],
    divisorRoot: c,
    quotientCoeffs: [q2, q1, q0],
    remainder,
    isFactor: Math.abs(remainder) < 1e-6,
    pAtRoot,
  };
}

export interface TrigHyperbolicEval {
  x: number;
  sinX: number;
  cosX: number;
  tanX: number | null;
  sinhX: number;
  coshX: number;
  tanhX: number;
  expX: number;
  expNegX: number;
  lnX: number | null;
  hyperbolicIdentityError: number;
  trigIdentityError: number;
}

export function evaluateTrigAndHyperbolic(x: number): TrigHyperbolicEval {
  const sinX = Math.sin(x);
  const cosX = Math.cos(x);
  const tanX = Math.abs(cosX) < 1e-4 ? null : sinX / cosX;
  const expX = Math.exp(x);
  const expNegX = Math.exp(-x);
  const sinhX = (expX - expNegX) / 2;
  const coshX = (expX + expNegX) / 2;
  const tanhX = sinhX / coshX;
  const lnX = x > 0 ? Math.log(x) : null;

  return {
    x,
    sinX,
    cosX,
    tanX,
    sinhX,
    coshX,
    tanhX,
    expX,
    expNegX,
    lnX,
    hyperbolicIdentityError: Math.abs(coshX * coshX - sinhX * sinhX - 1),
    trigIdentityError: Math.abs(cosX * cosX + sinX * sinX - 1),
  };
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface VectorAnalysisResult {
  a: Vec3;
  b: Vec3;
  sum: Vec3;
  diff: Vec3;
  magA: number;
  magB: number;
  unitA: Vec3;
  unitB: Vec3;
  dot: number;
  angleDeg: number;
  scalarProjAonB: number;
  cross: Vec3;
  crossMag: number; // parallelogram area
  triangleArea: number;
  ratioPoint: Vec3; // divides A->B in ratio m:n => (nA + mB)/(m+n)
  orthogonal: boolean;
  parallel: boolean;
}

export function analyzeVectors(
  a: Vec3,
  b: Vec3,
  ratioM = 2,
  ratioN = 1
): VectorAnalysisResult {
  const sum = { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
  const diff = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const magA = Math.hypot(a.x, a.y, a.z);
  const magB = Math.hypot(b.x, b.y, b.z);
  const unitA =
    magA > 1e-9 ? { x: a.x / magA, y: a.y / magA, z: a.z / magA } : { x: 0, y: 0, z: 0 };
  const unitB =
    magB > 1e-9 ? { x: b.x / magB, y: b.y / magB, z: b.z / magB } : { x: 0, y: 0, z: 0 };

  const dot = a.x * b.x + a.y * b.y + a.z * b.z;
  const cosTheta =
    magA > 1e-9 && magB > 1e-9 ? Math.max(-1, Math.min(1, dot / (magA * magB))) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  const scalarProjAonB = magB > 1e-9 ? dot / magB : 0;

  const cross: Vec3 = {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
  const crossMag = Math.hypot(cross.x, cross.y, cross.z);
  const denom = ratioM + ratioN || 1;
  const ratioPoint: Vec3 = {
    x: (ratioN * a.x + ratioM * b.x) / denom,
    y: (ratioN * a.y + ratioM * b.y) / denom,
    z: (ratioN * a.z + ratioM * b.z) / denom,
  };

  return {
    a,
    b,
    sum,
    diff,
    magA,
    magB,
    unitA,
    unitB,
    dot,
    angleDeg,
    scalarProjAonB,
    cross,
    crossMag,
    triangleArea: 0.5 * crossMag,
    ratioPoint,
    orthogonal: magA > 1e-9 && magB > 1e-9 && Math.abs(dot) < 1e-6,
    parallel: magA > 1e-9 && magB > 1e-9 && crossMag < 1e-6,
  };
}

export interface Matrix3AnalysisResult {
  detA: number;
  transpose: number[][];
  inverse: number[][] | null;
  rank: number;
  cramerDx: number;
  cramerDy: number;
  cramerDz: number;
  solution: number[] | null;
  residualNorm: number | null;
  homogeneousStatus: 'Trivial Only (x = 0)' | 'Non-Trivial Infinite Nullspace (det A = 0)';
  luValid: boolean;
  luL: number[][] | null;
  luU: number[][] | null;
  luY: number[] | null;
  rowOpTrace: { label: string; matrix: number[][] }[];
}

function det3(m: number[][]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function cloneMat(m: number[][]): number[][] {
  return m.map((r) => [...r]);
}

export function analyzeMatrix3x3(A: number[][], b: number[]): Matrix3AnalysisResult {
  const detA = det3(A);
  const transpose = [
    [A[0][0], A[1][0], A[2][0]],
    [A[0][1], A[1][1], A[2][1]],
    [A[0][2], A[1][2], A[2][2]],
  ];

  // Cramer's rule determinants
  const mDx = cloneMat(A);
  mDx[0][0] = b[0];
  mDx[1][0] = b[1];
  mDx[2][0] = b[2];
  const mDy = cloneMat(A);
  mDy[0][1] = b[0];
  mDy[1][1] = b[1];
  mDy[2][1] = b[2];
  const mDz = cloneMat(A);
  mDz[0][2] = b[0];
  mDz[1][2] = b[1];
  mDz[2][2] = b[2];

  const cramerDx = det3(mDx);
  const cramerDy = det3(mDy);
  const cramerDz = det3(mDz);

  // Gauss elimination on augmented [A | b] for rank & row-op trace
  const aug = [
    [A[0][0], A[0][1], A[0][2], b[0]],
    [A[1][0], A[1][1], A[1][2], b[1]],
    [A[2][0], A[2][1], A[2][2], b[2]],
  ];
  const rowOpTrace: { label: string; matrix: number[][] }[] = [
    { label: 'Initial Augmented Matrix [A | b]', matrix: cloneMat(aug) },
  ];

  let pivotRow = 0;
  for (let col = 0; col < 3 && pivotRow < 3; col++) {
    let best = pivotRow;
    for (let r = pivotRow + 1; r < 3; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[best][col])) best = r;
    }
    if (Math.abs(aug[best][col]) < 1e-9) continue;
    if (best !== pivotRow) {
      const tmp = aug[pivotRow];
      aug[pivotRow] = aug[best];
      aug[best] = tmp;
      rowOpTrace.push({
        label: `Swap R${pivotRow + 1} ↔ R${best + 1}`,
        matrix: cloneMat(aug),
      });
    }
    const piv = aug[pivotRow][col];
    for (let r = pivotRow + 1; r < 3; r++) {
      const factor = aug[r][col] / piv;
      if (Math.abs(factor) > 1e-9) {
        for (let k = col; k < 4; k++) {
          aug[r][k] -= factor * aug[pivotRow][k];
        }
        rowOpTrace.push({
          label: `R${r + 1} ← R${r + 1} − (${factor.toFixed(2)})·R${pivotRow + 1}`,
          matrix: cloneMat(aug),
        });
      }
    }
    pivotRow += 1;
  }

  let rank = 0;
  for (let r = 0; r < 3; r++) {
    if (Math.abs(aug[r][0]) > 1e-7 || Math.abs(aug[r][1]) > 1e-7 || Math.abs(aug[r][2]) > 1e-7) {
      rank += 1;
    }
  }

  let inverse: number[][] | null = null;
  let solution: number[] | null = null;
  let residualNorm: number | null = null;

  if (Math.abs(detA) > 1e-9) {
    // Adjugate / det(A)
    const c00 = A[1][1] * A[2][2] - A[1][2] * A[2][1];
    const c01 = -(A[1][0] * A[2][2] - A[1][2] * A[2][0]);
    const c02 = A[1][0] * A[2][1] - A[1][1] * A[2][0];

    const c10 = -(A[0][1] * A[2][2] - A[0][2] * A[2][1]);
    const c11 = A[0][0] * A[2][2] - A[0][2] * A[2][0];
    const c12 = -(A[0][0] * A[2][1] - A[0][1] * A[2][0]);

    const c20 = A[0][1] * A[1][2] - A[0][2] * A[1][1];
    const c21 = -(A[0][0] * A[1][2] - A[0][2] * A[1][0]);
    const c22 = A[0][0] * A[1][1] - A[0][1] * A[1][0];

    inverse = [
      [c00 / detA, c10 / detA, c20 / detA],
      [c01 / detA, c11 / detA, c21 / detA],
      [c02 / detA, c12 / detA, c22 / detA],
    ];

    solution = [cramerDx / detA, cramerDy / detA, cramerDz / detA];
    const r0 = A[0][0] * solution[0] + A[0][1] * solution[1] + A[0][2] * solution[2] - b[0];
    const r1 = A[1][0] * solution[0] + A[1][1] * solution[1] + A[1][2] * solution[2] - b[1];
    const r2 = A[2][0] * solution[0] + A[2][1] * solution[1] + A[2][2] * solution[2] - b[2];
    residualNorm = Math.hypot(r0, r1, r2);
  }

  // Doolittle LU decomposition without pivoting (unit diagonal L)
  let luValid = true;
  const L = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const U = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];

  for (let i = 0; i < 3; i++) {
    for (let k = i; k < 3; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
      U[i][k] = A[i][k] - sum;
    }
    if (Math.abs(U[i][i]) < 1e-8) {
      luValid = false;
      break;
    }
    for (let k = i + 1; k < 3; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
      L[k][i] = (A[k][i] - sum) / U[i][i];
    }
  }

  let luY: number[] | null = null;
  if (luValid) {
    const y0 = b[0];
    const y1 = b[1] - L[1][0] * y0;
    const y2 = b[2] - L[2][0] * y0 - L[2][1] * y1;
    luY = [y0, y1, y2];
  }

  return {
    detA,
    transpose,
    inverse,
    rank,
    cramerDx,
    cramerDy,
    cramerDz,
    solution,
    residualNorm,
    homogeneousStatus:
      Math.abs(detA) > 1e-7
        ? 'Trivial Only (x = 0)'
        : 'Non-Trivial Infinite Nullspace (det A = 0)',
    luValid,
    luL: luValid ? L : null,
    luU: luValid ? U : null,
    luY,
    rowOpTrace,
  };
}

export interface Eigen2x2Result {
  trace: number;
  det: number;
  discriminant: number;
  isReal: boolean;
  lambda1Label: string;
  lambda2Label: string;
  lambda1Real: number | null;
  lambda2Real: number | null;
  v1: [number, number] | null;
  v2: [number, number] | null;
  homogeneousNullspaceNote: string;
}

function find2x2Eigenvector(a: number, b: number, c: number, d: number, lambda: number): [number, number] {
  const r00 = a - lambda;
  const r01 = b;
  const r10 = c;
  const r11 = d - lambda;
  let vx = 1;
  let vy = 0;
  if (Math.abs(r01) > 1e-8) {
    vx = 1;
    vy = -r00 / r01;
  } else if (Math.abs(r00) > 1e-8) {
    vx = -r01 / r00;
    vy = 1;
  } else if (Math.abs(r11) > 1e-8) {
    vx = 1;
    vy = -r10 / r11;
  } else if (Math.abs(r10) > 1e-8) {
    vx = -r11 / r10;
    vy = 1;
  }
  const n = Math.hypot(vx, vy) || 1;
  return [vx / n, vy / n];
}

export function analyzeEigen2x2(a: number, b: number, c: number, d: number): Eigen2x2Result {
  const trace = a + d;
  const det = a * d - b * c;
  const disc = trace * trace - 4 * det;

  if (disc >= -1e-9) {
    const sq = Math.sqrt(Math.max(0, disc));
    const l1 = (trace + sq) / 2;
    const l2 = (trace - sq) / 2;
    const v1 = find2x2Eigenvector(a, b, c, d, l1);
    const v2 = find2x2Eigenvector(a, b, c, d, l2);
    return {
      trace,
      det,
      discriminant: disc,
      isReal: true,
      lambda1Label: l1.toFixed(4),
      lambda2Label: l2.toFixed(4),
      lambda1Real: l1,
      lambda2Real: l2,
      v1,
      v2,
      homogeneousNullspaceNote:
        Math.abs(det) < 1e-7
          ? 'det(A) = 0 ⇒ λ = 0 is an eigenvalue; Ax = 0 has a non-trivial nullspace!'
          : 'det(A) ≠ 0 ⇒ Ax = 0 has only the trivial zero vector x = [0, 0]ᵀ.',
    };
  }

  const realPart = trace / 2;
  const imagPart = Math.sqrt(-disc) / 2;
  return {
    trace,
    det,
    discriminant: disc,
    isReal: false,
    lambda1Label: `${realPart.toFixed(3)} + j${imagPart.toFixed(3)}`,
    lambda2Label: `${realPart.toFixed(3)} − j${imagPart.toFixed(3)}`,
    lambda1Real: null,
    lambda2Real: null,
    v1: null,
    v2: null,
    homogeneousNullspaceNote: 'Complex conjugate eigenvalues (oscillatory rotation mode); det(A) > 0.',
  };
}
