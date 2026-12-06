import { DSA_MODULE_META, DSA_SYLLABUS_TOPICS } from './coe362SyllabusData';
import { OOP_MODULE_META, OOP_SYLLABUS_TOPICS } from './coe363SyllabusData';
import {
  ECE341_PREREQUISITES,
  EM_MODULE_META,
  EM_SYLLABUS_TOPICS,
} from './ece341SyllabusData';
import { CONTROL_MODULE_META, CONTROL_SYLLABUS_TOPICS } from './ece433SyllabusData';
import { POWER_MODULE_META, POWER_SYLLABUS_TOPICS } from './ece471SyllabusData';
import { MPU_MODULE_META, MPU_SYLLABUS_TOPICS } from './mpuSyllabusData';
import { MODULE_META, SYLLABUS_TOPICS } from './syllabusData';
import {
  MATH_MODULE_META,
  MATH_SYLLABUS_TOPICS,
  TEC101_PREREQUISITES,
} from './tec101SyllabusData';
import {
  MATH2_MODULE_META,
  MATH2_SYLLABUS_TOPICS,
} from './tec103SyllabusData';
import { CourseId } from '../types/ece433';
import {
  CoursePrerequisiteStage,
  CourseRelationMeta,
  KnowledgeTopicNode,
} from '../types/knowledgeGraph';

export const COURSE_RELATIONS: Record<CourseId, CourseRelationMeta> = {
  tec101: {
    course: 'tec101',
    code: 'TEC 101',
    title: 'Basic Engineering Mathematics I',
    shortName: 'Engineering Mathematics I',
    track: 'Math & Physics Core',
    accentHex: '#be123c',
    accentBadgeClass: 'text-rose-700 dark:text-rose-300',
    accentButtonClass: 'bg-rose-700 hover:bg-rose-800 text-white',
    upstream: [],
    downstream: [
      {
        course: 'tec103',
        relationType: 'follow_on',
        badgeLabel: 'Direct Continuation · TEC 103',
        bridgeSummary:
          'TEC 101 partial fractions, circular/hyperbolic identities, logarithmic laws, and characteristic roots feed directly into TEC 103 complex exponentials, ODEs, and infinite series.',
        bridgeTopicIds: [
          'math103-complex-quadratics',
          'math103-euler-exp-log',
          'math103-ode-const-coeff',
          'math103-taylor-maclaurin-power',
        ],
      },
      {
        course: 'ece341',
        relationType: 'follow_on',
        badgeLabel: 'Vector & Eigen Basis · ECE 341',
        bridgeSummary:
          '3D unit vectors, dot/cross products, hyperbolic waves, and matrix eigenvalues directly feed Maxwell field operators and ferrite permeability tensors.',
        bridgeTopicIds: [
          'em-div-e-curl-b',
          'em-potentials-lorenz',
          'em-ferrite-tensor',
        ],
      },
      {
        course: 'ece433',
        relationType: 'follow_on',
        badgeLabel: 'Partial Fractions & Eigen Basis · ECE 433',
        bridgeSummary:
          'Partial fraction expansion, determinant rank, matrix inversion, and characteristic eigenvalues det(A − λI) = 0 power Laplace s-domain loops and MIMO state-space control.',
        bridgeTopicIds: [
          'ctrl_pid_modes',
          'ctrl_ss_models',
          'ctrl_kalman',
          'ctrl_pole_reg',
        ],
      },
      {
        course: 'ece471',
        relationType: 'follow_on',
        badgeLabel: 'Linear Solvers & Logs · ECE 471',
        bridgeSummary:
          'Gauss elimination, A = LU factorization, homogeneous systems, and natural logarithms ln(GMD/GMR) underpin Y_bus/Z_bus networks, WLS state estimation, and transmission line formulas.',
        bridgeTopicIds: [
          'pwr_gmr_inductance',
          'pwr_zbus_short_circuit',
          'pwr_state_estimation',
        ],
      },
    ],
    sibling: [
      {
        course: 'coe362',
        relationType: 'related',
        badgeLabel: 'Sets, Matrices & Complexity · COE 362',
        bridgeSummary:
          'Set membership algebra, matrix representations, and logarithmic/exponential scaling connect directly to graph adjacency matrices and asymptotic Big-O bounds.',
        bridgeTopicIds: ['dsa-asymptotic', 'dsa-graph-repr'],
      },
    ],
  },
  tec103: {
    course: 'tec103',
    code: 'TEC 103',
    title: 'Basic Engineering Mathematics II',
    shortName: 'Engineering Mathematics II',
    track: 'Math & Physics Core',
    accentHex: '#c2410c',
    accentBadgeClass: 'text-orange-700 dark:text-orange-300',
    accentButtonClass: 'bg-orange-700 hover:bg-orange-800 text-white',
    upstream: [
      {
        course: 'tec101',
        relationType: 'prerequisite',
        badgeLabel: 'Prerequisite Course · TEC 101',
        bridgeSummary:
          'Requires TEC 101 fluency in quadratic roots, partial fractions, trig/hyperbolic identities, and exponential/log rules for De Moivre, polar integration, and ODEs.',
        bridgeTopicIds: [
          'math101-partial-fractions',
          'math101-trig-identities',
          'math101-hyperbolic-exp-log',
          'math101-eigenvalues-vectors',
        ],
      },
    ],
    downstream: [
      {
        course: 'ece341',
        relationType: 'follow_on',
        badgeLabel: 'Complex Phasors & Waves · ECE 341',
        bridgeSummary:
          'Euler’s formula e^(jθ), complex logarithms, and 2nd-order linear ODEs transform sinusoidal Maxwell waves into time-harmonic phasors and skin-depth attenuation.',
        bridgeTopicIds: ['em-good-conductors-skin', 'em-conducting-media', 'em-fresnel-equations'],
      },
      {
        course: 'ece423',
        relationType: 'follow_on',
        badgeLabel: 'Complex Envelopes & Taylor · ECE 423',
        bridgeSummary:
          'Exponential circular functions, series expansions, and L’Hôpital limits underpin Fourier spectra, I/Q QPSK/QAM constellations, and Gaussian Q-function asymptotics.',
        bridgeTopicIds: ['mod-mary', 'comp-shannon', 'pcm-nyquist'],
      },
      {
        course: 'ece433',
        relationType: 'follow_on',
        badgeLabel: 'ODE Dynamics & Roots · ECE 433',
        bridgeSummary:
          'Complementary & particular ODE responses, underdamped complex conjugate roots, and Taylor linearization directly govern PID transients and state-space poles.',
        bridgeTopicIds: ['ctrl_pid_modes', 'ctrl_stm_exp', 'ctrl_lag_lead'],
      },
      {
        course: 'ece471',
        relationType: 'follow_on',
        badgeLabel: 'Phasors & Differential Transients · ECE 471',
        bridgeSummary:
          'De Moivre 1∠120° operators, polar phasors, and 1st/2nd-order ODE transients directly drive Fortescue symmetrical components and RLC grid switching.',
        bridgeTopicIds: ['pwr_symmetrical_transform', 'pwr_emt_simulation', 'pwr_traveling_waves'],
      },
    ],
    sibling: [],
  },
  ece382: {
    course: 'ece382',
    code: 'ECE 382',
    title: 'Microprocessor Systems & Assembly Language',
    shortName: 'Microprocessor Systems',
    track: 'Hardware & Embedded',
    accentHex: '#4338ca',
    accentBadgeClass: 'text-indigo-700 dark:text-indigo-300',
    accentButtonClass: 'bg-indigo-700 hover:bg-indigo-800 text-white',
    upstream: [],
    downstream: [
      {
        course: 'ece481',
        relationType: 'follow_on',
        badgeLabel: 'Direct Continuation · ECE 481',
        bridgeSummary:
          'ECE 382 CPU bus timing, Z80 stack/ISR mechanics, and 74LS138 decoding directly power ECE 481 hardware interfacing, Z80 PIO handshaking, and peripheral chips.',
        bridgeTopicIds: [
          'ifc_io_mapping',
          'ifc_eprom_74ls138',
          'ifc_interrupt_modes',
          'ifc_z80_pio',
        ],
      },
    ],
    sibling: [
      {
        course: 'coe362',
        relationType: 'related',
        badgeLabel: 'Shared Memory Model · COE 362',
        bridgeSummary:
          'Connects hardware stack pointers and byte-addressed RAM maps to high-level stack frames and dynamic heap allocation.',
        bridgeTopicIds: ['dsa-memory-alloc', 'dsa-adt-abstraction'],
      },
      {
        course: 'coe363',
        relationType: 'related',
        badgeLabel: 'Architecture Bridge · COE 363',
        bridgeSummary:
          'Links x86-64 register/calling-convention mechanics and hardware interrupts to OOP dynamic dispatch and Windows event loops.',
        bridgeTopicIds: ['oop-windows-prog', 'oop-cpp-impl'],
      },
    ],
  },
  ece481: {
    course: 'ece481',
    code: 'ECE 481',
    title: 'Microprocessor Interfacing & Applications',
    shortName: 'Microprocessor Interfacing',
    track: 'Hardware & Embedded',
    accentHex: '#b45309',
    accentBadgeClass: 'text-amber-700 dark:text-amber-300',
    accentButtonClass: 'bg-amber-700 hover:bg-amber-800 text-white',
    upstream: [
      {
        course: 'ece382',
        relationType: 'prerequisite',
        badgeLabel: 'Prerequisite Course · ECE 382',
        bridgeSummary:
          'Requires ECE 382 mastery of MREQ̅/IORQ̅ strobes, M1 fetch cycles, Z80 stack preservation, and 74LS138 address decoding.',
        bridgeTopicIds: [
          'mpu_buses_alu',
          'mpu_stack_subroutines',
          'mpu_machine_cycles',
          'mpu_memory_decoding',
        ],
      },
    ],
    downstream: [],
    sibling: [
      {
        course: 'ece423',
        relationType: 'related',
        badgeLabel: 'Sampling & Links · ECE 423',
        bridgeSummary:
          'SAR/Flash ADC sampling and serial USART/RS-232 ports connect directly to Nyquist sampling, quantization SNR, and baseband line coding.',
        bridgeTopicIds: ['pcm-nyquist', 'pcm-quantization', 'pcm-line-coding'],
      },
      {
        course: 'ece433',
        relationType: 'related',
        badgeLabel: 'Embedded Control · ECE 433',
        bridgeSummary:
          'Connects ADC/DAC hardware actuation and stepper loops to PID feedback and digital control realization.',
        bridgeTopicIds: ['ctrl_pid_modes', 'ctrl_windup'],
      },
    ],
  },
  coe362: {
    course: 'coe362',
    code: 'COE 362',
    title: 'Data Structures & Algorithms',
    shortName: 'Data Structures & Algorithms',
    track: 'Software & CS',
    accentHex: '#6d28d9',
    accentBadgeClass: 'text-violet-700 dark:text-violet-300',
    accentButtonClass: 'bg-violet-700 hover:bg-violet-800 text-white',
    upstream: [],
    downstream: [
      {
        course: 'coe363',
        relationType: 'follow_on',
        badgeLabel: 'Core Pairing · COE 363',
        bridgeSummary:
          'ADT interface specifications, C++/Java pointer-vs-reference storage, and graph traversal structures form the concrete backbone of COE 363 classes and Design Patterns.',
        bridgeTopicIds: [
          'oop-abstraction',
          'oop-objects-classes',
          'oop-cpp-impl',
          'oop-solid-patterns',
        ],
      },
    ],
    sibling: [
      {
        course: 'ece382',
        relationType: 'related',
        badgeLabel: 'Hardware Memory · ECE 382',
        bridgeSummary:
          'Hardware stack/RAM addressing explains pointer arithmetic, call stacks, and heap fragmentation.',
        bridgeTopicIds: ['mpu_stack_subroutines', 'mpu_memory_decoding'],
      },
    ],
  },
  coe363: {
    course: 'coe363',
    code: 'COE 363',
    title: 'Object-Oriented Programming',
    shortName: 'Object-Oriented Programming',
    track: 'Software & CS',
    accentHex: '#0e7490',
    accentBadgeClass: 'text-cyan-700 dark:text-cyan-300',
    accentButtonClass: 'bg-cyan-700 hover:bg-cyan-800 text-white',
    upstream: [
      {
        course: 'coe362',
        relationType: 'prerequisite',
        badgeLabel: 'Companion Foundation · COE 362',
        bridgeSummary:
          'Builds on COE 362 ADT contracts, C++/Java heap & RAII/GC lifetimes, and linked/graph object topologies.',
        bridgeTopicIds: ['dsa-adt-abstraction', 'dsa-gc-safety', 'dsa-memory-alloc'],
      },
    ],
    downstream: [],
    sibling: [
      {
        course: 'ece481',
        relationType: 'related',
        badgeLabel: 'Events & Interrupts · ECE 481',
        bridgeSummary:
          'Compares asynchronous OS/Windows message-queue event loops (`WndProc`) with bare-metal hardware interrupt handlers.',
        bridgeTopicIds: ['ifc_interrupt_modes', 'ifc_intel_soc_bridge'],
      },
      {
        course: 'ece382',
        relationType: 'related',
        badgeLabel: 'ISA Calling ABI · ECE 382',
        bridgeSummary:
          'Maps C++ `vptr`/`vtable` method dispatch and `this` pointers down to machine-level registers and indirect calls.',
        bridgeTopicIds: ['mpu_intel_x86_isa', 'mpu_stack_subroutines'],
      },
    ],
  },
  ece341: {
    course: 'ece341',
    code: 'ECE 341',
    title: 'Electromagnetic Waves',
    shortName: 'Electromagnetic Waves',
    track: 'Waves & Comms',
    accentHex: '#0f766e',
    accentBadgeClass: 'text-teal-700 dark:text-teal-300',
    accentButtonClass: 'bg-teal-700 hover:bg-teal-800 text-white',
    upstream: [
      {
        course: 'tec101',
        relationType: 'prerequisite',
        badgeLabel: '1st-Year Math Foundation · TEC 101',
        bridgeSummary:
          'Builds directly on 3D vector dot/cross products, unit triads, hyperbolic/exponential identities, and matrix eigenvalue determinants.',
        bridgeTopicIds: [
          'math101-dot-cross-mechanics',
          'math101-trig-hyperbolic',
          'math101-eigenvalues-vectors',
        ],
      },
    ],
    downstream: [
      {
        course: 'ece423',
        relationType: 'follow_on',
        badgeLabel: 'RF & Link Foundation · ECE 423',
        bridgeSummary:
          'Retarded radiation, plasma ionospheric cutoff (ω_p), and wave attenuation underpin wireless channels, link SNR budgets, and carrier modulation.',
        bridgeTopicIds: ['comp-shannon', 'mod-metrics', 'mod-binary'],
      },
      {
        course: 'ece471',
        relationType: 'follow_on',
        badgeLabel: 'Line Physics Bridge · ECE 471',
        bridgeSummary:
          'Skin depth δ, conductor AC resistance, and Fresnel reflection Γ mirror power line skin effect and Bewley surge wave reflections.',
        bridgeTopicIds: [
          'pwr_dc_ac_resistance',
          'pwr_traveling_waves',
          'pwr_bewley_lattice',
        ],
      },
    ],
    sibling: [],
  },
  ece423: {
    course: 'ece423',
    code: 'ECE 423',
    title: 'Digital Communication Systems',
    shortName: 'Digital Communications',
    track: 'Waves & Comms',
    accentHex: '#0284c7',
    accentBadgeClass: 'text-sky-700 dark:text-sky-300',
    accentButtonClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    upstream: [
      {
        course: 'ece341',
        relationType: 'prerequisite',
        badgeLabel: 'Physical Layer Base · ECE 341',
        bridgeSummary:
          'Draws on EM plane wave propagation, ionospheric plasma cutoffs, and conductor/dielectric losses to explain channel bandwidth and SNR.',
        bridgeTopicIds: ['em-free-space-waves', 'em-plasma-frequency', 'em-good-conductors-skin'],
      },
    ],
    downstream: [],
    sibling: [
      {
        course: 'ece481',
        relationType: 'related',
        badgeLabel: 'Converter Hardware · ECE 481',
        bridgeSummary:
          'ADC/DAC quantization precision ΔV_LSB and serial USART timing directly implement ECE 423 PCM encoding and line coding.',
        bridgeTopicIds: ['ifc_adc_stepper_buses', 'ifc_8255_8253'],
      },
      {
        course: 'ece433',
        relationType: 'related',
        badgeLabel: 'Loops & Filtering · ECE 433',
        bridgeSummary:
          'Matched filtering, Costas carrier phase-locked loops, and noise bandwidth relate closely to closed-loop feedback dynamics.',
        bridgeTopicIds: ['ctrl_lag_lead', 'ctrl_pid_modes'],
      },
    ],
  },
  ece433: {
    course: 'ece433',
    code: 'ECE 433',
    title: 'Control System II',
    shortName: 'Control System II',
    track: 'Control & Power',
    accentHex: '#0284c7',
    accentBadgeClass: 'text-sky-700 dark:text-sky-300',
    accentButtonClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    upstream: [
      {
        course: 'tec101',
        relationType: 'prerequisite',
        badgeLabel: '1st-Year Math Foundation · TEC 101',
        bridgeSummary:
          'Requires partial fraction decomposition, remainder/factor root theorems, matrix rank/inversion, and eigenvalue/eigenvector analysis.',
        bridgeTopicIds: [
          'math101-partial-fractions',
          'math101-remainder-factor',
          'math101-matrix-det-rank-inv',
          'math101-eigenvalues-vectors',
        ],
      },
    ],
    downstream: [
      {
        course: 'ece471',
        relationType: 'follow_on',
        badgeLabel: 'Grid Control Link · ECE 471',
        bridgeSummary:
          'Integral control, proportional droop gain, and closed-loop stability margins govern turbine-governor AGC frequency control in power grids.',
        bridgeTopicIds: ['pwr_droop_agc', 'pwr_econ_dispatch'],
      },
    ],
    sibling: [
      {
        course: 'ece481',
        relationType: 'related',
        badgeLabel: 'Digital Actuation · ECE 481',
        bridgeSummary:
          'Real-time ADC/DAC hardware and timer interrupts execute embedded PID control loops on physical plants.',
        bridgeTopicIds: ['ifc_adc_stepper_buses', 'ifc_interrupt_modes'],
      },
    ],
  },
  ece471: {
    course: 'ece471',
    code: 'ECE 471',
    title: 'Electric Power Systems II',
    shortName: 'Electric Power Systems II',
    track: 'Control & Power',
    accentHex: '#047857',
    accentBadgeClass: 'text-emerald-700 dark:text-emerald-300',
    accentButtonClass: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    upstream: [
      {
        course: 'ece341',
        relationType: 'prerequisite',
        badgeLabel: 'Field & Wave Basis · ECE 341',
        bridgeSummary:
          'Conductor skin effect, dielectric corona fields, and wave reflection coefficients derive directly from electromagnetic field theory.',
        bridgeTopicIds: [
          'em-good-conductors-skin',
          'em-fresnel-equations',
          'em-hilm-nonconductors',
        ],
      },
      {
        course: 'ece433',
        relationType: 'prerequisite',
        badgeLabel: 'Feedback Basis · ECE 433',
        bridgeSummary:
          'Area Control Error (ACE) integral restoration and primary frequency droop directly apply ECE 433 PI/feedback loop principles.',
        bridgeTopicIds: ['ctrl_pid_modes', 'ctrl_integral_servo'],
      },
    ],
    downstream: [],
    sibling: [],
  },
};

