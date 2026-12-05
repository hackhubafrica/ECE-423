import {
  EmEssayPrompt,
  EmFlashcard,
  EmLabType,
  EmMilestone,
  EmModule,
  EmPrinciple,
} from '../types/ece341';

export const EM_PRINCIPLES: EmPrinciple[] = [
  {
    id: 'em-p-displacement',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Displacement Current & Charge Conservation',
    plainEnglishIntuition:
      'Ampère’s original law failed across a charging capacitor because conduction current stops at the plates. Adding ∂D/∂t keeps total current divergence zero everywhere.',
    physicalMechanism:
      'Taking the divergence of ∇×H = J + ∂D/∂t yields 0 = ∇·J + ∂(∇·D)/∂t = ∇·J + ∂ρ/∂t, enforcing local charge conservation.',
    whyItMatters:
      'Without ∂D/∂t, time-varying E and H could not sustain each other in vacuum and radio waves could not exist.',
    commonMisconception:
      'Displacement current is not flowing electrons in free space; it is the rate of change of electric flux density D.',
    pioneerHighlight: 'James Clerk Maxwell (1861–1865)',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-p-lorenz-retarded',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Scalar/Vector Potentials, Lorenz Condition & Retarded Time',
    plainEnglishIntuition:
      'Potentials V and A are mathematical helpers that decouple Maxwell’s coupled curl equations into independent wave equations, while retarded time encodes finite speed-of-light delay.',
    physicalMechanism:
      'Enforcing the Lorenz gauge ∇·A + με ∂V/∂t = 0 turns coupled curls into ∇²A − με ∂²A/∂t² = −μJ, whose solution evaluates sources at t′ = t − R/v.',
    whyItMatters:
      'Forms the mathematical bridge from antenna currents J(r′, t′) to radiated far-field electromagnetic waves.',
    commonMisconception:
      'Confusing the Lorenz gauge (Ludvig Lorenz, gauge invariance) with the Lorentz force law (Hendrik Lorentz, q(E + v×B)).',
    pioneerHighlight: 'Ludvig Lorenz (1867) & Hendrik Lorentz',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-p-hilm-waves',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    title: 'Plane Waves in HILM Non-Conductors',
    plainEnglishIntuition:
      'In homogeneous, isotropic, linear, stationary media without conductivity, waves travel without energy loss at speed v_p = c/√(μ_r ε_r) with E and H strictly locked in phase.',
    physicalMechanism:
      'Assuming a plane wave e^(−j k·r), curl operators convert to cross products: k × E = ωμ H, making E ⟂ H ⟂ k and fixing ratio |E|/|H| = η.',
    whyItMatters:
      'Establishes baseline characteristic impedance η₀ ≈ 377 Ω and Poynting power flow S = E × H.',
    commonMisconception:
      'Assuming E and H still have the same 377 Ω ratio inside glass or conductors; ε_r lowers η and σ adds a phase shift.',
    pioneerHighlight: 'Oliver Heaviside & John Henry Poynting (1884)',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-p-skin-depth',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    title: 'Good Conductors & Skin Depth (δ)',
    plainEnglishIntuition:
      'High-frequency waves cannot penetrate deep into metals: induced eddy currents cancel the interior field, confining current to a thin outer skin δ.',
    physicalMechanism:
      'When σ ≫ ωε, γ = (1 + j)√(πfμσ), so α = β = 1/δ. Amplitude decays as e^(−z/δ) and η_c = (1+j)/(σδ) causes E to lead H by 45°.',
    whyItMatters:
      'Explains RF shielding thickness, copper trace AC resistance increases, and submarine VLF communication limits.',
    commonMisconception:
      'Thinking higher frequency penetrates deeper; higher f shrinks δ as 1/√f.',
    pioneerHighlight: 'Lord Rayleigh & Oliver Heaviside (1886)',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-p-plasma',
    module: EmModule.PLASMA_FERRITES,
    title: 'Wave Propagation in Ionized Gases & Plasma Frequency',
    plainEnglishIntuition:
      'Free electrons in the ionosphere oscillate out of phase with passing radio waves, lowering effective permittivity until waves below ω_p bounce straight back to Earth.',
    physicalMechanism:
      'Equation of motion m_e dv/dt = −eE gives effective permittivity ε_eff = ε₀(1 − ω_p²/ω²), where ω_p = √(N_e e²/(m_e ε₀)).',
    whyItMatters:
      'Governs shortwave HF skywave reflection (f < f_p reflects; satellite links must use f ≫ f_p).',
    commonMisconception:
      'Thinking phase velocity v_p > c in plasma violates relativity; energy and signals travel at group velocity v_g = c√(1 − ω_p²/ω²) < c.',
    pioneerHighlight: 'Edward Appleton & Irving Langmuir (1927)',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-p-ferrite',
    module: EmModule.PLASMA_FERRITES,
    title: 'Ferrite Permeability Tensor & Non-Reciprocal Faraday Rotation',
    plainEnglishIntuition:
      'A DC-magnetized ferrite makes spinning electron dipoles precess like gyroscopes, causing right-hand and left-hand circular waves to see different permeabilities μ_±.',
    physicalMechanism:
      'Solving the torque equation dM/dt = −γ μ₀ (M × H) yields the asymmetric Polder permeability tensor [μ] with off-diagonal ±jκ terms.',
    whyItMatters:
      'Unlike ordinary reciprocal media, ferrites rotate polarization in one absolute sense, enabling microwave isolators and circulators.',
    commonMisconception:
      'Thinking ferrite rotation reverses when a wave travels backward; because H₀ sets precession sense, rotation accumulates (non-reciprocal).',
    pioneerHighlight: 'Dirk Polder (1949)',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-p-brewster-fresnel',
    module: EmModule.REFLECTION_POLARIZATION,
    title: "Snell's Law, Fresnel Equations & Brewster Angle",
    plainEnglishIntuition:
      'At one special oblique angle θ_B, parallel-polarized (TM) light passes completely into glass with zero reflection because reflected waves cannot be radiated along a dipole’s own axis.',
    physicalMechanism:
      'Setting Γ_∥ = (n₁ cosθ_t − n₂ cosθ_i)/(n₁ cosθ_t + n₂ cosθ_i) = 0 alongside Snell’s law yields θ_i + θ_t = 90° and tan θ_B = n₂/n₁.',
    whyItMatters:
      'Used in polarized sunglasses (glare suppression), laser Brewster windows, and anti-reflection fiber optics.',
    commonMisconception:
      'Expecting a Brewster angle for perpendicular (TE) polarization in non-magnetic dielectrics; Γ_⊥ never vanishes unless μ₁ ≠ μ₂.',
    pioneerHighlight: 'Augustin-Jean Fresnel & Sir David Brewster (1815)',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
    recommendedCalc: 'fresnel_brewster_calc',
  },
];

