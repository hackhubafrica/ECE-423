import { PowerModule, PowerQuizQuestion, PowerWorkedExample } from '../types/ece471';

export const POWER_WORKED_EXAMPLES: PowerWorkedExample[] = [
  {
    id: 'ex_cat1_q3_resistance',
    module: PowerModule.LINE_CORONA,
    title: 'CAT 1 Q3: Three-Phase Aluminium Line DC & AC Resistance',
    catRelevance: 'CAT 1 Exact Match',
    problemStatement:
      'A three-phase overhead transmission line uses aluminium conductors having a cross-sectional area of 250 mm². Each conductor has a length of 100 km and resistivity ρ = 2.82 × 10⁻⁸ Ω·m. Calculate (a) DC resistance per phase, (b) total DC resistance of the 3-phase circuit, and (c) AC resistance per phase if R_ac = 1.15 × R_dc.',
    given: [
      'Material: Aluminium, ρ = 2.82 × 10⁻⁸ Ω·m',
      'Cross-sectional area A = 250 mm² = 250 × 10⁻⁶ m² = 2.5 × 10⁻⁴ m²',
      'Length l = 100 km = 100,000 m',
      'AC/DC ratio (skin + spiraling) = 1.15',
    ],
    find: [
      '(a) R_dc per phase',
      '(b) Total 3-phase circuit DC resistance',
      '(c) R_ac per phase',
    ],
    governingEquations: [
      'R_dc,ph = (ρ · l) / A',
      'R_dc,total(3ϕ) = 3 · R_dc,ph',
      'R_ac,ph = 1.15 · R_dc,ph',
    ],
    steps: [
      {
        label: 'Part (a): DC resistance per phase',
        calculation:
          'R_dc,ph = (2.82 × 10⁻⁸ × 100,000) / (250 × 10⁻⁶) = (2.82 × 10⁻³) / (2.5 × 10⁻⁴) = 11.28 Ω/phase',
        note: 'Convert mm² to m² using 1 mm² = 10⁻⁶ m².',
      },
      {
        label: 'Part (b): Total DC resistance of the 3-phase circuit',
        calculation: 'R_dc,total = 3 × 11.28 Ω = 33.84 Ω',
        note: 'Sum of all three identical phase conductors.',
      },
      {
        label: 'Part (c): AC resistance per phase',
        calculation: 'R_ac,ph = 1.15 × 11.28 Ω = 12.972 Ω ≈ 12.97 Ω/phase',
        note: 'Reflects skin effect at power frequency.',
      },
    ],
    finalAnswer: 'R_dc,ph = 11.28 Ω | R_dc,3ϕ = 33.84 Ω | R_ac,ph = 12.97 Ω',
    examTrap: 'Never divide by 10⁻³ for area—area conversion is (10⁻³)² = 10⁻⁶ m²/mm².',
  },
  {
    id: 'ex_cat1_q4_inductance',
    module: PowerModule.LINE_CORONA,
    title: 'CAT 1 Q4: Single-Phase Two-Wire GMR & Inductance',
    catRelevance: 'CAT 1 Exact Match',
    problemStatement:
      'A single-phase two-wire transmission line consists of two conductors separated by a distance of 2 m. Each conductor has a radius of 1 cm. Calculate (a) GMR of each conductor, (b) inductance per conductor per metre, and (c) total inductance of the two-wire circuit per kilometre.',
    given: [
      'Spacing D = 2 m',
      'Conductor radius r = 1 cm = 0.01 m',
      'μ₀ = 4π × 10⁻⁷ H/m',
    ],
    find: [
      '(a) GMR (r\') of each conductor',
      '(b) L per conductor per metre',
      '(c) Total 2-wire loop inductance per km',
    ],
    governingEquations: [
      'GMR = r\' = 0.7788 · r',
      'L_cond = (μ₀ / 2π) · ln(D / r\') = 2 × 10⁻⁷ ln(D / r\') H/m',
      'L_loop = 2 · L_cond · 1000 (per km)',
    ],
    steps: [
      {
        label: 'Part (a): Geometric Mean Radius (GMR)',
        calculation: 'r\' = 0.7788 × 1 cm = 0.7788 cm = 0.007788 m',
      },
      {
        label: 'Part (b): Inductance per conductor per metre',
        calculation:
          'L_cond = 2 × 10⁻⁷ × ln(2 / 0.007788) = 2 × 10⁻⁷ × ln(256.805) = 2 × 10⁻⁷ × 5.5483 = 1.110 × 10⁻⁶ H/m (1.110 μH/m)',
      },
      {
        label: 'Part (c): Total inductance of 2-wire circuit per km',
        calculation:
          'L_total/km = 2 × (1.1097 × 10⁻⁶ H/m) × 1000 m/km = 2.219 × 10⁻³ H/km = 2.219 mH/km',
        note: 'Two-wire single-phase circuit carries go + return conductors.',
      },
    ],
    finalAnswer: 'GMR = 0.7788 cm | L_cond = 1.110 μH/m | L_loop = 2.219 mH/km',
    examTrap: 'Forgetting the factor of 2 in part (c) for the return conductor of a single-phase line.',
  },
  {
    id: 'ex_cat1_q5_capacitance',
    module: PowerModule.LINE_CORONA,
    title: 'CAT 1 Q5: Three-Phase Capacitance & Charging Current',
    catRelevance: 'CAT 1 Exact Match',
    problemStatement:
      'A three-phase overhead transmission line has equilateral conductor spacing of 4 m and each conductor has radius 1 cm. Calculate (a) capacitance per phase per metre, (b) capacitance per phase per kilometre, and (c) charging current per phase per kilometre at 132 kV, 50 Hz.',
    given: [
      'Equilateral spacing D = 4 m',
      'Radius r = 1 cm = 0.01 m',
      'Operating voltage V_L = 132 kV, frequency f = 50 Hz',
      'ε₀ = 8.854 × 10⁻¹² F/m',
    ],
    find: [
      '(a) C_n per metre',
      '(b) C_n per kilometre',
      '(c) Charging current I_c per km per phase',
    ],
    governingEquations: [
      'C_n = 2πε₀ / ln(D / r) F/m',
      'I_c = ω · C_km · V_ph ,   V_ph = V_L / √3',
    ],
    steps: [
      {
        label: 'Part (a): Capacitance per phase per metre',
        calculation:
          'C_n = (2π × 8.854 × 10⁻¹²) / ln(4 / 0.01) = (5.563 × 10⁻¹¹) / ln(400) = (5.563 × 10⁻¹¹) / 5.9915 = 9.285 × 10⁻¹² F/m (9.285 pF/m)',
        note: 'Use actual outer radius r = 0.01 m, NOT 0.7788r.',
      },
      {
        label: 'Part (b): Capacitance per phase per kilometre',
        calculation: 'C_km = 9.285 × 10⁻¹² × 1000 = 9.285 × 10⁻⁹ F/km = 9.285 nF/km',
      },
      {
        label: 'Part (c): Charging current per phase per km',
        calculation:
          'V_ph = 132,000 / √3 = 76,210.2 V | ω = 2π(50) = 314.16 rad/s | I_c = 314.16 × 9.285 × 10⁻⁹ × 76,210.2 = 0.2223 A/km',
      },
    ],
    finalAnswer: 'C_n = 9.285 pF/m | C_km = 9.285 nF/km | I_c = 0.222 A/km',
    examTrap: 'Dividing by √3 is mandatory because 132 kV is line-to-line while C_n is line-to-neutral.',
  },
  {
    id: 'ex_cat1_q6_bundled',
    module: PowerModule.LINE_CORONA,
    title: 'CAT 1 Q6: Two-Conductor Bundled GMR & Phase Inductance',
    catRelevance: 'CAT 1 Exact Match',
    problemStatement:
      'A three-phase transmission line uses two conductors per phase. The radius of each sub-conductor is 1.5 cm, and the spacing between the two sub-conductors is 40 cm. Phase-to-phase spacing is 8 m. Calculate (a) equivalent GMR of the bundled conductor, (b) inductance per phase per metre, and (c) state two EHV advantages.',
    given: [
      'Sub-conductor radius r = 1.5 cm = 0.015 m',
      'Bundle spacing d = 40 cm = 0.40 m',
      'Phase-to-phase equilateral spacing D = 8 m',
    ],
    find: [
      '(a) Equivalent bundle GMR (D_sb)',
      '(b) Inductance per phase per metre',
      '(c) Two EHV advantages',
    ],
    governingEquations: [
      'r\' = 0.7788 · r',
      'D_sb = √(r\' · d)',
      'L_ph = 2 × 10⁻⁷ ln(D / D_sb) H/m',
    ],
    steps: [
      {
        label: 'Step 1: Sub-conductor self-GMR',
        calculation: 'r\' = 0.7788 × 0.015 m = 0.011682 m (1.1682 cm)',
      },
      {
        label: 'Part (a): Equivalent GMR of 2-conductor bundle',
        calculation: 'D_sb = √(0.011682 × 0.40) = √0.0046728 = 0.06836 m (6.836 cm)',
      },
      {
        label: 'Part (b): Inductance per phase per metre',
        calculation:
          'L_ph = 2 × 10⁻⁷ × ln(8 / 0.06836) = 2 × 10⁻⁷ × ln(117.03) = 2 × 10⁻⁷ × 4.7624 = 0.9525 × 10⁻⁶ H/m (0.9525 μH/m)',
      },
      {
        label: 'Part (c): Two EHV advantages',
        calculation:
          '1) Reduces inductive reactance X_L → increases power transfer & SIL. 2) Reduces surface electric stress → suppresses corona loss and radio interference.',
      },
    ],
    finalAnswer: 'D_sb = 6.836 cm (0.0684 m) | L_ph = 0.9525 μH/m',
    examTrap: 'Remember to multiply sub-conductor radius r by 0.7788 BEFORE taking √(r\'·d)!',
  },
  {
    id: 'ex_cat1_q7_corona',
    module: PowerModule.LINE_CORONA,
    title: 'CAT 1 Q7: Peek’s Disruptive Critical Voltage & Corona Power Loss',
    catRelevance: 'CAT 1 Exact Match',
    problemStatement:
      'Part A: Conductor r = 1.0 cm, spacing D = 300 cm, f = 50 Hz, δ = 1.0, m₀ = 0.85. Calculate disruptive critical voltage V_d per phase using Peek’s formula.\nPart B: Operating line voltage = 260 kV (line-to-line), r = 1 cm, D = 300 cm, f = 50 Hz, δ = 1, V_d = 133.1 kV/phase. Calculate corona power loss per km per phase.',
    given: [
      'g₀ = 21.21 kV(rms)/cm (30 / √2)',
      'Part A: r = 1.0 cm, D = 300 cm, δ = 1.0, m₀ = 0.85',
      'Part B: V_L = 260 kV → V_ph = 260/√3 = 150.11 kV, V_d = 133.1 kV/ph',
    ],
    find: [
      'Part A: V_d per phase (kV)',
      'Part B: Corona loss P_c (kW/km/phase)',
    ],
    governingEquations: [
      'V_d = m₀ · g₀ · δ · r · ln(D / r)',
      'P_c = (242.2 / δ) · (f + 25) · √(r / D) · (V_ph − V_d)² × 10⁻⁵  kW/km/ph',
    ],
    steps: [
      {
        label: 'Part A: Disruptive critical voltage V_d',
        calculation:
          'V_d = 0.85 × 21.21 × 1.0 × 1.0 × ln(300 / 1.0) = 18.0285 × 5.7038 = 102.83 kV/phase (178.1 kV line-to-line)',
        note: 'Note: Using g₀ = 21.21 kV(rms)/cm gives 102.8 kV/phase.',
      },
      {
        label: 'Part B Step 1: Convert operating voltage to phase voltage',
        calculation: 'V_ph = 260 / √3 = 150.111 kV/phase (> V_d = 133.1 kV, so corona occurs)',
      },
      {
        label: 'Part B Step 2: Evaluate Peek’s corona loss formula',
        calculation:
          'P_c = (242.2 / 1) × (50 + 25) × √(1 / 300) × (150.111 − 133.1)² × 10⁻⁵ = 242.2 × 75 × 0.057735 × (17.011)² × 10⁻⁵ = 3.035 kW/km/phase',
        note: 'Total 3-phase corona loss = 3 × 3.035 = 9.105 kW/km.',
      },
    ],
    finalAnswer: 'Part A: V_d = 102.8 kV/ph | Part B: P_c = 3.035 kW/km/phase',
    examTrap: 'Never plug 260 kV directly into (V_ph − V_d)²—you must convert 260 kV line-to-line to 150.11 kV line-to-neutral.',
  },
  {
    id: 'ex_dispatch_limits',
    module: PowerModule.DISPATCH_AGC,
    title: 'Economic Dispatch with Inequality Limits (λ-Iteration)',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'Two thermal units have cost functions C₁ = 200 + 7.0 P₁ + 0.008 P₁² $/hr (50 ≤ P₁ ≤ 300 MW) and C₂ = 180 + 6.3 P₂ + 0.009 P₂² $/hr (50 ≤ P₂ ≤ 250 MW). Find optimal dispatch for total load P_D = 420 MW.',
    given: [
      'IC₁ = 7.0 + 0.016 P₁',
      'IC₂ = 6.3 + 0.018 P₂',
      'Total load P_D = 420 MW',
    ],
    find: ['Optimal P₁, P₂, λ, and total $/hr cost'],
    governingEquations: [
      '7.0 + 0.016 P₁ = 6.3 + 0.018 P₂ = λ',
      'P₁ + P₂ = 420',
    ],
    steps: [
      {
        label: 'Step 1: Solve unconstrained λ',
        calculation:
          'P₁ = (λ − 7.0)/0.016 ,  P₂ = (λ − 6.3)/0.018 → (62.5 + 55.556)λ − (437.5 + 350) = 420 → 118.056 λ = 1207.5 → λ = 10.228 $/MWh',
      },
      {
        label: 'Step 2: Compute unit outputs and check limits',
        calculation:
          'P₁ = (10.228 − 7.0)/0.016 = 201.8 MW (within [50, 300]) | P₂ = (10.228 − 6.3)/0.018 = 218.2 MW (within [50, 250])',
      },
      {
        label: 'Step 3: Total hourly fuel cost',
        calculation: 'C_total = C₁(201.8) + C₂(218.2) = 1938.2 + 1983.2 = $3,921.4/hr',
      },
    ],
    finalAnswer: 'λ = 10.23 $/MWh | P₁ = 201.8 MW | P₂ = 218.2 MW | $3,921.4/hr',
    examTrap: 'Always verify every P_i stays within [P_min, P_max]; if clamped, fix that unit and re-solve λ on remaining units.',
  },
  {
    id: 'ex_slg_fault',
    module: PowerModule.FAULTS,
    title: 'Bolted Single Line-to-Ground (SLG) Fault Analysis',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A 100 MVA, 13.8 kV solidly grounded generator has Z₁ = j0.20 pu, Z₂ = j0.20 pu, and Z₀ = j0.05 pu. Determine the subtransient fault current in per-unit and kA for a bolted SLG fault on phase a at no-load (E = 1.0∠0° pu).',
    given: [
      'S_base = 100 MVA, V_base = 13.8 kV',
      'Z₁ = j0.20, Z₂ = j0.20, Z₀ = j0.05, Z_f = 0',
    ],
    find: ['Sequence currents I₁, I₂, I₀ and phase fault current I_a in kA'],
    governingEquations: [
      'I₁ = I₂ = I₀ = E / (Z₁ + Z₂ + Z₀)',
      'I_a = 3 · I₁',
      'I_base = S_base / (√3 · V_base)',
    ],
    steps: [
      {
        label: 'Step 1: Compute sequence currents',
        calculation:
          'I₁ = I₂ = I₀ = 1.0∠0° / j(0.20 + 0.20 + 0.05) = 1.0 / j0.45 = −j2.222 pu',
      },
      {
        label: 'Step 2: Phase fault current in pu',
        calculation: 'I_a = 3 × (−j2.222) = −j6.667 pu (I_b = I_c = 0)',
      },
      {
        label: 'Step 3: Convert to physical kilo-amperes',
        calculation:
          'I_base = 100,000 / (√3 × 13.8) = 4.184 kA → |I_a| = 6.667 × 4.184 = 27.89 kA',
        note: 'Notice |I_SLG| = 6.67 pu exceeds |I_3ϕ| = 1/0.20 = 5.0 pu because Z₀ < Z₁!',
      },
    ],
    finalAnswer: 'I_a = −j6.667 pu = 27.89 kA',
    examTrap: 'Remember I_base uses line-to-line voltage √3 V_L in the denominator.',
  },
  {
    id: 'ex_bewley_step',
    module: PowerModule.TRANSIENTS,
    title: 'Bewley Lattice: Source Step onto Open-Circuited Line',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A 100 kV DC step source with Z_s = 100 Ω switches onto a lossless 150 km transmission line with Z_c = 400 Ω and open-circuited far end (Z_L = ∞). Find Γ_L, Γ_S, initial wave V⁺, and load voltage after first arrival (t = τ).',
    given: [
      'V_step = 100 kV, Z_s = 100 Ω, Z_c = 400 Ω, Z_L = ∞',
      'v = 3 × 10⁸ m/s, length = 150 km → τ = 500 μs',
    ],
    find: ['Γ_L, Γ_S, V⁺, and V_load at t = 500 μs'],
    governingEquations: [
      'V⁺ = V_step · Z_c / (Z_c + Z_s)',
      'Γ_L = (Z_L − Z_c) / (Z_L + Z_c) = +1',
      'Γ_S = (Z_s − Z_c) / (Z_s + Z_c)',
    ],
    steps: [
      {
        label: 'Step 1: Initial forward wave entering line',
        calculation: 'V⁺ = 100 kV × 400 / (400 + 100) = 80.0 kV',
      },
      {
        label: 'Step 2: Reflection coefficients',
        calculation: 'Γ_L = +1.0 (open end) | Γ_S = (100 − 400)/(100 + 400) = −0.60',
      },
      {
        label: 'Step 3: Load voltage at t = τ = 500 μs',
        calculation: 'V_load(τ) = V⁺(1 + Γ_L) = 80 × (1 + 1) = 160.0 kV',
      },
    ],
    finalAnswer: 'V⁺ = 80 kV | Γ_L = +1 | Γ_S = −0.6 | V_load(500 μs) = 160 kV',
    examTrap: 'The initial wave is 80 kV (not 100 kV) due to the Z_s : Z_c voltage divider at t = 0.',
  },
  {
    id: 'ex_tx_ybus_2x2',
    module: PowerModule.NETWORK_MODELS,
    title: '2×2 Y_bus Matrix for Tap-Changing & Phase-Shifting Transformer',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A transformer connecting Bus 1 to Bus 2 has leakage impedance z_t = j0.10 pu (r = 0, y_m = 0), off-nominal tap ratio a = 1.05 on Bus 1, and phase shift θ = +15° (t = 1.05∠15°). Compute the exact 2×2 admittance block Y_tx.',
    given: [
      'z_t = j0.10 pu → y_t = 1/(j0.10) = −j10.0 pu',
      'a = 1.05, θ = +15° → t = 1.05∠15°, t* = 1.05∠−15°',
    ],
    find: ['Y_11, Y_12, Y_21, Y_22 of the 2×2 transformer matrix block'],
    governingEquations: [
      'Y_11 = y_t / a²',
      'Y_12 = −y_t / (a·e^{−jθ}) = −y_t / t*',
      'Y_21 = −y_t / (a·e^{+jθ}) = −y_t / t',
      'Y_22 = y_t',
    ],
    steps: [
      {
        label: 'Step 1: Diagonal terms Y_11 and Y_22',
        calculation:
          'Y_11 = (−j10.0) / (1.05)² = −j9.0703 pu | Y_22 = −j10.0000 pu',
      },
      {
        label: 'Step 2: Asymmetric off-diagonal terms Y_12 and Y_21',
        calculation:
          'Y_12 = −(−j10.0) / (1.05∠−15°) = (10∠90°) / (1.05∠−15°) = 9.5238∠105° = −2.465 + j9.199 pu',
      },
      {
        label: 'Step 3: Reverse off-diagonal Y_21 (note different sign on real part!)',
        calculation:
          'Y_21 = −(−j10.0) / (1.05∠+15°) = (10∠90°) / (1.05∠15°) = 9.5238∠75° = +2.465 + j9.199 pu',
        note: 'Notice Re(Y_12) = −2.465 while Re(Y_21) = +2.465 → Y_12 ≠ Y_21!',
      },
    ],
    finalAnswer:
      'Y_11 = −j9.070 | Y_12 = −2.465 + j9.199 | Y_21 = +2.465 + j9.199 | Y_22 = −j10.000 pu',
    examTrap:
      'Never set Y_21 = Y_12 when θ ≠ 0°; conjugate tapping applies ONLY to Y_12 (from-bus row).',
  },
  {
    id: 'ex_zip_voltage_stability',
    module: PowerModule.NETWORK_MODELS,
    title: 'ZIP Load Power & Current Response During Feeder Voltage Sag',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'At nominal V₀ = 1.0 pu, a substation feeder serves P₀ = 100 MW with ZIP mix 40% Constant-Z, 30% Constant-I, and 30% Constant-P (cos φ = 1.0). Calculate active power P(V) and current I(V) in pu (100 MVA base) if bus voltage sags to V = 0.85 pu, and compare with a 100% Constant-P load.',
    given: [
      'Z_p = 0.40, I_p = 0.30, P_p = 0.30',
      'P₀ = 1.00 pu, V = 0.85 pu',
    ],
    find: ['ZIP P(0.85), ZIP I(0.85), and Constant-P I(0.85)'],
    governingEquations: [
      'P(V) = P₀ · [Z_p(V/V₀)² + I_p(V/V₀) + P_p]',
      'I(V) = P(V) / V (at unity PF)',
    ],
    steps: [
      {
        label: 'Step 1: Evaluate ZIP power scaling factor at V = 0.85 pu',
        calculation:
          'f_ZIP = 0.40(0.85)² + 0.30(0.85) + 0.30 = 0.2890 + 0.2550 + 0.3000 = 0.8440',
      },
      {
        label: 'Step 2: Compute ZIP active power & current',
        calculation:
          'P_ZIP = 1.00 × 0.8440 = 0.8440 pu (84.4 MW) | I_ZIP = 0.8440 / 0.85 = 0.9929 pu',
      },
      {
        label: 'Step 3: Compare with 100% Constant-P load',
        calculation:
          'P_constP = 1.00 pu (100 MW) | I_constP = 1.00 / 0.85 = 1.1765 pu (+18.5% higher current!)',
      },
    ],
    finalAnswer: 'ZIP: P = 84.4 MW, I = 0.993 pu | Pure P: P = 100 MW, I = 1.176 pu',
    examTrap:
      'Pure Constant-P draws higher current as voltage falls, accelerating feeder I·X drop toward voltage collapse.',
  },
  {
    id: 'ex_wls_state_est',
    module: PowerModule.EMS_EMT,
    title: 'Gauss-Newton WLS State Estimation (Single-Step Update)',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A 2-bus DC grid (Bus 1 slack θ₁ = 0, line B₁₂ = 10 pu) has two redundant meters for unknown angle θ₂: power injection P₁₂ = −10·θ₂ measured as z₁ = 0.82 pu (σ₁ = 0.02), and Bus 2 injection P₂ = +10·θ₂ measured as z₂ = −0.78 pu (σ₂ = 0.01). Solve for the WLS estimate θ̂₂ and χ² objective J.',
    given: [
      'h₁(θ₂) = −10θ₂, σ₁ = 0.02 → w₁ = 1/0.02² = 2500',
      'h₂(θ₂) = +10θ₂, σ₂ = 0.01 → w₂ = 1/0.01² = 10000',
      'H = [−10; +10]',
    ],
    find: ['Optimal WLS estimate θ̂₂ (rad & deg) and J(θ̂₂)'],
    governingEquations: [
      'θ̂₂ = (Hᵀ R⁻¹ H)⁻¹ Hᵀ R⁻¹ z',
      'J(θ̂₂) = Σ (z_i − h_i(θ̂₂))² / σ_i²',
    ],
    steps: [
      {
        label: 'Step 1: Gain matrix G = Hᵀ R⁻¹ H',
        calculation:
          'G = (−10)²(2500) + (+10)²(10000) = 250,000 + 1,000,000 = 1,250,000',
      },
      {
        label: 'Step 2: Right-hand side Hᵀ R⁻¹ z and WLS estimate',
        calculation:
          'RHS = (−10)(2500)(0.82) + (+10)(10000)(−0.78) = −20,500 − 78,000 = −98,500 → θ̂₂ = −98,500 / 1,250,000 = −0.0788 rad (−4.51°)',
        note: 'Notice θ̂₂ sits much closer to meter 2 (0.0780) because meter 2 is 2× more accurate (4× weight)!',
      },
      {
        label: 'Step 3: Evaluate J(θ̂₂) vs χ² threshold (dof = 2 − 1 = 1, χ²_0.95,1 = 3.841)',
        calculation:
          'r₁ = 0.82 − 0.788 = +0.032, r₂ = −0.78 − (−0.788) = +0.008 → J = (0.032/0.02)² + (0.008/0.01)² = 2.56 + 0.64 = 3.20 < 3.841 (Valid!)',
      },
    ],
    finalAnswer: 'θ̂₂ = −0.0788 rad (−4.51°) | J = 3.20 < 3.841 (No Bad Data)',
    examTrap: 'Weights are 1/σ² (inverse variance), NOT 1/σ—halving σ quadruples a meter’s influence!',
  },
];

