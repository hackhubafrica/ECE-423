export type Esp32GpioMode = 'input' | 'output' | 'input_pullup' | 'input_pulldown';
export type Esp32ExternalStimulus = 'floating' | 'low' | 'high';
export type Esp32AdcAttenuation = '0db' | '2.5db' | '6db' | '11db';
export type Esp32CodeFramework = 'arduino' | 'espidf';

export interface Esp32PinCapability {
  gpio: number;
  label: string;
  boardSide: 'left' | 'right';
  boardIndex: number;
  canOutput: boolean;
  hasInternalPull: boolean;
  adcUnit: 1 | 2 | null;
  adcChannel: number | null;
  dacChannel: 1 | 2 | null;
  touchChannel: number | null;
  strappingRole?: string;
  defaultSafeNote: string;
  bootDefaultMode: Esp32GpioMode;
}

export interface Esp32PinRuntimeConfig {
  mode: Esp32GpioMode;
  outputLevel: 0 | 1;
  externalStimulus: Esp32ExternalStimulus;
}

export interface Esp32PwmConfig {
  pin: number;
  channel: number; // 0..15
  frequencyHz: number; // 1..40_000_000
  resolutionBits: number; // 1..16
  dutyPct: number; // 0..100
  linkToAdc: boolean;
}

export interface Esp32AdcConfig {
  pin: number;
  attenuation: Esp32AdcAttenuation;
  inputVoltageV: number; // 0..3.5
  resolutionBits: 9 | 10 | 11 | 12;
  wifiActive: boolean;
}

export interface Esp32LabPreset {
  id: string;
  name: string;
  summary: string;
  selectedGpio: number;
  gpioPatch: Partial<Record<number, Partial<Esp32PinRuntimeConfig>>>;
  pwm: Esp32PwmConfig;
  adc: Esp32AdcConfig;
}

