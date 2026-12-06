import { MathLabType, MathModule, MathSyllabusTopic } from '../types/tec101';

export const MATH_MODULE_META: Record<
  MathModule,
  { label: string; shortLabel: string; description: string }
> = {
  [MathModule.ALGEBRA_SETS]: {
    label: '1. Algebra: Sets, Indices & Partial Fractions',
    shortLabel: 'Algebra & Sets',
    description:
      'Sets, unions, intersections, complements; algebraic structures such as rational indices, multiplication, addition, and partial fractions.',
  },
  [MathModule.POLYNOMIALS_FUNCTIONS]: {
    label: '2. Polynomial Functions & Mappings',
    shortLabel: 'Polynomials & Functions',
    description:
      'Constant, linear, quadratic polynomials, division, remainder & factor theorems; functions, mappings, inverse, step, even, odd, and composite functions.',
  },
  [MathModule.TRIG_HYPERBOLIC]: {
    label: '3. Trigonometry, Hyperbolic, Log & Exponential Functions',
    shortLabel: 'Trig & Hyperbolic',
    description:
      'Circular trigonometric and hyperbolic functions (sinh, cosh, tanh), logarithmic and exponential laws and identities.',
  },
  [MathModule.VECTORS_MECHANICS]: {
    label: '4. Vectors, Products & Mechanics Applications',
    shortLabel: 'Vectors & Mechanics',
    description:
      'Scalars vs. vectors, components, vector spaces, ratio theorem, dot and cross products, unit vectors, geometric interpretations, and mechanics.',
  },
  [MathModule.MATRICES_LINEAR]: {
    label: '5. Matrices, Eigenmodes & Linear Systems',
    shortLabel: 'Matrices & Linear Systems',
    description:
      'Matrix algebra, determinants, rank, transpose, n×n inverse, eigenvalues/eigenvectors, Cramer’s rule, elementary row operations, Gauss elimination, LU decomposition, and homogeneous systems.',
  },
};