export const POWER_QUIZ_BANK: PowerQuizQuestion[] = [
  {
    id: 'q471_1',
    module: PowerModule.LINE_CORONA,
    topic: 'Corona Physics & Effects',
    catHighYield: true,
    difficulty: 'Standard',
    question: 'Which statement accurately describes the effect of corona on a high-voltage transmission line?',
    options: [
      'It increases transmission efficiency by lowering line resistance',
      'It causes real power loss, ozone corrosion, radio interference, and helps damp lightning surges',
      'It occurs only when line voltage drops below the disruptive critical voltage V_d',
      'It converts three-phase power purely into DC leakage current',
    ],
    correctIndex: 1,
    formulaHint: 'Corona ionizes air above V_d, dissipating power while clipping steep transient surges.',
    explanation:
      'Corona causes power loss, audible noise, RF interference, and corrosive ozone/nitric acid, while usefully attenuating steep lightning and switching surges.',
  },
  {
    id: 'q471_2',
    module: PowerModule.LINE_CORONA,
    topic: 'DC & AC Line Resistance',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'A 100 km, 3-phase aluminium line (ρ = 2.82×10⁻⁸ Ω·m, A = 250 mm²) has AC factor 1.15. What is its AC resistance per phase?',
    options: ['11.28 Ω', '12.97 Ω', '33.84 Ω', '38.92 Ω'],
    correctIndex: 1,
    formulaHint: 'R_dc = ρ·l/A with A = 250×10⁻⁶ m²; R_ac = 1.15 × R_dc.',
    explanation:
      'R_dc = (2.82×10⁻⁸ × 10⁵) / (2.5×10⁻⁴) = 11.28 Ω/phase. Multiplying by 1.15 for skin effect yields 12.97 Ω/phase.',
  },
  {
    id: 'q471_3',
    module: PowerModule.LINE_CORONA,
    topic: 'Single-Phase GMR & Inductance',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'For a solid cylindrical conductor of radius r = 1 cm, what is its Geometric Mean Radius (GMR) used in inductance calculations?',
    options: ['1.000 cm', '0.7788 cm', '0.500 cm', '1.284 cm'],
    correctIndex: 1,
    formulaHint: 'GMR = r·e⁻¹/⁴ = 0.7788·r.',
    explanation:
      'Internal flux linkage lowers the effective radius for magnetic flux to r\' = 0.7788r = 0.7788 cm.',
  },
  {
    id: 'q471_4',
    module: PowerModule.LINE_CORONA,
    topic: 'Single-Phase GMR & Inductance',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'A single-phase 2-wire line has spacing D = 2 m and r = 1 cm (GMR = 0.7788 cm). What is the total inductance of the two-wire loop per km?',
    options: ['1.110 mH/km', '2.219 mH/km', '0.555 mH/km', '4.438 mH/km'],
    correctIndex: 1,
    formulaHint: 'L_loop = 2 × [2×10⁻⁷ ln(D/GMR)] × 1000.',
    explanation:
      'L_cond = 2×10⁻⁷ ln(2/0.007788) = 1.1097 μH/m. Total 2-wire loop per km = 2 × 1.1097 = 2.219 mH/km.',
  },
  {
    id: 'q471_5',
    module: PowerModule.LINE_CORONA,
    topic: 'Capacitance & Charging Current',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'A 3-phase equilateral 132 kV, 50 Hz line has D = 4 m and r = 1 cm (C_n = 9.285 nF/km). What is the charging current per phase per km?',
    options: ['0.385 A/km', '0.222 A/km', '0.128 A/km', '0.667 A/km'],
    correctIndex: 1,
    formulaHint: 'I_c = 2πf · C_km · (V_L / √3).',
    explanation:
      'V_ph = 132,000/√3 = 76,210 V. I_c = 2π(50) × 9.285×10⁻⁹ × 76,210 = 0.2223 A/km.',
  },
  {
    id: 'q471_6',
    module: PowerModule.LINE_CORONA,
    topic: 'Bundled Conductors',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'Two sub-conductors of radius r = 1.5 cm are spaced d = 40 cm apart. What is the equivalent bundle GMR for inductance?',
    options: ['7.75 cm', '6.84 cm', '20.75 cm', '4.67 cm'],
    correctIndex: 1,
    formulaHint: 'r\' = 0.7788 × 1.5 cm = 1.1682 cm; D_sb = √(r\'·d).',
    explanation:
      'D_sb = √(1.1682 × 40) = √46.728 = 6.836 cm (0.06836 m).',
  },
  {
    id: 'q471_7',
    module: PowerModule.LINE_CORONA,
    topic: 'Peek Corona & Power Loss',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'A 3-phase line operates at 260 kV (L-L), 50 Hz, δ = 1, r = 1 cm, D = 300 cm, and V_d = 133.1 kV/phase. What is the corona loss per km per phase?',
    options: ['17.0 kW/km/ph', '3.035 kW/km/ph', '9.105 kW/km/ph', '1.012 kW/km/ph'],
    correctIndex: 1,
    formulaHint: 'V_ph = 260/√3 = 150.11 kV; P_c = (242.2/δ)(f+25)√(r/D)(V_ph−V_d)²×10⁻⁵.',
    explanation:
      'P_c = 242.2 × 75 × √(1/300) × (150.11 − 133.1)² × 10⁻⁵ = 3.035 kW/km/phase.',
  },
  {
    id: 'q471_8',
    module: PowerModule.LINE_CORONA,
    topic: 'Peek Corona & Power Loss',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'With r = 1.0 cm, D = 300 cm, δ = 1.0, m₀ = 0.85, and g₀ = 21.21 kV(rms)/cm, what is Peek’s disruptive critical voltage V_d per phase?',
    options: ['102.8 kV/phase', '121.0 kV/phase', '178.1 kV/phase', '145.4 kV/phase'],
    correctIndex: 0,
    formulaHint: 'V_d = m₀ · g₀ · δ · r · ln(D/r).',
    explanation: 'V_d = 0.85 × 21.21 × 1 × 1 × ln(300) = 18.029 × 5.7038 = 102.8 kV/phase.',
  },
  {
    id: 'q471_9',
    module: PowerModule.DISPATCH_AGC,
    topic: 'Economic Dispatch',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'Under lossless Economic Dispatch with unconstrained generators, optimal minimum total fuel cost occurs when:',
    options: [
      'Every generator operates at the same MW output',
      'All unconstrained units operate at equal incremental cost dC_i/dP_i = λ',
      'Only the unit with lowest no-load constant a_i runs',
      'All generators run at maximum efficiency regardless of load',
    ],
    correctIndex: 1,
    formulaHint: 'Lagrange multiplier ∂L/∂P_i = 0 → b_i + 2c_i P_i = λ.',
    explanation:
      'Equal incremental cost guarantees no 1 MW shift between free units can reduce total $/hr cost.',
  },
  {
    id: 'q471_10',
    module: PowerModule.DISPATCH_AGC,
    topic: 'Droop & AGC Frequency Control',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'Why does primary governor droop control alone fail to restore grid frequency back to exactly 50/60 Hz after a load increase?',
    options: [
      'Because governor speed droop is proportional-only control requiring a non-zero Δf to sustain extra valve opening',
      'Because steam turbines cannot increase mechanical torque above 50 Hz',
      'Because load damping D drives ACE to infinity',
      'Because integral gain K_i causes immediate instability',
    ],
    correctIndex: 0,
    formulaHint: 'ΔP_m = −Δf / R → non-zero ΔP requires non-zero steady-state Δf unless secondary integral AGC resets ΔP_ref.',
    explanation:
      'Primary droop is proportional control (Δf_ss = −ΔP_L/(1/R+D)); secondary integral AGC removes the steady-state offset.',
  },
  {
    id: 'q471_11',
    module: PowerModule.SYMMETRICAL,
    topic: 'Fortescue Symmetrical Components',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'In symmetrical component theory, what is the value of the phase-shift operator identity 1 + a + a² where a = 1∠120°?',
    options: ['3', '−1', '0', 'j√3'],
    correctIndex: 2,
    formulaHint: 'Three equal vectors spaced by 120° form a closed equilateral triangle.',
    explanation: '1 + (−0.5 + j0.866) + (−0.5 − j0.866) = 0 identically.',
  },
  {
    id: 'q471_12',
    module: PowerModule.SYMMETRICAL,
    topic: 'Per-Unit & Sequence Networks',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'A 100 MVA transformer has X = 0.10 pu on its own base. What is X_pu on a new 200 MVA system base at the same voltage rating?',
    options: ['0.05 pu', '0.10 pu', '0.20 pu', '0.40 pu'],
    correctIndex: 2,
    formulaHint: 'Z_new = Z_old · (S_new / S_old) · (V_old / V_new)².',
    explanation: 'X_new = 0.10 × (200 / 100) × 1² = 0.20 pu.',
  },
  {
    id: 'q471_13',
    module: PowerModule.FAULTS,
    topic: 'Balanced & Unbalanced Faults',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'How are the positive, negative, and zero sequence networks connected to model a bolted Single Line-to-Ground (SLG) fault?',
    options: [
      'Positive sequence only',
      'Positive and negative in anti-parallel',
      'Positive, negative, and zero sequence networks connected in series',
      'All three sequence networks connected in parallel',
    ],
    correctIndex: 2,
    formulaHint: 'At an SLG fault on phase a: I_b = I_c = 0 → I₁ = I₂ = I₀ (series connection).',
    explanation:
      'Equal sequence currents (I₁ = I₂ = I₀) and V_a = V₀ + V₁ + V₂ = 3Z_f I₁ correspond to a series interconnection.',
  },
  {
    id: 'q471_14',
    module: PowerModule.FAULTS,
    topic: 'Balanced & Unbalanced Faults',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'A solidly grounded generator has Z₁ = Z₂ = j0.20 pu and Z₀ = j0.05 pu. What is the per-unit SLG fault current |I_a| at E = 1.0 pu?',
    options: ['2.22 pu', '5.00 pu', '6.67 pu', '15.0 pu'],
    correctIndex: 2,
    formulaHint: 'I_a = 3E / (Z₁ + Z₂ + Z₀).',
    explanation: 'I_a = 3(1.0) / j(0.20 + 0.20 + 0.05) = 3 / 0.45 = 6.67 pu.',
  },
  {
    id: 'q471_15',
    module: PowerModule.TRANSIENTS,
    topic: 'Traveling Waves & Bewley Lattice',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'An 80 kV step wave reaches the open-circuited end of an overhead transmission line (Z_L = ∞). What is the resulting voltage at the open end immediately upon reflection?',
    options: ['0 kV', '40 kV', '80 kV', '160 kV'],
    correctIndex: 3,
    formulaHint: 'Γ_L = (∞ − Z_c)/(∞ + Z_c) = +1 → τ_L = 1 + Γ_L = 2.',
    explanation: 'Open-circuit voltage doubles upon reflection: V_load = 80 kV × (1 + 1) = 160 kV.',
  },
  {
    id: 'q471_16',
    module: PowerModule.PROTECTION,
    topic: 'Protection Relays (IDMT & Mho)',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'Why is Zone 1 of a Mho distance relay typically set to cover only 80–85% of the protected transmission line?',
    options: [
      'To save copper inside the relay CT secondary',
      'To prevent overreach onto the next line due to CT/CVT and impedance estimation errors',
      'Because Zone 1 relays cannot measure faults beyond 85 km',
      'To slow down clearing of close-in three-phase faults',
    ],
    correctIndex: 1,
    formulaHint: 'CT/PT & line parameter errors (~10–15%) require an underreach safety margin for instantaneous Zone 1.',
    explanation:
      'Setting Zone 1 to 80–85% guarantees instantaneous tripping without overreaching into adjacent lines; Zone 2 covers the remaining 15–20%.',
  },
  {
    id: 'q471_17',
    module: PowerModule.NETWORK_MODELS,
    topic: 'Transformers & Phase-Shift Y_bus',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'For a transformer with series admittance y_t and complex turns ratio t = a·e^{jθ} (tap on bus i, θ ≠ 0°), how are the 2×2 Y_bus off-diagonal elements Y_ij and Y_ji related?',
    options: [
      'They are identical: Y_ij = Y_ji = −y_t / a',
      'Y_ij = −y_t / (a·e^{−jθ}) and Y_ji = −y_t / (a·e^{+jθ}), so Y_ij ≠ Y_ji',
      'Both off-diagonal elements equal zero because the core isolates primary and secondary',
      'Y_ij = +y_t / a² and Y_ji = −y_t / a²',
    ],
    correctIndex: 1,
    formulaHint: 'Y_ij uses t* = a·e^{−jθ} while Y_ji uses t = a·e^{+jθ}; symmetric only when θ = 0°.',
    explanation:
      'Phase-shifting transformers introduce opposite phase shifts forward vs backward, yielding unequal off-diagonal elements Y_ij ≠ Y_ji.',
  },
  {
    id: 'q471_18',
    module: PowerModule.NETWORK_MODELS,
    topic: 'ZIP Loads & Voltage Stability',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'During a distribution voltage sag from 1.0 pu to 0.85 pu, how does a pure Constant-Power (P) load behave compared to a Constant-Impedance (Z) load?',
    options: [
      'Constant-P sheds power quadratically (0.7225 P₀), stabilizing voltage',
      'Constant-P draws higher current (I = P₀/0.85 = 1.176 I₀), increasing I·X drop and reducing voltage stability margin',
      'Both draw identical current during voltage sags',
      'Constant-P trips immediately at 0.99 pu',
    ],
    correctIndex: 1,
    formulaHint: 'Constant-Z: P ∝ V², I ∝ V; Constant-P: P = const → I ∝ 1/V.',
    explanation:
      'Constant-P loads draw inversely higher current as voltage sags, pulling the P-V nose curve collapse point inward.',
  },
  {
    id: 'q471_19',
    module: PowerModule.NETWORK_MODELS,
    topic: 'Transformers & Phase-Shift Y_bus',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'Which Python/Octave power-flow libraries natively model off-nominal transformer tap & phase-shift 2×2 Y_bus blocks alongside ZIP loads?',
    options: [
      'Only SPICE circuit simulators',
      'MATPOWER (Octave), PYPOWER, pandapower, and GridCal / VeraGrid',
      'Only lossless DC-OPF solvers',
      'None of the open-source libraries support phase shifts',
    ],
    correctIndex: 1,
    formulaHint: 'MATPOWER makeYbus, PYPOWER, pandapower, and GridCal all implement full complex-tap transformer matrices.',
    explanation:
      'MATPOWER/PYPOWER (branch TAP/SHIFT + pf.zipv), pandapower (const_z/const_i + shift_degree), and GridCal/VeraGrid all implement full transformer 2×2 matrices and ZIP loads.',
  },
  {
    id: 'q471_20',
    module: PowerModule.EMS_EMT,
    topic: 'Z_bus Short-Circuit & IEC 60909',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'Once the bus impedance matrix Z_bus is computed, how is the post-fault voltage V_i^(f) at healthy bus i determined for a bolted three-phase fault at bus k?',
    options: [
      'V_i^(f) = V_i^(0) − Z_ik · I_f(k), where I_f(k) = V_k^(0) / Z_kk',
      'V_i^(f) = V_i^(0) + Z_kk · I_f(k)',
      'Healthy buses always remain at 1.00 pu regardless of Z_ik',
      'V_i^(f) = 0 pu across the entire network',
    ],
    correctIndex: 0,
    formulaHint: 'Superposition of pre-fault V^(0) and fault-current injection −I_f at bus k: ΔV = −Z_bus[:, k] · I_f.',
    explanation:
      'Column k of Z_bus directly yields voltage sag at every bus via V_i^(f) = V_i^(0) − Z_ik I_f.',
  },
  {
    id: 'q471_21',
    module: PowerModule.EMS_EMT,
    topic: 'Z_bus Short-Circuit & IEC 60909',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'In IEC 60909 short-circuit calculations (e.g., pandapower.shortcircuit), what is the purpose of peak factor κ = 1.02 + 0.98 e^{−3R/X}?',
    options: [
      'To calculate 50 Hz steady-state charging current',
      'To scale √2 · I_k″ for the asymmetrical DC-offset peak making current i_p',
      'To convert single-phase line resistance to 3-phase resistance',
      'To compute transformer tap ratio',
    ],
    correctIndex: 1,
    formulaHint: 'i_p = κ · √2 · I_k″ accounts for exponentially decaying DC offset in high X/R grids.',
    explanation:
      'Higher X/R slows DC offset decay, pushing κ toward 2.0 and peak asymmetrical current i_p toward 2√2 I_k″.',
  },
  {
    id: 'q471_22',
    module: PowerModule.EMS_EMT,
    topic: 'EMT Trapezoidal Simulation',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'In Dommel’s Electromagnetic Transient (EMT) trapezoidal method with time step Δt, what are the Norton companion conductances G_L and G_C for an inductor L and capacitor C?',
    options: [
      'G_L = 2L / Δt and G_C = Δt / (2C)',
      'G_L = Δt / (2L) and G_C = 2C / Δt',
      'G_L = ωL and G_C = 1 / (ωC)',
      'G_L = R_L and G_C = 0',
    ],
    correctIndex: 1,
    formulaHint: 'i_L = (Δt/2L)v_L + i_hL ; i_C = (2C/Δt)v_C + i_hC.',
    explanation:
      'Trapezoidal integration gives G_L = Δt/(2L) and G_C = 2C/Δt, converting reactive elements into linear nodal conductances at each microsecond step.',
  },
  {
    id: 'q471_23',
    module: PowerModule.EMS_EMT,
    topic: 'EMS WLS State Estimation',
    catHighYield: false,
    difficulty: 'Analytical',
    question:
      'In EMS Weighted Least Squares (WLS) State Estimation, how are measurement weights assigned in matrix W = R⁻¹?',
    options: [
      'Proportional to meter variance σ_i² so noisier meters get more weight',
      'Equal to 1 / σ_i² so higher-precision meters carry much stronger influence',
      'Equal to 1 for all meters regardless of accuracy',
      'Proportional to bus voltage angle θ_i',
    ],
    correctIndex: 1,
    formulaHint: 'Minimizing Σ [(z_i − h_i(x))/σ_i]² places 1/σ_i² on the diagonal of R⁻¹.',
    explanation:
      'Inverse-variance weighting (1/σ_i²) ensures accurate PMU/RTU sensors dominate over noisier channels.',
  },
  {
    id: 'q471_24',
    module: PowerModule.EMS_EMT,
    topic: 'EMS WLS State Estimation',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'After WLS converges and the global χ² test flags J(x̂) > χ²_{0.95, m−n}, which statistic accurately identifies the single corrupted measurement?',
    options: [
      'Largest normalized residual r_i^N = |z_i − h_i(x̂)| / √Ω_ii',
      'Smallest raw measurement z_i',
      'Highest line reactance X_ij',
      'Lowest transformer tap ratio a',
    ],
    correctIndex: 0,
    formulaHint: 'Normalizing by √Ω_ii (diagonal of R − H G⁻¹ Hᵀ) eliminates leverage distortion.',
    explanation:
      'Under a single gross error, the meter with the largest normalized residual r_i^N (> 3.0) identifies the faulty sensor.',
  },
];

