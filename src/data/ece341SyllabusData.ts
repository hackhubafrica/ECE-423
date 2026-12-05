import { EmLabType, EmModule, EmSyllabusTopic } from '../types/ece341';

export const EM_MODULE_META: Record<
  EmModule,
  { label: string; shortLabel: string; description: string }
> = {
  [EmModule.MAXWELL_POTENTIALS]: {
    label: "1. Maxwell's Equations & Retarded Potentials",
    shortLabel: 'Maxwell & Potentials',
    description:
      'Charge conservation, divergence of E, curl of B, scalar/vector potentials, Lorenz condition, and non-homogeneous wave equations.',
  },
  [EmModule.FREE_SPACE_DIELECTRICS]: {
    label: '2. Plane Waves in Free Space & Non-Conductors',
    shortLabel: 'Free Space & Dielectrics',
    description:
      'Uniform plane waves, E & H relationships in homogeneous, isotropic, linear, stationary media and lossless non-conductors.',
  },
  [EmModule.CONDUCTORS_SKIN_DEPTH]: {
    label: '3. Conducting Media, Good Conductors & Skin Depth',
    shortLabel: 'Conductors & Skin Depth',
    description:
      'Lossy wave attenuation, good conductor approximations, skin depth delta, phase lag, and surface impedance.',
  },
  [EmModule.PLASMA_FERRITES]: {
    label: '4. Ionized Gases (Plasma) & Ferrite Tensor Media',
    shortLabel: 'Plasma & Ferrites',
    description:
      'Plasma angular frequency omega_p, ionospheric cutoff, magnetized ferrite permeability tensor [mu], and Faraday rotation.',
  },
  [EmModule.REFLECTION_POLARIZATION]: {
    label: '5. Reflection, Refraction, Fresnel & Polarization',
    shortLabel: 'Reflection & Polarization',
    description:
      "Snell's law, Fresnel reflection/transmission equations, Brewster angle, total internal reflection, and wave polarization.",
  },
};

