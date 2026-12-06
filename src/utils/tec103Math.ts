export interface ComplexRoot {
  k: number;
  re: number;
  im: number;
  angleRad: number;
  angleDeg: number;
}

export interface ComplexAnalysisResult {
  re: number;
  im: number;
  modulus: number;
  argRad: number;
  argDeg: number;
  powerN: { re: number; im: number; rPow: number; angleDeg: number };
  rootsN: ComplexRoot[];
  principalLog: { re: number; im: number } | null;
  eulerCos: number;
  eulerSin: number;
  quadraticDiscriminant: number;
  quadraticRoots: string[];
}

export function analyzeComplexNumber(
  re: number,
  im: number,
  nPower: number,
  nRoot: number,
  quadA = 1,
  quadB = 4,
  quadC = 13
): ComplexAnalysisResult {
  const r = Math.hypot(re, im);
  const argRad = Math.atan2(im, re);
  const argDeg = (argRad * 180) / Math.PI;

  const rPow = Math.pow(r, nPower);
  const powAngle = nPower * argRad;
  const powerN = {
    re: rPow * Math.cos(powAngle),
    im: rPow * Math.sin(powAngle),
    rPow,
    angleDeg: ((powAngle * 180) / Math.PI),
  };

  const safeRoot = Math.max(2, Math.min(8, Math.round(nRoot)));
  const rootMod = r > 0 ? Math.pow(r, 1 / safeRoot) : 0;
  const rootsN: ComplexRoot[] = [];
  for (let k = 0; k < safeRoot; k++) {
    const theta = (argRad + 2 * Math.PI * k) / safeRoot;
    rootsN.push({
      k,
      re: rootMod * Math.cos(theta),
      im: rootMod * Math.sin(theta),
      angleRad: theta,
      angleDeg: (theta * 180) / Math.PI,
    });
  }

  const principalLog = r > 1e-12 ? { re: Math.log(r), im: argRad } : null;

  const disc = quadB * quadB - 4 * quadA * quadC;
  let quadraticRoots: string[] = [];
  if (Math.abs(quadA) < 1e-9) {
    quadraticRoots = ['a = 0 (not quadratic)'];
  } else if (disc >= 0) {
    const r1 = (-quadB + Math.sqrt(disc)) / (2 * quadA);
    const r2 = (-quadB - Math.sqrt(disc)) / (2 * quadA);
    quadraticRoots = [`x₁ = ${r1.toFixed(4)}`, `x₂ = ${r2.toFixed(4)}`];
  } else {
    const realPart = -quadB / (2 * quadA);
    const imagPart = Math.sqrt(-disc) / (2 * quadA);
    quadraticRoots = [
      `x₁ = ${realPart.toFixed(4)} + j${Math.abs(imagPart).toFixed(4)}`,
      `x₂ = ${realPart.toFixed(4)} − j${Math.abs(imagPart).toFixed(4)}`,
    ];
  }

  return {
    re,
    im,
    modulus: r,
    argRad,
    argDeg,
    powerN,
    rootsN,
    principalLog,
    eulerCos: Math.cos(argRad),
    eulerSin: Math.sin(argRad),
    quadraticDiscriminant: disc,
    quadraticRoots,
  };
}

export type PolarCurveKind = 'cardioid' | 'rose2' | 'rose3' | 'circle_cos';

export interface PolarAndVolumeResult {
  polarArea: number;
  polarPoints: { x: number; y: number; r: number; theta: number }[];
  sectorArcPoints: { x: number; y: number }[];
  planarArea: number;
  revolutionVolume: number;
  curveSamples: { x: number; y: number }[];
}