export const ESP32_DEVKIT_PINS: Esp32PinCapability[] = [
  // Left header pins (programmable GPIOs on DevKit v1 30-pin)
  {
    gpio: 36,
    label: 'VP (GPIO36)',
    boardSide: 'left',
    boardIndex: 2,
    canOutput: false,
    hasInternalPull: false,
    adcUnit: 1,
    adcChannel: 0,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Input-only · ADC1_CH0 · No internal pull-up/down resistors',
    bootDefaultMode: 'input',
  },
  {
    gpio: 39,
    label: 'VN (GPIO39)',
    boardSide: 'left',
    boardIndex: 3,
    canOutput: false,
    hasInternalPull: false,
    adcUnit: 1,
    adcChannel: 3,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Input-only · ADC1_CH3 · No internal pull-up/down resistors',
    bootDefaultMode: 'input',
  },
  {
    gpio: 34,
    label: 'GPIO34',
    boardSide: 'left',
    boardIndex: 4,
    canOutput: false,
    hasInternalPull: false,
    adcUnit: 1,
    adcChannel: 6,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Input-only · ADC1_CH6 · Requires external 10kΩ pull resistor for buttons',
    bootDefaultMode: 'input',
  },
  {
    gpio: 35,
    label: 'GPIO35',
    boardSide: 'left',
    boardIndex: 5,
    canOutput: false,
    hasInternalPull: false,
    adcUnit: 1,
    adcChannel: 7,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Input-only · ADC1_CH7 · Ideal for analog potentiometers',
    bootDefaultMode: 'input',
  },
  {
    gpio: 32,
    label: 'GPIO32',
    boardSide: 'left',
    boardIndex: 6,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 1,
    adcChannel: 4,
    dacChannel: null,
    touchChannel: 9,
    defaultSafeNote: 'Bidirectional · ADC1_CH4 · Wi-Fi safe analog + Touch9',
    bootDefaultMode: 'input',
  },
  {
    gpio: 33,
    label: 'GPIO33',
    boardSide: 'left',
    boardIndex: 7,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 1,
    adcChannel: 5,
    dacChannel: null,
    touchChannel: 8,
    defaultSafeNote: 'Bidirectional · ADC1_CH5 · Wi-Fi safe analog + Touch8',
    bootDefaultMode: 'input',
  },
  {
    gpio: 25,
    label: 'GPIO25',
    boardSide: 'left',
    boardIndex: 8,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 8,
    dacChannel: 1,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · DAC1 (8-bit) · ADC2_CH8',
    bootDefaultMode: 'input',
  },
  {
    gpio: 26,
    label: 'GPIO26',
    boardSide: 'left',
    boardIndex: 9,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 9,
    dacChannel: 2,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · DAC2 (8-bit) · ADC2_CH9',
    bootDefaultMode: 'input',
  },
  {
    gpio: 27,
    label: 'GPIO27',
    boardSide: 'left',
    boardIndex: 10,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 7,
    dacChannel: null,
    touchChannel: 7,
    defaultSafeNote: 'Bidirectional · ADC2_CH7 · General PWM/GPIO',
    bootDefaultMode: 'input',
  },
  {
    gpio: 14,
    label: 'GPIO14',
    boardSide: 'left',
    boardIndex: 11,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 6,
    dacChannel: null,
    touchChannel: 6,
    defaultSafeNote: 'Bidirectional · HSPI_CLK · Outputs brief PWM glitch at boot',
    bootDefaultMode: 'input',
  },
  {
    gpio: 12,
    label: 'GPIO12',
    boardSide: 'left',
    boardIndex: 12,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 5,
    dacChannel: null,
    touchChannel: 5,
    strappingRole: 'MTDI strapping: Pulling HIGH at reset switches flash VDD_SDIO to 1.8 V and blocks 3.3 V boot.',
    defaultSafeNote: 'Strapping pin · Keep LOW or floating at reset',
    bootDefaultMode: 'input_pulldown',
  },
  {
    gpio: 13,
    label: 'GPIO13',
    boardSide: 'left',
    boardIndex: 14,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 4,
    dacChannel: null,
    touchChannel: 4,
    defaultSafeNote: 'Bidirectional · HSPI_MOSI · Safe general I/O & PWM',
    bootDefaultMode: 'input',
  },

  // Right header pins (programmable GPIOs on DevKit v1 30-pin)
  {
    gpio: 23,
    label: 'GPIO23',
    boardSide: 'right',
    boardIndex: 2,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · VSPI_MOSI · Clean general output/PWM',
    bootDefaultMode: 'input',
  },
  {
    gpio: 22,
    label: 'GPIO22',
    boardSide: 'right',
    boardIndex: 3,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · Default I2C SCL · Clean general output/PWM',
    bootDefaultMode: 'input',
  },
  {
    gpio: 1,
    label: 'TX0 (GPIO1)',
    boardSide: 'right',
    boardIndex: 4,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'UART0 TX · Drives USB-Serial log output during boot',
    bootDefaultMode: 'output',
  },
  {
    gpio: 3,
    label: 'RX0 (GPIO3)',
    boardSide: 'right',
    boardIndex: 5,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'UART0 RX · HIGH at boot; avoid driving during serial upload',
    bootDefaultMode: 'input_pullup',
  },
  {
    gpio: 21,
    label: 'GPIO21',
    boardSide: 'right',
    boardIndex: 6,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · Default I2C SDA · Safe general PWM/GPIO',
    bootDefaultMode: 'input',
  },
  {
    gpio: 19,
    label: 'GPIO19',
    boardSide: 'right',
    boardIndex: 7,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · VSPI_MISO · Safe general PWM/GPIO',
    bootDefaultMode: 'input',
  },
  {
    gpio: 18,
    label: 'GPIO18',
    boardSide: 'right',
    boardIndex: 8,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · VSPI_CLK · Ideal LEDC PWM output',
    bootDefaultMode: 'output',
  },
  {
    gpio: 5,
    label: 'GPIO5',
    boardSide: 'right',
    boardIndex: 9,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    strappingRole: 'Strapping pin: Controls SDIO slave timing edge and prints boot PWM signal.',
    defaultSafeNote: 'Strapping pin · VSPI_CS0 · Internal pull-up at boot',
    bootDefaultMode: 'input_pullup',
  },
  {
    gpio: 17,
    label: 'GPIO17',
    boardSide: 'right',
    boardIndex: 10,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · UART2 TX · Safe general I/O & PWM',
    bootDefaultMode: 'input',
  },
  {
    gpio: 16,
    label: 'GPIO16',
    boardSide: 'right',
    boardIndex: 11,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: null,
    adcChannel: null,
    dacChannel: null,
    touchChannel: null,
    defaultSafeNote: 'Bidirectional · UART2 RX · Safe general I/O & PWM',
    bootDefaultMode: 'input',
  },
  {
    gpio: 4,
    label: 'GPIO4',
    boardSide: 'right',
    boardIndex: 12,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 0,
    dacChannel: null,
    touchChannel: 0,
    defaultSafeNote: 'Bidirectional · ADC2_CH0 · Safe general PWM/GPIO',
    bootDefaultMode: 'input',
  },
  {
    gpio: 2,
    label: 'GPIO2 (LED)',
    boardSide: 'right',
    boardIndex: 13,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 2,
    dacChannel: null,
    touchChannel: 2,
    strappingRole: 'Strapping pin + Onboard LED: Must remain LOW or floating to enter UART flash download mode.',
    defaultSafeNote: 'Connected to onboard blue status LED · Strapping pin',
    bootDefaultMode: 'output',
  },
  {
    gpio: 15,
    label: 'GPIO15',
    boardSide: 'right',
    boardIndex: 14,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 3,
    dacChannel: null,
    touchChannel: 3,
    strappingRole: 'MTDO strapping: Pulling LOW suppresses ROM bootloader UART debug messages.',
    defaultSafeNote: 'Strapping pin · Internal pull-up at boot',
    bootDefaultMode: 'input_pullup',
  },
  {
    gpio: 0,
    label: 'BOOT (GPIO0)',
    boardSide: 'right',
    boardIndex: 15,
    canOutput: true,
    hasInternalPull: true,
    adcUnit: 2,
    adcChannel: 1,
    dacChannel: null,
    touchChannel: 1,
    strappingRole: 'BOOT strapping: Held LOW during EN reset puts ESP32 into serial flash bootloader.',
    defaultSafeNote: 'Onboard BOOT push-button · Internal pull-up at boot',
    bootDefaultMode: 'input_pullup',
  },
];