export const COURSE_PREREQUISITES: Record<CourseId, CoursePrerequisiteStage[]> = {
  tec101: TEC101_PREREQUISITES.map((p) => ({
    id: p.id,
    stageNumber: p.stageNumber,
    title: p.title,
    priorCourses: p.priorCourses,
    unlocksLabel: p.unlocksLabel,
    coreSkills: p.coreSkills,
    essentialIdentities: p.essentialIdentities,
    whyRequired: p.whyRequired,
    recommendedLab: p.recommendedLab,
    linkedTopicIds:
      p.id === 'pre-101-arith-sets'
        ? ['math101-sets-ops', 'math101-rational-indices', 'math101-partial-fractions']
        : p.id === 'pre-101-graphs-roots'
        ? ['math101-poly-division', 'math101-remainder-factor', 'math101-functions-mappings']
        : p.id === 'pre-101-angles-logs'
        ? ['math101-trig-identities', 'math101-hyperbolic-exp-log']
        : p.id === 'pre-101-geom-stat'
        ? ['math101-vector-spaces-ratio', 'math101-dot-cross-mechanics']
        : ['math101-matrix-det-rank-inv', 'math101-cramer-gauss', 'math101-lu-homogeneous', 'math101-eigenvalues-vectors'],
  })),

  tec103: [
    {
      id: 'pre-103-complex-alg',
      stageNumber: 'Stage 1',
      title: 'Quadratics, Trig & Exponential/Logarithmic Foundations',
      priorCourses: 'TEC 101 · Algebra & Trig',
      unlocksLabel: 'Argand Plane, De Moivre’s Theorem, Euler’s Formula & Complex Log',
      coreSkills: [
        'Completing the square and classifying quadratic discriminants Δ = b² − 4ac',
        'Converting between radians/degrees and applying double-angle trig identities',
        'Applying exponential and natural logarithm identities ln(ab) = ln a + ln b',
      ],
      essentialIdentities: [
        'e^(jθ) = cosθ + jsinθ',
        'r = √(x² + y²) ,  θ = atan2(y, x)',
      ],
      whyRequired:
        'Complex roots, nth roots on the Argand plane, exponential circular forms, and ln(z) depend directly on TEC 101 trig and log identities.',
      recommendedLab: 'argand_demoivre',
      linkedTopicIds: [
        'math101-trig-identities',
        'math103-complex-quadratics',
        'math103-demoivre-roots',
        'math103-euler-exp-log',
      ],
    },
    {
      id: 'pre-103-calc-int',
      stageNumber: 'Stage 2',
      title: 'Basic Differentiation, Antiderivatives & Curve Sketching',
      priorCourses: 'Calculus I & TEC 101',
      unlocksLabel: 'Planar Areas, Volumes of Revolution & Polar Sector Integrals',
      coreSkills: [
        'Evaluating definite integrals with u-substitution and trig half-angle reductions',
        'Converting Cartesian (x, y) equations into polar coordinates (r, θ)',
        'Determining loop symmetry intervals for cardioids and rose curves',
      ],
      essentialIdentities: [
        'cos²θ = ½(1 + cos2θ)',
        'A = ½ ∫ r(θ)² dθ  ;  V_x = π ∫ y² dx',
      ],
      whyRequired:
        'Polar area integrals and solids of revolution turn trigonometric reductions into exact geometric measurements.',
      recommendedLab: 'polar_area_volume',
      linkedTopicIds: [
        'math103-integration-area-vol',
        'math103-polar-sectors',
      ],
    },
    {
      id: 'pre-103-ode-roots',
      stageNumber: 'Stage 3',
      title: 'Partial Fractions, Characteristic Roots & Linear Combinations',
      priorCourses: 'TEC 101 · Polynomials & Linear Systems',
      unlocksLabel: 'Separable, Linear 1st-Order, Constant-Coeff & Euler–Cauchy ODEs',
      coreSkills: [
        'Separating rational integrands via partial fractions during separable ODE solves',
        'Solving quadratic characteristic polynomials for real, repeated, and complex roots',
        'Transforming variable-coefficient x²y′′ + bxy′ + cy = 0 via x = e^t',
      ],
      essentialIdentities: [
        'μ(x) = e^{∫P(x)dx}',
        'Euler–Cauchy: a m(m−1) + bm + c = 0',
      ],
      whyRequired:
        'Differential equation solving builds directly on algebraic root classification and exponential/logarithmic integration.',
      recommendedLab: 'ode_phase_solver',
      linkedTopicIds: [
        'math101-partial-fractions',
        'math103-ode-separable-linear',
        'math103-ode-const-coeff',
        'math103-ode-particular-integral',
        'math103-ode-euler-cauchy',
      ],
    },
    {
      id: 'pre-103-series-limits',
      stageNumber: 'Stage 4',
      title: 'Sequences, Factorials, Binomial Coefficients & Limits',
      priorCourses: 'TEC 101 · Algebra & Functions',
      unlocksLabel: 'Infinite Series Tests, Taylor/Power Series, Leibnitz & L’Hôpital',
      coreSkills: [
        'Comparing growth rates of n!, aⁿ, n^p, and ln n in Ratio & Root tests',
        'Computing higher-order derivatives f^(n)(a) and binomial C(n, k) terms',
        'Spotting 0/0 and ∞/∞ indeterminate forms before applying L’Hôpital’s rule',
      ],
      essentialIdentities: [
        'L = lim |a_{n+1}/a_n| < 1',
        '(uv)^(n) = Σ C(n,k) u^(n−k) v^(k)',
      ],
      whyRequired:
        'Rigorous convergence tests, Taylor truncation error bounds, and L’Hôpital limits rely on precise factorial and limit manipulation.',
      recommendedLab: 'series_taylor_lhopital',
      linkedTopicIds: [
        'math103-series-ap-gp-inf',
        'math103-convergence-tests',
        'math103-taylor-maclaurin-power',
        'math103-leibnitz-lhopital',
      ],
    },
  ],

  ece341: ECE341_PREREQUISITES.map((p) => ({
    id: p.id,
    stageNumber: p.stageNumber,
    title: p.title,
    priorCourses: p.priorCourses,
    unlocksLabel: p.unlocksLabel,
    coreSkills: p.coreSkills,
    essentialIdentities: p.essentialIdentities,
    whyRequired: p.whyRequired,
    recommendedLab: p.recommendedLab,
    linkedTopicIds:
      p.id === 'prereq-vector-calc'
        ? ['math-vector-calc', 'em-charge-conservation', 'em-potentials-lorenz']
        : p.id === 'prereq-static-em'
        ? ['em-free-space-waves', 'em-hilm-nonconductors']
        : p.id === 'prereq-phasor-pde'
        ? ['math-complex-phasors', 'em-conducting-media', 'em-good-conductors-skin']
        : p.id === 'prereq-plasma-tensor'
        ? ['math-linear-algebra', 'em-plasma-frequency', 'em-ferrite-tensor']
        : ['em-snell-refraction', 'em-fresnel-equations', 'em-brewster-angle'],
  })),

  ece382: [
    {
      id: 'pre-382-number-sys',
      stageNumber: 'Stage 1',
      title: 'Binary, Hexadecimal & Two’s Complement Arithmetic',
      priorCourses: 'Digital Logic I',
      unlocksLabel: 'CPU Registers, ALU Flags (S, Z, P/V, C) & Signed Assembly Branching',
      coreSkills: [
        'Instant conversion among binary, BCD, decimal, and hexadecimal (00H–FFFFH)',
        'Two’s complement negation, sign extension, and arithmetic overflow vs. unsigned carry',
        'Bitwise AND, OR, XOR, masking, and arithmetic/logical shift operations',
      ],
      essentialIdentities: [
        'N-bit unsigned range: 0 .. 2ⁿ − 1  |  signed: −2ⁿ⁻¹ .. 2ⁿ⁻¹ − 1',
        'Carry (C) = unsigned borrow/overflow ; Overflow (P/V) = C_in ⊕ C_out (MSB)',
      ],
      whyRequired:
        'Every Z80 ALU flag, 16-bit hex memory map, and relative jump offset (-128..+127) relies on fluent two’s complement and hex arithmetic.',
      recommendedLab: 'cpu_bus_flow',
      linkedTopicIds: ['math-digital-logic', 'mpu_buses_alu', 'mpu_addressing_flags'],
    },
    {
      id: 'pre-382-comb-seq',
      stageNumber: 'Stage 2',
      title: 'Combinational Decoders, Latches, Flip-Flops & Tri-State Buses',
      priorCourses: 'Digital Logic II',
      unlocksLabel: 'System Bus Organization, 74LS138 Memory Mapping & Machine Cycle Timing',
      coreSkills: [
        'Boolean minterms, active-LOW enable logic (E1̅, E2̅, E3), and 3-to-8 decoding',
        'High-impedance (Hi-Z) tri-state buffers preventing shared data-bus contention',
        'Edge-triggered registers, Program Counter increments, and finite-state clock phases',
      ],
      essentialIdentities: [
        'Tri-state output ∈ {0, 1, Hi-Z} ; Capacity = 2ᵐ address lines × word width',
        'Active-LOW NAND decode: Y̅ = 0 ⇔ all enable inputs satisfied',
      ],
      whyRequired:
        'Memory address allocation and M1/Read/Write timing diagrams directly model how synchronous flip-flops and decoders share A0–A15 and D0–D7.',
      recommendedLab: 'memory_decoder',
      linkedTopicIds: ['mpu_memory_decoding', 'mpu_machine_cycles'],
    },
    {
      id: 'pre-382-structured-flow',
      stageNumber: 'Stage 3',
      title: 'Structured Control Flow & Subroutines',
      priorCourses: 'Introductory Programming',
      unlocksLabel: 'Stack Pointer (LIFO), Nested Subroutines, Delay Loops & x86-64 Evolution',
      coreSkills: [
        'Tracing loops, loop counters (DJNZ), and conditional branches on flowcharts',
        'Understanding Last-In First-Out (LIFO) stack call-and-return execution',
        'Distinguishing high-level variables from indirect memory pointer dereferencing',
      ],
      essentialIdentities: [
        'CALL nn: push PC onto stack → PC ← nn ; RET: pop stack → PC',
        'T_exec = (Σ T-states per loop iteration) × N / f_clk',
      ],
      whyRequired:
        'Assembly loops, register preservation on the stack, and modern x86-64 RBP/RSP frames all generalize basic structured control flow.',
      recommendedLab: 'z80_stepper',
      linkedTopicIds: ['mpu_stack_subroutines', 'mpu_intel_x86_isa'],
    },
  ],

  ece481: [
    {
      id: 'pre-481-mpu382',
      stageNumber: 'Stage 1',
      title: 'ECE 382 Microprocessor Buses, Timing & Z80 Assembly',
      priorCourses: 'ECE 382 (Direct Prerequisite)',
      unlocksLabel: 'Memory-Mapped vs. Isolated I/O Decoding & 2732 EPROM Interfacing',
      coreSkills: [
        'Distinguishing MREQ̅ vs. IORQ̅ and RD̅ vs. WR̅ control strobes on timing waveforms',
        'Designing full vs. partial 74LS138 address decoders without address conflicts',
        'Writing clean Z80 polling loops using IN A,(n), OUT (n),A, BIT, and JR',
      ],
      essentialIdentities: [
        'Memory-Mapped: MREQ̅=0 (64 KB)  vs.  Isolated I/O: IORQ̅=0 (256 ports)',
        '74LS138 Active: E1̅=0 · E2̅=0 · E3=1 ; 2732 EPROM uses 12 lines (4 KB)',
      ],
      whyRequired:
        'ECE 481 assumes you can already read Z80 machine-cycle timing and write stack/register-safe assembly so you can wire real memory and I/O chips.',
      recommendedLab: 'pio_decoder',
      linkedTopicIds: ['mpu_buses_alu', 'mpu_memory_decoding', 'ifc_io_mapping', 'ifc_eprom_74ls138'],
    },
    {
      id: 'pre-481-sr-tristate',
      stageNumber: 'Stage 2',
      title: 'Digital Hardware: SR NAND Latches & Open-Collector / Tri-State Drivers',
      priorCourses: 'ECE 382 & Digital Electronics',
      unlocksLabel: 'Interrupt Acknowledge (INTA̅), RST 30H Vector Hardware & Switch Debouncing',
      coreSkills: [
        'Cross-coupled NAND SR latch truth table (holding state when S̅=1, R̅=1)',
        'Gating tri-state octal buffers (74LS244) with INTA̅ = M1̅ · IORQ̅',
        'Pull-up resistor current budgeting and active-LOW handshake signaling',
      ],
      essentialIdentities: [
        'INTA̅ = M1̅ ∨ IORQ̅ (active LOW when both M1̅=0 and IORQ̅=0)',
        'RST 30H opcode = F7H jammed onto D0–D7 during Mode 0 INTA̅',
      ],
      whyRequired:
        'Past exam problems require drawing working hardware circuits for RST 30H vector injection and mechanical key debouncing from first principles.',
      recommendedLab: 'interrupts_debounce',
      linkedTopicIds: ['ifc_interrupt_modes', 'ifc_rst_debounce'],
    },
    {
      id: 'pre-481-analog-sampling',
      stageNumber: 'Stage 3',
      title: 'Operational Amplifiers, Quantization & Sampling Fundamentals',
      priorCourses: 'Analog Electronics & Signals',
      unlocksLabel: 'Z80 PIO Handshaking, 8255/8253 Timers, ADC/DAC & Stepper Applications',
      coreSkills: [
        'Op-amp summing/comparator behavior used inside R-2R DAC and Flash/SAR ADCs',
        'Binary resolution step size ΔV_LSB = V_ref / 2ⁿ and conversion time budgets',
        'DC motor / stepper coil driver isolation (ULN2003 / optocouplers) and frequency scaling',
      ],
      essentialIdentities: [
        'n-bit ADC quantization step: ΔV = V_ref / 2ⁿ ; 8253 divider: N = f_clk / f_out',
        'PIO Control: bit0–3 = 1111₂ for Mode word (0FH/4FH/8FH/CFH)',
      ],
      whyRequired:
        'Bridges digital microprocessor ports directly to physical sensors, steppers, counters, and industrial standard buses.',
      recommendedLab: 'applications_adc_stepper',
      linkedTopicIds: ['ifc_z80_pio', 'ifc_8255_8253', 'ifc_adc_stepper_buses', 'pcm-quantization'],
    },
  ],

  coe362: [
    {
      id: 'pre-362-discrete',
      stageNumber: 'Stage 1',
      title: 'Discrete Mathematics, Summations & Recurrences',
      priorCourses: 'Discrete Structures / Calculus I',
      unlocksLabel: 'Asymptotic Big-O / Θ / Ω Analysis & Master Theorem Algorithm Proof',
      coreSkills: [
        'Arithmetic, geometric, and harmonic series bounds (Σ i = n(n+1)/2)',
        'Logarithm identities (log₂ n halving depth in binary trees and binary search)',
        'Mathematical induction and solving divide-and-conquer recurrences T(n)',
      ],
      essentialIdentities: [
        'T(n) = aT(n/b) + f(n) ; log₂(2ⁿ) = n',
        'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)',
      ],
      whyRequired:
        'Big-O comparisons between sorting, searching, and file indexing rely on exact algebraic loop counting and logarithmic tree-height bounds.',
      recommendedLab: 'sort_search',
      linkedTopicIds: ['math-discrete-big-o', 'dsa-alg-ops', 'dsa-asymptotic'],
    },
    {
      id: 'pre-362-pointers',
      stageNumber: 'Stage 2',
      title: 'C++ Pointers, Structs, Java References & Recursion',
      priorCourses: 'Structured Programming (C++ / Java)',
      unlocksLabel: 'Linear & Multi-Linked Lists, Heap Allocation & Graph Traversals',
      coreSkills: [
        'Pointer dereferencing (*p), address-of (&x), null sentinel checks, and reference aliasing',
        'Struct / Node self-referential layouts (`Node* next`, `Node* prev`)',
        'Call-stack activation frames during recursive DFS and Merge/Quick Sort',
      ],
      essentialIdentities: [
        'Singly splice: newNode->next = cur->next; cur->next = newNode',
        'Stack depth ≤ O(V) for recursive DFS',
      ],
      whyRequired:
        'Multi-linked lists, adjacency lists, and dynamic free-list heap allocators manipulate pointer chains where one wrong assignment drops a sublist.',
      recommendedLab: 'linked_list_multi',
      linkedTopicIds: ['dsa-adt-abstraction', 'dsa-linear-linked', 'dsa-multi-linked'],
    },
    {
      id: 'pre-362-storage-io',
      stageNumber: 'Stage 3',
      title: 'Memory Hierarchy & Block Storage Mechanics',
      priorCourses: 'Computer Organization',
      unlocksLabel: 'Sequential, Direct Hashed & Indexed (ISAM / B+ Tree) File Handling',
      coreSkills: [
        'Contrasting byte-addressable RAM latency against block-oriented disk seek latency',
        'Modulo arithmetic h(k) = k mod M for hash buckets and collision handling',
        'Counting disk block reads using Blocking Factor (BFR) and tree fanout',
      ],
      essentialIdentities: [
        'BFR = ⌊BlockSize / RecordSize⌋ ; Hash Load Factor α = n / M',
        'B+ Tree seeks ≈ ⌈log_fanout(Blocks)⌉ + 1',
      ],
      whyRequired:
        'File handling and database storage optimization require counting disk block transfers rather than CPU operations alone.',
      recommendedLab: 'file_handling',
      linkedTopicIds: ['dsa-memory-alloc', 'dsa-seq-files', 'dsa-direct-files', 'dsa-indexed-files'],
    },
  ],

  coe363: [
    {
      id: 'pre-363-proc-c',
      stageNumber: 'Stage 1',
      title: 'Procedural Functions, Structs & Scope Lifetimes',
      priorCourses: 'Structured Programming (C / Pascal)',
      unlocksLabel: 'Abstraction, Modularity, Classes vs. Objects & Encapsulation',
      coreSkills: [
        'Grouping related variables into structs/records and functions into header modules',
        'Understanding local stack allocation versus dynamic heap object lifetimes',
        'Passing arguments by value vs. by pointer/reference without unintended side effects',
      ],
      essentialIdentities: [
        'Module quality goal: High internal Cohesion ↑ + Low external Coupling ↓',
        'Method dispatch: obj.fn(x) ↔ fn(Class* this, x)',
      ],
      whyRequired:
        'OOP replaces scattered structs and global procedures with cohesive classes that protect their own state invariants.',
      recommendedLab: 'class_encapsulation',
      linkedTopicIds: ['oop-abstraction', 'oop-modularity', 'oop-objects-classes', 'dsa-adt-abstraction'],
    },
    {
      id: 'pre-363-dsa-link',
      stageNumber: 'Stage 2',
      title: 'COE 362 ADTs, Pointers & Dynamic Memory Ownership',
      priorCourses: 'COE 362 (Companion Foundation)',
      unlocksLabel: 'Inheritance Hierarchies, Virtual Tables (vptr/vtable) & Multi-Language OOP',
      coreSkills: [
        'Distinguishing interface contracts (ADTs) from concrete memory representations',
        'Tracking heap allocation ownership (`new`/`delete`, RAII vs. Java Garbage Collection)',
        'Representing tree/graph hierarchies and polymorphic collections cleanly',
      ],
      essentialIdentities: [
        'C++ Dynamic Binding: Base* ptr → obj.vptr → Derived::vtable[slot]',
        'Virtual destructor ensures Derived cleanup via Base pointer',
      ],
      whyRequired:
        'Understanding runtime polymorphism across C++, Java, and Object Pascal requires seeing how objects lay out vptrs and manage heap memory.',
      recommendedLab: 'inheritance_vtable',
      linkedTopicIds: ['oop-inheritance', 'oop-polymorphism', 'oop-cpp-impl', 'dsa-gc-safety'],
    },
    {
      id: 'pre-363-events-se',
      stageNumber: 'Stage 3',
      title: 'Graph Modeling & Asynchronous Callbacks',
      priorCourses: 'Discrete Graphs & Systems Basics',
      unlocksLabel: 'Windows Event Loops (WndProc/VCL/Swing), UML Diagrams & SOLID Patterns',
      coreSkills: [
        'Reading directed node-edge diagrams to map UML Association/Aggregation/Composition',
        'Understanding inversion of control: waiting in an event queue instead of linear `scanf`',
        'Separating dependencies behind abstract interfaces for testable software engineering',
      ],
      essentialIdentities: [
        'Windows Loop: GetMessage → TranslateMessage → DispatchMessage → WndProc',
        'SOLID: SRP · OCP · LSP · ISP · DIP',
      ],
      whyRequired:
        'GUI frameworks and maintainable software architectures combine event queues, UML relationships, and GoF patterns like Observer and Strategy.',
      recommendedLab: 'windows_event_loop',
      linkedTopicIds: ['oop-windows-prog', 'oop-uml-design', 'oop-solid-patterns'],
    },
  ],

  ece423: [
    {
      id: 'pre-423-fourier',
      stageNumber: 'Stage 1',
      title: 'Fourier Transforms, Convolution & Spectra',
      priorCourses: 'Signals & Systems',
      unlocksLabel: 'Nyquist Sampling Theorem, Aliasing Spectra & Baseband Line Coding',
      coreSkills: [
        'Converting time signals x(t) ↔ frequency spectra X(f) via Fourier pairs',
        'Understanding sampling as impulse-train multiplication causing spectral replication every fs',
        'Calculating null-to-null bandwidth of rectangular and raised-cosine pulses',
      ],
      essentialIdentities: [
        'Sampling replica overlap avoided ⇔ fs ≥ 2·fm (Nyquist rate = 2W)',
        'Rect pulse width Tb ↔ Sinc² PSD first null at 1/Tb = Rb',
      ],
      whyRequired:
        'Aliasing, anti-aliasing filters, and spectral efficiency η = Rb/B are pure Fourier frequency-domain phenomena.',
      recommendedLab: 'sampling_pcm',
      linkedTopicIds: ['math-probability-dsp', 'pcm-nyquist', 'pcm-line-coding'],
    },
    {
      id: 'pre-423-prob-log',
      stageNumber: 'Stage 2',
      title: 'Probability Distributions, Decibels & Information Logs',
      priorCourses: 'Engineering Probability & Random Processes',
      unlocksLabel: 'Quantization Noise Δ²/12, Companding SNR, Shannon Capacity & Q-Function BER',
      coreSkills: [
        'Evaluating uniform quantization error variance E[q²] = ∫ q² p(q) dq = Δ²/12',
        'Converting linear power ratios to dB (10 log₁₀) and solving Shannon base-2 logs',
        'Reading Gaussian tail probabilities Q(x) for AWGN bit error rates',
      ],
      essentialIdentities: [
        'SQNR_dB = 6.02n + 1.76 dB ; Shannon Limit: Eb/N0 ≥ −1.59 dB',
        'Q(x) = (1/√2π) ∫_x^∞ e^(−u²/2) du',
      ],
      whyRequired:
        'Quantization noise, overall PCM threshold SNR, and M-QAM BER comparisons all reduce to probability variance and Gaussian tail integrals.',
      recommendedLab: 'companding',
      linkedTopicIds: ['pcm-quantization', 'comp-shannon', 'mod-metrics'],
    },
    {
      id: 'pre-423-em-waves',
      stageNumber: 'Stage 3',
      title: 'ECE 341 Electromagnetic Waves & Phasor Carrier Modulation',
      priorCourses: 'ECE 341 & Analog Communications',
      unlocksLabel: 'Bandpass BPSK / QPSK / MSK / 16-QAM Constellations & Matched Receivers',
      coreSkills: [
        'Representing I/Q quadrature carriers A_I cos(ω_c t) − A_Q sin(ω_c t) in phasor space',
        'Understanding carrier phase synchronization vs. non-coherent envelope detection',
        'Connecting RF link attenuation and dispersion (ECE 341) to received Eb/N0',
      ],
      essentialIdentities: [
        'η = Rb / B ; 16-QAM carries k = log₂(16) = 4 bits/symbol',
        'Matched Filter: h(t) = s(T − t) maximizes SNR at t = T',
      ],
      whyRequired:
        'Digital passband modulation encodes bits onto electromagnetic carrier amplitude and phase while matched filters fight channel noise.',
      recommendedLab: 'digital_mod',
      linkedTopicIds: ['em-free-space-waves', 'mod-binary', 'mod-mary', 'mod-receivers'],
    },
  ],

  ece433: [
    {
      id: 'pre-433-laplace',
      stageNumber: 'Stage 1',
      title: 'Laplace Transforms, Poles/Zeros & Classical Feedback',
      priorCourses: 'Control Systems I / Differential Equations',
      unlocksLabel: 'P / PI / PD / PID Controllers, Op-Amp Realizations & Ziegler-Nichols Tuning',
      coreSkills: [
        'Converting linear ODEs to transfer functions G(s) = Y(s)/U(s) and partial fractions',
        'Mapping pole locations in the s-plane (σ + jω) to damping ratio ζ and overshoot %OS',
        'Applying Final Value Theorem for Type 0, Type 1, and Type 2 steady-state errors',
      ],
      essentialIdentities: [
        'ζ = −cos(∠pole) ; %OS = 100·exp(−πζ / √(1−ζ²))',
        'C_PID(s) = Kp + Ki/s + Kd·s',
      ],
      whyRequired:
        'PID action selection, op-amp integrator/differentiator transfer circuits, and windup intuition build directly on s-domain poles and Final Value Theorem.',
      recommendedLab: 'pid_windup',
      linkedTopicIds: ['math-laplace-s', 'ctrl_pid_modes', 'ctrl_pid_opamp', 'ctrl_windup'],
    },
    {
      id: 'pre-433-bode',
      stageNumber: 'Stage 2',
      title: 'Bode Magnitude/Phase Plots & Nyquist Stability Margins',
      priorCourses: 'Control Systems I / Circuit Frequency Response',
      unlocksLabel: 'Frequency-Domain Lead, Lag & Lead-Lag Compensation',
      coreSkills: [
        'Sketching 20 dB/decade asymptotes and ±45°/decade phase transitions at corner frequencies',
        'Measuring Gain Crossover ω_gc, Phase Margin (PM), and Gain Margin (GM)',
        'Relating phase margin boost directly to closed-loop damping improvement',
      ],
      essentialIdentities: [
        'PM = 180° + ∠G(jω_gc) ; φ_max(Lead) = arcsin((1 − α)/(1 + α))',
        'Maximum phase frequency: ω_m = 1 / (τ √α)',
      ],
      whyRequired:
        'Lead/lag compensator design shapes open-loop Bode curves to hit exact Gain/Phase Margin and steady-state error specs.',
      recommendedLab: 'bode_comp',
      linkedTopicIds: ['math-complex-phasors', 'ctrl_lag_lead', 'ctrl_comp_vs_pipd'],
    },
    {
      id: 'pre-433-linalg',
      stageNumber: 'Stage 3',
      title: 'Linear Algebra: Matrices, Eigenvalues, Rank & Diagonalization',
      priorCourses: 'Linear Algebra',
      unlocksLabel: 'State-Space Canonical Forms, e^(At), Kalman Tests, Pole Placement & Observers',
      coreSkills: [
        'Computing determinants, matrix inverses (sI − A)⁻¹, and Gaussian elimination rank',
        'Finding eigenvalues det(λI − A) = 0 and similarity transforms P⁻¹AP',
        'Understanding Cayley-Hamilton theorem and modal vector decoupling V⁻¹AV',
      ],
      essentialIdentities: [
        'G(s) = C(sI − A)⁻¹B + D ; Φ(t) = e^(At) = L⁻¹{(sI − A)⁻¹}',
        'Controllability rank([B AB … Aⁿ⁻¹B]) = n ; u = −Kx',
      ],
      whyRequired:
        'Every modern control topic in Modules 3 and 4 expresses multi-variable dynamics through linear matrix algebra and similarity invariance.',
      recommendedLab: 'pole_observer',
      linkedTopicIds: ['math-linear-algebra', 'ctrl_ss_models', 'ctrl_kalman', 'ctrl_pole_reg', 'ctrl_observer'],
    },
  ],

  ece471: [
    {
      id: 'pre-471-phasors',
      stageNumber: 'Stage 1',
      title: 'Three-Phase AC Circuits, Phasors & Complex Power (S = P + jQ)',
      priorCourses: 'Circuit Analysis II / Power Systems I',
      unlocksLabel: 'Transmission Line R/L/C Parameters, Per-Unit Grids & Symmetrical Components',
      coreSkills: [
        'Line-to-line (V_LL = √3 V_ph ∠30°) and wye/delta three-phase phasor conversions',
        'Manipulating Fortescue rotation operator a = 1∠120° (1 + a + a² = 0)',
        'Computing per-unit impedances across multi-winding transformer voltage zones',
      ],
      essentialIdentities: [
        'S_3ϕ = √3 V_LL I_L* = P + jQ ; Z_base = (kV_base)² / MVA_base',
        'a = −0.5 + j0.866 ; 1 + a + a² = 0',
      ],
      whyRequired:
        'Line charging currents, per-unit fault MVA calculations, and 0/1/2 sequence networks collapse without rock-solid three-phase phasor fluency.',
      recommendedLab: 'symmetrical_faults',
      linkedTopicIds: ['math-complex-phasors', 'pwr_symmetrical_transform', 'pwr_pu_sequence_nets', 'pwr_unbalanced_faults'],
    },
    {
      id: 'pre-471-fields',
      stageNumber: 'Stage 2',
      title: 'ECE 341 Electromagnetic Fields, Skin Effect & Distributed Wave Equations',
      priorCourses: 'ECE 341 / Electromagnetics',
      unlocksLabel: 'GMR/GMD Line Inductance, Peek Corona Voltage & Bewley Traveling Waves',
      coreSkills: [
        'Applying Gauss’s law & Ampère’s law around cylindrical conductors (logarithmic field decay)',
        'Understanding skin depth forcing AC current toward conductor outer radius (R_ac > R_dc)',
        'Evaluating forward/reflected wave ratios Γ = (Z_L − Z_c)/(Z_L + Z_c) on mismatched lines',
      ],
      essentialIdentities: [
        'L = 2×10⁻⁷ ln(GMD / GMR) H/m ; C_n = 2πε₀ / ln(D / r)',
        'Z_c = √(L/C) ; Γ_L = (Z_L − Z_c)/(Z_L + Z_c)',
      ],
      whyRequired:
        'Transmission line parameter formulas and Bewley surge bounce diagrams are direct engineering specializations of ECE 341 cylindrical fields and Fresnel reflections.',
      recommendedLab: 'line_corona',
      linkedTopicIds: ['em-good-conductors-skin', 'em-fresnel-equations', 'pwr_gmr_inductance', 'pwr_peek_corona', 'pwr_bewley_lattice'],
    },
    {
      id: 'pre-471-opt-ctrl',
      stageNumber: 'Stage 3',
      title: 'Calculus Optimization (Lagrange) & ECE 433 Feedback Droop Loops',
      priorCourses: 'Multivariable Calculus & ECE 433',
      unlocksLabel: 'Economic Dispatch (λ-Iteration), Automatic Generation Control (AGC) & Relays',
      coreSkills: [
        'Setting partial derivatives of quadratic cost functions ∂L/∂P_i = 0 subject to limits',
        'Analyzing steady-state proportional droop versus zero-error integral ACE control',
        'Interpreting inverse-time tripping curves and R-X impedance relay fault trajectories',
      ],
      essentialIdentities: [
        'Equal Incremental Cost: dC_i/dP_i = b_i + 2c_i P_i = λ',
        'Frequency Droop: Δf_ss = −ΔP_L / (1/R + D)',
      ],
      whyRequired:
        'Economic dispatch applies Lagrange multipliers across generator cost curves while AGC directly mirrors ECE 433 integral feedback.',
      recommendedLab: 'dispatch_agc',
      linkedTopicIds: ['math-vector-calc', 'ctrl_pid_modes', 'pwr_econ_dispatch', 'pwr_droop_agc', 'pwr_protection_relays'],
    },
  ],
};