export function evaluatePolarAndVolume(
  curveKind: PolarCurveKind,
  paramA: number,
  thetaMaxDeg: number,
  polyA2: number,
  polyA1: number,
  polyA0: number,
  xLow: number,
  xHigh: number
): PolarAndVolumeResult {
  const safeA = Math.max(0.2, paramA);
  const rOf = (theta: number): number => {
    if (curveKind === 'cardioid') return safeA * (1 + Math.cos(theta));
    if (curveKind === 'rose2') return safeA * Math.cos(2 * theta);
    if (curveKind === 'rose3') return safeA * Math.cos(3 * theta);
    return safeA * Math.cos(theta);
  };

  const fullPts: { x: number; y: number; r: number; theta: number }[] = [];
  const N = 180;
  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * 2 * Math.PI;
    const rv = rOf(theta);
    fullPts.push({
      x: rv * Math.cos(theta),
      y: rv * Math.sin(theta),
      r: rv,
      theta,
    });
  }

  const maxRad = (Math.max(0, Math.min(360, thetaMaxDeg)) * Math.PI) / 180;
  const steps = 160;
  const dt = maxRad / steps;
  let simpsonPolar = 0;
  const sectorArcPoints: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const rv = rOf(t);
    sectorArcPoints.push({ x: rv * Math.cos(t), y: rv * Math.sin(t) });
    const w = i === 0 || i === steps ? 1 : i % 2 === 1 ? 4 : 2;
    simpsonPolar += w * rv * rv;
  }
  sectorArcPoints.push({ x: 0, y: 0 });
  const polarArea = 0.5 * (dt / 3) * simpsonPolar;

  // Cartesian planar area and disk volume of revolution around x-axis
  const lo = Math.min(xLow, xHigh);
  const hi = Math.max(xLow, xHigh);
  const f = (x: number) => polyA2 * x * x + polyA1 * x + polyA0;
  const intSteps = 120;
  const dx = (hi - lo) / intSteps;
  let sumArea = 0;
  let sumVol = 0;
  const curveSamples: { x: number; y: number }[] = [];
  for (let i = 0; i <= intSteps; i++) {
    const x = lo + i * dx;
    const y = f(x);
    if (i % 4 === 0 || i === intSteps) curveSamples.push({ x, y });
    const w = i === 0 || i === intSteps ? 1 : i % 2 === 1 ? 4 : 2;
    sumArea += w * y;
    sumVol += w * y * y;
  }
  const planarArea = dx > 0 ? (dx / 3) * sumArea : 0;
  const revolutionVolume = dx > 0 ? Math.PI * (dx / 3) * sumVol : 0;

  return {
    polarArea,
    polarPoints: fullPts,
    sectorArcPoints,
    planarArea,
    revolutionVolume,
    curveSamples,
  };
}

export interface OdeSecondOrderResult {
  discriminant: number;
  regime: 'Overdamped (Distinct Real)' | 'Critically Damped (Repeated Real)' | 'Underdamped (Complex Conjugate)';
  rootsText: string;
  complementaryForm: string;
  particularForm: string;
  samples: { x: number; y: number; yc: number; yp: number }[];
  eulerCauchyCharEq: string;
  eulerCauchyRoots: string;
}