export const EM_MILESTONES: EmMilestone[] = [
  {
    id: 'em-m-faraday-brewster',
    year: '1815–1845',
    yearNumeric: 1830,
    era: '1820s–1870s',
    module: EmModule.REFLECTION_POLARIZATION,
    pioneer: 'David Brewster & Michael Faraday',
    affiliation: 'Royal Society (UK)',
    breakthrough: 'Polarizing Angle (1815) & Magneto-Optical Rotation (1845)',
    storyAndContext:
      'Brewster discovered complete extinction of p-polarized reflection at tan θ_B = n₂/n₁; thirty years later Faraday proved magnetic fields rotate light polarization.',
    ece341Connection: 'Directly underlies Brewster windows and ferrite Faraday isolators.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
  },
  {
    id: 'em-m-maxwell',
    year: '1865',
    yearNumeric: 1865,
    era: '1820s–1870s',
    module: EmModule.MAXWELL_POTENTIALS,
    pioneer: 'James Clerk Maxwell',
    affiliation: 'King’s College London / Cambridge',
    breakthrough: 'A Dynamical Theory of the Electromagnetic Field',
    storyAndContext:
      'Added displacement current ∂D/∂t to unify electricity, magnetism, and light into a single system predicting c = 1/√(μ₀ε₀).',
    ece341Connection: 'Foundation of divergence of E, curl of B, and non-homogeneous wave equations.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-m-lorenz',
    year: '1867',
    yearNumeric: 1867,
    era: '1820s–1870s',
    module: EmModule.MAXWELL_POTENTIALS,
    pioneer: 'Ludvig Lorenz',
    affiliation: 'Copenhagen',
    breakthrough: 'Lorenz Gauge Condition & Retarded Potentials',
    storyAndContext:
      'Independently formulated retarded scalar and vector potentials propagating at light speed using ∇·A + με ∂V/∂t = 0.',
    ece341Connection: 'Key syllabus topic for decoupling A and V wave equations.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-m-hertz-heaviside',
    year: '1884–1888',
    yearNumeric: 1887,
    era: '1880s–1920s',
    module: EmModule.FREE_SPACE_DIELECTRICS,
    pioneer: 'Heinrich Hertz & Oliver Heaviside',
    affiliation: 'Karlsruhe / UK',
    breakthrough: 'Vector Maxwell Equations & Experimental Radio Waves',
    storyAndContext:
      'Heaviside condensed Maxwell’s 20 quaternion equations into the 4 vector curl/divergence equations we use today; Hertz proved wireless propagation and polarization in 1887.',
    ece341Connection: 'Vector forms of Maxwell’s equations, plane waves, and skin effect.',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
  },
  {
    id: 'em-m-appleton',
    year: '1924–1927',
    yearNumeric: 1927,
    era: '1880s–1920s',
    module: EmModule.PLASMA_FERRITES,
    pioneer: 'Edward Appleton & Irving Langmuir',
    affiliation: 'Cambridge / GE Research',
    breakthrough: 'Ionospheric Plasma Dispersion & Plasma Frequency',
    storyAndContext:
      'Explained why HF signals reflect off ionized upper-atmosphere layers when ω < ω_p, earning Appleton the 1947 Nobel Prize.',
    ece341Connection: 'Ionized gas wave propagation and plasma angular frequency ω_p.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
  },
  {
    id: 'em-m-polder',
    year: '1949',
    yearNumeric: 1949,
    era: '1930s–Modern',
    module: EmModule.PLASMA_FERRITES,
    pioneer: 'Dirk Polder',
    affiliation: 'Philips Research Labs, Eindhoven',
    breakthrough: 'Polder Permeability Tensor for Magnetized Ferrites',
    storyAndContext:
      'Derived the exact gyromagnetic 3×3 tensor [μ] for saturated ferrites, unlocking radar circulators, isolators, and phased-array phase shifters.',
    ece341Connection: 'Permeability tensor [μ], κ off-diagonal term, and non-reciprocal propagation.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
  },
];