export const ESP32_LAB_PRESETS: Esp32LabPreset[] = [
  {
    id: 'led_fade',
    name: 'LED Dimmer & Boot-Safe GPIO',
    summary: 'Drives onboard GPIO2 + GPIO18 LEDC PWM at 5 kHz (12-bit) while reading ADC1 GPIO34 safely.',
    selectedGpio: 2,
    gpioPatch: {
      2: { mode: 'output', outputLevel: 1, externalStimulus: 'floating' },
      18: { mode: 'output', outputLevel: 1, externalStimulus: 'floating' },
      34: { mode: 'input', outputLevel: 0, externalStimulus: 'floating' },
    },
    pwm: {
      pin: 18,
      channel: 0,
      frequencyHz: 5000,
      resolutionBits: 12,
      dutyPct: 60,
      linkToAdc: false,
    },
    adc: {
      pin: 34,
      attenuation: '11db',
      inputVoltageV: 1.65,
      resolutionBits: 12,
      wifiActive: false,
    },
  },
  {
    id: 'servo_50hz',
    name: '50 Hz Servo Pulse Control',
    summary: 'Generates 50 Hz (20 ms period) 15-bit LEDC pulses on GPIO18 (7.5% duty = 1.5 ms neutral 90°).',
    selectedGpio: 18,
    gpioPatch: {
      18: { mode: 'output', outputLevel: 1, externalStimulus: 'floating' },
    },
    pwm: {
      pin: 18,
      channel: 1,
      frequencyHz: 50,
      resolutionBits: 15,
      dutyPct: 7.5,
      linkToAdc: false,
    },
    adc: {
      pin: 32,
      attenuation: '11db',
      inputVoltageV: 1.65,
      resolutionBits: 12,
      wifiActive: false,
    },
  },
  {
    id: 'pot_dimmer',
    name: 'Closed-Loop ADC → PWM Dimmer',
    summary: 'Couples ADC1 GPIO35 potentiometer voltage directly into LEDC duty cycle across both plots.',
    selectedGpio: 35,
    gpioPatch: {
      35: { mode: 'input', outputLevel: 0, externalStimulus: 'floating' },
      18: { mode: 'output', outputLevel: 1, externalStimulus: 'floating' },
    },
    pwm: {
      pin: 18,
      channel: 0,
      frequencyHz: 2000,
      resolutionBits: 10,
      dutyPct: 72,
      linkToAdc: true,
    },
    adc: {
      pin: 35,
      attenuation: '11db',
      inputVoltageV: 2.38,
      resolutionBits: 12,
      wifiActive: true,
    },
  },
  {
    id: 'pitfall_probe',
    name: 'Hardware Pitfall Diagnostics',
    summary: 'Demonstrates GPIO12 boot strapping conflict, 40 kHz LEDC resolution clamp, and ADC2 + Wi-Fi lockout.',
    selectedGpio: 12,
    gpioPatch: {
      12: { mode: 'output', outputLevel: 1, externalStimulus: 'high' },
      34: { mode: 'input', outputLevel: 0, externalStimulus: 'floating' },
    },
    pwm: {
      pin: 18,
      channel: 2,
      frequencyHz: 40000,
      resolutionBits: 13,
      dutyPct: 45,
      linkToAdc: false,
    },
    adc: {
      pin: 4,
      attenuation: '0db',
      inputVoltageV: 1.85,
      resolutionBits: 12,
      wifiActive: true,
    },
  },
];