export const EM_SYLLABUS_TOPICS: EmSyllabusTopic[] = [
  {
    id: 'em-charge-conservation',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Conservation of Charge & Displacement Current',
    keyFormula: '∇·J + ∂ρ/∂t = 0 ; ∇×H = J + ∂D/∂t',
    catPriority: 'Critical',
    summary:
      'Continuity equation forces the addition of Maxwell displacement current ∂D/∂t so curl of B remains consistent for time-varying charges.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-div-e-curl-b',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Divergence of E & Curl of B in Maxwell Form',
    keyFormula: '∇·E = ρ/ε ; ∇×B = μJ + με ∂E/∂t',
    catPriority: 'Critical',
    summary:
      'Coupled first-order differential laws linking electric charge density, conduction current, and time-varying electric and magnetic fields.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-potentials-lorenz',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Scalar & Vector Potentials, Lorenz Condition & Retarded Potentials',
    keyFormula: '∇·A + με ∂V/∂t = 0 ; t′ = t − R/v',
    catPriority: 'Critical',
    summary:
      'Defines B = ∇×A and E = −∇V − ∂A/∂t, uncouples Maxwell equations via the Lorenz gauge condition, and introduces causal propagation delay R/v.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-nonhomog-wave',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Non-Homogeneous Wave Equations for A and V',
    keyFormula: '∇²A − με ∂²A/∂t² = −μJ ; ∇²V − με ∂²V/∂t² = −ρ/ε',
    catPriority: 'High',
    summary:
      'Damped/driven d’Alembertian wave equations under Lorenz gauge showing how currents J and charges ρ act as radiation sources.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-free-space-waves',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    title: 'Plane Waves in Free Space & E/H Orthogonality',
    keyFormula: 'c = 1/√(μ₀ε₀) ≈ 3×10⁸ m/s ; η₀ = √(μ₀/ε₀) ≈ 377 Ω',
    catPriority: 'Critical',
    summary:
      'Source-free uniform plane waves where E, H, and propagation vector k form a mutually orthogonal right-handed TEM triad.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-hilm-nonconductors',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    title: 'Wave Propagation in Lossless Non-Conductors (HILM)',
    keyFormula: 'v_p = c / √(μ_r ε_r) ; β = ω√(με) ; η = √(μ/ε)',
    catPriority: 'High',
    summary:
      'Homogeneous, isotropic, linear, stationary dielectrics (σ = 0): zero attenuation (α = 0), reduced phase velocity, and lower intrinsic impedance.',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-conducting-media',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    title: 'Wave Propagation in General Lossy Conducting Media',
    keyFormula: 'γ = α + jβ = √(jωμ(σ + jωε)) ; tan δ = σ/(ωε)',
    catPriority: 'Critical',
    summary:
      'Exact complex propagation constant γ and complex intrinsic impedance η_c across arbitrary loss tangents σ/(ωε).',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-good-conductors-skin',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    title: 'Good Conductors & Skin Depth (δ)',
    keyFormula: 'δ = 1/√(π f μ σ) ; α ≈ β ≈ 1/δ ; η_c = (1+j)√(ωμ/(2σ))',
    catPriority: 'Critical',
    summary:
      'When σ ≫ ωε, wave amplitude decays to e⁻¹ (36.8%) in one skin depth δ, E leads H by 45°, and surface resistance R_s = 1/(σδ).',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-plasma-frequency',
    module: EmModule.PLASMA_FERRITES,
    title: 'Ionized Gases & Plasma Angular Frequency (ω_p)',
    keyFormula: 'ω_p = √(N_e e² / (m_e ε₀)) ; ε_eff = ε₀(1 − ω_p²/ω²)',
    catPriority: 'Critical',
    summary:
      'Waves with ω < ω_p experience negative permittivity, purely imaginary k (evanescent decay), and total reflection from the ionosphere.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-ferrite-tensor',
    module: EmModule.PLASMA_FERRITES,
    title: 'Ferrite Materials, Permeability Tensor & Faraday Rotation',
    keyFormula: '[μ] = [[μ, −jκ, 0], [jκ, μ, 0], [0, 0, μ₀]] ; μ_± = μ ∓ κ',
    catPriority: 'Exam Core',
    summary:
      'Biased ferrites exhibit non-reciprocal gyrotropic permeability tensor [μ], splitting waves into RHCP/LHCP modes with distinct phase constants.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-snell-refraction',
    module: EmModule.REFLECTION_POLARIZATION,
    title: "Reflection & Refraction at Media Interfaces (Snell's Law)",
    keyFormula: 'n₁ sin θ_i = n₂ sin θ_t ; θ_c = arcsin(n₂/n₁)',
    catPriority: 'Critical',
    summary:
      'Phase-matching tangential fields across an interface yields angle of reflection equals incidence, Snell refraction, and total internal reflection.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
    recommendedCalc: 'fresnel_brewster_calc',
  },
  {
    id: 'em-fresnel-equations',
    module: EmModule.REFLECTION_POLARIZATION,
    title: "Fresnel's Reflection & Transmission Equations (TE / TM)",
    keyFormula: 'Γ_⊥ = (η₂ cosθ_i − η₁ cosθ_t)/(η₂ cosθ_i + η₁ cosθ_t)',
    catPriority: 'Critical',
    summary:
      'Computes oblique amplitude reflection Γ and transmission τ for perpendicular (TE/s) and parallel (TM/p) polarizations.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
    recommendedCalc: 'fresnel_brewster_calc',
  },
  {
    id: 'em-brewster-angle',
    module: EmModule.REFLECTION_POLARIZATION,
    title: 'The Brewster Angle (Polarizing Angle)',
    keyFormula: 'tan θ_B = √(ε₂/ε₁) = n₂/n₁ (non-magnetic media)',
    catPriority: 'Critical',
    summary:
      'At θ_i = θ_B, parallel-polarized (TM) reflection Γ_∥ drops to zero because induced dipoles oscillate along the reflected ray axis.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
    recommendedCalc: 'fresnel_brewster_calc',
  },
  {
    id: 'em-wave-polarization',
    module: EmModule.REFLECTION_POLARIZATION,
    title: 'Wave Polarization: Linear, Circular & Elliptical',
    keyFormula: 'E = E_x â_x + E_y e^(jΔφ) â_y ; AR = E_max / E_min',
    catPriority: 'High',
    summary:
      'Tip trajectory of electric field vector over one cycle: Linear (Δφ = 0, π), Circular (E_x = E_y, Δφ = ±π/2), or Elliptical.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
  },
];