// Shared mathematical & engineering anchor nodes (click-inspectable anywhere)
const FOUNDATION_NODES: KnowledgeTopicNode[] = [
  {
    id: 'math-vector-calc',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Multivariable & Vector Calculus',
    title: 'Vector Calculus: Gradient, Divergence, Curl & Lagrange Optimization',
    keyFormula: '∇×(∇×A) = ∇(∇·A) − ∇²A  ;  ∂L/∂x_i = 0',
    summary:
      'Foundational operator algebra converting integral conservation laws into differential Maxwell equations and solving constrained engineering cost optimization.',
    requiresIds: [],
    seeAlsoIds: ['em-charge-conservation', 'em-potentials-lorenz', 'pwr_econ_dispatch'],
  },
  {
    id: 'math-complex-phasors',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Complex Analysis & Phasors',
    title: 'Complex Algebra, Euler Identity & Time-Harmonic Phasors',
    keyFormula: 'e^(jθ) = cosθ + j sinθ  ;  ∂/∂t ↔ jω  ;  √j = (1+j)/√2',
    summary:
      'Transforms sinusoidal time-domain ODEs and wave equations into algebraic complex impedance, lossy propagation γ = α + jβ, Bode phase plots, and 3-phase Fortescue phasors.',
    requiresIds: [],
    seeAlsoIds: ['em-good-conductors-skin', 'ctrl_lag_lead', 'pwr_symmetrical_transform', 'mod-mary'],
  },
  {
    id: 'math-laplace-s',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Transform Calculus',
    title: 'Laplace Transform, Transfer Functions G(s) & s-Plane Poles',
    keyFormula: 'L{f′(t)} = sF(s) − f(0)  ;  Φ(t) = L⁻¹{(sI − A)⁻¹}',
    summary:
      'Converts differential equations of circuits, control loops, and linear systems into rational algebraic polynomials in complex frequency s = σ + jω.',
    requiresIds: ['math-complex-phasors'],
    seeAlsoIds: ['ctrl_pid_modes', 'ctrl_ss_models', 'ctrl_stm_exp', 'pwr_droop_agc'],
  },
  {
    id: 'math-linear-algebra',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Matrix & Tensor Algebra',
    title: 'Matrices, Rank, Eigenvalues & Tensor Eigenmodes',
    keyFormula: 'det(λI − A) = 0  ;  rank(C) = n  ;  μ_± = μ ± κ',
    summary:
      'Linear operator theory powering MIMO state-space canonical forms, Kalman controllability/observability rank tests, and non-reciprocal ferrite permeability tensors.',
    requiresIds: ['math-complex-phasors'],
    seeAlsoIds: ['ctrl_ss_props', 'ctrl_kalman', 'em-ferrite-tensor', 'dsa-graph-repr'],
  },
  {
    id: 'math-digital-logic',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Digital Logic & Number Systems',
    title: 'Boolean Algebra, Two’s Complement, Decoders & SR Latches',
    keyFormula: 'Signed range −2ⁿ⁻¹..2ⁿ⁻¹−1 ; Active-LOW NAND gating',
    summary:
      'Binary hardware building blocks driving ALU flag arithmetic, 74LS138 address decoders, tri-state bus isolation, and switch-debouncing flip-flops.',
    requiresIds: [],
    seeAlsoIds: ['mpu_buses_alu', 'mpu_memory_decoding', 'ifc_eprom_74ls138', 'ifc_rst_debounce'],
  },
  {
    id: 'math-discrete-big-o',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Discrete Mathematics & Complexity',
    title: 'Asymptotic Bounds, Logarithms, Trees & Recurrences',
    keyFormula: 'T(n) = aT(n/b) + f(n)  ;  h(k) = k mod M',
    summary:
      'Discrete counting, series summations, graph degree theorems, and logarithmic scaling governing algorithm efficiency, hash load, and database B+ trees.',
    requiresIds: [],
    seeAlsoIds: ['dsa-asymptotic', 'dsa-graph-traversal', 'dsa-indexed-files', 'oop-abstraction'],
  },
  {
    id: 'math-probability-dsp',
    course: 'foundation',
    courseCode: 'Math & Physics Core',
    track: 'Math & Physics Core',
    moduleLabel: 'Fourier Spectra & Probability',
    title: 'Fourier Transform, PSD, Variance & Gaussian Q-Function',
    keyFormula: 'E[q²] = Δ²/12  ;  C = B log₂(1 + S/N)  ;  Pb = Q(√(2Eb/N0))',
    summary:
      'Connects spectral replication under sampling and pulse bandwidth with noise variance, Shannon channel capacity, and Gaussian bit-error-rate integrals.',
    requiresIds: ['math-complex-phasors'],
    seeAlsoIds: ['pcm-nyquist', 'pcm-quantization', 'comp-shannon', 'mod-metrics'],
  },
];