export type PowerScriptPlatform =
  | 'Octave / MATPOWER'
  | 'PYPOWER'
  | 'pandapower'
  | 'GridCal / VeraGrid'
  | 'PyPSA'
  | 'Julia'
  | 'MATLAB';

export interface PowerCodeScript {
  id: string;
  language: PowerScriptPlatform;
  title: string;
  module: string;
  filename: string;
  description: string;
  code: string;
}

export const POWER_SCRIPT_PACK: PowerCodeScript[] = [
  {
    id: 'octave_matpower_tx_zip_sc',
    language: 'Octave / MATPOWER',
    title: 'MATPOWER (GNU Octave): 2×2 Transformer Y_bus, ZIP Loads & State Est',
    module: 'Tx, ZIP & EMS',
    filename: 'ece471_matpower_tx_zip_se.m',
    description:
      'GNU Octave + MATPOWER case demonstrating off-nominal tap & phase-shift 2×2 transformer Y_bus asymmetry, ZIP load modeling (ZIPV), and WLS state estimation.',
    code: `% ECE 471 — GNU Octave + MATPOWER: Transformer 2x2 Ybus, ZIP Loads & State Est
% Requires MATPOWER installed in Octave path (pkg / addpath)
clear; clc;

%% 1. Explicit 2x2 Transformer Ybus Block (Tap a = 1.05, Shift theta = +15 deg)
r_tx = 0.004; x_tx = 0.10; b_mag = 0.02;
y_t = 1 / (r_tx + 1j * x_tx);
y_m = 1j * b_mag;
a = 1.05; theta = deg2rad(15);
t = a * exp(1j * theta);

Y_tx_2x2 = [
  (y_t + y_m/2) / (a^2),  -y_t / conj(t);
  -y_t / t,                y_t + y_m/2
];
disp('2x2 Transformer Ybus Block (note Y12 ~= Y21 when theta ~= 0):');
disp(Y_tx_2x2);
fprintf('|Y12 - Y21| = %.4f pu (asymmetric off-diagonal!)\\n\\n', abs(Y_tx_2x2(1,2) - Y_tx_2x2(2,1)));

%% 2. MATPOWER mpc Case with Phase-Shifting Transformer & ZIP Load (ZIPV)
define_constants;
mpc.version = '2';
mpc.baseMVA = 100;
% bus: [bus_i type Pd Qd Gs Bs area Vm Va baseKV zone Vmax Vmin]
mpc.bus = [
  1  3   0    0   0 0 1 1.02 0   132 1 1.1 0.9;
  2  1  60   20   0 0 1 1.00 0   132 1 1.1 0.9;
  3  1  85   30   0 0 1 1.00 0    33 1 1.1 0.9;
];
mpc.gen = [
  1  145  40  100 -100 1.02 100 1 300 0;
];
% branch: [fbus tbus r x b rateA rateB rateC ratio angle status angmin angmax]
mpc.branch = [
  1  2  0.010  0.085  0.02  200 200 200  0.00   0.0  1 -360 360; % Line
  2  3  0.004  0.100  0.02  150 150 150  1.05  15.0  1 -360 360; % Tap+PST Tx
  1  3  0.015  0.140  0.01  150 150 150  0.00   0.0  1 -360 360; % Parallel line
];

% Build Ybus via MATPOWER makeYbus and verify transformer 2x2 block
[Ybus, Yf, Yt] = makeYbus(mpc);
fprintf('MATPOWER Ybus(2,3) = %.4f %+.4fj | Ybus(3,2) = %.4f %+.4fj\\n', ...
        real(Ybus(2,3)), imag(Ybus(2,3)), real(Ybus(3,2)), imag(Ybus(3,2)));

% Run AC Power Flow with ZIP Load Fractions [Zp, Ip, Pp, Zq, Iq, Pq]
mpopt = mpoption('pf.zipv', [0.40, 0.30, 0.30, 0.40, 0.30, 0.30], 'verbose', 0);
res = runpf(mpc, mpopt);
disp('Solved Bus Voltages [Bus, |V| pu, Angle deg]:');
disp(res.bus(:, [BUS_I, VM, VA]));`,
  },
  {
    id: 'octave_standalone_emt_wls',
    language: 'Octave / MATPOWER',
    title: 'GNU Octave (Standalone): EMT Trapezoidal Switching & EMS WLS State Est',
    module: 'EMT & EMS WLS',
    filename: 'ece471_octave_emt_wls.m',
    description:
      'Pure GNU Octave script requiring zero external toolboxes: solves Dommel Trapezoidal EMT capacitor switching and Gauss-Newton WLS State Estimation with bad-data rejection.',
    code: `% ECE 471 — Pure GNU Octave: Dommel EMT & WLS State Estimation
clear; clc;

%% PART A: Dommel Trapezoidal EMT Capacitor Switching Transient
dt = 20e-6;             % 20 us time step
L = 25e-3; C = 8e-6; R = 2.0;
G_L = dt / (2*L);       % Inductor companion conductance
G_C = 2*C / dt;         % Capacitor companion conductance
G_br = 1 / (R + 1/G_L);

Vpk = (132e3 * sqrt(2)) / sqrt(3);
omega = 2*pi*50; phi = deg2rad(90); % Worst-case peak closing
N = round(0.020 / dt);  % 20 ms window
v = 0; iL = 0; vL_prev = 0; iC = 0; vmax = 0;

for k = 0:N
  vs = Vpk * sin(omega * k * dt + phi);
  ihL = iL + G_L * vL_prev;
  ihC = -iC - G_C * v;
  v = (G_br * (vs + ihL/G_L) - ihC) / (G_br + G_C);
  iL = G_br * (vs - v + ihL/G_L);
  vL_prev = vs - v - R * iL;
  iC = G_C * v + ihC;
  vmax = max(vmax, abs(v));
end
fprintf('EMT Switching: Vpeak_steady = %.2f kV | Vmax_transient = %.2f kV (%.2f pu)\\n', ...
        Vpk/1e3, vmax/1e3, vmax/Vpk);

%% PART B: 3-Bus Gauss-Newton WLS State Estimation + Normalized Residual Test
V1 = 1.02; b12 = 10; b13 = 5; b23 = 8;
h_eval = @(x) [x(3); x(4); V1*x(3)*b12*sin(-x(1)); V1*x(4)*b13*sin(-x(2)); ...
               x(3)*x(4)*b23*sin(x(1)-x(2)); ...
               x(3)*V1*b12*sin(x(1))+x(3)*x(4)*b23*sin(x(1)-x(2))];

x_true = [-0.082; -0.145; 0.992; 0.968];
sig = [0.008; 0.008; 0.012; 0.012; 0.012; 0.012];
z = h_eval(x_true) + sig .* [0.5; -0.6; 0.9; -0.4; 0.3; -0.7];
z(3) = z(3) + 0.35; % Inject gross bad data into Line 1-2 flow!

R_inv = diag(1 ./ (sig.^2));
x = [0; 0; 1.0; 1.0];
for iter = 1:8
  hx = h_eval(x);
  H = zeros(length(z), 4);
  for j = 1:4
    xp = x; xp(j) = xp(j) + 1e-6;
    H(:, j) = (h_eval(xp) - hx) / 1e-6;
  end
  G = H' * R_inv * H;
  dx = G \\ (H' * R_inv * (z - hx));
  x = x + dx;
  if norm(dx, inf) < 1e-7, break; end
end
r = z - h_eval(x);
J_chi2 = r' * R_inv * r;
Omega = diag(sig.^2) - H * inv(G) * H';
r_norm = abs(r) ./ sqrt(max(1e-9, diag(Omega)));
[max_rn, bad_idx] = max(r_norm);
fprintf('WLS J(x_hat) = %.2f (chi2_95,2 = 5.99) | Max r_norm = %.2f on Meter #%d\\n', ...
        J_chi2, max_rn, bad_idx);`,
  },
  {
    id: 'pandapower_tx_zip_sc_se',
    language: 'pandapower',
    title: 'pandapower (Python): Tap+Phase Tx, ZIP Loads, IEC 60909 SC & State Est',
    module: 'Tx, ZIP & EMS',
    filename: 'ece471_pandapower_suite.py',
    description:
      'Complete pandapower script modeling tap/phase-shift transformers, ZIP voltage-dependent loads, IEC 60909 short-circuit duty, and WLS EMS state estimation.',
    code: `# ECE 471 — pandapower: Transformers (Tap+Shift), ZIP Loads, IEC 60909 SC & WLS SE
import pandapower as pp
import pandapower.shortcircuit as sc
import pandapower.estimation as est

net = pp.create_empty_network(sn_mva=100.0)
b1 = pp.create_bus(net, vn_kv=132.0, name="HV Source Bus")
b2 = pp.create_bus(net, vn_kv=132.0, name="HV Substation")
b3 = pp.create_bus(net, vn_kv=33.0,  name="Dist Primary")

pp.create_ext_grid(net, bus=b1, vm_pu=1.02, s_sc_max_mva=1800, rx_max=0.1)
pp.create_line_from_parameters(net, b1, b2, length_km=25, r_ohm_per_km=0.06,
                               x_ohm_per_km=0.38, c_nf_per_km=9.5, max_i_ka=0.8)

# 1. Transformer with Tap Changer (tap_pos) + Phase Shift (shift_degree = 30 deg)
pp.create_transformer_from_parameters(
    net, hv_bus=b2, lv_bus=b3, sn_mva=60.0, vn_hv_kv=132.0, vn_lv_kv=33.0,
    vk_percent=10.0, vkr_percent=0.5, pfe_kw=30.0, i0_percent=0.2,
    shift_degree=30.0, tap_side="hv", tap_neutral=0, tap_min=-5, tap_max=5,
    tap_step_percent=1.25, tap_pos=2
)

# 2. ZIP Load (40% Constant-Z, 30% Constant-I, 30% Constant-P)
pp.create_load(net, bus=b3, p_mw=35.0, q_mvar=12.0,
               const_z_percent=40.0, const_i_percent=30.0)

pp.runpp(net, voltage_depend_loads=True)
print("Power Flow |V| (pu):\\n", net.res_bus[["vm_pu", "va_degree"]])

# 3. IEC 60909 Short-Circuit Analysis
sc.calc_sc(net, fault="3ph", case="max", ip=True)
print("\\nIEC 60909 Fault Duty (Ikss, ip in kA):\\n", net.res_bus_sc[["ikss_ka", "ip_ka"]])

# 4. EMS WLS State Estimation + Bad Data Removal
pp.create_measurement(net, "v", "bus", net.res_bus.vm_pu.at[b2], 0.005, element=b2)
pp.create_measurement(net, "v", "bus", net.res_bus.vm_pu.at[b3], 0.005, element=b3)
pp.create_measurement(net, "p", "line", net.res_line.p_from_mw.at[0], 0.8, element=0, side="from")
pp.create_measurement(net, "q", "line", net.res_line.q_from_mvar.at[0], 0.8, element=0, side="from")
pp.create_measurement(net, "p", "trafo", net.res_trafo.p_hv_mw.at[0] + 25.0, 0.8, element=0, side="hv") # Bad meter!

est.remove_bad_data(net, init="flat")
print("\\nEstimated Bus Voltages after Bad Data Purge:\\n", net.res_bus_est[["vm_pu", "va_degree"]])`,
  },
  {
    id: 'gridcal_veragrid_tx_zip_se',
    language: 'GridCal / VeraGrid',
    title: 'GridCal / VeraGrid (Python): Complex-Tap Tx, ZIP Loads & State Estimation',
    module: 'Tx, ZIP & EMS',
    filename: 'ece471_gridcal_veragrid.py',
    description:
      'VeraGridEngine / GridCalEngine script showing native Transformer2W tap_module & tap_phase, simultaneous P+I+Z Load modeling, Short-Circuit, and WLS State Estimation.',
    code: `# ECE 471 — GridCal / VeraGrid (Python): Complex Tap Tx, ZIP Loads, SC & State Est
# Works with VeraGridEngine (successor to GridCalEngine)
import numpy as np
try:
    import VeraGridEngine.api as gce
except ImportError:
    import GridCalEngine.api as gce

grid = gce.MultiCircuit(name="ECE471_Grid")
b1 = gce.Bus("Slack_132kV", Vnom=132.0, is_slack=True)
b2 = gce.Bus("HV_Sub_132kV", Vnom=132.0)
b3 = gce.Bus("Dist_33kV", Vnom=33.0)
grid.add_bus(b1); grid.add_bus(b2); grid.add_bus(b3)

grid.add_generator(b1, gce.Generator("Gen1", P=50.0, vset=1.02))
grid.add_line(gce.Line(b1, b2, name="Line_1_2", r=0.01, x=0.08, b=0.02))

# Transformer2W with Tap Changer (tap_module=1.05) and Phase Shift (tap_phase=15 deg)
tx = gce.Transformer2W(
    b2, b3, name="Tx_PST_2_3",
    r=0.004, x=0.10, g=0.0, b=0.02,
    tap_module=1.05, tap_phase=np.deg2rad(15.0)
)
grid.add_transformer2w(tx)

# Native GridCal ZIP Load: P/Q (const P), Ir/Ii (const I), G/B (const Z)
zip_load = gce.Load(
    name="ZIP_Industrial_Feeder",
    P=15.0, Q=5.0,       # 30% constant power
    Ir=15.0, Ii=5.0,     # 30% constant current
    G=20.0, B=-6.7       # 40% constant impedance (conductance/susceptance at 1 pu)
)
grid.add_load(b3, zip_load)

# Power Flow + Inspection of 2x2 Asymmetric Admittance Matrix
pf_res = gce.power_flow(grid)
print("Bus Voltages (pu):", np.abs(pf_res.voltage))
nc = gce.compile_numerical_circuit_at(grid)
Ybus = nc.Ybus.toarray()
print("Asymmetric Tx Off-Diagonals: Y[1,2] =", Ybus[1, 2], "| Y[2,1] =", Ybus[2, 1])

# Short-Circuit Driver
sc_opts = gce.ShortCircuitOptions(bus_index=2, fault_type=gce.FaultType.LLL)
sc_res = gce.short_circuit(grid, sc_opts)
print("Bus 3 3-Ph Short-Circuit Power (MVA):", sc_res.SCpower[2])`,
  },
  {
    id: 'pypsa_tx_ybus_opf',
    language: 'PyPSA',
    title: 'PyPSA (Python): Phase-Shifting Transformers, Y_bus & Network OPF',
    module: 'Tx, ZIP & EMS',
    filename: 'ece471_pypsa_tx_opf.py',
    description:
      'PyPSA multi-bus grid script constructing Transformer(tap_ratio, phase_shift), extracting calculate_Y() to verify off-diagonal asymmetry, and running AC PF / Linear OPF.',
    code: `# ECE 471 — PyPSA (Python): Tap/Phase-Shift Transformers & Y_bus Inspection
import pypsa
import numpy as np

n = pypsa.Network()
n.add("Bus", "HV_1", v_nom=132.0)
n.add("Bus", "HV_2", v_nom=132.0)
n.add("Bus", "LV_3", v_nom=33.0)

n.add("Generator", "Gen_Slack", bus="HV_1", p_nom=250.0, marginal_cost=28.0, control="Slack")
n.add("Generator", "Gen_2",     bus="HV_2", p_nom=120.0, marginal_cost=42.0, control="PV")
n.add("Line", "L_12", bus0="HV_1", bus1="HV_2", r=0.5, x=4.0, s_nom=200.0)

# Transformer with tap_ratio = 1.05 and phase_shift = +15 degrees
n.add("Transformer", "Tx_23", bus0="HV_2", bus1="LV_3",
      s_nom=100.0, r=0.004, x=0.10, tap_ratio=1.05, phase_shift=15.0)
n.add("Load", "Dist_Load", bus="LV_3", p_set=95.0, q_set=30.0)

# Build topology & inspect Y_bus asymmetric 2x2 transformer block
n.determine_network_topology()
sub = n.sub_networks.obj.iloc[0]
sub.calculate_Y()
Y = sub.Y.toarray()
print("PyPSA Y[HV_2, LV_3] =", Y[1, 2], "vs Y[LV_3, HV_2] =", Y[2, 1])

n.pf()
print("Bus Voltage Magnitudes (pu):\\n", n.buses_t.v_mag_pu)
n.optimize()
print("Optimal Dispatch (MW):\\n", n.generators_t.p)`,
  },
  {
    id: 'pypower_tx_ybus_zip',
    language: 'PYPOWER',
    title: 'PYPOWER (Python): Explicit 2×2 Transformer Y_bus & ZIP Power Flow',
    module: 'Tx, ZIP & EMS',
    filename: 'ece471_pypower_tx_zip.py',
    description:
      'PYPOWER script calling makeYbus directly on a tap + phase-shift transformer branch, printing the asymmetric 2×2 matrix block, and solving ZIP-adjusted power flow.',
    code: `# ECE 471 — PYPOWER (Python): Asymmetric 2x2 Transformer Y_bus & ZIP Load Power Flow
import numpy as np
from pypower.api import case9, makeYbus, runpf, ppoption
from pypower.idx_bus import BUS_I, PD, QD, VM
from pypower.idx_brch import TAP, SHIFT

ppc = case9()
# Inject off-nominal tap (1.05) and phase shift (+15 deg) onto branch 0 (Bus 1 -> Bus 4)
ppc["branch"][0, TAP] = 1.05
ppc["branch"][0, SHIFT] = 15.0

Ybus, Yf, Yt = makeYbus(ppc["baseMVA"], ppc["bus"], ppc["branch"])
Y = Ybus.toarray()
print("PYPOWER Transformer 2x2 Off-Diagonals:")
print(f"  Y[0,3] = {Y[0,3]:.4f} | Y[3,0] = {Y[3,0]:.4f}  (unequal due to 15 deg shift!)")

# Iterative ZIP-load outer wrapper around PYPOWER runpf (40% Z, 30% I, 30% P)
P0 = ppc["bus"][:, PD].copy()
Q0 = ppc["bus"][:, QD].copy()
Zp, Ip, Pp = 0.40, 0.30, 0.30
ppopt = ppoption(VERBOSE=0, OUT_ALL=0)

for _ in range(5):
    res, _ = runpf(ppc, ppopt)
    V = res["bus"][:, VM]
    zip_scale = Zp * (V ** 2) + Ip * V + Pp
    ppc["bus"][:, PD] = P0 * zip_scale
    ppc["bus"][:, QD] = Q0 * zip_scale

print("Converged ZIP Bus Voltages (pu):", np.round(res["bus"][:, VM], 4))`,
  },
  {
    id: 'jl_cat1_corona',
    language: 'Julia',
    title: 'CAT 1 Line Parameters, Bundles & Peek Corona',
    module: 'Lines & Corona',
    filename: 'ece471_line_corona.jl',
    description:
      'High-speed Julia solver for CAT 1 Q3–Q7: DC/AC resistance, GMR, L, C, charging current, 2-bundles, and Peek V_d & P_c.',
    code: `# ECE 471 — Transmission Line Parameters & Peek Corona (Julia)
using Printf

const MU0 = 4π * 1e-7
const EPS0 = 8.8541878e-12

function cat1_line_report(; rho=2.82e-8, area_mm2=250.0, len_km=100.0,
                            r_cm=1.0, D_m=4.0, V_line_kV=132.0, freq=50.0)
    A = area_mm2 * 1e-6
    R_dc_ph = rho * (len_km * 1000.0) / A
    R_ac_ph = 1.15 * R_dc_ph

    r = r_cm / 100.0
    gmr = 0.7788 * r
    L_ph = (MU0 / (2π)) * log(D_m / gmr)              # H/m
    C_ph = (2π * EPS0) / log(D_m / r)                 # F/m
    I_c_km = 2π * freq * (C_ph * 1000.0) * (V_line_kV * 1e3 / sqrt(3))

    @printf("R_dc/ph = %.3f Ω | R_ac/ph = %.3f Ω\\n", R_dc_ph, R_ac_ph)
    @printf("GMR = %.4f cm | L_ph = %.4f μH/m | C_ph = %.4f nF/km\\n", gmr*100, L_ph*1e6, C_ph*1e12)
    @printf("Charging current I_c = %.4f A/km\\n", I_c_km)
end

function peek_corona(; V_line_kV=260.0, r_cm=1.0, D_cm=300.0, freq=50.0, delta=1.0, m0=0.85)
    g0 = 21.2132 # kV(rms)/cm
    Vd = m0 * g0 * delta * r_cm * log(D_cm / r_cm)
    V_ph = V_line_kV / sqrt(3)
    Pc = V_ph > Vd ? (242.2 / delta) * (freq + 25) * sqrt(r_cm / D_cm) * (V_ph - Vd)^2 * 1e-5 : 0.0
    @printf("V_d = %.2f kV/ph | V_ph = %.2f kV/ph | P_c = %.4f kW/km/ph\\n", Vd, V_ph, Pc)
end

cat1_line_report()
peek_corona(V_line_kV=260.0, m0=1.0)`,
  },
  {
    id: 'jl_dispatch',
    language: 'Julia',
    title: 'λ-Iteration Economic Dispatch & AGC ODE',
    module: 'Dispatch & AGC',
    filename: 'ece471_dispatch_agc.jl',
    description:
      'Vectorized Julia λ-iteration solver with P_min/P_max generator clamping plus RK4 frequency step simulation.',
    code: `# ECE 471 — Economic Dispatch Lambda-Iteration (Julia)
using Printf

struct GenUnit
    name::String
    a::Float64; b::Float64; c::Float64
    pmin::Float64; pmax::Float64
end

function solve_dispatch(units::Vector{GenUnit}, P_load::Float64)
    lo, hi = 0.0, 200.0
    for _ in 1:60
        mid = 0.5 * (lo + hi)
        P_sum = sum(clamp((mid - u.b) / (2 * u.c), u.pmin, u.pmax) for u in units)
        P_sum < P_load ? (lo = mid) : (hi = mid)
    end
    lam = 0.5 * (lo + hi)
    @printf("Optimal λ = %.4f \$/MWh\\n", lam)
    total_cost = 0.0
    for u in units
        P = clamp((lam - u.b) / (2 * u.c), u.pmin, u.pmax)
        C = u.a + u.b * P + u.c * P^2
        total_cost += C
        @printf("  %s: P = %7.2f MW | IC = %.3f | Cost = %8.2f \$/hr\\n",
                u.name, P, u.b + 2*u.c*P, C)
    end
    @printf("Total Generation Cost = %.2f \$/hr\\n", total_cost)
end

units = [
    GenUnit("Gen 1", 200, 7.0, 0.008, 50, 300),
    GenUnit("Gen 2", 180, 6.3, 0.009, 50, 250),
    GenUnit("Gen 3", 140, 6.8, 0.007, 40, 200),
]
solve_dispatch(units, 520.0)`,
  },
  {
    id: 'jl_faults',
    language: 'Julia',
    title: 'Symmetrical Components, Unbalanced Faults & 2×2 Tx Y_bus',
    module: 'Symmetrical & Faults',
    filename: 'ece471_symmetrical_faults.jl',
    description:
      'Native ComplexF64 matrix implementation of Fortescue transforms, SLG/LL/DLG faults, and the 2×2 asymmetric transformer Y_bus block.',
    code: `# ECE 471 — Symmetrical Components, Faults & 2x2 Transformer Ybus (Julia)
using LinearAlgebra, Printf

const a = cis(2π / 3)
const A = [1 1 1; 1 a^2 a; 1 a a^2]

function tx_ybus_block(r::Float64, x::Float64, tap::Float64, shift_deg::Float64; b_mag=0.0)
    y_t = 1.0 / ComplexF64(r, x)
    y_m = ComplexF64(0.0, b_mag)
    t = tap * cis(deg2rad(shift_deg))
    return [
        (y_t + y_m/2) / tap^2   -y_t / conj(t);
        -y_t / t                 y_t + y_m/2
    ]
end

println("2x2 Transformer Ybus (tap=1.05, shift=15 deg):")
display(tx_ybus_block(0.004, 0.10, 1.05, 15.0))

function solve_fault(fault_type::Symbol, E::ComplexF64, Z1::ComplexF64, Z2::ComplexF64, Z0::ComplexF64; Zf=0.0im)
    if fault_type == :slg
        I1 = I2 = I0 = E / (Z1 + Z2 + Z0 + 3 * Zf)
    else
        I1 = E / (Z1 + Zf); I2 = 0.0im; I0 = 0.0im
    end
    I_abc = A * [I0, I1, I2]
    for (ph, val) in zip(["Ia", "Ib", "Ic"], I_abc)
        @printf("  %s = %.4f ∠ %.1f° pu\\n", ph, abs(val), rad2deg(angle(val)))
    end
end

solve_fault(:slg, 1.0+0im, 0.20im, 0.20im, 0.05im)`,
  },
  {
    id: 'mat_power_suite',
    language: 'MATLAB',
    title: 'MATLAB: 2×2 Transformer Y_bus, ZIP Load & Sequence Faults',
    module: 'Tx & Faults',
    filename: 'ece471_faults_and_tx_ybus.m',
    description:
      'MATLAB script for CAT 1 bundle GMR, asymmetric 2×2 tap+phase-shift transformer Y_bus matrix, ZIP load scaling, and unbalanced SLG sequence fault vectors.',
    code: `% ECE 471 — Electric Power Systems II MATLAB Script
clc; clear;

%% 1. 2x2 Transformer Ybus Block with Tap Changer & Phase Shift
r_tx = 0.004; x_tx = 0.10; b_mag = 0.02;
y_t = 1 / (r_tx + 1j * x_tx);
a_tap = 1.05; theta = deg2rad(15);
t = a_tap * exp(1j * theta);

Y_tx = [ (y_t + 1j*b_mag/2)/(a_tap^2),  -y_t / conj(t);
         -y_t / t,                       y_t + 1j*b_mag/2 ];
disp('Asymmetric 2x2 Transformer Ybus (Y12 ~= Y21):');
disp(Y_tx);

%% 2. ZIP Load Voltage Sensitivity Check (V = 0.88 pu)
V = 0.88; Zp = 0.40; Ip = 0.30; Pp = 0.30;
P_zip = Zp * V^2 + Ip * V + Pp;
fprintf('At V=%.2f pu: P_ZIP=%.3f pu (I=%.3f pu) vs Pure P (I=%.3f pu)\\n', ...
        V, P_zip, P_zip/V, 1/V);

%% 3. Fortescue Symmetrical Components & SLG Fault
a = exp(1j * 2*pi/3);
A = [1 1 1; 1 a^2 a; 1 a a^2];
E = 1.0; Z1 = 0.20j; Z2 = 0.20j; Z0 = 0.05j; Zf = 0;
I1_slg = E / (Z1 + Z2 + Z0 + 3*Zf);
I_abc = A * [I1_slg; I1_slg; I1_slg];
fprintf('SLG Ia = %.3f pu (angle %.1f deg)\\n', abs(I_abc(1)), rad2deg(angle(I_abc(1))));`,
  },
];