export const EM_MEDIA_TABLE_ROWS = [
  {
    medium: 'Free Space',
    condition: 'σ = 0, ε = ε₀, μ = μ₀',
    attenuation: 'α = 0 Np/m',
    phaseConst: 'β = ω√(μ₀ε₀)',
    impedance: 'η₀ ≈ 376.7 Ω (0°)',
  },
  {
    medium: 'Lossless Dielectric',
    condition: 'σ = 0, ε = ε₀ε_r',
    attenuation: 'α = 0 Np/m',
    phaseConst: 'β = ω√(με)',
    impedance: 'η = η₀/√(ε_r) (0°)',
  },
  {
    medium: 'Good Conductor',
    condition: 'σ/(ωε) ≫ 1',
    attenuation: 'α ≈ √(πfμσ) = 1/δ',
    phaseConst: 'β ≈ √(πfμσ) = 1/δ',
    impedance: 'η_c = (1+j)/(σδ) ∠ 45°',
  },
  {
    medium: 'Collisionless Plasma',
    condition: 'ω > ω_p (propagating)',
    attenuation: 'α = 0 (real k)',
    phaseConst: 'β = (ω/c)√(1 − ω_p²/ω²)',
    impedance: 'η = η₀ / √(1 − ω_p²/ω²)',
  },
  {
    medium: 'Cutoff Plasma',
    condition: 'ω < ω_p (evanescent)',
    attenuation: 'α = (ω_p/c)√(1 − ω²/ω_p²)',
    phaseConst: 'β = 0 (no propagation)',
    impedance: 'Purely imaginary (jX)',
  },
];

export const EM_BOUNDARY_ROWS = [
  {
    phenomenon: 'Normal Incidence (Air → Dielectric)',
    governingLaw: 'Γ = (η₂ − η₁)/(η₂ + η₁) ; τ = 1 + Γ',
    physicalMeaning: 'Phase-reversed reflection if η₂ < η₁ (n₂ > n₁); power R = |Γ|².',
  },
  {
    phenomenon: 'Perpendicular (TE / s-pol) Oblique',
    governingLaw: 'Γ_⊥ = (η₂ cosθ_i − η₁ cosθ_t) / (η₂ cosθ_i + η₁ cosθ_t)',
    physicalMeaning: 'Never reaches zero for non-magnetic dielectrics (no TE Brewster angle).',
  },
  {
    phenomenon: 'Parallel (TM / p-pol) Oblique',
    governingLaw: 'Γ_∥ = (η₂ cosθ_t − η₁ cosθ_i) / (η₂ cosθ_t + η₁ cosθ_i)',
    physicalMeaning: 'Vanishes identically at Brewster angle θ_B = arctan(n₂/n₁).',
  },
  {
    phenomenon: 'Total Internal Reflection (n₁ > n₂)',
    governingLaw: 'sin θ_c = n₂ / n₁ ; |Γ_⊥| = |Γ_∥| = 1 for θ_i > θ_c',
    physicalMeaning: '100% power reflected with evanescent surface wave decaying into medium 2.',
  },
];

export const EM_DISPERSION_ROWS = [
  {
    property: 'Plasma Frequency (ω_p)',
    formula: 'ω_p = √(N_e e² / (m_e ε₀))',
    application: 'Determines minimum MUF (Max Usable Frequency) that punches through the ionosphere.',
  },
  {
    property: 'Plasma Phase vs. Group Velocity',
    formula: 'v_p = c / √(1 − ω_p²/ω²) > c ; v_g = c√(1 − ω_p²/ω²) < c',
    application: 'v_p v_g = c²; information travels at v_g < c, preserving Einstein causality.',
  },
  {
    property: 'Ferrite Polder Tensor Off-Diagonal (κ)',
    formula: 'κ = ω_0 ω_m / (ω_0² − ω²) · μ₀',
    application: 'Non-reciprocal coupling between x and y magnetic flux under DC bias H₀.',
  },
  {
    property: 'Faraday Rotation Angle (θ_F)',
    formula: 'θ_F = (β_− − β_+) · d / 2',
    application: 'Basis of microwave isolators, circulators, and non-reciprocal phase shifters.',
  },
];