export const MATH_SYLLABUS_TOPICS: MathSyllabusTopic[] = [
  {
    id: 'math101-sets-ops',
    module: MathModule.ALGEBRA_SETS,
    title: 'Sets: Unions, Intersections, Complements & De Morgan’s Laws',
    keyFormula: "(A ∪ B)' = A' ∩ B'  ;  n(A ∪ B) = n(A) + n(B) − n(A ∩ B)",
    catPriority: 'Critical',
    summary:
      'Formal set notation, Venn membership algebra, symmetric difference, complements relative to universal set U, and engineering domain partitioning.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'math101-rational-indices',
    module: MathModule.ALGEBRA_SETS,
    title: 'Algebraic Structures, Rational Indices & Polynomial Arithmetic',
    keyFormula: 'a^(m/n) = (ⁿ√a)^m  ;  a^(−k) = 1/a^k  ;  Closure under +, ×',
    catPriority: 'High',
    summary:
      'Field axioms for addition and multiplication, fractional/negative exponent simplification, and radical rationalization in circuit/field formulas.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'math101-partial-fractions',
    module: MathModule.ALGEBRA_SETS,
    title: 'Partial Fraction Decomposition (Distinct, Repeated & Irreducible)',
    keyFormula: '(px+q)/[(x−r₁)(x−r₂)] = A/(x−r₁) + B/(x−r₂)',
    catPriority: 'Critical',
    summary:
      'Splits proper rational functions into simple linear/quadratic terms via Heaviside cover-up or equating coefficients — indispensable later for inverse Laplace transforms.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'partial_fractions',
  },
  {
    id: 'math101-poly-division',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Polynomial Families (Constant, Linear, Quadratic) & Division',
    keyFormula: 'P(x) = D(x)Q(x) + R(x)  with  deg(R) < deg(D)',
    catPriority: 'High',
    summary:
      'Long and synthetic polynomial division, vertex/discriminant behavior of quadratics, and reducing improper rational expressions before partial fractions.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'poly_remainder',
  },
  {
    id: 'math101-remainder-factor',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Remainder Theorem & Factor Theorem',
    keyFormula: 'P(x) ÷ (x − c) ⇒ Remainder R = P(c) ; Factor ⇔ P(c) = 0',
    catPriority: 'Critical',
    summary:
      'Rapid root discovery and characteristic polynomial factoring without full expansion; directly used to factor Laplace/eigenvalue equations.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'poly_remainder',
  },
  {
    id: 'math101-functions-mappings',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Functions, Mappings, Inverse, Step, Even, Odd & Composite Functions',
    keyFormula: '(f∘g)(x) = f(g(x)) ; Even: f(−x)=f(x) ; Odd: f(−x)=−f(x) ; u(t)',
    catPriority: 'Critical',
    summary:
      'Injective/surjective domain-codomain mappings, inverse f⁻¹(f(x)) = x, unit step discontinuity u(t), parity symmetry, and chained function composition.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'math101-trig-identities',
    module: MathModule.TRIG_HYPERBOLIC,
    title: 'Trigonometric Functions, Compound Angles & Wave Phasor Identities',
    keyFormula: 'cos²θ + sin²θ = 1 ; cos(α±β) = cosα cosβ ∓ sinα sinβ',
    catPriority: 'Critical',
    summary:
      'Circular trig graphs, radians vs. degrees, double-angle formulas, and R sin(ωt + φ) phase-shift form used across AC circuits and signal processing.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
    recommendedCalc: 'trig_hyperbolic_calc',
  },
  {
    id: 'math101-hyperbolic-exp-log',
    module: MathModule.TRIG_HYPERBOLIC,
    title: 'Hyperbolic (sinh, cosh, tanh), Exponential & Logarithmic Functions',
    keyFormula: 'cosh x = (e^x + e^(−x))/2 ; sinh x = (e^x − e^(−x))/2 ; cosh²x − sinh²x = 1',
    catPriority: 'Critical',
    summary:
      'Exponential growth/decay e^(at), base-change log rules ln(ab) = ln a + ln b, Osborne’s rule relating trig ↔ hyperbolic identities, and catenary cable curves.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
    recommendedCalc: 'trig_hyperbolic_calc',
  },
  {
    id: 'math101-vector-spaces-ratio',
    module: MathModule.VECTORS_MECHANICS,
    title: 'Scalars, Vectors, Components, Vector Spaces & Ratio Theorem',
    keyFormula: 'v = v_x î + v_y ĵ + v_z k̂ ; û = v / |v| ; P = (n·a + m·b)/(m + n)',
    catPriority: 'Critical',
    summary:
      'Coordinate decomposition, vector space closure under addition/scalar scaling, unit direction vectors, and internal/external section Ratio Theorem.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
    recommendedCalc: 'vector_products_calc',
  },
  {
    id: 'math101-dot-cross-mechanics',
    module: MathModule.VECTORS_MECHANICS,
    title: 'Scalar (Dot) & Vector (Cross) Products, Geometry & Mechanics',
    keyFormula: 'a·b = |a||b|cosθ (Work W = F·d) ; |a×b| = |a||b|sinθ (Torque τ = r×F)',
    catPriority: 'Critical',
    summary:
      'Orthogonality tests (a·b = 0), scalar projections, parallelogram area |a×b|, static force equilibrium ΣF = 0, mechanical work, and 3D moment/torque.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
    recommendedCalc: 'vector_products_calc',
  },
  {
    id: 'math101-matrix-det-rank-inv',
    module: MathModule.MATRICES_LINEAR,
    title: 'Matrix Algebra, Determinants, Transpose, Rank & n×n Inverse',
    keyFormula: 'A⁻¹ = adj(A)/det(A) ; (AB)ᵀ = BᵀAᵀ ; rank(A) = # nonzero pivots',
    catPriority: 'Critical',
    summary:
      'Non-commutative matrix multiplication, cofactor expansion determinants, row-reduced echelon rank, invertibility (det A ≠ 0), and adjugate inversion.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'matrix_3x3_calc',
  },
  {
    id: 'math101-cramer-gauss',
    module: MathModule.MATRICES_LINEAR,
    title: "Linear Equations: Cramer's Rule, Elementary Row Ops & Gauss Elimination",
    keyFormula: 'x_i = det(A_i) / det(A) ; [A | b] → Row Echelon Form (REF)',
    catPriority: 'Critical',
    summary:
      'Solving Ax = b by determinant substitution (Cramer’s rule) vs. scalable row swapping, scaling, and elimination moves in Gaussian elimination.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'matrix_3x3_calc',
  },
  {
    id: 'math101-lu-homogeneous',
    module: MathModule.MATRICES_LINEAR,
    title: 'LU Decomposition & Homogeneous Systems (Ax = 0)',
    keyFormula: 'A = L·U ⇒ Ly = b, Ux = y ; Ax = 0 non-trivial ⇔ det(A) = 0',
    catPriority: 'Exam Core',
    summary:
      'Factoring A into Lower (unit-diagonal) and Upper triangular matrices for fast multi-RHS solves, plus null-space conditions for homogeneous equations.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'matrix_3x3_calc',
  },
  {
    id: 'math101-eigenvalues-vectors',
    module: MathModule.MATRICES_LINEAR,
    title: 'Eigenvalues & Eigenvectors (Characteristic Equation)',
    keyFormula: 'det(A − λI) = 0  ⇒  (A − λI)v = 0 (v ≠ 0)',
    catPriority: 'Critical',
    summary:
      'Extracting invariant modal directions v and scaling eigenvalues λ; directly powers state-space stability (ECE 433) and ferrite/EM tensors (ECE 341).',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'eigen_2x2_calc',
  },
];