export function createInitialEsp32GpioMap(): Record<number, Esp32PinRuntimeConfig> {
  const map: Record<number, Esp32PinRuntimeConfig> = {};
  for (const cap of ESP32_DEVKIT_PINS) {
    map[cap.gpio] = {
      mode: cap.bootDefaultMode,
      outputLevel: cap.gpio === 2 ? 1 : 0,
      externalStimulus: 'floating',
    };
  }
  return map;
}

export interface Esp32PinResolvedState {
  logicLevel: 0 | 1;
  voltageV: number;
  isFloating: boolean;
  hasContention: boolean;
  strappingAlert: string | null;
  constraintNote: string | null;
}

export function resolveEsp32PinState(
  cap: Esp32PinCapability,
  cfg: Esp32PinRuntimeConfig
): Esp32PinResolvedState {
  let logicLevel: 0 | 1 = 0;
  let isFloating = false;
  let hasContention = false;

  if (cfg.mode === 'output' && cap.canOutput) {
    logicLevel = cfg.outputLevel;
    if (
      (cfg.outputLevel === 1 && cfg.externalStimulus === 'low') ||
      (cfg.outputLevel === 0 && cfg.externalStimulus === 'high')
    ) {
      hasContention = true;
    }
  } else {
    if (cfg.externalStimulus === 'high') {
      logicLevel = 1;
    } else if (cfg.externalStimulus === 'low') {
      logicLevel = 0;
    } else if (cfg.mode === 'input_pullup' && cap.hasInternalPull) {
      logicLevel = 1;
    } else if (cfg.mode === 'input_pulldown' && cap.hasInternalPull) {
      logicLevel = 0;
    } else {
      isFloating = true;
      logicLevel = 0;
    }
  }

  let strappingAlert: string | null = null;
  if (cap.gpio === 12 && logicLevel === 1) {
    strappingAlert = 'GPIO12 (MTDI) HIGH at reset selects 1.8 V flash voltage instead of 3.3 V.';
  } else if (cap.gpio === 0 && logicLevel === 0) {
    strappingAlert = 'GPIO0 LOW during EN pulse enters UART download bootloader instead of running flash app.';
  } else if (cap.gpio === 2 && logicLevel === 1 && cfg.externalStimulus === 'high') {
    strappingAlert = 'GPIO2 driven HIGH externally can block serial flash download mode.';
  } else if (cap.gpio === 15 && logicLevel === 0) {
    strappingAlert = 'GPIO15 (MTDO) LOW silences initial ROM bootloader serial diagnostics.';
  }

  let constraintNote: string | null = null;
  if (!cap.canOutput) {
    constraintNote = `GPIO${cap.gpio} is input-only (no output driver and no internal pull-up/down resistors).`;
  } else if (hasContention) {
    constraintNote = `Bus contention on GPIO${cap.gpio}: output driver fights external ${cfg.externalStimulus.toUpperCase()} source.`;
  }

  return {
    logicLevel,
    voltageV: isFloating ? 1.45 : logicLevel === 1 ? 3.3 : 0.0,
    isFloating,
    hasContention,
    strappingAlert,
    constraintNote,
  };
}

