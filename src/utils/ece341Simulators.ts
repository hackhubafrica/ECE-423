export const MU0 = 4 * Math.PI * 1e-7;
export const EPS0 = 8.854187817e-12;
export const C0 = 2.99792458e8;
export const ETA0 = Math.sqrt(MU0 / EPS0); // ~376.7303 Ohm
export const E_CHARGE = 1.602176634e-19;
export const M_ELECTRON = 9.1093837015e-31;
export const GYRO_GAMMA = 1.75882001076e11; // rad / (s * T)

export interface LossyMediumResult {
  omega: number;
  lossTangent: number;
  regime: 'Lossless Dielectric' | 'Low-Loss Dielectric' | 'Quasi-Conductor' | 'Good Conductor';
  alpha: number; // Np/m
  beta: number; // rad/m
  skinDepth: number; // m (Infinity if alpha == 0)
  etaMag: number; // Ohm
  etaAngleDeg: number; // degrees (0..45)
  phaseVelocity: number; // m/s
  wavelength: number; // m
  surfaceResistance: number; // Ohm/sq
}

export function analyzeLossyMedium(
  freqHz: number,
  sigma: number,
  epsR: number,
  muR: number = 1
): LossyMediumResult {
  const f = Math.max(1, freqHz);
  const omega = 2 * Math.PI * f;
  const mu = MU0 * Math.max(0.01, muR);
  const eps = EPS0 * Math.max(1, epsR);
  const s = Math.max(0, sigma);
  const lossTangent = s / (omega * eps);

  const sq = Math.sqrt(1 + lossTangent * lossTangent);
  const alpha = omega * Math.sqrt(((mu * eps) / 2) * Math.max(0, sq - 1));
  const beta = omega * Math.sqrt(((mu * eps) / 2) * (sq + 1));
  const skinDepth = alpha > 1e-18 ? 1 / alpha : Number.POSITIVE_INFINITY;
  const etaMag = Math.sqrt(mu / eps) / Math.pow(1 + lossTangent * lossTangent, 0.25);
  const etaAngleDeg = (0.5 * Math.atan(lossTangent) * 180) / Math.PI;
  const phaseVelocity = beta > 0 ? omega / beta : C0;
  const wavelength = beta > 0 ? (2 * Math.PI) / beta : C0 / f;
  const surfaceResistance =
    s > 0 && Number.isFinite(skinDepth) ? 1 / (s * skinDepth) : 0;

  let regime: LossyMediumResult['regime'] = 'Quasi-Conductor';
  if (s === 0 || lossTangent < 1e-6) regime = 'Lossless Dielectric';
  else if (lossTangent < 0.01) regime = 'Low-Loss Dielectric';
  else if (lossTangent >= 100) regime = 'Good Conductor';

  return {
    omega,
    lossTangent,
    regime,
    alpha,
    beta,
    skinDepth,
    etaMag,
    etaAngleDeg,
    phaseVelocity,
    wavelength,
    surfaceResistance,
  };
}

export interface PlasmaResult {
  omegaP: number;
  freqPHz: number;
  omega: number;
  epsRelEff: number;
  propagating: boolean;
  beta: number;
  alpha: number;
  phaseVelocity: number; // m/s
  groupVelocity: number; // m/s
  impedance: number; // Ohm (mag)
}

export function analyzeIonizedPlasma(
  electronDensityPerM3: number,
  waveFreqHz: number
): PlasmaResult {
  const ne = Math.max(1e6, electronDensityPerM3);
  const f = Math.max(1e3, waveFreqHz);
  const omegaP = Math.sqrt((ne * E_CHARGE * E_CHARGE) / (M_ELECTRON * EPS0));
  const freqPHz = omegaP / (2 * Math.PI);
  const omega = 2 * Math.PI * f;
  const ratioSq = (omegaP * omegaP) / (omega * omega);
  const epsRelEff = 1 - ratioSq;
  const propagating = epsRelEff > 0;

  if (propagating) {
    const root = Math.sqrt(epsRelEff);
    const beta = (omega / C0) * root;
    return {
      omegaP,
      freqPHz,
      omega,
      epsRelEff,
      propagating: true,
      beta,
      alpha: 0,
      phaseVelocity: C0 / root,
      groupVelocity: C0 * root,
      impedance: ETA0 / root,
    };
  }

  const alpha = (omegaP / C0) * Math.sqrt(Math.max(0, 1 - (omega * omega) / (omegaP * omegaP)));
  return {
    omegaP,
    freqPHz,
    omega,
    epsRelEff,
    propagating: false,
    beta: 0,
    alpha,
    phaseVelocity: Number.POSITIVE_INFINITY,
    groupVelocity: 0,
    impedance: ETA0 / Math.sqrt(Math.max(1e-6, Math.abs(epsRelEff))),
  };
}