export interface EmPrerequisiteItem {
  id: string;
  stageNumber: string;
  title: string;
  priorCourses: string;
  unlocksModule: EmModule;
  unlocksLabel: string;
  coreSkills: string[];
  essentialIdentities: string[];
  whyRequired: string;
  recommendedLab: EmLabType;
}

export const ECE341_PREREQUISITES: EmPrerequisiteItem[] = [
  {
    id: 'prereq-vector-calc',
    stageNumber: 'Stage 1',
    title: 'Vector Calculus, Coordinate Systems & Field Theorems',
    priorCourses: 'Multivariable / Vector Calculus',
    unlocksModule: EmModule.MAXWELL_POTENTIALS,
    unlocksLabel:
      'Foundational electrodynamics: charge conservation, scalar/vector potentials, Lorenz condition, retarded time & non-homogeneous wave equations',
    coreSkills: [
      'Gradient (∇V), Divergence (∇·F), Curl (∇×F), and Laplacian (∇²)',
      'Cartesian, Cylindrical, and Spherical differential length/surface/volume elements',
      'Divergence Theorem (Gauss) and Stokes’s Theorem converting integral ↔ differential laws',
      'Vector calculus zero-identities and double-curl expansion',
    ],
    essentialIdentities: [
      '∇ · (∇ × A) ≡ 0  and  ∇ × (∇V) ≡ 0',
      '∇ × (∇ × A) = ∇(∇ · A) − ∇²A',
      '∮ F · dS = ∫ (∇ · F) dV  ;  ∮ F · dl = ∫ (∇ × F) · dS',
    ],
    whyRequired:
      'Without ∇·(∇×A) = 0 you cannot introduce B = ∇×A, and without the double-curl identity you cannot apply the Lorenz condition to isolate ∇²A − με ∂²A/∂t² = −μJ.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'prereq-static-em',
    stageNumber: 'Stage 2',
    title: 'Electrostatics, Magnetostatics & Constitutive Relations',
    priorCourses: 'Engineering Electromagnetics I / Physics II',
    unlocksModule: EmModule.FREE_SPACE_DIELECTRICS,
    unlocksLabel:
      'Uniform plane waves in free space & lossless HILM non-conductors (E, H orthogonality and Poynting energy transport)',
    coreSkills: [
      'Gauss’s law for E (∇·D = ρ_v) and magnetic flux conservation (∇·B = 0)',
      'Faraday’s law of induction (∇×E = −∂B/∂t) and Ampère’s circuital law',
      'Constitutive equations in homogeneous, isotropic, linear, stationary media',
      'Energy density in electric (½ εE²) and magnetic (½ μH²) fields',
    ],
    essentialIdentities: [
      'D = ε₀ ε_r E  ;  B = μ₀ μ_r H  ;  J = σE',
      'ε₀ ≈ 8.854 × 10⁻¹² F/m  ;  μ₀ = 4π × 10⁻⁷ H/m',
      'c = 1 / √(μ₀ ε₀)  ;  η₀ = √(μ₀ / ε₀) ≈ 376.7 Ω',
    ],
    whyRequired:
      'Plane waves in lossless dielectrics directly combine static constitutive laws with time-varying Faraday and Ampère–Maxwell curl coupling.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'prereq-phasor-pde',
    stageNumber: 'Stage 3',
    title: 'Complex Algebra, Time-Harmonic Phasors & 2nd-Order PDEs',
    priorCourses: 'Circuit Analysis / Differential Equations',
    unlocksModule: EmModule.CONDUCTORS_SKIN_DEPTH,
    unlocksLabel:
      'Lossy conducting media, good-conductor approximations, skin depth δ, and 45° complex impedance η_c',
    coreSkills: [
      'Euler’s formula e^(jθ) = cosθ + j sinθ and polar/rectangular conversion',
      'Time-harmonic phasor mapping: ∂/∂t → jω and ∂²/∂t² → −ω²',
      'Taking principal square roots of complex numbers (√j = (1+j)/√2)',
      'Traveling-wave solutions f(z − v_p t) and exponential attenuation e^(−αz)',
    ],
    essentialIdentities: [
      '√j = e^(jπ/4) = (1 + j) / √2  (45° phase lead)',
      'Re{ E_s e^(jωt) } ; γ = α + jβ = √(jωμ(σ + jωε))',
      'e⁻¹ ≈ 0.3679 (amplitude decay at one skin depth δ = 1/α)',
    ],
    whyRequired:
      'Evaluating γ = √(jωμ(σ + jωε)) and proving E leads H by 45° in good conductors relies completely on complex phasor algebra and √j.',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
  },
  {
    id: 'prereq-plasma-tensor',
    stageNumber: 'Stage 4',
    title: 'Particle Kinematics, Gyroscopic Torque & 3×3 Tensor Eigenmodes',
    priorCourses: 'Classical Mechanics & Linear Algebra',
    unlocksModule: EmModule.PLASMA_FERRITES,
    unlocksLabel:
      'Dispersive ionized gases (plasma angular frequency ω_p) & gyrotropic ferrite permeability tensors [μ]',
    coreSkills: [
      'Newton’s 2nd law for harmonic electron motion (m_e dv/dt = −eE)',
      'Angular momentum & Larmor precession torque (dM/dt = −γ μ₀ M × H)',
      '3×3 matrix-vector products B = [μ] H with complex off-diagonal entries ±jκ',
      'Solving eigenvalues & circularly polarized eigenvectors (E_x ± j E_y)',
    ],
    essentialIdentities: [
      'J_e = −N_e e v  ;  v = −eE / (jω m_e) → ε_eff = ε₀(1 − ω_p²/ω²)',
      'B_x = μ H_x − jκ H_y  ;  B_y = jκ H_x + μ H_y',
      'Eigenvalues of Polder [μ]: μ_± = μ ± κ',
    ],
    whyRequired:
      'Plasma dispersion comes from Newton’s force law on free electrons, while ferrite non-reciprocity requires solving complex 3×3 matrix eigenmodes.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
  },
  {
    id: 'prereq-trig-optics',
    stageNumber: 'Stage 5',
    title: 'Boundary Continuity, Trigonometry & Polarization Geometry',
    priorCourses: 'Engineering Trigonometry & Analytic Geometry',
    unlocksModule: EmModule.REFLECTION_POLARIZATION,
    unlocksLabel:
      "Boundary optics: Snell's law, Fresnel reflection/transmission, Brewster angle θ_B, TIR & wave polarization",
    coreSkills: [
      'Tangential E_t and H_t continuity across a dielectric boundary z = 0',
      'Decomposing oblique wavevectors into TE (⊥) and TM (∥) components',
      'Trigonometric identities: sin(2θ_i) = sin(2θ_t) ⇒ θ_i + θ_t = 90°',
      'Parametric Lissajous curves for linear, circular, and elliptical vectors',
    ],
    essentialIdentities: [
      'k_i sin θ_i = k_r sin θ_r = k_t sin θ_t (Phase Matching)',
      'sin(2θ_i) = sin(2θ_t) → θ_B + θ_t = π/2 → tan θ_B = n₂/n₁',
      'x = E_x cos(ωt), y = E_y cos(ωt + Δφ) → Axial Ratio & Handedness',
    ],
    whyRequired:
      'Snell’s law and Fresnel coefficients follow from matching tangential phases and field amplitudes; Brewster’s condition reduces directly via double-angle trig.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
  },
];

export const ECE341_STUDY_TIMELINE = [
  {
    block: '0–20 min',
    focus: "Maxwell's Equations, Potentials & Lorenz Gauge",
    action:
      'Review charge conservation, retarded potential delay t − R/v, and run the Maxwell & Potentials Lab.',
  },
  {
    block: '20–45 min',
    focus: 'Lossy Media & Good Conductor Skin Depth',
    action:
      'Drill loss tangent σ/(ωε) classification and compute δ, α, β, and η_c ∠ 45° in the Skin Depth Lab.',
  },
  {
    block: '45–70 min',
    focus: 'Ionized Plasma & Magnetized Ferrites',
    action:
      'Practice ω_p cutoff problems, v_p v_g = c², and Polder tensor μ_± = μ ∓ κ Faraday rotation calculations.',
  },
  {
    block: '70–90 min',
    focus: 'Snell, Fresnel, Brewster & Timed CAT Drill',
    action:
      'Compute θ_B, θ_c, and oblique Fresnel Γ_⊥/Γ_∥ values, then finish with the 8-question CAT Sprint.',
  },
];
