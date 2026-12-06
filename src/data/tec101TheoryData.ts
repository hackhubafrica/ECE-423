import {
  MathEssayPrompt,
  MathFlashcard,
  MathLabType,
  MathMilestone,
  MathModule,
  MathPrinciple,
} from '../types/tec101';

export const MATH_PRINCIPLES: MathPrinciple[] = [
  {
    id: 'mp-sets-algebra',
    module: MathModule.ALGEBRA_SETS,
    title: 'Set Partitioning & De Morgan Duality',
    plainEnglishIntuition:
      'Sets organize numbers, signal frequencies, or valid inputs into clean buckets so engineers never lose track of excluded values or overlapping constraints.',
    algebraicMechanism:
      'Union (∪) corresponds to logical OR, Intersection (∩) to AND, and Complement (A′) to NOT relative to universal set U. De Morgan’s law proves (A ∪ B)′ = A′ ∩ B′.',
    whyItMatters:
      'Defining safe operating regions, probability events, and hardware decoder truth tables relies directly on set unions, complements, and disjoint partitions.',
    commonMisconception:
      'Treating (A ∪ B)′ as A′ ∪ B′ — taking the complement always flips ∪ to ∩ and ∩ to ∪.',
    pioneerHighlight: 'George Boole & Georg Cantor (1847–1874)',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'mp-partial-fractions',
    module: MathModule.ALGEBRA_SETS,
    title: 'Partial Fractions: Breaking Coupled Denominators into Modes',
    plainEnglishIntuition:
      'A complicated fraction whose denominator factors into (x − r₁)(x − r₂) is just two independent simple fractions added together.',
    algebraicMechanism:
      'For proper fractions (deg numerator < deg denominator), express N(x)/[(x−r₁)(x−r₂)] = A/(x−r₁) + B/(x−r₂). Repeated roots (x−r)² require BOTH (x−r) and (x−r)² terms.',
    whyItMatters:
      'Every inverse Laplace transform in ECE 433 Control Systems and integration in Calculus II begins by splitting transfer functions via partial fractions.',
    commonMisconception:
      'Forgetting to divide first when degree(numerator) ≥ degree(denominator), or omitting the A/(x − r) term on a repeated root (x − r)².',
    pioneerHighlight: 'Oliver Heaviside (Cover-Up Method, 1890s)',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'partial_fractions',
  },
  {
    id: 'mp-remainder-factor',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Remainder & Factor Theorems + Function Parity',
    plainEnglishIntuition:
      'Plugging c directly into P(x) instantly gives the exact remainder of dividing P(x) by (x − c) without doing a single column of long division.',
    algebraicMechanism:
      'Because P(x) = (x − c)Q(x) + R, setting x = c kills the (x − c)Q(x) term, leaving P(c) = R. Thus (x − c) divides P(x) cleanly iff P(c) = 0.',
    whyItMatters:
      'Quickly finds roots of 3rd-order characteristic polynomials det(A − λI) = 0; meanwhile, even/odd parity f(−x) = ±f(x) simplifies Fourier series and symmetry.',
    commonMisconception:
      'Testing P(−c) instead of P(+c) when dividing by (x − c), or assuming f(g(x)) = g(f(x)) for composite functions.',
    pioneerHighlight: 'Paolo Ruffini & William Horner (1804–1819)',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'poly_remainder',
  },
  {
    id: 'mp-trig-hyperbolic',
    module: MathModule.TRIG_HYPERBOLIC,
    title: 'Circular Trig vs. Hyperbolic Functions & Exponentials',
    plainEnglishIntuition:
      'Circular sin/cos trace a circle x² + y² = 1 using imaginary exponents e^(±jθ); hyperbolic sinh/cosh trace a hyperbola x² − y² = 1 using real exponentials e^(±x).',
    algebraicMechanism:
      'cosh x = (e^x + e^(−x))/2 and sinh x = (e^x − e^(−x))/2 satisfy cosh²x − sinh²x = 1, and every trig identity maps to a hyperbolic one via Osborne’s rule.',
    whyItMatters:
      'Hanging power transmission lines (catenary cosh), damped transient responses e^(−at), and decibel log scales ln/log₁₀ all rest on these functions.',
    commonMisconception:
      'Writing cosh²x + sinh²x = 1 (it is cosh²x − sinh²x = 1; cosh²x + sinh²x actually equals cosh 2x!).',
    pioneerHighlight: 'Leonhard Euler & Johann Lambert (1748–1761)',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
    recommendedCalc: 'trig_hyperbolic_calc',
  },
  {
    id: 'mp-vectors-mechanics',
    module: MathModule.VECTORS_MECHANICS,
    title: 'Vector Products, Ratio Theorem & Mechanics Applications',
    plainEnglishIntuition:
      'Dot product measures how aligned two vectors are (work & projection); cross product measures how perpendicular they are (parallelogram area & rotational torque).',
    algebraicMechanism:
      'a · b = a_x b_x + a_y b_y + a_z b_z = |a||b|cosθ (scalar). a × b gives a perpendicular vector of magnitude |a||b|sinθ. Section point P = (n a + m b)/(m + n).',
    whyItMatters:
      'Powers Maxwell cross-product Poynting vector S = E × H in ECE 341, mechanical torque τ = r × F, work W = F · d, and equilibrium ΣF = 0.',
    commonMisconception:
      'Reversing Ratio Theorem weights (writing (m·a + n·b)/(m+n) instead of cross-multiplying (n·a + m·b)/(m+n)) or forgetting a × b = −(b × a).',
    pioneerHighlight: 'Josiah Willard Gibbs & Hermann Grassmann (1844–1881)',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
    recommendedCalc: 'vector_products_calc',
  },
  {
    id: 'mp-matrices-lu-eigen',
    module: MathModule.MATRICES_LINEAR,
    title: 'Row Ops, LU Factorization, Homogeneous Nullspace & Eigenmodes',
    plainEnglishIntuition:
      'Gaussian elimination cleans a system row by row, LU stores those cleanup multipliers so new inputs solve instantly, and eigenvectors reveal directions a matrix only stretches.',
    algebraicMechanism:
      'If det(A) ≠ 0, Ax = b has a unique solution via Cramer’s rule, A⁻¹, Gauss, or A = LU; Ax = 0 has only x = 0. Non-trivial eigenvectors require det(A − λI) = 0.',
    whyItMatters:
      'Direct backbone of ECE 471 power-grid Y_bus/WLS state estimation, ECE 433 state-space control ẋ = Ax + Bu, and ECE 341 ferrite permeability tensors.',
    commonMisconception:
      'Assuming AB = BA (matrix multiplication does not commute) or expecting a unique solution when det(A) = 0.',
    pioneerHighlight: 'C. F. Gauss, Gabriel Cramer & Alan Turing (LU, 1948)',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'matrix_3x3_calc',
  },
];