export interface Esp32RegisterSnapshot {
  gpioEnableReg: number; // 0..31
  gpioOutReg: number; // 0..31
  gpioInReg: number; // 0..31
  gpioIn1Reg: number; // 32..39 (bits 0..7)
}

export function computeEsp32RegisterSnapshot(
  configs: Record<number, Esp32PinRuntimeConfig>
): Esp32RegisterSnapshot {
  let gpioEnableReg = 0;
  let gpioOutReg = 0;
  let gpioInReg = 0;
  let gpioIn1Reg = 0;

  for (const cap of ESP32_DEVKIT_PINS) {
    const cfg = configs[cap.gpio];
    if (!cfg) continue;
    const resolved = resolveEsp32PinState(cap, cfg);
    if (cap.gpio < 32) {
      const bit = 1 << cap.gpio;
      if (cfg.mode === 'output' && cap.canOutput) {
        gpioEnableReg |= bit;
        if (cfg.outputLevel === 1) gpioOutReg |= bit;
      }
      if (resolved.logicLevel === 1) {
        gpioInReg |= bit;
      }
    } else {
      const bit = 1 << (cap.gpio - 32);
      if (resolved.logicLevel === 1) {
        gpioIn1Reg |= bit;
      }
    }
  }

  return {
    gpioEnableReg: gpioEnableReg >>> 0,
    gpioOutReg: gpioOutReg >>> 0,
    gpioInReg: gpioInReg >>> 0,
    gpioIn1Reg: gpioIn1Reg >>> 0,
  };
}

export interface Esp32LedcMetrics {
  apbClockHz: number;
  frequencyHz: number;
  maxAllowedBits: number;
  effectiveBits: number;
  isResolutionClamped: boolean;
  maxDutyCount: number;
  dutySteps: number;
  dutyStepPct: number;
  dutyRaw: number;
  dutyPct: number;
  periodS: number;
  periodMs: number;
  periodUs: number;
  periodNs: number;
  highTimeUs: number;
  lowTimeUs: number;
  averageVoltageV: number;
  servoPulseAngleDeg: number | null;
  autoTimePerDivS: number;
  periodFormatted: string;
  highTimeFormatted: string;
}

export function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 s';
  if (seconds >= 1) return `${seconds.toFixed(seconds >= 10 ? 1 : 2)} s`;
  const ms = seconds * 1e3;
  if (ms >= 1) return `${ms.toFixed(ms >= 100 ? 1 : 2)} ms`;
  const us = seconds * 1e6;
  if (us >= 1) return `${us.toFixed(us >= 100 ? 1 : 2)} µs`;
  const ns = seconds * 1e9;
  return `${ns.toFixed(ns >= 100 ? 0 : 1)} ns`;
}

export function formatEsp32Freq(freqHz: number): string {
  const f = Math.max(1, Math.min(40_000_000, freqHz));
  if (f >= 1_000_000) {
    const mhz = f / 1_000_000;
    return `${mhz >= 10 ? mhz.toFixed(1) : mhz.toFixed(2)} MHz`;
  }
  if (f >= 1_000) {
    const khz = f / 1_000;
    return `${khz >= 100 ? khz.toFixed(0) : khz >= 10 ? khz.toFixed(1) : khz.toFixed(2)} kHz`;
  }
  return `${Math.round(f)} Hz`;
}

const LOG_MAX_FREQ = Math.log10(40_000_000);

export function sliderToEsp32FreqHz(sliderVal: number): number {
  const norm = Math.max(0, Math.min(1000, sliderVal)) / 1000;
  const raw = Math.pow(10, norm * LOG_MAX_FREQ);
  if (raw <= 1.2) return 1;
  if (raw >= 39_500_000) return 40_000_000;
  if (raw < 100) return Math.round(raw);
  if (raw < 10_000) return Math.round(raw / 10) * 10;
  if (raw < 100_000) return Math.round(raw / 100) * 100;
  if (raw < 1_000_000) return Math.round(raw / 1_000) * 1_000;
  return Math.round(raw / 100_000) * 100_000;
}