// Directed prerequisite & cross-course see-also edges for every syllabus topic
const TOPIC_EDGE_OVERRIDES: Record<
  string,
  { requiresIds: string[]; seeAlsoIds: string[] }
> = {
  // ---------------- TEC 101 ----------------
  'math101-sets-ops': {
    requiresIds: ['math-discrete-big-o'],
    seeAlsoIds: ['math101-rational-indices', 'math101-functions-mappings', 'dsa-adt-abstraction'],
  },
  'math101-rational-indices': {
    requiresIds: ['math101-sets-ops'],
    seeAlsoIds: ['math101-partial-fractions', 'math101-hyperbolic-exp-log'],
  },
  'math101-partial-fractions': {
    requiresIds: ['math101-rational-indices', 'math101-poly-division'],
    seeAlsoIds: ['math-laplace-s', 'ctrl_pid_modes', 'ctrl_stm_exp'],
  },
  'math101-poly-division': {
    requiresIds: ['math101-rational-indices'],
    seeAlsoIds: ['math101-remainder-factor', 'math101-partial-fractions'],
  },
  'math101-remainder-factor': {
    requiresIds: ['math101-poly-division'],
    seeAlsoIds: ['math101-eigenvalues-vectors', 'ctrl_ss_models'],
  },
  'math101-functions-mappings': {
    requiresIds: ['math101-sets-ops'],
    seeAlsoIds: ['math101-trig-identities', 'math101-hyperbolic-exp-log', 'dsa-alg-ops'],
  },
  'math101-trig-identities': {
    requiresIds: ['math101-functions-mappings'],
    seeAlsoIds: ['math101-hyperbolic-exp-log', 'math-complex-phasors', 'em-wave-polarization'],
  },
  'math101-hyperbolic-exp-log': {
    requiresIds: ['math101-rational-indices', 'math101-trig-identities'],
    seeAlsoIds: ['pwr_gmr_inductance', 'pwr_cap_charging', 'math-laplace-s'],
  },
  'math101-vector-spaces-ratio': {
    requiresIds: ['math101-functions-mappings'],
    seeAlsoIds: ['math101-dot-cross-mechanics', 'math-vector-calc'],
  },
  'math101-dot-cross-mechanics': {
    requiresIds: ['math101-vector-spaces-ratio', 'math101-trig-identities'],
    seeAlsoIds: ['math-vector-calc', 'em-div-e-curl-b', 'em-free-space-waves'],
  },
  'math101-matrix-det-rank-inv': {
    requiresIds: ['math101-vector-spaces-ratio'],
    seeAlsoIds: ['math101-cramer-gauss', 'math-linear-algebra', 'ctrl_kalman'],
  },
  'math101-cramer-gauss': {
    requiresIds: ['math101-matrix-det-rank-inv'],
    seeAlsoIds: ['math101-lu-homogeneous', 'pwr_pu_sequence_nets'],
  },
  'math101-lu-homogeneous': {
    requiresIds: ['math101-cramer-gauss'],
    seeAlsoIds: ['math101-eigenvalues-vectors', 'pwr_zbus_short_circuit', 'pwr_state_estimation'],
  },
  'math101-eigenvalues-vectors': {
    requiresIds: ['math101-matrix-det-rank-inv', 'math101-lu-homogeneous', 'math101-remainder-factor'],
    seeAlsoIds: ['math-linear-algebra', 'em-ferrite-tensor', 'ctrl_ss_props', 'ctrl_pole_reg', 'math103-ode-const-coeff'],
  },

  // ---------------- TEC 103 ----------------
  'math103-complex-quadratics': {
    requiresIds: ['math101-poly-division', 'math101-trig-identities'],
    seeAlsoIds: ['math103-demoivre-roots', 'math-complex-phasors'],
  },
  'math103-demoivre-roots': {
    requiresIds: ['math103-complex-quadratics', 'math101-trig-identities'],
    seeAlsoIds: ['math103-euler-exp-log', 'pwr_symmetrical_transform', 'mod-mary'],
  },
  'math103-euler-exp-log': {
    requiresIds: ['math103-demoivre-roots', 'math101-hyperbolic-exp-log'],
    seeAlsoIds: ['math-complex-phasors', 'em-good-conductors-skin', 'mod-mary'],
  },
  'math103-integration-area-vol': {
    requiresIds: ['math101-functions-mappings'],
    seeAlsoIds: ['math103-polar-sectors'],
  },
  'math103-polar-sectors': {
    requiresIds: ['math103-integration-area-vol', 'math101-trig-identities'],
    seeAlsoIds: ['math103-complex-quadratics'],
  },
  'math103-ode-separable-linear': {
    requiresIds: ['math101-partial-fractions', 'math101-hyperbolic-exp-log'],
    seeAlsoIds: ['math103-ode-const-coeff', 'ctrl_pid_modes'],
  },
  'math103-ode-const-coeff': {
    requiresIds: ['math103-ode-separable-linear', 'math103-complex-quadratics'],
    seeAlsoIds: ['math103-ode-particular-integral', 'math103-ode-euler-cauchy', 'ctrl_stm_exp', 'pwr_emt_simulation'],
  },
  'math103-ode-particular-integral': {
    requiresIds: ['math103-ode-const-coeff', 'math103-euler-exp-log'],
    seeAlsoIds: ['math103-ode-euler-cauchy', 'ctrl_lag_lead'],
  },
  'math103-ode-euler-cauchy': {
    requiresIds: ['math103-ode-const-coeff', 'math101-hyperbolic-exp-log'],
    seeAlsoIds: ['math103-ode-particular-integral'],
  },
  'math103-series-ap-gp-inf': {
    requiresIds: ['math101-partial-fractions', 'math101-hyperbolic-exp-log'],
    seeAlsoIds: ['math103-convergence-tests', 'math103-taylor-maclaurin-power'],
  },
  'math103-convergence-tests': {
    requiresIds: ['math103-series-ap-gp-inf'],
    seeAlsoIds: ['math103-taylor-maclaurin-power'],
  },
  'math103-taylor-maclaurin-power': {
    requiresIds: ['math103-convergence-tests', 'math103-euler-exp-log'],
    seeAlsoIds: ['math103-leibnitz-lhopital', 'ctrl_stm_exp', 'comp-shannon'],
  },
  'math103-leibnitz-lhopital': {
    requiresIds: ['math103-taylor-maclaurin-power'],
    seeAlsoIds: ['math103-convergence-tests'],
  },

  // ---------------- ECE 341 ----------------
  'em-charge-conservation': {
    requiresIds: ['math-vector-calc'],
    seeAlsoIds: ['em-div-e-curl-b', 'em-potentials-lorenz', 'pwr_dc_ac_resistance'],
  },
  'em-div-e-curl-b': {
    requiresIds: ['math-vector-calc', 'em-charge-conservation'],
    seeAlsoIds: ['em-potentials-lorenz', 'em-free-space-waves', 'pwr_gmr_inductance'],
  },
  'em-potentials-lorenz': {
    requiresIds: ['math-vector-calc', 'em-div-e-curl-b'],
    seeAlsoIds: ['em-nonhomog-wave', 'em-free-space-waves'],
  },
  'em-nonhomog-wave': {
    requiresIds: ['em-potentials-lorenz'],
    seeAlsoIds: ['em-free-space-waves', 'mod-binary'],
  },
  'em-free-space-waves': {
    requiresIds: ['em-div-e-curl-b', 'em-nonhomog-wave'],
    seeAlsoIds: ['em-hilm-nonconductors', 'pwr_traveling_waves', 'mod-metrics'],
  },
  'em-hilm-nonconductors': {
    requiresIds: ['em-free-space-waves'],
    seeAlsoIds: ['em-conducting-media', 'em-snell-refraction', 'pwr_cap_charging'],
  },
  'em-conducting-media': {
    requiresIds: ['math-complex-phasors', 'em-hilm-nonconductors'],
    seeAlsoIds: ['em-good-conductors-skin', 'pwr_dc_ac_resistance'],
  },
  'em-good-conductors-skin': {
    requiresIds: ['math-complex-phasors', 'em-conducting-media'],
    seeAlsoIds: ['pwr_dc_ac_resistance', 'pwr_gmr_inductance', 'em-fresnel-equations'],
  },
  'em-plasma-frequency': {
    requiresIds: ['math-complex-phasors', 'em-free-space-waves'],
    seeAlsoIds: ['em-ferrite-tensor', 'comp-shannon', 'mod-binary'],
  },
  'em-ferrite-tensor': {
    requiresIds: ['math-linear-algebra', 'em-plasma-frequency'],
    seeAlsoIds: ['em-wave-polarization'],
  },
  'em-snell-refraction': {
    requiresIds: ['em-hilm-nonconductors'],
    seeAlsoIds: ['em-fresnel-equations', 'em-brewster-angle'],
  },
  'em-fresnel-equations': {
    requiresIds: ['em-snell-refraction'],
    seeAlsoIds: ['em-brewster-angle', 'em-wave-polarization', 'pwr_bewley_lattice'],
  },
  'em-brewster-angle': {
    requiresIds: ['em-fresnel-equations'],
    seeAlsoIds: ['em-wave-polarization'],
  },
  'em-wave-polarization': {
    requiresIds: ['math-complex-phasors', 'em-free-space-waves'],
    seeAlsoIds: ['em-ferrite-tensor', 'em-brewster-angle'],
  },

  // ---------------- ECE 382 ----------------
  mpu_buses_alu: {
    requiresIds: ['math-digital-logic'],
    seeAlsoIds: ['mpu_word_flow', 'mpu_memory_decoding', 'ifc_io_mapping'],
  },
  mpu_word_flow: {
    requiresIds: ['mpu_buses_alu'],
    seeAlsoIds: ['mpu_machine_cycles', 'mpu_addressing_flags'],
  },
  mpu_addressing_flags: {
    requiresIds: ['math-digital-logic', 'mpu_buses_alu'],
    seeAlsoIds: ['mpu_stack_subroutines', 'mpu_intel_x86_isa', 'dsa-linear-linked'],
  },
  mpu_stack_subroutines: {
    requiresIds: ['mpu_addressing_flags'],
    seeAlsoIds: ['ifc_interrupt_modes', 'dsa-memory-alloc', 'oop-messages-methods'],
  },
  mpu_machine_cycles: {
    requiresIds: ['mpu_word_flow'],
    seeAlsoIds: ['mpu_memory_decoding', 'ifc_eprom_74ls138', 'ifc_8255_8253'],
  },
  mpu_memory_decoding: {
    requiresIds: ['math-digital-logic', 'mpu_buses_alu', 'mpu_machine_cycles'],
    seeAlsoIds: ['ifc_eprom_74ls138', 'ifc_io_mapping', 'dsa-memory-alloc'],
  },
  mpu_io_dma: {
    requiresIds: ['mpu_buses_alu', 'mpu_stack_subroutines'],
    seeAlsoIds: ['ifc_io_mapping', 'ifc_z80_pio', 'ifc_interrupt_modes'],
  },
  mpu_intel_x86_isa: {
    requiresIds: ['mpu_addressing_flags', 'mpu_stack_subroutines'],
    seeAlsoIds: ['ifc_intel_soc_bridge', 'oop-cpp-impl'],
  },

  // ---------------- ECE 481 ----------------
  ifc_io_mapping: {
    requiresIds: ['mpu_buses_alu', 'mpu_memory_decoding', 'mpu_io_dma'],
    seeAlsoIds: ['ifc_eprom_74ls138', 'ifc_z80_pio'],
  },
  ifc_eprom_74ls138: {
    requiresIds: ['math-digital-logic', 'mpu_memory_decoding'],
    seeAlsoIds: ['ifc_io_mapping', 'ifc_z80_pio'],
  },
  ifc_interrupt_modes: {
    requiresIds: ['mpu_stack_subroutines', 'mpu_io_dma'],
    seeAlsoIds: ['ifc_rst_debounce', 'ifc_z80_pio', 'oop-windows-prog'],
  },
  ifc_rst_debounce: {
    requiresIds: ['math-digital-logic', 'ifc_interrupt_modes'],
    seeAlsoIds: ['ifc_z80_pio'],
  },
  ifc_z80_pio: {
    requiresIds: ['ifc_io_mapping', 'ifc_interrupt_modes'],
    seeAlsoIds: ['ifc_8255_8253', 'ifc_adc_stepper_buses'],
  },
  ifc_8255_8253: {
    requiresIds: ['mpu_machine_cycles', 'ifc_io_mapping'],
    seeAlsoIds: ['ifc_adc_stepper_buses', 'pcm-line-coding'],
  },
  ifc_adc_stepper_buses: {
    requiresIds: ['ifc_z80_pio', 'ifc_8255_8253', 'pcm-quantization'],
    seeAlsoIds: ['pcm-nyquist', 'ctrl_pid_modes', 'ctrl_windup'],
  },
  ifc_intel_soc_bridge: {
    requiresIds: ['mpu_intel_x86_isa', 'ifc_io_mapping'],
    seeAlsoIds: ['oop-windows-prog', 'dsa-gc-safety'],
  },

  // ---------------- COE 362 ----------------
  'dsa-alg-ops': {
    requiresIds: ['math-discrete-big-o'],
    seeAlsoIds: ['dsa-asymptotic', 'dsa-searching', 'oop-abstraction'],
  },
  'dsa-adt-abstraction': {
    requiresIds: ['math-discrete-big-o'],
    seeAlsoIds: ['dsa-linear-linked', 'oop-abstraction', 'oop-encapsulation'],
  },
  'dsa-asymptotic': {
    requiresIds: ['math-discrete-big-o', 'dsa-alg-ops'],
    seeAlsoIds: ['dsa-sorting', 'dsa-searching'],
  },
  'dsa-linear-linked': {
    requiresIds: ['dsa-adt-abstraction'],
    seeAlsoIds: ['dsa-multi-linked', 'dsa-memory-alloc', 'mpu_addressing_flags'],
  },
  'dsa-multi-linked': {
    requiresIds: ['dsa-linear-linked'],
    seeAlsoIds: ['dsa-graph-repr', 'oop-uml-design'],
  },
  'dsa-graph-repr': {
    requiresIds: ['math-linear-algebra', 'dsa-multi-linked'],
    seeAlsoIds: ['dsa-graph-traversal', 'oop-uml-design'],
  },
  'dsa-graph-traversal': {
    requiresIds: ['dsa-graph-repr', 'dsa-asymptotic'],
    seeAlsoIds: ['dsa-sorting', 'pwr_pu_sequence_nets'],
  },
  'dsa-sorting': {
    requiresIds: ['dsa-asymptotic'],
    seeAlsoIds: ['dsa-searching', 'oop-solid-patterns'],
  },
  'dsa-searching': {
    requiresIds: ['dsa-asymptotic', 'dsa-sorting'],
    seeAlsoIds: ['dsa-direct-files', 'dsa-indexed-files'],
  },
  'dsa-memory-alloc': {
    requiresIds: ['dsa-linear-linked', 'mpu_stack_subroutines'],
    seeAlsoIds: ['dsa-gc-safety', 'oop-cpp-impl', 'mpu_memory_decoding'],
  },
  'dsa-gc-safety': {
    requiresIds: ['dsa-memory-alloc'],
    seeAlsoIds: ['oop-cpp-impl', 'oop-java-impl'],
  },
  'dsa-seq-files': {
    requiresIds: ['dsa-sorting'],
    seeAlsoIds: ['dsa-direct-files', 'dsa-indexed-files', 'dsa-db-manipulation'],
  },
  'dsa-direct-files': {
    requiresIds: ['dsa-searching'],
    seeAlsoIds: ['dsa-indexed-files', 'dsa-db-manipulation'],
  },
  'dsa-indexed-files': {
    requiresIds: ['dsa-searching', 'dsa-seq-files'],
    seeAlsoIds: ['dsa-db-manipulation'],
  },
  'dsa-db-manipulation': {
    requiresIds: ['dsa-seq-files', 'dsa-direct-files', 'dsa-indexed-files'],
    seeAlsoIds: ['oop-uml-design'],
  },

  // ---------------- COE 363 ----------------
  'oop-abstraction': {
    requiresIds: ['dsa-adt-abstraction'],
    seeAlsoIds: ['oop-modularity', 'oop-abstract-iface', 'dsa-alg-ops'],
  },
  'oop-modularity': {
    requiresIds: ['oop-abstraction'],
    seeAlsoIds: ['oop-encapsulation', 'oop-solid-patterns'],
  },
  'oop-objects-classes': {
    requiresIds: ['dsa-adt-abstraction', 'oop-abstraction'],
    seeAlsoIds: ['oop-messages-methods', 'oop-encapsulation'],
  },
  'oop-messages-methods': {
    requiresIds: ['oop-objects-classes', 'mpu_stack_subroutines'],
    seeAlsoIds: ['oop-polymorphism', 'oop-windows-prog'],
  },
  'oop-encapsulation': {
    requiresIds: ['oop-objects-classes', 'oop-modularity'],
    seeAlsoIds: ['oop-pascal-impl', 'oop-inheritance'],
  },
  'oop-inheritance': {
    requiresIds: ['oop-encapsulation'],
    seeAlsoIds: ['oop-polymorphism', 'oop-abstract-iface', 'oop-uml-design'],
  },
  'oop-polymorphism': {
    requiresIds: ['oop-inheritance', 'oop-messages-methods'],
    seeAlsoIds: ['oop-cpp-impl', 'oop-java-impl', 'oop-pascal-impl', 'oop-solid-patterns'],
  },
  'oop-abstract-iface': {
    requiresIds: ['oop-abstraction', 'oop-inheritance'],
    seeAlsoIds: ['oop-java-impl', 'oop-solid-patterns'],
  },
  'oop-cpp-impl': {
    requiresIds: ['oop-polymorphism', 'dsa-memory-alloc', 'dsa-gc-safety'],
    seeAlsoIds: ['oop-java-impl', 'oop-pascal-impl', 'mpu_intel_x86_isa'],
  },
  'oop-java-impl': {
    requiresIds: ['oop-polymorphism', 'oop-abstract-iface', 'dsa-gc-safety'],
    seeAlsoIds: ['oop-cpp-impl', 'oop-pascal-impl'],
  },
  'oop-pascal-impl': {
    requiresIds: ['oop-encapsulation', 'oop-polymorphism'],
    seeAlsoIds: ['oop-windows-prog', 'oop-cpp-impl'],
  },
  'oop-windows-prog': {
    requiresIds: ['oop-messages-methods', 'oop-pascal-impl'],
    seeAlsoIds: ['oop-solid-patterns', 'ifc_interrupt_modes', 'ifc_intel_soc_bridge'],
  },
  'oop-uml-design': {
    requiresIds: ['oop-inheritance', 'dsa-graph-repr'],
    seeAlsoIds: ['oop-solid-patterns', 'dsa-db-manipulation'],
  },
  'oop-solid-patterns': {
    requiresIds: ['oop-modularity', 'oop-polymorphism', 'oop-abstract-iface'],
    seeAlsoIds: ['oop-windows-prog', 'dsa-sorting'],
  },

  // ---------------- ECE 423 ----------------
  'pcm-nyquist': {
    requiresIds: ['math-probability-dsp'],
    seeAlsoIds: ['pcm-quantization', 'pcm-tdm', 'ifc_adc_stepper_buses'],
  },
  'pcm-quantization': {
    requiresIds: ['math-probability-dsp', 'pcm-nyquist'],
    seeAlsoIds: ['pcm-companding', 'pcm-noise-threshold', 'ifc_adc_stepper_buses'],
  },
  'pcm-companding': {
    requiresIds: ['pcm-quantization'],
    seeAlsoIds: ['comp-dpcm', 'comp-adaptive'],
  },
  'pcm-tdm': {
    requiresIds: ['pcm-nyquist', 'pcm-quantization'],
    seeAlsoIds: ['pcm-line-coding', 'ifc_8255_8253'],
  },
  'pcm-noise-threshold': {
    requiresIds: ['pcm-quantization'],
    seeAlsoIds: ['comp-shannon', 'mod-metrics'],
  },
  'pcm-line-coding': {
    requiresIds: ['pcm-tdm'],
    seeAlsoIds: ['mod-metrics', 'ifc_8255_8253'],
  },
  'comp-shannon': {
    requiresIds: ['math-probability-dsp'],
    seeAlsoIds: ['pcm-noise-threshold', 'mod-metrics', 'em-plasma-frequency'],
  },
  'comp-dpcm': {
    requiresIds: ['pcm-quantization'],
    seeAlsoIds: ['comp-dm', 'comp-adaptive'],
  },
  'comp-dm': {
    requiresIds: ['pcm-nyquist', 'comp-dpcm'],
    seeAlsoIds: ['comp-adaptive'],
  },
  'comp-adaptive': {
    requiresIds: ['comp-dpcm', 'comp-dm'],
    seeAlsoIds: ['comp-nonwaveform'],
  },
  'comp-nonwaveform': {
    requiresIds: ['comp-adaptive'],
    seeAlsoIds: ['comp-shannon'],
  },
  'mod-metrics': {
    requiresIds: ['math-probability-dsp', 'comp-shannon', 'em-free-space-waves'],
    seeAlsoIds: ['mod-binary', 'mod-mary'],
  },
  'mod-binary': {
    requiresIds: ['mod-metrics', 'em-free-space-waves'],
    seeAlsoIds: ['mod-mary', 'mod-receivers'],
  },
  'mod-mary': {
    requiresIds: ['math-complex-phasors', 'mod-binary'],
    seeAlsoIds: ['mod-receivers'],
  },
  'mod-receivers': {
    requiresIds: ['mod-binary', 'mod-mary'],
    seeAlsoIds: ['ctrl_lag_lead'],
  },

  // ---------------- ECE 433 ----------------
  ctrl_pid_modes: {
    requiresIds: ['math-laplace-s'],
    seeAlsoIds: ['ctrl_pid_opamp', 'ctrl_ziegler_nichols', 'ctrl_windup', 'pwr_droop_agc'],
  },
  ctrl_pid_opamp: {
    requiresIds: ['ctrl_pid_modes'],
    seeAlsoIds: ['ctrl_comp_vs_pipd', 'ifc_adc_stepper_buses'],
  },
  ctrl_ziegler_nichols: {
    requiresIds: ['ctrl_pid_modes'],
    seeAlsoIds: ['ctrl_windup', 'ctrl_lag_lead'],
  },
  ctrl_windup: {
    requiresIds: ['ctrl_pid_modes'],
    seeAlsoIds: ['ctrl_integral_servo', 'ifc_adc_stepper_buses'],
  },
  ctrl_lag_lead: {
    requiresIds: ['math-complex-phasors', 'math-laplace-s'],
    seeAlsoIds: ['ctrl_comp_vs_pipd', 'mod-receivers'],
  },
  ctrl_comp_vs_pipd: {
    requiresIds: ['ctrl_pid_modes', 'ctrl_lag_lead'],
    seeAlsoIds: ['ctrl_pid_opamp'],
  },
  ctrl_ss_models: {
    requiresIds: ['math-laplace-s', 'math-linear-algebra'],
    seeAlsoIds: ['ctrl_canonical', 'ctrl_ss_props', 'ctrl_stm_exp'],
  },
  ctrl_canonical: {
    requiresIds: ['ctrl_ss_models'],
    seeAlsoIds: ['ctrl_ss_props', 'ctrl_pole_reg'],
  },
  ctrl_ss_props: {
    requiresIds: ['math-linear-algebra', 'ctrl_ss_models'],
    seeAlsoIds: ['ctrl_kalman', 'ctrl_gilbert'],
  },
  ctrl_stm_exp: {
    requiresIds: ['math-laplace-s', 'ctrl_ss_models'],
    seeAlsoIds: ['ctrl_pole_reg'],
  },
  ctrl_kalman: {
    requiresIds: ['math-linear-algebra', 'ctrl_ss_models'],
    seeAlsoIds: ['ctrl_gilbert', 'ctrl_pole_reg', 'ctrl_observer'],
  },
  ctrl_gilbert: {
    requiresIds: ['ctrl_ss_props', 'ctrl_kalman'],
    seeAlsoIds: ['ctrl_observer'],
  },
  ctrl_pole_reg: {
    requiresIds: ['ctrl_canonical', 'ctrl_kalman'],
    seeAlsoIds: ['ctrl_integral_servo', 'ctrl_observer'],
  },
  ctrl_integral_servo: {
    requiresIds: ['ctrl_pid_modes', 'ctrl_pole_reg'],
    seeAlsoIds: ['ctrl_windup', 'pwr_droop_agc'],
  },
  ctrl_observer: {
    requiresIds: ['ctrl_kalman', 'ctrl_pole_reg'],
    seeAlsoIds: ['ctrl_gilbert'],
  },

  // ---------------- ECE 471 ----------------
  pwr_corona_physics: {
    requiresIds: ['em-hilm-nonconductors'],
    seeAlsoIds: ['pwr_peek_corona', 'pwr_cap_charging'],
  },
  pwr_dc_ac_resistance: {
    requiresIds: ['em-good-conductors-skin'],
    seeAlsoIds: ['pwr_gmr_inductance', 'pwr_econ_dispatch'],
  },
  pwr_gmr_inductance: {
    requiresIds: ['em-div-e-curl-b', 'em-good-conductors-skin'],
    seeAlsoIds: ['pwr_cap_charging', 'pwr_bundled_conductors', 'pwr_traveling_waves'],
  },
  pwr_cap_charging: {
    requiresIds: ['em-hilm-nonconductors', 'math-complex-phasors'],
    seeAlsoIds: ['pwr_bundled_conductors', 'pwr_traveling_waves'],
  },
  pwr_bundled_conductors: {
    requiresIds: ['pwr_gmr_inductance', 'pwr_cap_charging'],
    seeAlsoIds: ['pwr_peek_corona'],
  },
  pwr_peek_corona: {
    requiresIds: ['pwr_corona_physics', 'pwr_bundled_conductors'],
    seeAlsoIds: ['pwr_cap_charging'],
  },
  pwr_econ_dispatch: {
    requiresIds: ['math-vector-calc'],
    seeAlsoIds: ['pwr_droop_agc', 'pwr_dc_ac_resistance'],
  },
  pwr_droop_agc: {
    requiresIds: ['ctrl_pid_modes', 'ctrl_integral_servo', 'pwr_econ_dispatch'],
    seeAlsoIds: ['pwr_protection_relays'],
  },
  pwr_symmetrical_transform: {
    requiresIds: ['math-complex-phasors', 'math-linear-algebra'],
    seeAlsoIds: ['pwr_pu_sequence_nets', 'pwr_unbalanced_faults'],
  },
  pwr_pu_sequence_nets: {
    requiresIds: ['pwr_symmetrical_transform'],
    seeAlsoIds: ['pwr_balanced_fault', 'pwr_unbalanced_faults'],
  },
  pwr_balanced_fault: {
    requiresIds: ['pwr_pu_sequence_nets'],
    seeAlsoIds: ['pwr_unbalanced_faults', 'pwr_protection_relays'],
  },
  pwr_unbalanced_faults: {
    requiresIds: ['pwr_symmetrical_transform', 'pwr_pu_sequence_nets'],
    seeAlsoIds: ['pwr_balanced_fault', 'pwr_protection_relays'],
  },
  pwr_traveling_waves: {
    requiresIds: ['em-free-space-waves', 'pwr_gmr_inductance', 'pwr_cap_charging'],
    seeAlsoIds: ['pwr_bewley_lattice'],
  },
  pwr_bewley_lattice: {
    requiresIds: ['pwr_traveling_waves', 'em-fresnel-equations'],
    seeAlsoIds: ['pwr_protection_relays'],
  },
  pwr_protection_relays: {
    requiresIds: ['pwr_balanced_fault', 'pwr_unbalanced_faults', 'pwr_zbus_short_circuit'],
    seeAlsoIds: ['pwr_bewley_lattice'],
  },
  pwr_tx_tap_ybus: {
    requiresIds: ['pwr_pu_sequence_nets', 'math-complex-phasors'],
    seeAlsoIds: ['pwr_zip_loads', 'pwr_zbus_short_circuit', 'pwr_state_estimation'],
  },
  pwr_zip_loads: {
    requiresIds: ['pwr_cap_charging', 'pwr_tx_tap_ybus'],
    seeAlsoIds: ['pwr_econ_dispatch', 'pwr_state_estimation'],
  },
  pwr_zbus_short_circuit: {
    requiresIds: ['pwr_pu_sequence_nets', 'pwr_balanced_fault', 'math-linear-algebra'],
    seeAlsoIds: ['pwr_protection_relays', 'pwr_emt_simulation'],
  },
  pwr_emt_simulation: {
    requiresIds: ['pwr_traveling_waves', 'pwr_bewley_lattice', 'ctrl_stm_exp'],
    seeAlsoIds: ['pwr_zbus_short_circuit', 'pwr_protection_relays'],
  },
  pwr_state_estimation: {
    requiresIds: ['math-linear-algebra', 'math-probability-dsp', 'ctrl_observer'],
    seeAlsoIds: ['pwr_tx_tap_ybus', 'pwr_zip_loads', 'pwr_econ_dispatch'],
  },
};