export interface FerriteResult {
  omega0GHz: number;
  omegaMGHz: number;
  muRel: number;
  kappaRel: number;
  muPlusRel: number;
  muMinusRel: number;
  betaPlus: number;
  betaMinus: number;
  faradayRotationDeg: number;
  nearResonance: boolean;
}

export function analyzeFerriteTensor(
  freqGHz: number,
  biasH0_kA_per_m: number,
  satMs_kA_per_m: number,
  epsR: number,
  pathLengthCm: number
): FerriteResult {
  const fHz = Math.max(0.1, freqGHz) * 1e9;
  const omega = 2 * Math.PI * fHz;
  const h0 = Math.max(1, biasH0_kA_per_m) * 1e3;
  const ms = Math.max(1, satMs_kA_per_m) * 1e3;

  const omega0 = GYRO_GAMMA * MU0 * h0;
  const omegaM = GYRO_GAMMA * MU0 * ms;
  const denom = omega0 * omega0 - omega * omega;
  const nearResonance = Math.abs(denom) < 0.05 * omega * omega;
  const safeDenom =
    Math.abs(denom) < 1e18 ? (denom >= 0 ? 1e18 : -1e18) : denom;

  const muRel = 1 + (omega0 * omegaM) / safeDenom;
  const kappaRel = (omega * omegaM) / safeDenom;
  const muPlusRel = muRel + kappaRel;
  const muMinusRel = muRel - kappaRel;

  const baseK = omega * Math.sqrt(MU0 * EPS0 * Math.max(1, epsR));
  const betaPlus = muPlusRel > 0 ? baseK * Math.sqrt(muPlusRel) : 0;
  const betaMinus = muMinusRel > 0 ? baseK * Math.sqrt(muMinusRel) : 0;

  const dMeters = Math.max(0, pathLengthCm) / 100;
  const faradayRotationRad = ((betaMinus - betaPlus) * dMeters) / 2;
  const faradayRotationDeg = (faradayRotationRad * 180) / Math.PI;

  return {
    omega0GHz: omega0 / (2 * Math.PI * 1e9),
    omegaMGHz: omegaM / (2 * Math.PI * 1e9),
    muRel,
    kappaRel,
    muPlusRel,
    muMinusRel,
    betaPlus,
    betaMinus,
    faradayRotationDeg,
    nearResonance,
  };
}

export interface FresnelResult {
  n1: number;
  n2: number;
  thetaIDeg: number;
  thetaTDeg: number | null; // null under TIR
  totalInternalReflection: boolean;
  criticalAngleDeg: number | null;
  brewsterAngleDeg: number;
  gammaPerp: number; // magnitude or signed
  gammaPar: number;
  reflPowerPerp: number;
  reflPowerPar: number;
  transPowerPerp: number;
  transPowerPar: number;
}

