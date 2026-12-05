import { EmModule, EmQuizQuestion, EmWorkedExample } from '../types/ece341';

export const EM_MATERIAL_PRESETS = [
  { id: 'copper', name: 'Copper (Good Conductor)', sigma: 5.8e7, epsR: 1, muR: 1 },
  { id: 'aluminum', name: 'Aluminum (Good Conductor)', sigma: 3.5e7, epsR: 1, muR: 1 },
  { id: 'seawater', name: 'Seawater (Lossy / Quasi)', sigma: 4.0, epsR: 81, muR: 1 },
  { id: 'wet_soil', name: 'Wet Soil (Lossy Dielectric)', sigma: 0.02, epsR: 15, muR: 1 },
  { id: 'glass', name: 'Fused Quartz / Glass', sigma: 1e-12, epsR: 3.8, muR: 1 },
];

export const EM_WORKED_EXAMPLES: EmWorkedExample[] = [
  {
    id: 'em-ex-1',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    title: 'Copper Skin Depth, Attenuation & Complex Impedance at 100 MHz',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'A uniform plane wave at f = 100 MHz enters a thick copper block (σ = 5.8 × 10⁷ S/m, ε_r = 1, μ_r = 1). Verify the good-conductor condition and compute δ, α, β, and η_c.',
    given: ['f = 100 MHz = 10⁸ Hz', 'σ = 5.8 × 10⁷ S/m', 'ε = ε₀ ≈ 8.854 × 10⁻¹² F/m', 'μ = μ₀ = 4π × 10⁻⁷ H/m'],
    find: ['Loss tangent σ/(ωε)', 'Skin depth δ', 'α and β', 'Complex impedance η_c'],
    governingEquations: [
      'tan δ_loss = σ / (ωε)',
      'δ = 1 / √(π f μ σ)',
      'α = β = 1 / δ',
      'η_c = (1 + j) / (σ δ)',
    ],
    steps: [
      {
        label: '1. Check loss tangent',
        calculation: 'ωε = 2π(10⁸)(8.854×10⁻¹²) = 5.563×10⁻³ S/m → σ/(ωε) = 1.04×10¹⁰ ≫ 1',
        note: 'Copper is overwhelmingly a good conductor at 100 MHz.',
      },
      {
        label: '2. Compute skin depth δ',
        calculation: 'δ = 1 / √(π · 10⁸ · 4π×10⁻⁷ · 5.8×10⁷) = 1 / √(2.29×10¹⁰) = 6.61 × 10⁻⁶ m = 6.61 μm',
      },
      {
        label: '3. Attenuation & phase constants',
        calculation: 'α = β = 1 / (6.61 × 10⁻⁶) = 1.513 × 10⁵ Np/m (or rad/m)',
      },
      {
        label: '4. Complex intrinsic impedance',
        calculation: 'η_c = (1 + j)/(5.8×10⁷ · 6.61×10⁻⁶) = 2.61×10⁻³ (1 + j) Ω = 3.69 mΩ ∠ 45°',
      },
    ],
    finalAnswer: 'δ = 6.61 μm, α = β = 1.513 × 10⁵ m⁻¹, η_c = 3.69 mΩ ∠ 45°',
    examTrap: 'Remember to express skin depth in μm or mm cleanly and include the +45° angle on η_c.',
  },
  {
    id: 'em-ex-2',
    module: EmModule.PLASMA_FERRITES,
    title: 'Ionospheric Plasma Cutoff Frequency & Phase/Group Velocity',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'An ionospheric F2 layer has peak free-electron density N_e = 1.24 × 10¹² electrons/m³. Calculate the plasma frequency f_p, and determine whether a 15 MHz wave reflects or penetrates.',
    given: ['N_e = 1.24 × 10¹² m⁻³', 'e = 1.602 × 10⁻¹⁹ C', 'm_e = 9.109 × 10⁻³¹ kg', 'f = 15 MHz'],
    find: ['Plasma angular frequency ω_p and f_p', 'Effective ε_r,eff at 15 MHz', 'v_p and v_g at 15 MHz'],
    governingEquations: [
      'ω_p = √(N_e e² / (m_e ε₀))',
      'f_p = ω_p / (2π) ≈ 8.98 √N_e',
      'ε_r,eff = 1 − (f_p / f)²',
      'v_g = c√(ε_r,eff), v_p = c / √(ε_r,eff)',
    ],
    steps: [
      {
        label: '1. Compute ω_p and f_p',
        calculation: 'ω_p = √(1.24×10¹² · (1.602×10⁻¹⁹)² / (9.109×10⁻³¹ · 8.854×10⁻¹²)) = 6.28×10⁷ rad/s → f_p ≈ 10.0 MHz',
      },
      {
        label: '2. Compare transmitter f = 15 MHz to f_p',
        calculation: 'Since 15 MHz > 10.0 MHz, ε_r,eff = 1 − (10/15)² = 1 − 0.444 = 0.556 > 0',
        note: 'The wave propagates through the layer (penetrates to space at vertical incidence).',
      },
      {
        label: '3. Compute phase and group velocities',
        calculation: 'v_p = 3×10⁸ / √0.556 = 4.02×10⁸ m/s ; v_g = 3×10⁸ × √0.556 = 2.24×10⁸ m/s',
      },
    ],
    finalAnswer: 'f_p = 10.0 MHz; 15 MHz penetrates with v_p = 4.02×10⁸ m/s, v_g = 2.24×10⁸ m/s',
    examTrap: 'Never mix rad/s (ω_p) directly with Hz (f); always convert via ω = 2πf.',
  },
  {
    id: 'em-ex-3',
    module: EmModule.REFLECTION_POLARIZATION,
    title: 'Brewster Angle & Fresnel Reflection Coefficients (Air → Glass)',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'A plane wave in air (ε_r1 = 1) strikes crown glass (ε_r2 = 2.25, μ_r2 = 1). Find the Brewster angle θ_B, and calculate Γ_⊥ and Γ_∥ at θ_i = θ_B.',
    given: ['n₁ = 1.0', 'n₂ = √2.25 = 1.5', 'θ_i = θ_B'],
    find: ['Brewster angle θ_B', 'Refracted angle θ_t', 'Fresnel Γ_⊥ and Γ_∥ at θ_B'],
    governingEquations: [
      'tan θ_B = n₂ / n₁',
      'n₁ sin θ_i = n₂ sin θ_t',
      'Γ_⊥ = (n₁ cosθ_i − n₂ cosθ_t) / (n₁ cosθ_i + n₂ cosθ_t)',
    ],
    steps: [
      {
        label: '1. Find Brewster angle θ_B',
        calculation: 'θ_B = arctan(1.5 / 1.0) = 56.31°',
      },
      {
        label: '2. Confirm transmitted angle θ_t',
        calculation: 'sin θ_t = (1 / 1.5) sin(56.31°) = 0.5547 → θ_t = 33.69° (notice θ_B + θ_t = 90°)',
      },
      {
        label: '3. Evaluate Fresnel coefficients',
        calculation: 'Γ_∥ = 0 identically; Γ_⊥ = (1·cos56.31° − 1.5·cos33.69°) / (1·cos56.31° + 1.5·cos33.69°) = (0.5547 − 1.2481) / 1.8028 = −0.3846',
      },
    ],
    finalAnswer: 'θ_B = 56.31°, Γ_∥ = 0, Γ_⊥ = −0.385 (reflected power R_⊥ = 14.8%)',
    examTrap: 'At θ_B, Γ_∥ is zero, NOT Γ_⊥! Unpolarized incident light becomes purely TE-polarized on reflection.',
  },
  {
    id: 'em-ex-4',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Free-Space Plane Wave H Field & Time-Average Poynting Power',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'In free space, E(z,t) = 120 cos(3×10⁹ t − βz) â_x V/m. Determine β, wavelength λ, magnetic field H(z,t), and average power density S_avg.',
    given: ['E₀ = 120 V/m along â_x', 'ω = 3×10⁹ rad/s', 'Propagation along +â_z', 'η₀ ≈ 377 Ω'],
    find: ['Phase constant β and λ', 'H(z,t)', 'Time-average Poynting vector S_avg'],
    governingEquations: [
      'β = ω / c₀',
      'H = (1 / η₀) (â_k × E)',
      'S_avg = (E₀² / (2 η₀)) â_k',
    ],
    steps: [
      {
        label: '1. Compute β and λ',
        calculation: 'β = (3×10⁹) / (3×10⁸) = 10 rad/m ; λ = 2π / 10 = 0.6283 m',
      },
      {
        label: '2. Determine H(z,t) direction and magnitude',
        calculation: 'â_z × â_x = â_y ; H₀ = 120 / 376.73 = 0.3185 A/m → H(z,t) = 0.3185 cos(3×10⁹t − 10z) â_y A/m',
      },
      {
        label: '3. Compute time-average power density',
        calculation: 'S_avg = 120² / (2 × 376.73) = 19.11 W/m² along +â_z',
      },
    ],
    finalAnswer: 'β = 10 rad/m, λ = 0.628 m, H = 0.319 cos(3×10⁹t − 10z) â_y A/m, S_avg = 19.11 W/m²',
    examTrap: 'Check right-hand rule â_k × â_E = â_H carefully so H sign is not flipped.',
  },
];