export const MATH_MILESTONES: MathMilestone[] = [
  {
    id: 'mm-napier-1614',
    year: '1614',
    yearNumeric: 1614,
    era: 'Antiquity–1700s',
    module: MathModule.TRIG_HYPERBOLIC,
    pioneer: 'John Napier',
    affiliation: 'Merchiston, Scotland',
    breakthrough: 'Invention of Logarithms turning multiplication into addition',
    storyAndContext:
      'To spare astronomers exhausting multi-digit trigonometric multiplications, Napier mapped geometric progressions to arithmetic progressions, inventing log(ab) = log a + log b.',
    tec101Connection:
      'Underpins base-e natural logs ln(x), decibel SNR scales in ECE 423, and exponential equation solving.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'mm-cramer-1750',
    year: '1750',
    yearNumeric: 1750,
    era: 'Antiquity–1700s',
    module: MathModule.MATRICES_LINEAR,
    pioneer: 'Gabriel Cramer & Leonhard Euler',
    affiliation: 'Geneva & Berlin Academy',
    breakthrough: "Cramer's Determinant Rule & Euler's Exponential Identities",
    storyAndContext:
      'Cramer published closed-form determinant ratios x_i = det(A_i)/det(A) for n-variable linear systems while Euler unified e^(jθ) = cosθ + j sinθ.',
    tec101Connection:
      'Direct source of Cramer’s rule, complex trig derivations, and hyperbolic e^x symmetries.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
  },
  {
    id: 'mm-gauss-1809',
    year: '1809',
    yearNumeric: 1809,
    era: '1800s',
    module: MathModule.MATRICES_LINEAR,
    pioneer: 'Carl Friedrich Gauss',
    affiliation: 'Göttingen Observatory',
    breakthrough: 'Systematic Gaussian Elimination & Least Squares Orbit Recovery',
    storyAndContext:
      'Calculating the orbit of dwarf planet Ceres from sparse sightings, Gauss formalized elementary row elimination to reduce linear systems to triangular echelon form.',
    tec101Connection:
      'Same row-reduction algorithm used in Module 5 Gaussian elimination and ECE 471 WLS state estimation.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
  },
  {
    id: 'mm-boole-cayley-1858',
    year: '1854–1858',
    yearNumeric: 1858,
    era: '1800s',
    module: MathModule.ALGEBRA_SETS,
    pioneer: 'George Boole & Arthur Cayley',
    affiliation: 'Cork & Cambridge',
    breakthrough: 'Symbolic Set/Boolean Algebra & Matrix Algebra Laws',
    storyAndContext:
      'Boole encoded logical unions/intersections into algebraic laws, while Cayley defined matrix multiplication, determinants, and the Cayley–Hamilton characteristic polynomial.',
    tec101Connection:
      'Unites Module 1 set complements/De Morgan laws with Module 5 matrix inverses and eigenvalues.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'mm-gibbs-1881',
    year: '1881',
    yearNumeric: 1881,
    era: '1800s',
    module: MathModule.VECTORS_MECHANICS,
    pioneer: 'Josiah Willard Gibbs & Oliver Heaviside',
    affiliation: 'Yale & London',
    breakthrough: 'Modern Vector Calculus Notation (Dot & Cross Products)',
    storyAndContext:
      'Distilling Hamilton’s quaternions into streamlined 3D vectors with scalar (a·b) and vector (a×b) products made mechanics and Maxwell’s equations dramatically clearer.',
    tec101Connection:
      'Module 4 unit vectors î, ĵ, k̂, torque τ = r×F, and work W = F·d directly adopt Gibbs–Heaviside notation.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
  },
  {
    id: 'mm-turing-lu-1948',
    year: '1948',
    yearNumeric: 1948,
    era: '1900s–Modern',
    module: MathModule.MATRICES_LINEAR,
    pioneer: 'Alan Turing (with Tadeusz Banachiewicz)',
    affiliation: 'National Physical Laboratory, UK',
    breakthrough: 'LU Matrix Decomposition for Electronic Computers',
    storyAndContext:
      'Turing formalized factoring A = LU as an exact algorithmic breakdown of Gaussian elimination, letting early computers invert and solve multiple right-hand vectors rapidly.',
    tec101Connection:
      'Forms Module 5 Doolittle LU factorization (Ly = b, Ux = y) and modern power-grid solvers.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
  },
];