export function esp32FreqHzToSlider(freqHz: number): number {
  const clamped = Math.max(1, Math.min(40_000_000, freqHz));
  return Math.round((Math.log10(clamped) / LOG_MAX_FREQ) * 1000);
}

/**
 * Picks a standard 1-2-5 oscilloscope time-per-division (for 10 horizontal divisions)
 * so roughly 2.5 to 5 PWM cycles are visible across the full 10-div reticle.
 */
export function pickOscilloscopeTimePerDiv(periodS: number, zoomMultiplier = 1): number {
  const targetWindowS = Math.max(25e-9, periodS * 3.2) * zoomMultiplier;
  const rawPerDiv = targetWindowS / 10;
  const exp = Math.floor(Math.log10(rawPerDiv));
  const base = Math.pow(10, exp);
  const norm = rawPerDiv / base;
  let step = 1;
  if (norm > 5) step = 10;
  else if (norm > 2) step = 5;
  else if (norm > 1) step = 2;
  return step * base;
}

export function computeEsp32LedcMetrics(pwm: Esp32PwmConfig, overrideDutyPct?: number): Esp32LedcMetrics {
  const apbClockHz = 80_000_000;
  const freq = Math.max(1, Math.min(40_000_000, pwm.frequencyHz));
  const rawMaxBits = Math.floor(Math.log2(apbClockHz / freq));
  const maxAllowedBits = Math.max(1, Math.min(16, rawMaxBits));
  const requestedBits = Math.max(1, Math.min(16, Math.round(pwm.resolutionBits)));
  const effectiveBits = Math.min(requestedBits, maxAllowedBits);
  const isResolutionClamped = requestedBits > maxAllowedBits;

  const dutySteps = Math.pow(2, effectiveBits);
  const maxDutyCount = dutySteps - 1;
  const clampedPct = Math.max(0, Math.min(100, overrideDutyPct ?? pwm.dutyPct));
  const dutyRaw = Math.round((clampedPct / 100) * maxDutyCount);
  const actualDutyPct = maxDutyCount > 0 ? (dutyRaw / maxDutyCount) * 100 : 0;
  const dutyStepPct = maxDutyCount > 0 ? 100 / maxDutyCount : 100;

  const periodS = 1 / freq;
  const periodMs = periodS * 1e3;
  const periodUs = periodS * 1e6;
  const periodNs = periodS * 1e9;
  const highTimeUs = periodUs * (actualDutyPct / 100);
  const lowTimeUs = periodUs - highTimeUs;
  const averageVoltageV = 3.3 * (actualDutyPct / 100);
  const autoTimePerDivS = pickOscilloscopeTimePerDiv(periodS, 1);

  let servoPulseAngleDeg: number | null = null;
  if (freq >= 45 && freq <= 65) {
    const clampedPulseUs = Math.max(500, Math.min(2500, highTimeUs));
    servoPulseAngleDeg = Math.round(((clampedPulseUs - 500) / 2000) * 180);
  }

  return {
    apbClockHz,
    frequencyHz: freq,
    maxAllowedBits,
    effectiveBits,
    isResolutionClamped,
    maxDutyCount,
    dutySteps,
    dutyStepPct,
    dutyRaw,
    dutyPct: actualDutyPct,
    periodS,
    periodMs,
    periodUs,
    periodNs,
    highTimeUs,
    lowTimeUs,
    averageVoltageV,
    servoPulseAngleDeg,
    autoTimePerDivS,
    periodFormatted: formatDurationSeconds(periodS),
    highTimeFormatted: formatDurationSeconds(periodS * (actualDutyPct / 100)),
  };
}

export const ESP32_ADC_ATTENUATION_TABLE: Record<
  Esp32AdcAttenuation,
  { vMax: number; linearEndV: number; label: string; idfEnum: string; arduinoEnum: string }