export const EM_QUIZ_BANK: EmQuizQuestion[] = [
  {
    id: 'em-q-1',
    module: EmModule.MAXWELL_POTENTIALS,
    topic: 'Displacement Current & Charge Conservation',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which equation directly enforces conservation of electric charge when taking the divergence of Ampère–Maxwell’s law?',
    options: [
      '∇·J + ∂ρ/∂t = 0',
      '∇·B = 0',
      '∇×E = −∂B/∂t',
      '∇·A + με ∂V/∂t = 0',
    ],
    correctIndex: 0,
    formulaHint: '∇·(∇×H) = 0 = ∇·J + ∂(∇·D)/∂t',
    explanation:
      'Taking the divergence of ∇×H = J + ∂D/∂t yields 0 = ∇·J + ∂ρ/∂t, the continuity equation of charge conservation.',
  },
  {
    id: 'em-q-2',
    module: EmModule.MAXWELL_POTENTIALS,
    topic: 'Lorenz Gauge & Retarded Potentials',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'The Lorenz gauge condition used to decouple the scalar potential V and vector potential A wave equations in linear homogeneous media is:',
    options: [
      '∇·A + με ∂V/∂t = 0',
      '∇·A = 0',
      '∇×A − ∂V/∂t = 0',
      '∇·E + ∂B/∂t = 0',
    ],
    correctIndex: 0,
    formulaHint: 'Cancels ∇(∇·A + με ∂V/∂t) inside ∇×(∇×A)',
    explanation:
      'Setting ∇·A + με ∂V/∂t = 0 removes the mixed gradient coupling term, giving symmetric wave equations for A and V.',
  },
  {
    id: 'em-q-3',
    module: EmModule.MAXWELL_POTENTIALS,
    topic: 'Retarded Potentials',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'In the retarded vector potential A(r, t), a source element at distance R = 6 m in free space contributes to the field at time t using current evaluated at:',
    options: [
      't′ = t − 20 ns',
      't′ = t + 20 ns',
      't′ = t − 2 ns',
      't′ = t (instantaneous)',
    ],
    correctIndex: 0,
    formulaHint: 't′ = t − R / c',
    explanation:
      'With c = 3 × 10⁸ m/s, delay R/c = 6 / (3×10⁸) = 20 × 10⁻⁹ s = 20 ns.',
  },
  {
    id: 'em-q-4',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    topic: 'HILM Non-Conductors',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'A non-magnetic lossless dielectric (σ = 0, μ_r = 1) has ε_r = 4. What are its phase velocity v_p and intrinsic impedance η compared to free space?',
    options: [
      'v_p = c/2 and η = η₀/2 (≈ 188.5 Ω)',
      'v_p = c/4 and η = η₀/4',
      'v_p = 2c and η = 2η₀',
      'v_p = c/2 and η = 2η₀',
    ],
    correctIndex: 0,
    formulaHint: 'v_p = c / √(μ_r ε_r) ; η = η₀ √(μ_r / ε_r)',
    explanation:
      'Both v_p and η scale by 1/√ε_r = 1/√4 = 1/2.',
  },
  {
    id: 'em-q-5',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    topic: 'Free Space Plane Waves',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'If a plane wave propagates in the −â_y direction with E aligned along +â_z, in what direction does H point?',
    options: [
      '−â_x',
      '+â_x',
      '+â_y',
      '−â_z',
    ],
    correctIndex: 0,
    formulaHint: 'â_H = â_k × â_E',
    explanation:
      'Compute â_k × â_E = (−â_y) × (+â_z) = −(â_y × â_z) = −â_x.',
  },
  {
    id: 'em-q-6',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    topic: 'Good Conductors & Skin Depth',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'If the frequency of an electromagnetic wave incident on a good conductor is increased by a factor of 9, how does the skin depth δ change?',
    options: [
      'Decreases to δ / 3',
      'Decreases to δ / 9',
      'Increases to 3δ',
      'Remains unchanged',
    ],
    correctIndex: 0,
    formulaHint: 'δ = 1 / √(π f μ σ)',
    explanation:
      'Skin depth varies inversely with √f, so 9× frequency reduces δ by √9 = 3.',
  },
  {
    id: 'em-q-7',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    topic: 'Good Conductors & Skin Depth',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'Inside a good conductor (σ ≫ ωε), what is the phase relationship between the electric field E and magnetic field H?',
    options: [
      'E leads H by 45°',
      'E and H are strictly in phase (0°)',
      'E leads H by 90°',
      'H leads E by 45°',
    ],
    correctIndex: 0,
    formulaHint: 'η_c = (1 + j)/(σδ) = |η_c| ∠ +45°',
    explanation:
      'Because E/H = η_c has phase angle +45°, E leads H by 45° in time/space inside good conductors.',
  },
  {
    id: 'em-q-8',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    topic: 'Lossy Conducting Media',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'A medium is classified as a good conductor when its loss tangent tan δ = σ/(ωε) satisfies:',
    options: [
      'σ / (ωε) ≫ 1',
      'σ / (ωε) ≪ 1',
      'σ / (ωε) = 0',
      'σ / (ωε) = 1',
    ],
    correctIndex: 0,
    formulaHint: 'Conduction current J = σE dominates displacement current jωεE',
    explanation:
      'When σ ≫ ωε, conduction current vastly exceeds displacement current, yielding α ≈ β ≈ √(πfμσ).',
  },
  {
    id: 'em-q-9',
    module: EmModule.PLASMA_FERRITES,
    topic: 'Ionized Gases & Plasma Frequency',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'In a collisionless ionized gas with plasma frequency f_p = 9 MHz, what happens to a normally incident 6 MHz radio wave?',
    options: [
      'ε_eff < 0; the wave becomes evanescent and reflects totally',
      'It propagates faster than c with zero attenuation',
      'It splits into two circular modes via Polder rotation',
      'It undergoes Brewster transmission with zero reflection',
    ],
    correctIndex: 0,
    formulaHint: 'ε_r,eff = 1 − (f_p / f)²',
    explanation:
      'Because f = 6 MHz < f_p = 9 MHz, ε_r,eff = 1 − (9/6)² = −1.25 < 0, making γ purely real (evanescent reflection).',
  },
  {
    id: 'em-q-10',
    module: EmModule.PLASMA_FERRITES,
    topic: 'Ionized Gases & Plasma Frequency',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'For a propagating wave (ω > ω_p) in a collisionless plasma, which identity links phase velocity v_p and group velocity v_g?',
    options: [
      'v_p · v_g = c²',
      'v_p / v_g = c',
      'v_p + v_g = 2c',
      'v_p = v_g = c',
    ],
    correctIndex: 0,
    formulaHint: 'v_p = c/n and v_g = c·n where n = √(1 − ω_p²/ω²)',
    explanation:
      'Since v_p = c/√(1 − ω_p²/ω²) and v_g = c√(1 − ω_p²/ω²), their product is always c².',
  },
  {
    id: 'em-q-11',
    module: EmModule.PLASMA_FERRITES,
    topic: 'Ferrite Permeability Tensor',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'In a ferrite biased along +z by DC magnetic field H₀, why does the Polder permeability tensor [μ] produce non-reciprocal Faraday rotation?',
    options: [
      'Off-diagonal ±jκ terms give RHCP and LHCP modes distinct permeabilities μ ± κ independent of reversal',
      'Ferrites have infinite conductivity along the z-axis',
      'The electric permittivity tensor becomes purely imaginary',
      'Charge conservation breaks down inside magnetized media',
    ],
    correctIndex: 0,
    formulaHint: 'μ_± = μ ± κ ; θ_F = (β_− − β_+) d / 2',
    explanation:
      'Electron spin precession around the fixed DC bias H₀ causes opposite circular polarizations to see μ + κ vs. μ − κ regardless of propagation direction.',
  },
  {
    id: 'em-q-12',
    module: EmModule.REFLECTION_POLARIZATION,
    topic: 'Brewster Angle',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'An electromagnetic wave passes from air (n₁ = 1) into dielectric glass (n₂ = √3 ≈ 1.732). At what Brewster angle does parallel (TM) reflection vanish?',
    options: [
      '60°',
      '30°',
      '45°',
      '90°',
    ],
    correctIndex: 0,
    formulaHint: 'θ_B = arctan(n₂ / n₁)',
    explanation:
      'θ_B = arctan(√3 / 1) = 60°. At 60°, θ_t = 30°, satisfying θ_B + θ_t = 90°.',
  },
  {
    id: 'em-q-13',
    module: EmModule.REFLECTION_POLARIZATION,
    topic: "Snell's Law & Critical Angle",
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Total internal reflection (TIR) at a lossless dielectric interface can occur only when:',
    options: [
      'The wave travels from higher refractive index to lower refractive index (n₁ > n₂) and θ_i > arcsin(n₂/n₁)',
      'The wave travels from air into glass (n₁ < n₂)',
      'The incidence angle equals the Brewster angle',
      'The wave is strictly linearly polarized (TE)',
    ],
    correctIndex: 0,
    formulaHint: 'sin θ_c = n₂ / n₁ requires n₂ < n₁',
    explanation:
      'Snell’s law sin θ_t = (n₁/n₂) sin θ_i can exceed 1 only when n₁ > n₂ and θ_i exceeds θ_c.',
  },
  {
    id: 'em-q-14',
    module: EmModule.REFLECTION_POLARIZATION,
    topic: 'Wave Polarization',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'A uniform plane wave traveling along +z has equal x and y electric field amplitudes (E_x = E_y) with y lagging x by 90°. Its polarization is:',
    options: [
      'Circular (RHCP)',
      'Linear at 45°',
      'Elliptical with axial ratio 2',
      'Unpolarized',
    ],
    correctIndex: 0,
    formulaHint: 'E_x = E_y and Δφ = ±90° → Axial Ratio = 1 (Circular)',
    explanation:
      'Equal orthogonal components separated by 90° trace a circle of constant magnitude (RHCP when Ey lags Ex by 90° along +z).',
  },
];