export const EM_ESSAY_PROMPTS: EmEssayPrompt[] = [
  {
    id: 'em-essay-lorenz-wave',
    module: EmModule.MAXWELL_POTENTIALS,
    catRelevance: 'CAT High-Yield',
    title: 'Derive Non-Homogeneous Wave Equations from Maxwell’s Equations via Lorenz Condition',
    question:
      'Starting from Maxwell’s curl and divergence equations with scalar potential V and vector potential A, derive the uncoupled non-homogeneous wave equations using the Lorenz gauge condition and explain retarded potentials.',
    marksGuide: '15 Marks: Potentials definition (3) · Substitution into ∇×H (4) · Lorenz condition (4) · Wave eqs & retarded time (4)',
    keyPoints: [
      'Since ∇·B = 0, express B = ∇×A; substituting into Faraday’s law gives ∇×(E + ∂A/∂t) = 0, so E = −∇V − ∂A/∂t.',
      'Substitute into ∇×B = μJ + με ∂E/∂t and apply ∇×(∇×A) = ∇(∇·A) − ∇²A.',
      'Invoke Lorenz gauge ∇·A + με ∂V/∂t = 0 to eliminate coupled gradient terms.',
      'Obtain ∇²A − με ∂²A/∂t² = −μJ and ∇²V − με ∂²V/∂t² = −ρ/ε.',
      'Causal solutions integrate J(r′, t − R/v) and ρ(r′, t − R/v) divided by 4πR (retarded potentials).',
    ],
    modelAnswer:
      'Because ∇·B = 0 identically, magnetic flux density can be written as B = ∇×A. Inserting this into Faraday’s law ∇×E = −∂B/∂t gives ∇×(E + ∂A/∂t) = 0, implying E = −∇V − ∂A/∂t. Substituting both potentials into Ampère–Maxwell’s law ∇×B = μJ + με ∂E/∂t and expanding ∇×(∇×A) = ∇(∇·A) − ∇²A yields ∇²A − με ∂²A/∂t² − ∇(∇·A + με ∂V/∂t) = −μJ. Applying the Lorenz gauge condition ∇·A + με ∂V/∂t = 0 decouples the equations into ∇²A − με ∂²A/∂t² = −μJ and (from ∇·E = ρ/ε) ∇²V − με ∂²V/∂t² = −ρ/ε. Their Green’s function solutions evaluate sources at the retarded time t′ = t − R/v to enforce finite propagation speed v = 1/√(με).',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-essay-good-conductor',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    catRelevance: 'Final Exam Core',
    title: 'Good Conductor Approximations, Skin Depth & Complex Intrinsic Impedance',
    question:
      'For a lossy conducting medium with σ ≫ ωε, derive expressions for α, β, skin depth δ, phase velocity, and intrinsic impedance η_c, highlighting the physical phase difference between E and H.',
    marksGuide: '12 Marks: γ expansion (4) · δ formula (3) · η_c magnitude & 45° angle (3) · Physical meaning (2)',
    keyPoints: [
      'Start from exact γ = √(jωμ(σ + jωε)) = √(jωμσ(1 + jωε/σ)).',
      'Under good-conductor condition σ/(ωε) ≫ 1, drop jωε/σ so γ ≈ √(jωμσ) = ((1+j)/√2)√(ωμσ).',
      'Hence α ≈ β ≈ √(πfμσ), and skin depth δ = 1/α = 1/√(πfμσ) is the distance where amplitude drops to e⁻¹ (36.8%).',
      'Complex impedance η_c = √(jωμ/σ) = (1+j)√(ωμ/(2σ)) = (1+j)/(σδ), meaning E leads H by 45°.',
    ],
    modelAnswer:
      'In a medium with conductivity σ, the propagation constant is γ = √(jωμ(σ + jωε)). When σ ≫ ωε (good conductor), σ + jωε ≈ σ, simplifying γ to √(jωμσ). Since √j = (1 + j)/√2, we obtain α = β = √(ωμσ/2) = √(πfμσ). The skin depth δ = 1/α = 1/√(πfμσ) represents the penetration depth at which wave amplitude attenuates to e⁻¹ (36.8%). Meanwhile, intrinsic impedance becomes η_c = √(jωμ/σ) = √(ωμ/σ) ∠ 45° = (1+j)/(σδ), showing that inside a good conductor the electric field E leads the magnetic field H by exactly 45°.',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
  },
  {
    id: 'em-essay-plasma-ferrite',
    module: EmModule.PLASMA_FERRITES,
    catRelevance: 'Final Exam Core',
    title: 'Ionospheric Cutoff vs. Ferrite Gyrotropic Permeability Tensor',
    question:
      'Explain how wave propagation differs inside (a) a collisionless ionized gas (plasma) and (b) a DC-magnetized ferrite material, explicitly contrasting plasma angular frequency ω_p with the Polder permeability tensor [μ].',
    marksGuide: '14 Marks: Plasma ε_eff & ω_p (5) · Cutoff/dispersion (2) · Ferrite [μ] tensor (5) · Non-reciprocal Faraday rotation (2)',
    keyPoints: [
      'Plasma: free electrons yield conduction-like lagging current J = −jωε₀(ω_p²/ω²)E, producing ε_eff = ε₀(1 − ω_p²/ω²).',
      'For ω < ω_p, ε_eff < 0 so wave decays evanescently and reflects; for ω > ω_p, wave propagates with v_p v_g = c².',
      'Ferrite: DC bias H₀ aligns magnetic dipoles along z, producing gyroscopic torque dM/dt = −γμ₀(M×H).',
      'Tensor [μ] has diagonal μ and off-diagonal ±jκ terms; eigenmodes are RHCP/LHCP with μ_± = μ ± κ causing Faraday rotation.',
    ],
    modelAnswer:
      '(a) In a collisionless ionized gas of electron density N_e, the Lorentz force accelerates electrons 180° out of phase with E, creating an effective relative permittivity ε_eff/ε₀ = 1 − ω_p²/ω², where ω_p = √(N_e e²/(m_e ε₀)) is the plasma angular frequency. Waves below ω_p become purely evanescent and reflect, while waves above ω_p propagate dispersively with v_p v_g = c². (b) In a DC-magnetized ferrite along +z, spinning electron magnetic moments precess at Larmor frequency ω₀, relating B and H via the asymmetric 3×3 Polder permeability tensor [μ] with diagonal μ and off-diagonal ±jκ elements. Consequently, right- and left-circularly polarized waves experience different permeabilities μ_±, yielding non-reciprocal Faraday rotation θ_F = (β_− − β_+)d/2 used in microwave isolators.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
  },
  {
    id: 'em-essay-brewster-fresnel',
    module: EmModule.REFLECTION_POLARIZATION,
    catRelevance: 'CAT High-Yield',
    title: 'Derivation of Brewster Angle from Fresnel Parallel Reflection Coefficient',
    question:
      'Using Snell’s law and Fresnel’s reflection equation for parallel (TM) polarization at an interface between two lossless non-magnetic dielectrics, derive the Brewster angle θ_B and explain why no Brewster angle exists for TE polarization.',
    marksGuide: '10 Marks: Γ_∥ formula (3) · Snell substitution (3) · tan θ_B = √(ε₂/ε₁) (2) · TE physical explanation (2)',
    keyPoints: [
      'Parallel reflection vanishes when η₂ cosθ_t = η₁ cosθ_i.',
      'With μ₁ = μ₂ = μ₀, η₁/η₂ = √(ε₂/ε₁) = n₂/n₁, giving n₁ cosθ_t = n₂ cosθ_i.',
      'Combine with Snell’s law n₁ sinθ_i = n₂ sinθ_t to get sinθ_i cosθ_i = sinθ_t cosθ_t → sin(2θ_i) = sin(2θ_t).',
      'Non-trivial solution 2θ_i = π − 2θ_t gives θ_i + θ_t = 90°, hence cosθ_i = sinθ_t and tan θ_B = n₂/n₁ = √(ε₂/ε₁).',
    ],
    modelAnswer:
      'For TM (parallel) incidence across non-magnetic dielectrics, Fresnel’s reflection coefficient Γ_∥ = (η₂ cosθ_t − η₁ cosθ_i)/(η₂ cosθ_t + η₁ cosθ_i) vanishes when n₁ cosθ_t = n₂ cosθ_i. Multiplying by Snell’s law n₁ sinθ_i = n₂ sinθ_t yields sin(2θ_i) = sin(2θ_t). Since θ_i ≠ θ_t when n₁ ≠ n₂, we require 2θ_i = 180° − 2θ_t, i.e., θ_i + θ_t = 90°. Thus sinθ_t = cosθ_i, so Snell’s law gives tan θ_B = n₂/n₁ = √(ε₂/ε₁). Physically, induced electric dipoles in medium 2 oscillate perpendicular to the transmitted ray and thus point directly along the reflected ray when θ_i + θ_t = 90°, radiating zero energy in that direction. For TE waves, dipoles oscillate perpendicular to the plane of incidence and always radiate toward the reflected ray (unless μ₁ ≠ μ₂).',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
  },
];