export const TEC101_SET_ALGEBRA_ROWS = [
  {
    law: 'Commutative & Associative',
    setForm: 'A ∪ B = B ∪ A ; A ∩ B = B ∩ A',
    algebraEquivalent: 'x + y = y + x ; x · y = y · x',
    usage: 'Reordering Boolean/set unions and algebraic sums safely.',
  },
  {
    law: 'Distributive Law',
    setForm: 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)',
    algebraEquivalent: 'a(b + c) = ab + ac',
    usage: 'Factoring shared domain conditions and expanding polynomials.',
  },
  {
    law: "De Morgan's Laws",
    setForm: "(A ∪ B)' = A' ∩ B' ; (A ∩ B)' = A' ∪ B'",
    algebraEquivalent: 'NOT(P OR Q) = (NOT P) AND (NOT Q)',
    usage: 'Inverting inequalities, excluded singularities, and logic gates.',
  },
  {
    law: 'Rational Indices',
    setForm: 'x^(a/b) · x^(c/d) = x^(a/b + c/d)',
    algebraEquivalent: '(x^m)^n = x^(mn) ; x^(−p) = 1/x^p',
    usage: 'Simplifying roots, dB power scaling, and impedance magnitudes.',
  },
];

export const TEC101_TRIG_HYPER_ROWS = [
  {
    feature: 'Exponential Definition',
    trig: 'cosθ = (e^(jθ)+e^(−jθ))/2 ; sinθ = (e^(jθ)−e^(−jθ))/(2j)',
    hyperbolic: 'cosh x = (e^x+e^(−x))/2 ; sinh x = (e^x−e^(−x))/2',
    note: 'Hyperbolic functions drop the imaginary j; circular functions oscillate.',
  },
  {
    feature: 'Pythagorean Identity',
    trig: 'cos²θ + sin²θ = 1',
    hyperbolic: 'cosh²x − sinh²x = 1',
    note: 'Sign of sin² term flips (Osborne’s Rule: replace sin → j sinh).',
  },
  {
    feature: 'Double-Angle Formula',
    trig: 'cos(2θ) = cos²θ − sin²θ ; sin(2θ) = 2 sinθ cosθ',
    hyperbolic: 'cosh(2x) = cosh²x + sinh²x ; sinh(2x) = 2 sinh x cosh x',
    note: 'Used in power AC instantaneous waveforms & catenary sag equations.',
  },
  {
    feature: 'Parity (Even / Odd)',
    trig: 'cos(−θ) = cosθ (Even) ; sin(−θ) = −sinθ (Odd)',
    hyperbolic: 'cosh(−x) = cosh x (Even) ; sinh(−x) = −sinh x (Odd)',
    note: 'Any signal f(t) decomposes into Even [f(t)+f(−t)]/2 + Odd [f(t)−f(−t)]/2.',
  },
];