> = {
  '0db': {
    vMax: 1.1,
    linearEndV: 0.95,
    label: '0 dB (0 – 1.10 V)',
    idfEnum: 'ADC_ATTEN_DB_0',
    arduinoEnum: 'ADC_0db',
  },
  '2.5db': {
    vMax: 1.5,
    linearEndV: 1.25,
    label: '2.5 dB (0 – 1.50 V)',
    idfEnum: 'ADC_ATTEN_DB_2_5',
    arduinoEnum: 'ADC_2_5db',
  },
  '6db': {
    vMax: 2.2,
    linearEndV: 1.75,
    label: '6 dB (0 – 2.20 V)',
    idfEnum: 'ADC_ATTEN_DB_6',
    arduinoEnum: 'ADC_6db',
  },
  '11db': {
    vMax: 3.3,
    linearEndV: 2.45,
    label: '11 dB (0 – 3.30 V)',
    idfEnum: 'ADC_ATTEN_DB_12',
    arduinoEnum: 'ADC_11db',
  },
};

export interface Esp32AdcMetrics {
  vMax: number;
  linearEndV: number;
  maxCode: number;
  rawCode: number;
  quantizedV: number;
  measuredMv: number;
  lsbMv: number;
  quantErrorMv: number;
  normalizedPct: number;
  isSaturated: boolean;
  inNonLinearZone: boolean;
  isAdc2WifiConflict: boolean;
}

export function computeEsp32AdcMetrics(
  adc: Esp32AdcConfig,
  pinCap: Esp32PinCapability | undefined
): Esp32AdcMetrics {
  const atten = ESP32_ADC_ATTENUATION_TABLE[adc.attenuation];
  const maxCode = Math.pow(2, adc.resolutionBits) - 1;
  const vIn = Math.max(0, Math.min(3.5, adc.inputVoltageV));
  const isSaturated = vIn >= atten.vMax;
  const inNonLinearZone = !isSaturated && vIn > atten.linearEndV;
  const effectiveV = Math.min(vIn, atten.vMax);
  const rawCode = Math.min(maxCode, Math.max(0, Math.round((effectiveV / atten.vMax) * maxCode)));
  const quantizedV = (rawCode / maxCode) * atten.vMax;
  const lsbMv = (atten.vMax * 1000) / maxCode;
  const quantErrorMv = Math.abs(effectiveV - quantizedV) * 1000;
  const normalizedPct = (rawCode / maxCode) * 100;
  const isAdc2WifiConflict = Boolean(adc.wifiActive && pinCap?.adcUnit === 2);

  return {
    vMax: atten.vMax,
    linearEndV: atten.linearEndV,
    maxCode,
    rawCode,
    quantizedV,
    measuredMv: Math.round(effectiveV * 1000),
    lsbMv,
    quantErrorMv,
    normalizedPct,
    isSaturated,
    inNonLinearZone,
    isAdc2WifiConflict,
  };
}