export const MATH_ESSAY_PROMPTS: MathEssayPrompt[] = [
  {
    id: 'me-demorgan-pf',
    module: MathModule.ALGEBRA_SETS,
    catRelevance: 'CAT High-Yield',
    title: 'Partial Fraction Decomposition with Repeated Linear Factors',
    question:
      'Explain why a repeated linear factor (x − r)² requires both A/(x − r) and B/(x − r)² in partial fraction decomposition, and decompose (5x − 3)/[(x − 1)²(x + 2)] conceptually.',
    marksGuide: '10 Marks · Algebra Setup + Cover-Up + Coefficient Matching',
    keyPoints: [
      'Confirm proper rational function: numerator degree (1) < denominator degree (3).',
      'Write template: A/(x − 1) + B/(x − 1)² + C/(x + 2) — omitting A/(x − 1) loses a degree of freedom.',
      'Clear denominator: 5x − 3 = A(x − 1)(x + 2) + B(x + 2) + C(x − 1)².',
      'Evaluate x = 1 → B = 2/3; x = −2 → C = −13/9; equate x² coefficients 0 = A + C → A = 13/9.',
    ],
    modelAnswer:
      'Because (x − 1)² contributes two linearly independent rational basis functions — degree −1 and degree −2 — the decomposition must include A/(x − 1) + B/(x − 1)² + C/(x + 2). Multiplying by (x − 1)²(x + 2) yields 5x − 3 = A(x − 1)(x + 2) + B(x + 2) + C(x − 1)². Setting x = 1 gives 2 = 3B ⇒ B = 2/3; setting x = −2 gives −13 = 9C ⇒ C = −13/9. Comparing x² coefficients gives 0 = A + C ⇒ A = 13/9.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'me-remainder-parity',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    catRelevance: 'CAT High-Yield',
    title: 'Proof of Remainder Theorem & Even/Odd Function Decomposition',
    question:
      'Prove the Polynomial Remainder Theorem and show that any function f(x) defined on a symmetric interval (−L, L) splits uniquely into an even part plus an odd part.',
    marksGuide: '8 Marks · Euclidean Division Proof + Parity Construction',
    keyPoints: [
      'Division algorithm: P(x) = (x − c)Q(x) + R where deg(R) < 1 ⇒ R is constant.',
      'Substitute x = c: P(c) = (c − c)Q(c) + R = R, proving the Remainder Theorem.',
      'Define f_even(x) = [f(x) + f(−x)]/2 and verify f_even(−x) = f_even(x).',
      'Define f_odd(x) = [f(x) − f(−x)]/2, verify f_odd(−x) = −f_odd(x), and sum f_even + f_odd = f(x).',
    ],
    modelAnswer:
      'Dividing P(x) by degree-1 divisor (x − c) guarantees a degree-0 constant remainder R in P(x) = (x − c)Q(x) + R. Evaluating at x = c eliminates the quotient term so R = P(c). For parity, writing f(x) = ½[f(x)+f(−x)] + ½[f(x)−f(−x)] expresses any function as f_e(x) + f_o(x); replacing x by −x preserves f_e(x) and negates f_o(x). Note e^x splits naturally into cosh x (even) + sinh x (odd).',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'me-hyperbolic-osborne',
    module: MathModule.TRIG_HYPERBOLIC,
    catRelevance: 'Final Exam Core',
    title: 'Deriving cosh²x − sinh²x = 1 and Solving Hyperbolic Equations',
    question:
      'Starting from exponential definitions of sinh x and cosh x, prove cosh²x − sinh²x = 1 and sinh(2x) = 2 sinh x cosh x, then explain how log-exponential conversion solves 3 cosh x + 2 sinh x = 5.',
    marksGuide: '10 Marks · Exponential Algebra + Quadratic in u = e^x',
    keyPoints: [
      'State cosh x = (e^x + e^(−x))/2 and sinh x = (e^x − e^(−x))/2.',
      'Compute (cosh x + sinh x)(cosh x − sinh x) = (e^x)(e^(−x)) = 1.',
      'Verify 2 sinh x cosh x = 2·(e^x−e^(−x))(e^x+e^(−x))/4 = (e^(2x)−e^(−2x))/2 = sinh(2x).',
      'Convert 3 cosh x + 2 sinh x = 5 into 5e^x + e^(−x) = 10 → 5u² − 10u + 1 = 0, discarding negative u = e^x roots before taking x = ln u.',
    ],
    modelAnswer:
      'Since cosh x + sinh x = e^x and cosh x − sinh x = e^(−x), multiplying yields cosh²x − sinh²x = e^x · e^(−x) = 1. Similarly, 2 sinh x cosh x = (e^(2x) − e^(−2x))/2 = sinh(2x). To solve linear hyperbolic equations, replace cosh/sinh with exponentials, let u = e^x > 0, multiply by u to form a quadratic in u, keep positive roots only, and solve x = ln(u).',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'me-ratio-mechanics',
    module: MathModule.VECTORS_MECHANICS,
    catRelevance: 'CAT High-Yield',
    title: 'Ratio Theorem Proof & Mechanics Torque vs. Work Distinction',
    question:
      'Derive the Vector Ratio Theorem for a point P dividing segment AB internally in ratio m:n, and contrast the physical/geometric meanings of F · d versus r × F.',
    marksGuide: '10 Marks · Position Vector Proof + Physical Contrast',
    keyPoints: [
      'Position vectors OA = a, OB = b, OP = p, with AP : PB = m : n ⇒ n(p − a) = m(b − p).',
      'Collect p terms: (m + n)p = n a + m b ⇒ p = (n a + m b)/(m + n).',
      'Dot product W = F · d = |F||d|cosθ gives scalar energy transferred along displacement (0 if perpendicular).',
      'Cross product τ = r × F has magnitude |r||F|sinθ (parallelogram area) and right-hand axial direction of rotation.',
    ],
    modelAnswer:
      'From AP = p − a and PB = b − p, condition n·AP = m·PB gives np − na = mb − mp, so (m + n)p = na + mb, proving p = (na + mb)/(m + n). In mechanics, Work W = F · d extracts the parallel force projection along motion (maximizing at θ = 0°), whereas Moment/Torque τ = r × F extracts the perpendicular lever arm r sinθ producing rotational twist about the pivot axis (maximizing at θ = 90°).',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
  },
  {
    id: 'me-lu-eigen-homo',
    module: MathModule.MATRICES_LINEAR,
    catRelevance: 'Final Exam Core',
    title: 'LU Decomposition Efficiency, Homogeneous Ax = 0 & Eigenvalue Condition',
    question:
      'Explain how LU decomposition speeds up solving Ax = b for multiple right-hand sides, and prove why non-trivial eigenvectors of A must satisfy det(A − λI) = 0.',
    marksGuide: '12 Marks · Algorithmic Split + Homogeneous Nullspace Proof',
    keyPoints: [
      'Factor A = LU once using Gauss multipliers in L (unit diagonal) and upper echelon in U.',
      'Each new b vector only needs O(n²) forward substitution (Ly = b) and backward substitution (Ux = y).',
      'Rewrite Av = λv as homogeneous system (A − λI)v = 0.',
      'If det(A − λI) ≠ 0, matrix is invertible so multiplying by (A − λI)⁻¹ forces v = 0 (contradicting v ≠ 0); hence det(A − λI) = 0 is mandatory.',
    ],
    modelAnswer:
      'Doolittle LU factorization writes A = LU so Ax = LUx = b splits into Ly = b (forward sweep) and Ux = y (back substitution). Factoring costs O(n³) once, whereas every subsequent right-hand side b takes only O(n²). For eigenmodes, Av = λv rearranges into the homogeneous system (A − λI)v = 0. Because eigenvectors must be non-zero (v ≠ 0), (A − λI) cannot have an inverse — otherwise v = (A − λI)⁻¹0 = 0 — requiring det(A − λI) = 0.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
  },
];