export const TEC101_MATRIX_METHODS_ROWS = [
  {
    method: "Cramer's Rule",
    condition: 'Square n×n & det(A) ≠ 0',
    costOrStrength: 'Instant closed-form formulas for 2×2 / 3×3 hand problems',
    limitation: 'O(n!) determinant cost makes n ≥ 5 impractical numerically.',
  },
  {
    method: 'Gauss Elimination (REF)',
    condition: 'Any m×n linear system [A | b]',
    costOrStrength: 'O(n³); reveals exact rank, inconsistency, and free variables',
    limitation: 'Must repeat forward elimination if right-hand vector b changes.',
  },
  {
    method: 'LU Decomposition (A = LU)',
    condition: 'Square matrix with non-zero leading pivots',
    costOrStrength: 'Factor once in O(n³), solve new b vectors in O(n²) via Ly=b, Ux=y',
    limitation: 'Requires row permutation P (PA = LU) if a zero pivot occurs.',
  },
  {
    method: 'Homogeneous (Ax = 0)',
    condition: 'Right-hand side b = 0 always consistent (x = 0 works)',
    costOrStrength: 'Non-trivial solutions exist ⇔ det(A) = 0 (rank < n)',
    limitation: 'Exact foundation for solving eigenvectors (A − λI)v = 0.',
  },
];

export interface MathPrerequisiteItem {
  id: string;
  stageNumber: string;
  title: string;
  priorCourses: string;
  unlocksModule: MathModule;
  unlocksLabel: string;
  coreSkills: string[];
  essentialIdentities: string[];
  whyRequired: string;
  recommendedLab: MathLabType;
}