export function analyzeFresnelInterface(
  epsR1: number,
  epsR2: number,
  thetaIDeg: number
): FresnelResult {
  const n1 = Math.sqrt(Math.max(1, epsR1));
  const n2 = Math.sqrt(Math.max(1, epsR2));
  const clampedTheta = Math.max(0, Math.min(89.5, thetaIDeg));
  const thetaI = (clampedTheta * Math.PI) / 180;
  const sinT = (n1 / n2) * Math.sin(thetaI);

  const criticalAngleDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;
  const brewsterAngleDeg = (Math.atan(n2 / n1) * 180) / Math.PI;

  if (sinT >= 1) {
    return {
      n1,
      n2,
      thetaIDeg: clampedTheta,
      thetaTDeg: null,
      totalInternalReflection: true,
      criticalAngleDeg,
      brewsterAngleDeg,
      gammaPerp: 1,
      gammaPar: 1,
      reflPowerPerp: 1,
      reflPowerPar: 1,
      transPowerPerp: 0,
      transPowerPar: 0,
    };
  }

  const thetaT = Math.asin(sinT);
  const cosI = Math.cos(thetaI);
  const cosT = Math.cos(thetaT);

  const gammaPerp = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
  const gammaPar = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);

  const reflPowerPerp = gammaPerp * gammaPerp;
  const reflPowerPar = gammaPar * gammaPar;

  return {
    n1,
    n2,
    thetaIDeg: clampedTheta,
    thetaTDeg: (thetaT * 180) / Math.PI,
    totalInternalReflection: false,
    criticalAngleDeg,
    brewsterAngleDeg,
    gammaPerp,
    gammaPar,
    reflPowerPerp,
    reflPowerPar,
    transPowerPerp: Math.max(0, 1 - reflPowerPerp),
    transPowerPar: Math.max(0, 1 - reflPowerPar),
  };
}

export interface PolarizationAnalysis {
  kind: 'Linear' | 'Circular (RHCP)' | 'Circular (LHCP)' | 'Elliptical (RHCP)' | 'Elliptical (LHCP)';
  axialRatio: number; // >= 1 (Infinity for linear)
  tiltAngleDeg: number;
}

export function analyzeWavePolarization(
  ex: number,
  ey: number,
  deltaPhiDeg: number
): PolarizationAnalysis {
  const ax = Math.max(0.01, ex);
  const ay = Math.max(0, ey);
  const phi = (deltaPhiDeg * Math.PI) / 180;
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);

  if (ay < 1e-4 || Math.abs(sinPhi) < 0.02) {
    const tilt = ay < 1e-4 ? 0 : (Math.atan2(cosPhi >= 0 ? ay : -ay, ax) * 180) / Math.PI;
    return {
      kind: 'Linear',
      axialRatio: Number.POSITIVE_INFINITY,
      tiltAngleDeg: tilt,
    };
  }

  const isCircular = Math.abs(ax - ay) < 0.05 * Math.max(ax, ay) && Math.abs(Math.abs(sinPhi) - 1) < 0.03;
  // For wave propagating in +z: E = Ex cos(wt - kz) x + Ey cos(wt - kz + deltaPhi) y
  // Negative deltaPhi (-90 deg) means Ey lags Ex by 90 deg -> clockwise looking along +z (RHCP)
  const isRHCP = sinPhi < 0;

  if (isCircular) {
    return {
      kind: isRHCP ? 'Circular (RHCP)' : 'Circular (LHCP)',
      axialRatio: 1,
      tiltAngleDeg: 0,
    };
  }

  // Compute semi-major & semi-minor axes via standard polarization ellipse formula
  const twoTau = Math.atan2(2 * ax * ay * cosPhi, ax * ax - ay * ay);
  const tiltAngleDeg = ((twoTau / 2) * 180) / Math.PI;
  const cos2 = Math.cos(twoTau);
  const sin2 = Math.sin(twoTau);
  const term = (ax * ax - ay * ay) * cos2 + 2 * ax * ay * cosPhi * sin2;
  const oa2 = 0.5 * (ax * ax + ay * ay + Math.abs(term));
  const ob2 = 0.5 * (ax * ax + ay * ay - Math.abs(term));
  const oa = Math.sqrt(Math.max(1e-9, oa2));
  const ob = Math.sqrt(Math.max(1e-9, ob2));
  const axialRatio = ob > 1e-6 ? oa / ob : Number.POSITIVE_INFINITY;

  return {
    kind: isRHCP ? 'Elliptical (RHCP)' : 'Elliptical (LHCP)',
    axialRatio,
    tiltAngleDeg,
  };
}