export function formatHex32(val: number): string {
  return `0x${(val >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function generateEsp32CodeSnippet(params: {
  framework: Esp32CodeFramework;
  selectedPin: Esp32PinCapability;
  pinConfig: Esp32PinRuntimeConfig;
  pwm: Esp32PwmConfig;
  ledc: Esp32LedcMetrics;
  adc: Esp32AdcConfig;
  adcPin: Esp32PinCapability | undefined;
}): string {
  const { framework, selectedPin, pinConfig, pwm, ledc, adc, adcPin } = params;
  const attenInfo = ESP32_ADC_ATTENUATION_TABLE[adc.attenuation];

  const arduinoPinMode = !selectedPin.canOutput
    ? 'INPUT'
    : pinConfig.mode === 'output'
      ? 'OUTPUT'
      : pinConfig.mode === 'input_pullup'
        ? 'INPUT_PULLUP'
        : pinConfig.mode === 'input_pulldown'
          ? 'INPUT_PULLDOWN'
          : 'INPUT';

  if (framework === 'arduino') {
    return `#include <Arduino.h>

constexpr uint8_t PIN_GPIO = ${selectedPin.gpio};
constexpr uint8_t PIN_PWM  = ${pwm.pin};
constexpr uint8_t PIN_ADC  = ${adc.pin};

void setup() {
  Serial.begin(115200);
  pinMode(PIN_GPIO, ${arduinoPinMode});
${pinConfig.mode === 'output' && selectedPin.canOutput ? `  digitalWrite(PIN_GPIO, ${pinConfig.outputLevel === 1 ? 'HIGH' : 'LOW'});\n` : ''}
  // LEDC PWM: ${pwm.frequencyHz} Hz, ${ledc.effectiveBits}-bit (Channel ${pwm.channel})
  ledcAttachChannel(PIN_PWM, ${pwm.frequencyHz}, ${ledc.effectiveBits}, ${pwm.channel});
  ledcWriteChannel(${pwm.channel}, ${ledc.dutyRaw}); // ${ledc.dutyPct.toFixed(1)}% duty

  // SAR ADC (${adc.resolutionBits}-bit, ${attenInfo.label})
  analogReadResolution(${adc.resolutionBits});
  analogSetPinAttenuation(PIN_ADC, ${attenInfo.arduinoEnum});
}

void loop() {
  int rawAdc = analogRead(PIN_ADC);
  int mV     = analogReadMilliVolts(PIN_ADC);
${
  pwm.linkToAdc
    ? `  uint32_t duty = map(rawAdc, 0, ${Math.pow(2, adc.resolutionBits) - 1}, 0, ${ledc.maxDutyCount});\n  ledcWriteChannel(${pwm.channel}, duty);`
    : `  Serial.printf("ADC=%d (%d mV)\\n", rawAdc, mV);`
}
  delay(20);
}`;
  }

  const idfMode = !selectedPin.canOutput
    ? 'GPIO_MODE_INPUT'
    : pinConfig.mode === 'output'
      ? 'GPIO_MODE_OUTPUT'
      : 'GPIO_MODE_INPUT';
  const idfPullUp = pinConfig.mode === 'input_pullup' && selectedPin.hasInternalPull ? 'GPIO_PULLUP_ENABLE' : 'GPIO_PULLUP_DISABLE';
  const idfPullDn = pinConfig.mode === 'input_pulldown' && selectedPin.hasInternalPull ? 'GPIO_PULLDOWN_ENABLE' : 'GPIO_PULLDOWN_DISABLE';
  const adcUnitStr = adcPin?.adcUnit === 2 ? 'ADC_UNIT_2' : 'ADC_UNIT_1';
  const adcChStr = `ADC_CHANNEL_${adcPin?.adcChannel ?? 0}`;

  return `#include "driver/gpio.h"
#include "driver/ledc.h"
#include "esp_adc/adc_oneshot.h"

void app_main(void) {
  gpio_config_t io_conf = {
    .pin_bit_mask = (1ULL << ${selectedPin.gpio}),
    .mode = ${idfMode},
    .pull_up_en = ${idfPullUp},
    .pull_down_en = ${idfPullDn},
  };
  gpio_config(&io_conf);
${pinConfig.mode === 'output' && selectedPin.canOutput ? `  gpio_set_level(GPIO_NUM_${selectedPin.gpio}, ${pinConfig.outputLevel});\n` : ''}
  ledc_timer_config_t pwm_timer = {
    .speed_mode = LEDC_LOW_SPEED_MODE,
    .duty_resolution = LEDC_TIMER_${ledc.effectiveBits}_BIT,
    .timer_num = LEDC_TIMER_0,
    .freq_hz = ${pwm.frequencyHz},
    .clk_cfg = LEDC_AUTO_CLK,
  };
  ledc_timer_config(&pwm_timer);

  ledc_channel_config_t pwm_ch = {
    .gpio_num = ${pwm.pin},
    .speed_mode = LEDC_LOW_SPEED_MODE,
    .channel = LEDC_CHANNEL_${pwm.channel},
    .timer_sel = LEDC_TIMER_0,
    .duty = ${ledc.dutyRaw}, // ${ledc.dutyPct.toFixed(1)}% of ${ledc.maxDutyCount}
  };
  ledc_channel_config(&pwm_ch);

  adc_oneshot_unit_handle_t adc_handle;
  adc_oneshot_unit_init_cfg_t init_cfg = { .unit_id = ${adcUnitStr} };
  adc_oneshot_new_unit(&init_cfg, &adc_handle);

  adc_oneshot_chan_cfg_t chan_cfg = {
    .atten = ${attenInfo.idfEnum},
    .bitwidth = ADC_BITWIDTH_${adc.resolutionBits},
  };
  adc_oneshot_config_channel(adc_handle, ${adcChStr}, &chan_cfg);
}`;
}