export const MATH_FLASHCARDS: MathFlashcard[] = [
  {
    id: 'mf-demorgan',
    syllabusTopicId: 'math101-sets-ops',
    module: MathModule.ALGEBRA_SETS,
    title: "De Morgan's Set Complement Laws",
    catPriority: 'Critical',
    formulaDisplay: "(A ∪ B)' = A' ∩ B'   |   (A ∩ B)' = A' ∪ B'",
    variableLegend: ["A', B' = complements inside universal set U", '∪ = union', '∩ = intersection'],
    promptQuestion: 'What happens to union/intersection operators when taking the complement of a combined set?',
    engineeringConsequence:
      'De Morgan’s laws convert NAND/NOR gate expressions and compute exact failure complements in system reliability.',
    examTrap: "Never distribute the prime without flipping the operator: (A ∪ B)' ≠ A' ∪ B'.",
    recommendedLab: MathLabType.SET_POLYNOMIAL,
  },
  {
    id: 'mf-partial-fractions',
    syllabusTopicId: 'math101-partial-fractions',
    module: MathModule.ALGEBRA_SETS,
    title: 'Partial Fraction Templates',
    catPriority: 'Critical',
    formulaDisplay: 'Repeated: A/(x−r) + B/(x−r)²  |  Irreducible Quad: (Bx+C)/(x²+px+q)',
    variableLegend: ['r = real root', 'x²+px+q has p²−4q < 0'],
    promptQuestion: 'How do repeated linear roots and irreducible quadratics change the partial fraction numerator?',
    engineeringConsequence:
      'Enables direct Laplace inversion into damped exponentials e^(rt), te^(rt), and decaying sinusoids.',
    examTrap: 'Always divide first if deg(Num) ≥ deg(Denom), and include a linear Bx+C over unfactorable quadratics.',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'partial_fractions',
  },
  {
    id: 'mf-remainder-factor',
    syllabusTopicId: 'math101-remainder-factor',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Remainder & Factor Theorem',
    catPriority: 'Critical',
    formulaDisplay: 'P(x) = (x − c)Q(x) + P(c)   ;   (x − c) | P(x) ⇔ P(c) = 0',
    variableLegend: ['c = root of divisor (x − c)', 'Q(x) = quotient of degree n−1'],
    promptQuestion: 'How do you find the remainder when dividing P(x) by (ax − b)?',
    engineeringConsequence:
      'Factors high-degree characteristic equations instantly during stability and root-locus analysis.',
    examTrap: 'Dividing by (x + 3) tests P(−3), NOT P(+3); dividing by (2x − 1) tests P(1/2).',
    recommendedLab: MathLabType.SET_POLYNOMIAL,
    recommendedCalc: 'poly_remainder',
  },
  {
    id: 'mf-parity-composite',
    syllabusTopicId: 'math101-functions-mappings',
    module: MathModule.POLYNOMIALS_FUNCTIONS,
    title: 'Even, Odd, Inverse & Composite Functions',
    catPriority: 'High',
    formulaDisplay: 'Even: f(−x)=f(x) | Odd: f(−x)=−f(x) | (f∘g)⁻¹ = g⁻¹∘f⁻¹',
    variableLegend: ['f∘g(x) = f(g(x))', 'f⁻¹ exists iff bijection (1-to-1 & onto)'],
    promptQuestion: 'How does function composition affect order when taking an inverse?',
    engineeringConsequence:
      'Reversing pipeline transformations (e.g., coordinate rotations and signal decoding) reverses the operation order.',
    examTrap: 'Shoes-and-socks rule: (f ∘ g)⁻¹ is g⁻¹ ∘ f⁻¹, NOT f⁻¹ ∘ g⁻¹.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
  },
  {
    id: 'mf-hyperbolic-osborne',
    syllabusTopicId: 'math101-hyperbolic-exp-log',
    module: MathModule.TRIG_HYPERBOLIC,
    title: 'Hyperbolic Fundamental Identity',
    catPriority: 'Critical',
    formulaDisplay: 'cosh²x − sinh²x = 1   |   1 − tanh²x = sech²x',
    variableLegend: ['cosh x = (e^x + e^(−x))/2', 'sinh x = (e^x − e^(−x))/2'],
    promptQuestion: 'What is the hyperbolic counterpart of cos²θ + sin²θ = 1?',
    engineeringConsequence:
      'Governs catenary cable tension curves in power overhead spans and hyperbolic wave propagation.',
    examTrap: 'Every sin² or product of two sinhs flips sign when crossing from circular trig to hyperbolic functions.',
    recommendedLab: MathLabType.TRIG_HYPERBOLIC,
    recommendedCalc: 'trig_hyperbolic_calc',
  },
  {
    id: 'mf-ratio-theorem',
    syllabusTopicId: 'math101-vector-spaces-ratio',
    module: MathModule.VECTORS_MECHANICS,
    title: 'Vector Ratio Theorem (Internal Division)',
    catPriority: 'Critical',
    formulaDisplay: 'OP = (n·OA + m·OB) / (m + n)   for AP : PB = m : n',
    variableLegend: ['OA, OB = endpoint position vectors', 'm:n = segment ratio'],
    promptQuestion: 'Which endpoint position vector gets multiplied by n when P divides AB in ratio m:n?',
    engineeringConsequence:
      'Computes centroids, center-of-mass stations, and linear interpolation along 3D frames.',
    examTrap: 'Cross-multiply the weights: n multiplies OA (far end from PB), m multiplies OB.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
    recommendedCalc: 'vector_products_calc',
  },
  {
    id: 'mf-dot-cross',
    syllabusTopicId: 'math101-dot-cross-mechanics',
    module: MathModule.VECTORS_MECHANICS,
    title: 'Dot Product vs. Cross Product Geometry',
    catPriority: 'Critical',
    formulaDisplay: 'a·b = |a||b|cosθ (Work)   |   |a×b| = |a||b|sinθ (Area / Torque τ = r×F)',
    variableLegend: ['θ = angle between a and b', 'a·b = 0 ⇒ orthogonal', 'a×b = 0 ⇒ parallel'],
    promptQuestion: 'How do you find the area of a triangle spanned by vectors a and b?',
    engineeringConsequence:
      'Separates parallel power/work transfer from perpendicular rotational torque and EM Poynting flux.',
    examTrap: 'Triangle area is ½|a × b|, while |a × b| alone is the full parallelogram area.',
    recommendedLab: MathLabType.VECTOR_MECHANICS,
    recommendedCalc: 'vector_products_calc',
  },
  {
    id: 'mf-lu-homogeneous',
    syllabusTopicId: 'math101-lu-homogeneous',
    module: MathModule.MATRICES_LINEAR,
    title: 'LU Decomposition & Homogeneous Ax = 0',
    catPriority: 'Exam Core',
    formulaDisplay: 'A = L·U → Ly = b, Ux = y   |   Ax = 0 non-trivial ⇔ det(A) = 0',
    variableLegend: ['L = unit lower triangular', 'U = upper triangular from Gauss REF'],
    promptQuestion: 'When does a square homogeneous system Ax = 0 admit non-zero solutions?',
    engineeringConsequence:
      'Guarantees infinitely many solutions precisely when columns are linearly dependent (rank < n), enabling eigenvectors.',
    examTrap: 'Homogeneous Ax = 0 is ALWAYS consistent (x = 0 always solves it); det(A) = 0 means non-unique, not inconsistent.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'matrix_3x3_calc',
  },
  {
    id: 'mf-eigenvalues',
    syllabusTopicId: 'math101-eigenvalues-vectors',
    module: MathModule.MATRICES_LINEAR,
    title: 'Eigenvalue & Eigenvector Characteristic Equation',
    catPriority: 'Critical',
    formulaDisplay: 'det(A − λI) = 0   ;   2×2: λ² − tr(A)λ + det(A) = 0',
    variableLegend: ['tr(A) = a₁₁ + a₂₂ = λ₁ + λ₂', 'det(A) = λ₁·λ₂'],
    promptQuestion: 'What two matrix invariants instantly check your 2×2 eigenvalues?',
    engineeringConsequence:
      'Determines pole stability in ECE 433 state-space systems and modal propagation in ECE 341 ferrites.',
    examTrap: 'Forgetting to verify Σλᵢ = trace(A) and Πλᵢ = det(A) after solving the quadratic.',
    recommendedLab: MathLabType.MATRIX_EIGEN_LU,
    recommendedCalc: 'eigen_2x2_calc',
  },
];