function buildKnowledgeNodes(): KnowledgeTopicNode[] {
  const nodes: KnowledgeTopicNode[] = [...FOUNDATION_NODES];

  const withEdges = (
    base: Omit<KnowledgeTopicNode, 'requiresIds' | 'seeAlsoIds'>
  ): KnowledgeTopicNode => {
    const ov = TOPIC_EDGE_OVERRIDES[base.id];
    return {
      ...base,
      requiresIds: ov?.requiresIds ?? [],
      seeAlsoIds: ov?.seeAlsoIds ?? [],
    };
  };

  for (const t of MATH_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'tec101',
        courseCode: 'TEC 101',
        track: 'Math & Physics Core',
        moduleLabel: MATH_MODULE_META[t.module].shortLabel,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `math101-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of MATH2_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'tec103',
        courseCode: 'TEC 103',
        track: 'Math & Physics Core',
        moduleLabel: MATH2_MODULE_META[t.module].shortLabel,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `math103-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of EM_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'ece341',
        courseCode: 'ECE 341',
        track: 'Waves & Comms',
        moduleLabel: EM_MODULE_META[t.module].shortLabel,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `em-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of MPU_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: t.course,
        courseCode: t.course === 'ece382' ? 'ECE 382' : 'ECE 481',
        track: 'Hardware & Embedded',
        moduleLabel: MPU_MODULE_META[t.module].shortTitle,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `mpu-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of DSA_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'coe362',
        courseCode: 'COE 362',
        track: 'Software & CS',
        moduleLabel: DSA_MODULE_META[t.module].shortLabel,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `dsa-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of OOP_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'coe363',
        courseCode: 'COE 363',
        track: 'Software & CS',
        moduleLabel: OOP_MODULE_META[t.module].shortLabel,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `oop-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'ece423',
        courseCode: 'ECE 423',
        track: 'Waves & Comms',
        moduleLabel: MODULE_META[t.module].title,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `syllabus-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of CONTROL_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'ece433',
        courseCode: 'ECE 433',
        track: 'Control & Power',
        moduleLabel: CONTROL_MODULE_META[t.module].shortTitle,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `ctrl-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  for (const t of POWER_SYLLABUS_TOPICS) {
    nodes.push(
      withEdges({
        id: t.id,
        course: 'ece471',
        courseCode: 'ECE 471',
        track: 'Control & Power',
        moduleLabel: POWER_MODULE_META[t.module].shortTitle,
        title: t.title,
        keyFormula: t.keyFormula,
        summary: t.summary,
        domElementId: `pwr-topic-${t.id}`,
        recommendedLab: t.recommendedLab,
        recommendedCalc: t.recommendedCalc,
      })
    );
  }

  return nodes;
}

export const KNOWLEDGE_NODES: KnowledgeTopicNode[] = buildKnowledgeNodes();

export const KNOWLEDGE_NODE_MAP: Record<string, KnowledgeTopicNode> = Object.fromEntries(
  KNOWLEDGE_NODES.map((node) => [node.id, node])
);

// Automatic bidirectional Wikipedia-style backlinks ("What links here")
export const BACKLINKS_BY_ID: Record<string, string[]> = (() => {
  const map: Record<string, Set<string>> = {};
  for (const node of KNOWLEDGE_NODES) {
    map[node.id] = new Set();
  }
  for (const node of KNOWLEDGE_NODES) {
    for (const targetId of [...node.requiresIds, ...node.seeAlsoIds]) {
      if (targetId !== node.id && map[targetId]) {
        map[targetId].add(node.id);
      }
    }
  }
  const out: Record<string, string[]> = {};
  for (const [id, set] of Object.entries(map)) {
    out[id] = Array.from(set);
  }
  return out;
})();

export function getPrereqStorageKey(course: CourseId): string {
  return `${course}_prereq_checks_v1`;
}

export function loadCoursePrereqChecks(course: CourseId): string[] {
  try {
    const raw = window.localStorage.getItem(getPrereqStorageKey(course));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCoursePrereqChecks(course: CourseId, ids: string[]): void {
  try {
    window.localStorage.setItem(getPrereqStorageKey(course), JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}