export function analyzeSecondOrderOde(
  a: number,
  b: number,
  c: number,
  forcingAmp: number,
  forcingExpAlpha: number,
  y0: number,
  yp0: number
): OdeSecondOrderResult {
  const safeA = Math.abs(a) < 1e-6 ? 1 : a;
  const disc = b * b - 4 * safeA * c;

  let regime: OdeSecondOrderResult['regime'];
  let rootsText = '';
  let complementaryForm = '';

  if (disc > 1e-6) {
    regime = 'Overdamped (Distinct Real)';
    const r1 = (-b + Math.sqrt(disc)) / (2 * safeA);
    const r2 = (-b - Math.sqrt(disc)) / (2 * safeA);
    rootsText = `r₁ = ${r1.toFixed(3)}, r₂ = ${r2.toFixed(3)}`;
    complementaryForm = `y_c(x) = C₁ e^(${r1.toFixed(2)}x) + C₂ e^(${r2.toFixed(2)}x)`;
  } else if (Math.abs(disc) <= 1e-6) {
    regime = 'Critically Damped (Repeated Real)';
    const r = -b / (2 * safeA);
    rootsText = `r₁ = r₂ = ${r.toFixed(3)}`;
    complementaryForm = `y_c(x) = (C₁ + C₂x) e^(${r.toFixed(2)}x)`;
  } else {
    regime = 'Underdamped (Complex Conjugate)';
    const sigma = -b / (2 * safeA);
    const omega = Math.sqrt(-disc) / (2 * safeA);
    rootsText = `r = ${sigma.toFixed(3)} ± j${omega.toFixed(3)}`;
    complementaryForm = `y_c(x) = e^(${sigma.toFixed(2)}x)[C₁ cos(${omega.toFixed(2)}x) + C₂ sin(${omega.toFixed(2)}x)]`;
  }

  // Particular integral for g(x) = forcingAmp * e^(alpha * x)
  const pEval = safeA * forcingExpAlpha * forcingExpAlpha + b * forcingExpAlpha + c;
  const pDeriv = 2 * safeA * forcingExpAlpha + b;
  let particularForm = '';
  const evalYp = (x: number): number => {
    if (Math.abs(forcingAmp) < 1e-9) return 0;
    if (Math.abs(pEval) > 1e-5) {
      return (forcingAmp / pEval) * Math.exp(forcingExpAlpha * x);
    }
    if (Math.abs(pDeriv) > 1e-5) {
      return (forcingAmp / pDeriv) * x * Math.exp(forcingExpAlpha * x);
    }
    return (forcingAmp / (2 * safeA)) * x * x * Math.exp(forcingExpAlpha * x);
  };

  if (Math.abs(forcingAmp) < 1e-9) {
    particularForm = 'y_p(x) = 0 (Homogeneous)';
  } else if (Math.abs(pEval) > 1e-5) {
    const coeff = forcingAmp / pEval;
    particularForm = `y_p(x) = ${coeff.toFixed(3)} e^(${forcingExpAlpha.toFixed(2)}x)`;
  } else if (Math.abs(pDeriv) > 1e-5) {
    const coeff = forcingAmp / pDeriv;
    particularForm = `Resonance (×x): y_p(x) = ${coeff.toFixed(3)} x e^(${forcingExpAlpha.toFixed(2)}x)`;
  } else {
    const coeff = forcingAmp / (2 * safeA);
    particularForm = `Double resonance (×x²): y_p(x) = ${coeff.toFixed(3)} x² e^(${forcingExpAlpha.toFixed(2)}x)`;
  }

  // Numerical RK4 integration of a y'' + b y' + c y = forcingAmp * exp(alpha*x)
  const samples: { x: number; y: number; yc: number; yp: number }[] = [];
  let y = y0;
  let v = yp0;
  const dt = 0.05;
  const totalSteps = 120; // x from 0 to 6
  const accel = (xVal: number, yVal: number, vVal: number) =>
    (forcingAmp * Math.exp(forcingExpAlpha * xVal) - b * vVal - c * yVal) / safeA;

  for (let i = 0; i <= totalSteps; i++) {
    const x = i * dt;
    const yp = evalYp(x);
    samples.push({ x, y, yc: y - yp, yp });

    const k1y = v;
    const k1v = accel(x, y, v);
    const k2y = v + 0.5 * dt * k1v;
    const k2v = accel(x + 0.5 * dt, y + 0.5 * dt * k1y, v + 0.5 * dt * k1v);
    const k3y = v + 0.5 * dt * k2v;
    const k3v = accel(x + 0.5 * dt, y + 0.5 * dt * k2y, v + 0.5 * dt * k2v);
    const k4y = v + dt * k3v;
    const k4v = accel(x + dt, y + dt * k3y, v + dt * k3v);

    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
  }

  // Euler-Cauchy characteristic equation: a r(r-1) + b r + c = a r^2 + (b-a) r + c = 0
  const ecB = b - safeA;
  const ecDisc = ecB * ecB - 4 * safeA * c;
  let eulerCauchyRoots = '';
  if (ecDisc > 1e-6) {
    const r1 = (-ecB + Math.sqrt(ecDisc)) / (2 * safeA);
    const r2 = (-ecB - Math.sqrt(ecDisc)) / (2 * safeA);
    eulerCauchyRoots = `y = C₁ x^(${r1.toFixed(2)}) + C₂ x^(${r2.toFixed(2)})`;
  } else if (Math.abs(ecDisc) <= 1e-6) {
    const r = -ecB / (2 * safeA);
    eulerCauchyRoots = `y = (C₁ + C₂ ln x) x^(${r.toFixed(2)})`;
  } else {
    const alphaEc = -ecB / (2 * safeA);
    const betaEc = Math.sqrt(-ecDisc) / (2 * safeA);
    eulerCauchyRoots = `y = x^(${alphaEc.toFixed(2)})[C₁ cos(${betaEc.toFixed(2)} ln x) + C₂ sin(${betaEc.toFixed(2)} ln x)]`;
  }

  return {
    discriminant: disc,
    regime,
    rootsText,
    complementaryForm,
    particularForm,
    samples,
    eulerCauchyCharEq: `${safeA}m² + (${ecB.toFixed(2)})m + ${c} = 0`,
    eulerCauchyRoots,
  };
}