export const EM_FLASHCARDS: EmFlashcard[] = [
  {
    id: 'em-fc-lorenz',
    syllabusTopicId: 'em-potentials-lorenz',
    module: EmModule.MAXWELL_POTENTIALS,
    title: 'Lorenz Gauge & Retarded Potentials',
    catPriority: 'Critical',
    formulaDisplay: '∇·A + με ∂V/∂t = 0 ; t′ = t − R/v',
    variableLegend: ['A: magnetic vector potential', 'V: electric scalar potential', 'R/v: causal propagation delay'],
    promptQuestion: 'Why is the Lorenz condition imposed when introducing scalar and vector potentials?',
    practicalApplication: 'Decouples Maxwell equations into independent driven wave equations for radiation integrals.',
    fieldConsequence: 'Guarantees perturbations in ρ and J propagate outward at finite velocity v = 1/√(με).',
    examTrap: 'Do not omit the minus sign in E = −∇V − ∂A/∂t when deriving the scalar wave equation.',
    recommendedLab: EmLabType.MAXWELL_POTENTIALS,
  },
  {
    id: 'em-fc-skin',
    syllabusTopicId: 'em-good-conductors-skin',
    module: EmModule.CONDUCTORS_SKIN_DEPTH,
    title: 'Skin Depth & Good Conductor Impedance',
    catPriority: 'Critical',
    formulaDisplay: 'δ = 1/√(π f μ σ) ; η_c = (1+j)/(σδ) ∠ 45°',
    variableLegend: ['δ: depth for 36.8% amplitude', 'σ: conductivity (S/m)', 'μ = μ₀μ_r: permeability'],
    promptQuestion: 'What happens to skin depth δ and phase lag between E and H in a good conductor?',
    practicalApplication: 'Sizes RF copper plating, waveguide silver coatings, and submarine ELF/VLF frequencies.',
    fieldConsequence: 'Quadrupling frequency halves δ; electric field E leads magnetic field H by 45°.',
    examTrap: 'Good conductor approximation (α ≈ β = 1/δ) is ONLY valid when σ/(ωε) ≫ 1 (typically ≥ 100).',
    recommendedLab: EmLabType.CONDUCTOR_SKIN_DEPTH,
    recommendedCalc: 'skin_depth_calc',
  },
  {
    id: 'em-fc-plasma',
    syllabusTopicId: 'em-plasma-frequency',
    module: EmModule.PLASMA_FERRITES,
    title: 'Plasma Angular Frequency & Cutoff',
    catPriority: 'Critical',
    formulaDisplay: 'ω_p = √(N_e e² / (m_e ε₀)) ; ε_r,eff = 1 − (ω_p/ω)²',
    variableLegend: ['N_e: electron density (m⁻³)', 'e: 1.602×10⁻¹⁹ C', 'm_e: 9.109×10⁻³¹ kg'],
    promptQuestion: 'When does an electromagnetic wave reflect from an ionized gas layer?',
    practicalApplication: 'Determines HF shortwave skip zones vs. GHz satellite trans-ionospheric penetration.',
    fieldConsequence: 'When ω < ω_p, ε_eff becomes negative, β = 0, wave decays evanescently and reflects.',
    examTrap: 'Always convert ω_p (rad/s) to f_p = ω_p/(2π) (Hz) before comparing to transmitter frequency f!',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-fc-ferrite',
    syllabusTopicId: 'em-ferrite-tensor',
    module: EmModule.PLASMA_FERRITES,
    title: 'Ferrite Permeability Tensor [μ]',
    catPriority: 'Exam Core',
    formulaDisplay: '[μ] = [[μ, −jκ, 0], [jκ, μ, 0], [0, 0, μ₀]]',
    variableLegend: ['μ: diagonal permeability', 'κ: gyrotropic coupling term', 'μ_± = μ ± κ: circular eigenmodes'],
    promptQuestion: 'Why do ferrites exhibit non-reciprocal Faraday rotation?',
    practicalApplication: 'Builds microwave isolators, 3-port circulators, and radar duplexers.',
    fieldConsequence: 'RHCP and LHCP modes travel at different speeds β_+ ≠ β_− set by DC bias direction H₀.',
    examTrap: 'Direction of Faraday rotation depends on bias H₀, NOT on wave propagation direction k.',
    recommendedLab: EmLabType.PLASMA_FERRITE,
    recommendedCalc: 'plasma_ferrite_calc',
  },
  {
    id: 'em-fc-brewster',
    syllabusTopicId: 'em-brewster-angle',
    module: EmModule.REFLECTION_POLARIZATION,
    title: 'Brewster Angle & Snell/Fresnel',
    catPriority: 'Critical',
    formulaDisplay: 'tan θ_B = √(ε₂/ε₁) = n₂/n₁ ; θ_B + θ_t = 90°',
    variableLegend: ['θ_B: polarizing angle (Γ_∥ = 0)', 'n = √ε_r: refractive index', 'θ_c = arcsin(n₂/n₁): TIR angle'],
    promptQuestion: 'Which polarization disappears in the reflected wave at the Brewster angle?',
    practicalApplication: 'Polarized lenses block horizontally polarized road/water glare near θ_B ≈ 53°.',
    fieldConsequence: 'Only parallel (TM) reflection vanishes at θ_B; reflected wave becomes 100% TE polarized.',
    examTrap: 'Do not confuse Brewster angle θ_B = arctan(n₂/n₁) (exists for any n₁, n₂) with critical angle θ_c = arcsin(n₂/n₁) (only n₁ > n₂).',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
    recommendedCalc: 'fresnel_brewster_calc',
  },
  {
    id: 'em-fc-polarization',
    syllabusTopicId: 'em-wave-polarization',
    module: EmModule.REFLECTION_POLARIZATION,
    title: 'Wave Polarization Identification',
    catPriority: 'High',
    formulaDisplay: 'E = (E_x â_x + E_y e^(jΔφ) â_y) e^(−jβz)',
    variableLegend: ['Δφ = 0, ±π → Linear', 'E_x = E_y, Δφ = −π/2 → RHCP', 'E_x = E_y, Δφ = +π/2 → LHCP'],
    promptQuestion: 'How do amplitude ratio and phase difference Δφ determine wave polarization?',
    practicalApplication: 'Satellite links use circular polarization to avoid Faraday rotation fading losses.',
    fieldConsequence: 'Mismatch between linear antenna and circular wave incurs a 3 dB polarization loss.',
    examTrap: 'Using e^(+jωt) convention with +z propagation, Ey = −j Ex (phase −90°) is RHCP, not LHCP.',
    recommendedLab: EmLabType.FRESNEL_POLARIZATION,
  },
];