export const TEC101_PREREQUISITES: MathPrerequisiteItem[] = [
  {
    id: 'pre-101-arith-sets',
    stageNumber: 'Stage 1',
    title: 'Number Systems, Fractions & Elementary Algebraic Manipulation',
    priorCourses: 'High School Algebra',
    unlocksModule: MathModule.ALGEBRA_SETS,
    unlocksLabel: 'Set Operations, Rational Indices, Field Laws & Partial Fraction Decomposition',
    coreSkills: [
      'Factoring quadratics x² + bx + c and difference of squares a² − b²',
      'Adding/simplifying algebraic fractions over common denominators',
      'Interpreting inequality intervals (x > 2, x ≠ ±1) as domain sets',
    ],
    essentialIdentities: [
      'a² − b² = (a − b)(a + b) ; (a ± b)² = a² ± 2ab + b²',
      'x^m · x^n = x^(m+n) ; (x/y)^(−k) = (y/x)^k',
    ],
    whyRequired:
      'Partial fractions and domain analysis break down immediately if quadratic denominators are factored incorrectly or fractional indices are mis-combined.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'pre-101-graphs-roots',
    stageNumber: 'Stage 2',
    title: 'Cartesian Plane Geometry & Quadratic Equations',
    priorCourses: 'Coordinate Geometry',
    unlocksModule: MathModule.POLYNOMIALS_FUNCTIONS,
    unlocksLabel: 'Polynomial Division, Remainder/Factor Theorems & Function Symmetry/Inverses',
    coreSkills: [
      'Plotting y = mx + c lines and quadratic parabolas y = ax² + bx + c',
      'Evaluating P(c) cleanly using nested multiplication or synthetic tables',
      'Reflecting curves across y = x (inverse) and y-axis / origin (even/odd)',
    ],
    essentialIdentities: [
      'Quadratic roots: x = (−b ± √(b² − 4ac)) / (2a)',
      'Inverse reflection: (x, y) ∈ f ⇔ (y, x) ∈ f⁻¹',
    ],
    whyRequired:
      'Checking whether a mapping is invertible (horizontal line test) or whether a rational remainder vanishes requires geometric and quadratic root intuition.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'pre-101-angles-logs',
    stageNumber: 'Stage 3',
    title: 'Right-Triangle Ratios, Radian Measure & Exponent Rules',
    priorCourses: 'Introductory Trigonometry',
    unlocksModule: MathModule.TRIG_HYPERBOLIC,
    unlocksLabel: 'Circular & Hyperbolic Functions (sinh, cosh, tanh), Logarithms & Exponentials',
    coreSkills: [
      'Converting degrees ↔ radians (π rad = 180°) and reading unit-circle quadrants',
      'Applying log laws: log(ab) = log a + log b, log(a^k) = k log a',
      'Evaluating Euler number e ≈ 2.71828 powers for positive and negative arguments',
    ],
    essentialIdentities: [
      'ln(e^x) = x  ;  e^(ln y) = y (y > 0)',
      'tan θ = sin θ / cos θ ; sin(π/6) = 1/2, cos(π/3) = 1/2',
    ],
    whyRequired:
      'Hyperbolic functions are linear combinations of e^x and e^(−x), while solving exponential transients requires logarithmic inversion.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'pre-101-geom-stat',
    stageNumber: 'Stage 4',
    title: '3D Coordinates, Pythagoras & Elementary Newtonian Forces',
    priorCourses: 'Mechanics / Physics I',
    unlocksModule: MathModule.VECTORS_MECHANICS,
    unlocksLabel: 'Vector Spaces, Ratio Theorem, Dot/Cross Products & Static/Torque Mechanics',
    coreSkills: [
      'Locating points (x, y, z) in right-handed 3D space and finding Euclidean distance',
      'Resolving diagonal forces into horizontal F cosθ and vertical F sinθ components',
      'Applying right-hand curl direction for clockwise vs. counterclockwise moments',
    ],
    essentialIdentities: [
      '|r| = √(x² + y² + z²) ; Work W = F · d ; Moment τ = r × F',
      'Orthogonal unit triad: î × ĵ = k̂, ĵ × k̂ = î, k̂ × î = ĵ',
    ],
    whyRequired:
      'Vector cross products and Ratio Theorem geometry rely on right-handed 3D orientation and force triangle intuition.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
  },
  {
    id: 'pre-101-simul-eq',
    stageNumber: 'Stage 5',
    title: 'Simultaneous Linear Equations (2 & 3 Variables)',
    priorCourses: 'Elementary Algebra',
    unlocksModule: MathModule.MATRICES_LINEAR,
    unlocksLabel: "Determinants, Rank, n×n Inverses, Cramer's Rule, Gauss, LU & Eigenmodes",
    coreSkills: [
      'Eliminating variables from 2-equation and 3-equation linear systems by hand',
      'Recognizing parallel (no solution) vs. coincident (infinitely many solutions) lines',
      'Maintaining careful sign hygiene during 3-term arithmetic sums',
    ],
    essentialIdentities: [
      'det([[a, b], [c, d]]) = ad − bc',
      'Ax = b consistent ⇔ rank(A) = rank([A | b])',
    ],
    whyRequired:
      'Gaussian elimination and LU decomposition directly systematize hand elimination into tabular matrix row operations.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
  },
];

export const TEC101_STUDY_TIMELINE = [
  {
    block: '0–20 min',
    focus: 'Sets, Partial Fractions & Remainder/Factor Theorems',
    action:
      'Verify De Morgan laws, run synthetic cubic division for P(c)=0, and drill Heaviside cover-up partial fractions.',
  },
  {
    block: '20–45 min',
    focus: 'Functions, Circular Trig & Hyperbolic/Log Identities',
    action:
      'Compare f(g(x)) vs. f⁻¹(x), even/odd parity, and confirm cosh²x − sinh²x = 1 in the Dual Curve Lab.',
  },
  {
    block: '45–70 min',
    focus: 'Vectors, Ratio Theorem, Dot/Cross & Mechanics',
    action:
      'Compute angle θ, projection, parallelogram area |a×b|, and torque τ = r×F in the 3D Vector Lab.',
  },
  {
    block: '70–90 min',
    focus: 'Matrices, Cramer, Gauss, LU, Eigenvalues & CAT Sprint',
    action:
      'Step through row operations, Doolittle A=LU factorization, 2×2 eigenvectors, and finish the 8-Q CAT Sprint.',
  },
];