export function solveFirstOrderLinearOde(
  pConst: number,
  qConst: number,
  y0: number,
  xEval: number
): {
  integratingFactorFormula: string;
  muAtX: number;
  yAtX: number;
  separableCheck: string;
} {
  const muAtX = Math.exp(pConst * xEval);
  let yAtX: number;
  if (Math.abs(pConst) < 1e-7) {
    yAtX = y0 + qConst * xEval;
  } else {
    const steady = qConst / pConst;
    yAtX = steady + (y0 - steady) * Math.exp(-pConst * xEval);
  }
  return {
    integratingFactorFormula: `μ(x) = e^(${pConst.toFixed(2)}x)`,
    muAtX,
    yAtX,
    separableCheck: `dy/(${qConst.toFixed(2)} − ${pConst.toFixed(2)}y) = dx`,
  };
}

export type TaylorFunctionKey = 'exp' | 'sin' | 'cos' | 'ln1px';

export interface TaylorSeriesEval {
  xMin: number;
  xMax: number;
  exactAtProbe: number;
  approxAtProbe: number;
  absError: number;
  radiusText: string;
  polynomialFormula: string;
  curvePoints: { x: number; exact: number; taylor: number }[];
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function evaluateTaylorSeries(
  fn: TaylorFunctionKey,
  orderN: number,
  xProbe: number
): TaylorSeriesEval {
  const safeN = Math.max(1, Math.min(11, Math.round(orderN)));

  const evalFn = (x: number): number => {
    if (fn === 'exp') return Math.exp(x);
    if (fn === 'sin') return Math.sin(x);
    if (fn === 'cos') return Math.cos(x);
    return Math.log(1 + x);
  };

  const evalTaylor = (x: number): number => {
    let sum = 0;
    if (fn === 'exp') {
      for (let k = 0; k <= safeN; k++) sum += Math.pow(x, k) / factorial(k);
    } else if (fn === 'sin') {
      for (let k = 0; k <= safeN; k++) {
        if (k % 2 === 1) {
          const sign = ((k - 1) / 2) % 2 === 0 ? 1 : -1;
          sum += (sign * Math.pow(x, k)) / factorial(k);
        }
      }
    } else if (fn === 'cos') {
      for (let k = 0; k <= safeN; k++) {
        if (k % 2 === 0) {
          const sign = (k / 2) % 2 === 0 ? 1 : -1;
          sum += (sign * Math.pow(x, k)) / factorial(k);
        }
      }
    } else {
      for (let k = 1; k <= safeN; k++) {
        const sign = k % 2 === 1 ? 1 : -1;
        sum += (sign * Math.pow(x, k)) / k;
      }
    }
    return sum;
  };

  const xMin = fn === 'ln1px' ? -0.85 : -3.2;
  const xMax = fn === 'ln1px' ? 1.3 : 3.2;
  const clampedProbe = Math.max(xMin + 0.05, Math.min(xMax - 0.05, xProbe));

  const curvePoints: { x: number; exact: number; taylor: number }[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    curvePoints.push({
      x,
      exact: evalFn(x),
      taylor: evalTaylor(x),
    });
  }

  const exactAtProbe = evalFn(clampedProbe);
  const approxAtProbe = evalTaylor(clampedProbe);

  const radiusText =
    fn === 'ln1px' ? 'R = 1 (−1 < x ≤ 1)' : 'R = ∞ (Converges ∀ x ∈ ℝ)';
  const polynomialFormula =
    fn === 'exp'
      ? '1 + x + x²/2! + x³/3! + ...'
      : fn === 'sin'
      ? 'x − x³/3! + x⁵/5! − x⁷/7! + ...'
      : fn === 'cos'
      ? '1 − x²/2! + x⁴/4! − x⁶/6! + ...'
      : 'x − x²/2 + x³/3 − x⁴/4 + ...';

  return {
    xMin,
    xMax,
    exactAtProbe,
    approxAtProbe,
    absError: Math.abs(exactAtProbe - approxAtProbe),
    radiusText,
    polynomialFormula,
    curvePoints,
  };
}

export function evaluateSeriesAndRatioTest(
  a1: number,
  ratioR: number,
  diffD: number,
  nTerms: number
): {
  apSum: number;
  gpSumFinite: number;
  gpConverges: boolean;
  gpInfiniteSum: number | null;
  pSeriesConverges: (p: number) => boolean;
} {
  const safeN = Math.max(1, Math.round(nTerms));
  const apSum = (safeN / 2) * (2 * a1 + (safeN - 1) * diffD);
  const gpSumFinite =
    Math.abs(1 - ratioR) < 1e-8
      ? a1 * safeN
      : (a1 * (1 - Math.pow(ratioR, safeN))) / (1 - ratioR);
  const gpConverges = Math.abs(ratioR) < 1;
  const gpInfiniteSum = gpConverges ? a1 / (1 - ratioR) : null;

  return {
    apSum,
    gpSumFinite,
    gpConverges,
    gpInfiniteSum,
    pSeriesConverges: (p: number) => p > 1,
  };
}

export function evaluateLhopitalCase(
  caseId: 'sin_over_x' | 'exp_poly' | 'one_minus_cos' | 'log_over_x',
  xApproach: number
): {
  expression: string;
  indeterminateForm: string;
  afterRule: string;
  exactLimit: number;
  numericEval: number;
} {
  const dx = Math.abs(xApproach) < 1e-6 ? 1e-5 : xApproach;
  if (caseId === 'sin_over_x') {
    return {
      expression: 'lim_{x→0} sin(x) / x',
      indeterminateForm: '0 / 0',
      afterRule: 'lim_{x→0} cos(x) / 1 = 1',
      exactLimit: 1,
      numericEval: Math.sin(dx) / dx,
    };
  }
  if (caseId === 'one_minus_cos') {
    return {
      expression: 'lim_{x→0} (1 − cos x) / x²',
      indeterminateForm: '0 / 0 (Apply L’Hôpital twice)',
      afterRule: 'lim_{x→0} sin(x) / (2x) → lim_{x→0} cos(x) / 2 = 0.5',
      exactLimit: 0.5,
      numericEval: (1 - Math.cos(dx)) / (dx * dx),
    };
  }
  if (caseId === 'exp_poly') {
    return {
      expression: 'lim_{x→0} (e^x − 1 − x) / x²',
      indeterminateForm: '0 / 0 (Apply L’Hôpital twice)',
      afterRule: 'lim_{x→0} (e^x − 1) / (2x) → lim_{x→0} e^x / 2 = 0.5',
      exactLimit: 0.5,
      numericEval: (Math.exp(dx) - 1 - dx) / (dx * dx),
    };
  }
  const bigX = Math.max(10, Math.abs(xApproach) * 1000);
  return {
    expression: 'lim_{x→∞} ln(x) / x',
    indeterminateForm: '∞ / ∞',
    afterRule: 'lim_{x→∞} (1/x) / 1 = 0',
    exactLimit: 0,
    numericEval: Math.log(bigX) / bigX,
  };
}

export function computeLeibnitzBinomialCoefficients(n: number): {
  k: number;
  binom: number;
  term: string;
}[] {
  const safeN = Math.max(1, Math.min(6, Math.round(n)));
  const rows: { k: number; binom: number; term: string }[] = [];
  for (let k = 0; k <= safeN; k++) {
    const binom = Math.round(factorial(safeN) / (factorial(k) * factorial(safeN - k)));
    const uOrder = safeN - k;
    const uLabel = uOrder === 0 ? 'u' : uOrder === 1 ? "u'" : `u^(${uOrder})`;
    const vLabel = k === 0 ? 'v' : k === 1 ? "v'" : `v^(${k})`;
    rows.push({
      k,
      binom,
      term: `${binom === 1 ? '' : `${binom}·`}${uLabel}·${vLabel}`,
    });
  }
  return rows;
}
