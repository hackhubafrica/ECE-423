import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Link2,
  RotateCcw,
  ShieldAlert,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  computeEsp32AdcMetrics,
  computeEsp32LedcMetrics,
  computeEsp32RegisterSnapshot,
  createInitialEsp32GpioMap,
  ESP32_ADC_ATTENUATION_TABLE,
  ESP32_DEVKIT_PINS,
  ESP32_LAB_PRESETS,
  Esp32AdcAttenuation,
  Esp32AdcConfig,
  Esp32CodeFramework,
  Esp32ExternalStimulus,
  Esp32GpioMode,
  Esp32PinCapability,
  Esp32PinRuntimeConfig,
  Esp32PwmConfig,
  esp32FreqHzToSlider,
  formatDurationSeconds,
  formatEsp32Freq,
  formatHex32,
  generateEsp32CodeSnippet,
  pickOscilloscopeTimePerDiv,
  resolveEsp32PinState,
  sliderToEsp32FreqHz,
} from '../../utils/esp32PeripheralModel';

interface LeftRightRow {
  row: number;
  left: { kind: 'power' | 'ctrl'; label: string } | { kind: 'gpio'; gpio: number };
  right: { kind: 'power' | 'ctrl'; label: string } | { kind: 'gpio'; gpio: number };
}

const DEVKIT_30PIN_LAYOUT: LeftRightRow[] = [
  { row: 0, left: { kind: 'power', label: '3V3' }, right: { kind: 'power', label: 'VIN' } },
  { row: 1, left: { kind: 'ctrl', label: 'EN' }, right: { kind: 'power', label: 'GND' } },
  { row: 2, left: { kind: 'gpio', gpio: 36 }, right: { kind: 'gpio', gpio: 23 } },
  { row: 3, left: { kind: 'gpio', gpio: 39 }, right: { kind: 'gpio', gpio: 22 } },
  { row: 4, left: { kind: 'gpio', gpio: 34 }, right: { kind: 'gpio', gpio: 1 } },
  { row: 5, left: { kind: 'gpio', gpio: 35 }, right: { kind: 'gpio', gpio: 3 } },
  { row: 6, left: { kind: 'gpio', gpio: 32 }, right: { kind: 'gpio', gpio: 21 } },
  { row: 7, left: { kind: 'gpio', gpio: 33 }, right: { kind: 'gpio', gpio: 19 } },
  { row: 8, left: { kind: 'gpio', gpio: 25 }, right: { kind: 'gpio', gpio: 18 } },
  { row: 9, left: { kind: 'gpio', gpio: 26 }, right: { kind: 'gpio', gpio: 5 } },
  { row: 10, left: { kind: 'gpio', gpio: 27 }, right: { kind: 'gpio', gpio: 17 } },
  { row: 11, left: { kind: 'gpio', gpio: 14 }, right: { kind: 'gpio', gpio: 16 } },
  { row: 12, left: { kind: 'gpio', gpio: 12 }, right: { kind: 'gpio', gpio: 4 } },
  { row: 13, left: { kind: 'power', label: 'GND' }, right: { kind: 'gpio', gpio: 2 } },
  { row: 14, left: { kind: 'gpio', gpio: 13 }, right: { kind: 'gpio', gpio: 15 } },
];

const PIN_MAP = new Map<number, Esp32PinCapability>(
  ESP32_DEVKIT_PINS.map((p) => [p.gpio, p])
);

const OUTPUT_CAPABLE_PINS = ESP32_DEVKIT_PINS.filter((p) => p.canOutput);
const ADC_CAPABLE_PINS = ESP32_DEVKIT_PINS.filter((p) => p.adcUnit !== null);

export const ESP32PeripheralLab: React.FC = () => {
  const initialPreset = ESP32_LAB_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [selectedGpio, setSelectedGpio] = useState<number>(initialPreset.selectedGpio);
  const [gpioConfigs, setGpioConfigs] = useState<Record<number, Esp32PinRuntimeConfig>>(() => {
    const base = createInitialEsp32GpioMap();
    for (const [k, patch] of Object.entries(initialPreset.gpioPatch)) {
      const g = Number(k);
      if (base[g] && patch) base[g] = { ...base[g], ...patch };
    }
    return base;
  });

  const [pwmConfig, setPwmConfig] = useState<Esp32PwmConfig>(initialPreset.pwm);
  const [scopeZoom, setScopeZoom] = useState<0.5 | 1 | 2>(1);
  const [adcConfig, setAdcConfig] = useState<Esp32AdcConfig>(initialPreset.adc);
  const [codeFramework, setCodeFramework] = useState<Esp32CodeFramework>('arduino');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const selectedPinCap = PIN_MAP.get(selectedGpio) ?? ESP32_DEVKIT_PINS[0];
  const selectedPinCfg = gpioConfigs[selectedPinCap.gpio];
  const selectedPinResolved = useMemo(
    () => resolveEsp32PinState(selectedPinCap, selectedPinCfg),
    [selectedPinCap, selectedPinCfg]
  );

  const registerSnapshot = useMemo(
    () => computeEsp32RegisterSnapshot(gpioConfigs),
    [gpioConfigs]
  );

  const adcPinCap = PIN_MAP.get(adcConfig.pin);
  const adcMetrics = useMemo(
    () => computeEsp32AdcMetrics(adcConfig, adcPinCap),
    [adcConfig, adcPinCap]
  );

  const linkedDutyPct = pwmConfig.linkToAdc ? adcMetrics.normalizedPct : pwmConfig.dutyPct;
  const ledcMetrics = useMemo(
    () => computeEsp32LedcMetrics(pwmConfig, linkedDutyPct),
    [pwmConfig, linkedDutyPct]
  );

  const gpio2Resolved = useMemo(() => {
    const cap = PIN_MAP.get(2)!;
    return resolveEsp32PinState(cap, gpioConfigs[2]);
  }, [gpioConfigs]);

  const gpio0Cfg = gpioConfigs[0];
  const gpio0Cap = PIN_MAP.get(0)!;
  const gpio0Resolved = useMemo(
    () => resolveEsp32PinState(gpio0Cap, gpio0Cfg),
    [gpio0Cap, gpio0Cfg]
  );

  const liveCode = useMemo(
    () =>
      generateEsp32CodeSnippet({
        framework: codeFramework,
        selectedPin: selectedPinCap,
        pinConfig: selectedPinCfg,
        pwm: pwmConfig,
        ledc: ledcMetrics,
        adc: adcConfig,
        adcPin: adcPinCap,
      }),
    [codeFramework, selectedPinCap, selectedPinCfg, pwmConfig, ledcMetrics, adcConfig, adcPinCap]
  );

  const applyPreset = (presetId: string) => {
    const preset = ESP32_LAB_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const base = createInitialEsp32GpioMap();
    for (const [k, patch] of Object.entries(preset.gpioPatch)) {
      const g = Number(k);
      if (base[g] && patch) base[g] = { ...base[g], ...patch };
    }
    setActivePresetId(preset.id);
    setSelectedGpio(preset.selectedGpio);
    setGpioConfigs(base);
    setPwmConfig(preset.pwm);
    setAdcConfig(preset.adc);
  };

  const updatePinConfig = (gpio: number, patch: Partial<Esp32PinRuntimeConfig>) => {
    setGpioConfigs((prev) => ({
      ...prev,
      [gpio]: { ...prev[gpio], ...patch },
    }));
  };

  const handleModeChange = (mode: Esp32GpioMode) => {
    if (!selectedPinCap.canOutput && mode === 'output') return;
    if (!selectedPinCap.hasInternalPull && (mode === 'input_pullup' || mode === 'input_pulldown')) {
      return;
    }
    updatePinConfig(selectedPinCap.gpio, { mode });
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(liveCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  // Real-time 10-division oscilloscope geometry & time-division scaling
  const oscilloscopeGeometry = useMemo(() => {
    const xStart = 38;
    const width = 420; // 10 divisions * 42px
    const divCount = 10;
    const divWidth = width / divCount;
    const yHigh = 28;
    const yLow = 114;

    const timePerDivS = pickOscilloscopeTimePerDiv(ledcMetrics.periodS, scopeZoom);
    const windowTotalS = timePerDivS * divCount;
    const cyclesInWindow = windowTotalS / ledcMetrics.periodS;
    const dutyFrac = Math.max(0, Math.min(1, ledcMetrics.dutyPct / 100));
    const yAvg = yLow - dutyFrac * (yLow - yHigh);

    let wavePath = '';
    if (dutyFrac <= 0.001) {
      wavePath = `M ${xStart} ${yLow} L ${xStart + width} ${yLow}`;
    } else if (dutyFrac >= 0.999) {
      wavePath = `M ${xStart} ${yHigh} L ${xStart + width} ${yHigh}`;
    } else {
      const maxDrawableCycles = Math.min(48, Math.ceil(cyclesInWindow) + 1);
      const segments: string[] = [];
      for (let c = 0; c < maxDrawableCycles; c++) {
        const tStart = c * ledcMetrics.periodS;
        const tFall = tStart + ledcMetrics.periodS * dutyFrac;
        const tEnd = (c + 1) * ledcMetrics.periodS;
        if (tStart >= windowTotalS) break;

        const xRise = xStart + (tStart / windowTotalS) * width;
        const xFall = xStart + Math.min(1, tFall / windowTotalS) * width;
        const xNext = xStart + Math.min(1, tEnd / windowTotalS) * width;

        if (c === 0) {
          segments.push(`M ${xRise.toFixed(1)} ${yLow}`);
        }
        segments.push(`L ${xRise.toFixed(1)} ${yHigh}`);
        segments.push(`L ${xFall.toFixed(1)} ${yHigh}`);
        if (tFall < windowTotalS) {
          segments.push(`L ${xFall.toFixed(1)} ${yLow}`);
          segments.push(`L ${xNext.toFixed(1)} ${yLow}`);
        }
      }
      wavePath = segments.join(' ');
    }

    const cycleWidthPx = (ledcMetrics.periodS / windowTotalS) * width;
    const highWidthPx = cycleWidthPx * dutyFrac;

    return {
      xStart,
      width,
      divCount,
      divWidth,
      yHigh,
      yLow,
      yAvg,
      timePerDivS,
      timePerDivLabel: formatDurationSeconds(timePerDivS),
      windowTotalS,
      windowTotalLabel: formatDurationSeconds(windowTotalS),
      cyclesInWindow,
      cycleWidthPx,
      highWidthPx,
      wavePath,
    };
  }, [ledcMetrics.dutyPct, ledcMetrics.periodS, scopeZoom]);

  // Build ADC transfer curve coordinates
  const adcChartGeometry = useMemo(() => {
    const plotX = 48;
    const plotY = 20;
    const plotW = 404;
    const plotH = 112;
    const vMaxAxis = 3.5;

    const toX = (v: number) => plotX + (Math.max(0, Math.min(vMaxAxis, v)) / vMaxAxis) * plotW;
    const toY = (code: number) =>
      plotY + plotH - (Math.max(0, Math.min(adcMetrics.maxCode, code)) / adcMetrics.maxCode) * plotH;

    const clampX = toX(adcMetrics.vMax);
    const linearEndX = toX(adcMetrics.linearEndV);
    const ptX = toX(adcConfig.inputVoltageV);
    const ptY = toY(adcMetrics.rawCode);

    const curvePath = `M ${toX(0).toFixed(1)} ${toY(0).toFixed(1)} L ${clampX.toFixed(
      1
    )} ${toY(adcMetrics.maxCode).toFixed(1)} L ${toX(vMaxAxis).toFixed(
      1
    )} ${toY(adcMetrics.maxCode).toFixed(1)}`;

    return { plotX, plotY, plotW, plotH, clampX, linearEndX, ptX, ptY, curvePath, vMaxAxis };
  }, [adcConfig.inputVoltageV, adcMetrics.linearEndV, adcMetrics.maxCode, adcMetrics.rawCode, adcMetrics.vMax]);

  const activePreset = ESP32_LAB_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div className="space-y-6">
      {/* Header & Presets Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>ESP-WROOM-32 DevKit v1</span>
              <span aria-hidden="true">·</span>
              <span>3.3 V Logic</span>
              <span aria-hidden="true">·</span>
              <span>80 MHz APB LEDC</span>
              <span aria-hidden="true">·</span>
              <span>12-Bit SAR ADC</span>
            </div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              ESP32 GPIO Matrix, LEDC PWM &amp; SAR ADC Lab
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Test authentic ESP32 DevKit v1 pin rules, inspect memory-mapped GPIO registers, drive live LEDC PWM waveforms, and measure quantized ADC conversion curves side-by-side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => applyPreset(ESP32_LAB_PRESETS[0].id)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Board</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ESP32_LAB_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
        {activePreset && (
          <p className="text-xs text-slate-600 dark:text-slate-400">{activePreset.summary}</p>
        )}
      </div>

      {/* Zone 1A: DevKit v1 Pinout + GPIO Matrix & Register Telemetry */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive 30-Pin DevKit v1 Board */}
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
                Interactive DevKit v1 Pinout (30-Pin)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any GPIO header pin or press onboard BOOT (GPIO0) to inspect hardware state.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              <span>
                Onboard LED (GPIO2):{' '}
                <strong className={gpio2Resolved.logicLevel === 1 ? 'text-sky-700 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'}>
                  {gpio2Resolved.logicLevel === 1 ? 'ON' : 'OFF'}
                </strong>
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 p-4 text-slate-100">
            {/* ESP-WROOM-32 Module Can + Onboard Controls */}
            <div className="mb-3 rounded border border-slate-700 bg-slate-900 px-3 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold text-slate-200">
                  ESP-WROOM-32 Dual-Core Xtensa LX6
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500">
                  VDD 3.3 V · Flash SPI 4 MB · Integrated RF Shield
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Onboard GPIO2 Blue LED */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    className={`inline-block h-3 w-3 rounded-sm border ${
                      gpio2Resolved.logicLevel === 1
                        ? 'border-sky-300 dark:border-sky-700/70 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]'
                        : 'border-slate-600 bg-slate-800'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] text-slate-300">D2 LED</span>
                </div>

                {/* Onboard BOOT GPIO0 Tactile Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGpio(0);
                    updatePinConfig(0, {
                      mode: 'input_pullup',
                      externalStimulus: gpio0Cfg.externalStimulus === 'low' ? 'floating' : 'low',
                    });
                  }}
                  className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    gpio0Resolved.logicLevel === 0
                      ? 'border-amber-400 dark:border-amber-600 bg-amber-500/20 text-amber-200'
                      : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  BOOT (GPIO0): {gpio0Resolved.logicLevel === 0 ? 'PRESSED (LOW)' : 'RELEASED (HIGH)'}
                </button>
              </div>
            </div>

            {/* Dual 15-pin Headers */}
            <div className="grid grid-cols-2 gap-3 font-mono text-[11px] tabular-nums">
              <div className="space-y-1">
                {DEVKIT_30PIN_LAYOUT.map(({ row, left }) => {
                  if (left.kind !== 'gpio') {
                    return (
                      <div
                        key={`l-non-${row}`}
                        className="flex items-center justify-between rounded border border-slate-800 bg-slate-900/60 px-2.5 py-1 text-slate-400 dark:text-slate-500"
                      >
                        <span>{left.label}</span>
                        <span>{left.kind === 'power' ? 'PWR' : 'RST'}</span>
                      </div>
                    );
                  }
                  const cap = PIN_MAP.get(left.gpio)!;
                  const cfg = gpioConfigs[left.gpio];
                  const res = resolveEsp32PinState(cap, cfg);
                  const isSel = selectedGpio === left.gpio;
                  const isPwm = pwmConfig.pin === left.gpio;
                  const isAdc = adcConfig.pin === left.gpio;
                  return (
                    <button
                      key={`l-gpio-${left.gpio}`}
                      type="button"
                      onClick={() => setSelectedGpio(left.gpio)}
                      className={`cursor-pointer w-full flex items-center justify-between rounded border px-2.5 py-1 text-left transition-colors ${
                        isSel
                          ? 'border-sky-400 dark:border-sky-600 bg-sky-950/90 text-white'
                          : 'border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200'
                      }`}
                    >
                      <span className="truncate font-semibold">{cap.label}</span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {isPwm && <span className="text-sky-300">PWM</span>}
                        {isAdc && <span className="text-amber-300">ADC</span>}
                        {!cap.canOutput && <span className="text-slate-400 dark:text-slate-500">IN</span>}
                        <span
                          className={
                            res.hasContention
                              ? 'text-rose-400 font-bold'
                              : res.logicLevel === 1
                                ? 'text-emerald-400 font-bold'
                                : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {res.hasContention ? 'ERR' : res.isFloating ? 'FLT' : res.logicLevel === 1 ? '1' : '0'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                {DEVKIT_30PIN_LAYOUT.map(({ row, right }) => {
                  if (right.kind !== 'gpio') {
                    return (
                      <div
                        key={`r-non-${row}`}
                        className="flex items-center justify-between rounded border border-slate-800 bg-slate-900/60 px-2.5 py-1 text-slate-400 dark:text-slate-500"
                      >
                        <span>{right.kind === 'power' ? 'PWR' : 'RST'}</span>
                        <span>{right.label}</span>
                      </div>
                    );
                  }
                  const cap = PIN_MAP.get(right.gpio)!;
                  const cfg = gpioConfigs[right.gpio];
                  const res = resolveEsp32PinState(cap, cfg);
                  const isSel = selectedGpio === right.gpio;
                  const isPwm = pwmConfig.pin === right.gpio;
                  const isAdc = adcConfig.pin === right.gpio;
                  return (
                    <button
                      key={`r-gpio-${right.gpio}`}
                      type="button"
                      onClick={() => setSelectedGpio(right.gpio)}
                      className={`cursor-pointer w-full flex items-center justify-between rounded border px-2.5 py-1 text-left transition-colors ${
                        isSel
                          ? 'border-sky-400 dark:border-sky-600 bg-sky-950/90 text-white'
                          : 'border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={
                            res.hasContention
                              ? 'text-rose-400 font-bold'
                              : res.logicLevel === 1
                                ? 'text-emerald-400 font-bold'
                                : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {res.hasContention ? 'ERR' : res.isFloating ? 'FLT' : res.logicLevel === 1 ? '1' : '0'}
                        </span>
                        {isPwm && <span className="text-sky-300">PWM</span>}
                        {isAdc && <span className="text-amber-300">ADC</span>}
                      </span>
                      <span className="truncate font-semibold">{cap.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Selected GPIO Controller & 32-Bit Register Readouts */}
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Selected Pin Hardware Inspector
                </div>
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50 font-mono">
                  {selectedPinCap.label}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {selectedPinCap.defaultSafeNote}
                </p>
              </div>

              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-sans">Measured State</div>
                <div
                  className={`text-sm font-bold ${
                    selectedPinResolved.hasContention
                      ? 'text-rose-700 dark:text-rose-300'
                      : selectedPinResolved.logicLevel === 1
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {selectedPinResolved.hasContention
                    ? 'CONTENTION'
                    : selectedPinResolved.isFloating
                      ? 'FLOATING (~1.45 V)'
                      : selectedPinResolved.logicLevel === 1
                        ? 'HIGH · 3.30 V'
                        : 'LOW · 0.00 V'}
                </div>
              </div>
            </div>

            {/* Direction / Pull Configuration */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                GPIO Direction &amp; Internal Pull Resistor
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'input', label: 'INPUT' },
                    { id: 'output', label: 'OUTPUT' },
                    { id: 'input_pullup', label: 'INPUT_PULLUP' },
                    { id: 'input_pulldown', label: 'INPUT_PULLDOWN' },
                  ] as { id: Esp32GpioMode; label: string }[]
                ).map((m) => {
                  const disabled =
                    (!selectedPinCap.canOutput && m.id === 'output') ||
                    (!selectedPinCap.hasInternalPull &&
                      (m.id === 'input_pullup' || m.id === 'input_pulldown'));
                  const active = selectedPinCfg.mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleModeChange(m.id)}
                      className={`rounded-lg border px-2.5 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                        disabled
                          ? 'cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                          : active
                            ? 'cursor-pointer border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-100'
                            : 'cursor-pointer border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Output Latch vs External Stimulus */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  CPU Output Latch (GPIO_OUT_REG)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[0, 1].map((lvl) => {
                    const disabled = !selectedPinCap.canOutput || selectedPinCfg.mode !== 'output';
                    const active = selectedPinCfg.outputLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          updatePinConfig(selectedPinCap.gpio, { outputLevel: lvl as 0 | 1 })
                        }
                        className={`rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                          disabled
                            ? 'cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                            : active
                              ? lvl === 1
                                ? 'cursor-pointer border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                                : 'cursor-pointer border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                              : 'cursor-pointer border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {lvl === 1 ? 'Drive HIGH (1)' : 'Drive LOW (0)'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  External Breadboard Signal
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'floating', label: 'Float' },
                      { id: 'low', label: 'GND (0)' },
                      { id: 'high', label: '3.3V (1)' },
                    ] as { id: Esp32ExternalStimulus; label: string }[]
                  ).map((stim) => {
                    const active = selectedPinCfg.externalStimulus === stim.id;
                    return (
                      <button
                        key={stim.id}
                        type="button"
                        onClick={() =>
                          updatePinConfig(selectedPinCap.gpio, { externalStimulus: stim.id })
                        }
                        className={`cursor-pointer rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {stim.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Hardware Alerts (Dual-coded Icon + Explicit Status Text) */}
            {(selectedPinResolved.constraintNote || selectedPinResolved.strappingAlert) && (
              <div className="space-y-2">
                {selectedPinResolved.constraintNote && (
                  <div
                    className={`rounded-lg border p-3 text-xs flex items-start gap-2.5 ${
                      selectedPinResolved.hasContention
                        ? 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
                        : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">
                        {selectedPinResolved.hasContention
                          ? 'BUS CONTENTION ERROR: '
                          : 'INPUT-ONLY CONSTRAINT: '}
                      </span>
                      <span>{selectedPinResolved.constraintNote}</span>
                    </div>
                  </div>
                )}

                {selectedPinResolved.strappingAlert && (
                  <div className="rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">BOOT STRAPPING ADVISORY: </span>
                      <span>{selectedPinResolved.strappingAlert}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live ESP32 Memory-Mapped 32-Bit GPIO Registers */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                ESP32 Memory-Mapped GPIO Registers
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">APB Peripheral Base 0x3FF44000</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums text-xs">
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">GPIO_ENABLE_REG</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {formatHex32(registerSnapshot.gpioEnableReg)}
                </div>
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">GPIO_OUT_REG</div>
                <div className="font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">
                  {formatHex32(registerSnapshot.gpioOutReg)}
                </div>
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">GPIO_IN_REG (0–31)</div>
                <div className="font-bold text-sky-900 dark:text-sky-200 mt-0.5">
                  {formatHex32(registerSnapshot.gpioInReg)}
                </div>
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">GPIO_IN1_REG (32–39)</div>
                <div className="font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">
                  {formatHex32(registerSnapshot.gpioIn1Reg)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zone 1B: Side-by-Side Live PWM Oscilloscope & 12-Bit ADC Transfer Curve */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT: LEDC PWM Oscilloscope + PWM Configuration Panel */}
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                16-Channel LEDC Hardware Timer · 80 MHz APB Clock
              </div>
              <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
                Live PWM Oscilloscope
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-mono">
                {(
                  [
                    { z: 0.5, lbl: '0.5×' },
                    { z: 1, lbl: 'Auto' },
                    { z: 2, lbl: '2×' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.lbl}
                    type="button"
                    onClick={() => setScopeZoom(item.z)}
                    className={`cursor-pointer rounded px-2 py-1 font-semibold transition-colors whitespace-nowrap ${
                      scopeZoom === item.z
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.lbl}
                  </button>
                ))}
              </div>
              <div className="font-mono tabular-nums text-right text-xs">
                <div className="font-bold text-sky-900 dark:text-sky-200">
                  {formatEsp32Freq(ledcMetrics.frequencyHz)} · {ledcMetrics.dutyPct.toFixed(1)}%
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  TB {oscilloscopeGeometry.timePerDivLabel}/div · Vavg {ledcMetrics.averageVoltageV.toFixed(2)}V
                </div>
              </div>
            </div>
          </div>

          {/* Oscilloscope Screen (10 Horizontal Divisions) */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-300 border-b border-slate-800 pb-2">
              <span>
                CH1: <strong className="text-sky-300">GPIO{pwmConfig.pin}</strong> · 3.30 Vpp
              </span>
              <span>
                Time/Div: <strong className="text-emerald-300">{oscilloscopeGeometry.timePerDivLabel}/div</strong>
              </span>
              <span>
                Span: <strong className="text-slate-100">{oscilloscopeGeometry.windowTotalLabel}</strong> ({oscilloscopeGeometry.cyclesInWindow.toFixed(1)} cycles)
              </span>
            </div>

            <svg
              viewBox="0 0 476 148"
              className="w-full h-44"
              role="img"
              aria-label={`PWM oscilloscope waveform at ${formatEsp32Freq(ledcMetrics.frequencyHz)} with ${oscilloscopeGeometry.timePerDivLabel} per division and ${ledcMetrics.dutyPct.toFixed(1)} percent duty`}
            >
              {/* Horizontal Voltage Grid */}
              {[28, 71, 114].map((y) => (
                <line
                  key={`h-${y}`}
                  x1={oscilloscopeGeometry.xStart}
                  y1={y}
                  x2={oscilloscopeGeometry.xStart + oscilloscopeGeometry.width}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              ))}

              {/* 10 Vertical Time-Division Lines */}
              {Array.from({ length: oscilloscopeGeometry.divCount + 1 }, (_, divIdx) => {
                const x = oscilloscopeGeometry.xStart + divIdx * oscilloscopeGeometry.divWidth;
                const isMajor = divIdx % 2 === 0;
                return (
                  <g key={`v-${divIdx}`}>
                    <line
                      x1={x}
                      y1={16}
                      x2={x}
                      y2={122}
                      stroke={isMajor ? 'var(--theme-wire)' : '#1e293b'}
                      strokeWidth={isMajor ? 1.1 : 0.8}
                    />
                    {isMajor && (
                      <text
                        x={x}
                        y={133}
                        textAnchor={divIdx === 0 ? 'start' : divIdx === 10 ? 'end' : 'middle'}
                        fontSize="8.5"
                        fontFamily="monospace"
                        fill="#94a3b8"
                      >
                        {divIdx === 0 ? '0' : formatDurationSeconds(divIdx * oscilloscopeGeometry.timePerDivS)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Y-Axis Voltage Labels */}
              <text x={32} y={32} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#94a3b8">
                3.3V
              </text>
              <text x={32} y={74} textAnchor="end" fontSize="9" fontFamily="monospace" fill="var(--theme-muted)">
                1.65
              </text>
              <text x={32} y={118} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#94a3b8">
                0.0V
              </text>

              {/* Average Voltage Reference Line */}
              <g>
                <line
                  x1={oscilloscopeGeometry.xStart}
                  y1={oscilloscopeGeometry.yAvg}
                  x2={oscilloscopeGeometry.xStart + oscilloscopeGeometry.width}
                  y2={oscilloscopeGeometry.yAvg}
                  stroke="#f59e0b"
                  strokeDasharray="5 4"
                  strokeWidth={1.3}
                />
                <text
                  x={oscilloscopeGeometry.xStart + oscilloscopeGeometry.width - 4}
                  y={Math.max(24, oscilloscopeGeometry.yAvg - 4)}
                  textAnchor="end"
                  fontSize="9"
                  fontFamily="monospace"
                  fill="#fbbf24"
                >
                  Vavg {ledcMetrics.averageVoltageV.toFixed(2)}V
                </text>
              </g>

              {/* Real-Time PWM Waveform */}
              <path
                d={oscilloscopeGeometry.wavePath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={2.3}
                strokeLinejoin="round"
              />

              {/* First-Cycle Period Bracket */}
              {oscilloscopeGeometry.cycleWidthPx <= oscilloscopeGeometry.width && (
                <g>
                  <line
                    x1={oscilloscopeGeometry.xStart}
                    y1={142}
                    x2={oscilloscopeGeometry.xStart + oscilloscopeGeometry.cycleWidthPx}
                    y2={142}
                    stroke="#38bdf8"
                    strokeWidth={1.2}
                  />
                  <text
                    x={Math.min(
                      450,
                      Math.max(92, oscilloscopeGeometry.xStart + oscilloscopeGeometry.cycleWidthPx / 2)
                    )}
                    y={146}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="monospace"
                    fill="var(--theme-grid-dot)"
                  >
                    T = {ledcMetrics.periodFormatted} · t_on = {ledcMetrics.highTimeFormatted}
                  </text>
                </g>
              )}
            </svg>

            {/* Simulated Actuator Output Bar (LED Glow + Servo Angle if 50 Hz) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-2.5 text-xs font-mono text-slate-300">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-block h-4 w-4 rounded border border-sky-400 dark:border-sky-600"
                  style={{
                    backgroundColor: `rgba(56, 189, 248, ${Math.max(0.08, ledcMetrics.dutyPct / 100)})`,
                    boxShadow:
                      ledcMetrics.dutyPct > 10
                        ? `0 0 ${Math.round(ledcMetrics.dutyPct / 7)}px rgba(56, 189, 248, 0.75)`
                        : 'none',
                  }}
                  aria-hidden="true"
                />
                <span>
                  GPIO{pwmConfig.pin} Output:{' '}
                  <strong className="text-white">{ledcMetrics.dutyPct.toFixed(1)}%</strong> ({ledcMetrics.dutyRaw}/{ledcMetrics.maxDutyCount})
                </span>
              </div>
              {ledcMetrics.servoPulseAngleDeg !== null && (
                <div className="text-amber-300">
                  Servo Pulse: <strong>{ledcMetrics.servoPulseAngleDeg}°</strong>
                </div>
              )}
            </div>
          </div>

          {/* PWM Resolution Clamped Warning */}
          {ledcMetrics.isResolutionClamped && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">APB CLOCK RESOLUTION CLAMP: </span>
                <span>
                  At {formatEsp32Freq(ledcMetrics.frequencyHz)}, 80 MHz APB clock allows at most{' '}
                  <strong>{ledcMetrics.maxAllowedBits}-bit</strong> ({ledcMetrics.dutySteps.toLocaleString()} steps). Requested{' '}
                  {pwmConfig.resolutionBits}-bit is clamped automatically.
                </span>
              </div>
            </div>
          )}

          {/* Dedicated PWM Configuration Control Panel */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
              <h4 className="font-bold text-slate-950 dark:text-slate-50">PWM Configuration</h4>
              <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
                Max @ {formatEsp32Freq(ledcMetrics.frequencyHz)}: {ledcMetrics.maxAllowedBits}-bit · ΔDuty = {ledcMetrics.dutyStepPct.toFixed(2)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">PWM Output Pin</span>
                <select
                  value={pwmConfig.pin}
                  onChange={(e) =>
                    setPwmConfig((prev) => ({ ...prev, pin: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                >
                  {OUTPUT_CAPABLE_PINS.map((p) => (
                    <option key={p.gpio} value={p.gpio}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">LEDC Channel</span>
                <select
                  value={pwmConfig.channel}
                  onChange={(e) =>
                    setPwmConfig((prev) => ({ ...prev, channel: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                >
                  {Array.from({ length: 16 }, (_, ch) => (
                    <option key={ch} value={ch}>
                      Channel {ch}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Exact Frequency (Hz)</span>
                <input
                  type="number"
                  min={1}
                  max={40000000}
                  value={pwmConfig.frequencyHz}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(40_000_000, Number(e.target.value) || 1));
                    setPwmConfig((prev) => ({ ...prev, frequencyHz: val }));
                  }}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums"
                />
              </label>
            </div>

            {/* Frequency Slider (1 Hz - 40 MHz) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <label htmlFor="esp32-pwm-freq" className="font-sans font-semibold text-slate-700 dark:text-slate-300">
                  PWM Frequency (1 Hz – 40 MHz)
                </label>
                <span className="font-bold text-slate-950 dark:text-slate-50">
                  {formatEsp32Freq(ledcMetrics.frequencyHz)} · T = {ledcMetrics.periodFormatted}
                </span>
              </div>
              <input
                id="esp32-pwm-freq"
                type="range"
                min={0}
                max={1000}
                step={1}
                value={esp32FreqHzToSlider(pwmConfig.frequencyHz)}
                onChange={(e) =>
                  setPwmConfig((prev) => ({
                    ...prev,
                    frequencyHz: sliderToEsp32FreqHz(Number(e.target.value)),
                  }))
                }
                className="w-full"
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '1 Hz', f: 1 },
                  { label: '50 Hz Servo', f: 50 },
                  { label: '1 kHz', f: 1000 },
                  { label: '40 kHz', f: 40000 },
                  { label: '1 MHz', f: 1_000_000 },
                  { label: '10 MHz', f: 10_000_000 },
                  { label: '40 MHz Max', f: 40_000_000 },
                ].map((q) => (
                  <button
                    key={q.f}
                    type="button"
                    onClick={() => setPwmConfig((prev) => ({ ...prev, frequencyHz: q.f }))}
                    className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${
                      pwmConfig.frequencyHz === q.f
                        ? 'border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution Slider (1 - 16 bits) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <label htmlFor="esp32-pwm-res" className="font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Timer Resolution (1 – 16 bits)
                </label>
                <span className="font-bold text-indigo-950 dark:text-indigo-100">
                  {ledcMetrics.isResolutionClamped
                    ? `${pwmConfig.resolutionBits}-bit → Clamped ${ledcMetrics.effectiveBits}-bit`
                    : `${ledcMetrics.effectiveBits}-bit`}{' '}
                  ({ledcMetrics.dutySteps.toLocaleString()} levels)
                </span>
              </div>
              <input
                id="esp32-pwm-res"
                type="range"
                min={1}
                max={16}
                step={1}
                value={pwmConfig.resolutionBits}
                onChange={(e) =>
                  setPwmConfig((prev) => ({ ...prev, resolutionBits: Number(e.target.value) }))
                }
                className="w-full"
              />
            </div>

            {/* Duty Cycle Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <label htmlFor="esp32-pwm-duty" className="font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Duty Cycle {pwmConfig.linkToAdc ? '(Driven by ADC)' : '(0 – 100%)'}
                </label>
                <span className="font-bold text-sky-900 dark:text-sky-200">
                  {ledcMetrics.dutyPct.toFixed(1)}% · Count {ledcMetrics.dutyRaw} / {ledcMetrics.maxDutyCount}
                </span>
              </div>
              <input
                id="esp32-pwm-duty"
                type="range"
                min={0}
                max={100}
                step={0.5}
                disabled={pwmConfig.linkToAdc}
                value={pwmConfig.linkToAdc ? ledcMetrics.dutyPct : pwmConfig.dutyPct}
                onChange={(e) =>
                  setPwmConfig((prev) => ({ ...prev, dutyPct: Number(e.target.value) }))
                }
                className="w-full disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* RIGHT: 12-Bit SAR ADC Transfer Curve + Controls */}
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                12-Bit SAR ADC1 / ADC2 · Piecewise Attenuation Scaling
              </div>
              <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
                ADC Transfer Curve &amp; Quantizer
              </h3>
            </div>
            <div className="font-mono tabular-nums text-right text-xs">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                Raw {adcMetrics.rawCode} / {adcMetrics.maxCode} ({adcMetrics.measuredMv} mV)
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                1 LSB = {adcMetrics.lsbMv.toFixed(2)} mV · Err = {adcMetrics.quantErrorMv.toFixed(2)} mV
              </div>
            </div>
          </div>

          {/* Transfer Curve Plot */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2.5">
            <svg
              viewBox="0 0 476 142"
              className="w-full h-40"
              role="img"
              aria-label={`ESP32 ADC transfer curve reading ${adcMetrics.rawCode} at ${adcConfig.inputVoltageV.toFixed(2)} volts`}
            >
              {/* Saturated Region Shade */}
              <rect
                x={adcChartGeometry.clampX}
                y={adcChartGeometry.plotY}
                width={Math.max(
                  0,
                  adcChartGeometry.plotX + adcChartGeometry.plotW - adcChartGeometry.clampX
                )}
                height={adcChartGeometry.plotH}
                fill="rgba(225, 29, 72, 0.14)"
              />

              {/* Horizontal Grid */}
              {[0, 0.5, 1].map((frac) => {
                const y = adcChartGeometry.plotY + adcChartGeometry.plotH * frac;
                return (
                  <line
                    key={frac}
                    x1={adcChartGeometry.plotX}
                    y1={y}
                    x2={adcChartGeometry.plotX + adcChartGeometry.plotW}
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                );
              })}

              {/* Vertical Attenuation Ceiling Line */}
              <line
                x1={adcChartGeometry.clampX}
                y1={adcChartGeometry.plotY}
                x2={adcChartGeometry.clampX}
                y2={adcChartGeometry.plotY + adcChartGeometry.plotH}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                strokeWidth={1.3}
              />
              <text
                x={Math.min(448, adcChartGeometry.clampX - 4)}
                y={adcChartGeometry.plotY + 11}
                textAnchor="end"
                fontSize="9"
                fontFamily="monospace"
                fill="#fbbf24"
              >
                V_max {adcMetrics.vMax.toFixed(2)}V
              </text>

              {/* Y-Axis Code Labels */}
              <text x={42} y={24} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#94a3b8">
                {adcMetrics.maxCode}
              </text>
              <text x={42} y={79} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#94a3b8">
                {Math.round(adcMetrics.maxCode / 2)}
              </text>
              <text x={42} y={134} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#94a3b8">
                0
              </text>

              {/* X-Axis Voltage Labels */}
              {[0, 1.1, 2.2, 3.3].map((vTick) => {
                const vx =
                  adcChartGeometry.plotX +
                  (vTick / adcChartGeometry.vMaxAxis) * adcChartGeometry.plotW;
                return (
                  <text
                    key={vTick}
                    x={vx}
                    y={140}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fill="#94a3b8"
                  >
                    {vTick.toFixed(1)}V
                  </text>
                );
              })}

              {/* Transfer Curve */}
              <path
                d={adcChartGeometry.curvePath}
                fill="none"
                stroke="#34d399"
                strokeWidth={2.4}
                strokeLinejoin="round"
              />

              {/* Active Crosshair */}
              <line
                x1={adcChartGeometry.ptX}
                y1={adcChartGeometry.plotY}
                x2={adcChartGeometry.ptX}
                y2={adcChartGeometry.plotY + adcChartGeometry.plotH}
                stroke="var(--theme-wire-muted)"
                strokeDasharray="2 2"
                strokeWidth={1}
              />
              <circle
                cx={adcChartGeometry.ptX}
                cy={adcChartGeometry.ptY}
                r={5}
                fill={adcMetrics.isSaturated ? '#f43f5e' : '#10b981'}
                stroke="var(--theme-surface)"
                strokeWidth={1.6}
              />
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2.5 text-xs font-mono text-slate-300">
              <span>
                {adcPinCap?.label ?? `GPIO${adcConfig.pin}`} ·{' '}
                <strong>
                  ADC{adcPinCap?.adcUnit ?? 1}_CH{adcPinCap?.adcChannel ?? 0}
                </strong>
              </span>
              <span
                className={
                  adcMetrics.isAdc2WifiConflict
                    ? 'text-rose-400 font-bold'
                    : adcMetrics.isSaturated
                      ? 'text-rose-400 font-bold'
                      : adcMetrics.inNonLinearZone
                        ? 'text-amber-300 font-bold'
                        : 'text-emerald-400 font-bold'
                }
              >
                {adcMetrics.isAdc2WifiConflict
                  ? 'ADC2 LOCKED (WI-FI ACTIVE)'
                  : adcMetrics.isSaturated
                    ? 'SATURATED AT MAX CODE'
                    : adcMetrics.inNonLinearZone
                      ? 'UPPER NON-LINEAR REGION'
                      : 'LINEAR CONVERSION'}
              </span>
            </div>
          </div>

          {/* ADC Warnings */}
          {(adcMetrics.isAdc2WifiConflict || adcMetrics.isSaturated) && (
            <div className="space-y-2">
              {adcMetrics.isAdc2WifiConflict && (
                <div className="rounded-lg border border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-950 dark:text-rose-100 flex items-start gap-2">
                  <Wifi className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">ADC2 + WI-FI HARDWARE CONFLICT: </span>
                    <span>
                      Wi-Fi radio owns ADC2 while active. Move analog sensors to{' '}
                      <strong>ADC1 (GPIO32–GPIO39)</strong> for uninterrupted sampling.
                    </span>
                  </div>
                </div>
              )}
              {adcMetrics.isSaturated && (
                <div className="rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2">
                  <Zap className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">ADC INPUT CLIPPED: </span>
                    <span>
                      V_in ({adcConfig.inputVoltageV.toFixed(2)} V) exceeds the{' '}
                      {ESP32_ADC_ATTENUATION_TABLE[adcConfig.attenuation].label} ceiling. Increase attenuation or add a voltage divider.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ADC Parameter Controls */}
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">ADC Input Pin</span>
                <select
                  value={adcConfig.pin}
                  onChange={(e) =>
                    setAdcConfig((prev) => ({ ...prev, pin: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                >
                  {ADC_CAPABLE_PINS.map((p) => (
                    <option key={p.gpio} value={p.gpio}>
                      {p.label} (ADC{p.adcUnit})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Attenuation</span>
                <select
                  value={adcConfig.attenuation}
                  onChange={(e) =>
                    setAdcConfig((prev) => ({
                      ...prev,
                      attenuation: e.target.value as Esp32AdcAttenuation,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                >
                  {(
                    Object.keys(ESP32_ADC_ATTENUATION_TABLE) as Esp32AdcAttenuation[]
                  ).map((attKey) => (
                    <option key={attKey} value={attKey}>
                      {ESP32_ADC_ATTENUATION_TABLE[attKey].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Bit Width</span>
                <select
                  value={adcConfig.resolutionBits}
                  onChange={(e) =>
                    setAdcConfig((prev) => ({
                      ...prev,
                      resolutionBits: Number(e.target.value) as 9 | 10 | 11 | 12,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                >
                  {[9, 10, 11, 12].map((b) => (
                    <option key={b} value={b}>
                      {b}-bit (0–{Math.pow(2, b) - 1})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono tabular-nums">
                <label htmlFor="esp32-adc-vin" className="font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Analog Input Voltage V_in
                </label>
                <span className="font-bold text-slate-950 dark:text-slate-50">
                  {adcConfig.inputVoltageV.toFixed(2)} V → {adcMetrics.rawCode} counts
                </span>
              </div>
              <input
                id="esp32-adc-vin"
                type="range"
                min={0}
                max={3.5}
                step={0.01}
                value={adcConfig.inputVoltageV}
                onChange={(e) =>
                  setAdcConfig((prev) => ({ ...prev, inputVoltageV: Number(e.target.value) }))
                }
                className="w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() =>
                  setAdcConfig((prev) => ({ ...prev, wifiActive: !prev.wifiActive }))
                }
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  adcConfig.wifiActive
                    ? 'border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {adcConfig.wifiActive ? (
                  <Wifi className="w-3.5 h-3.5" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5" />
                )}
                <span>Wi-Fi Radio: {adcConfig.wifiActive ? 'Active' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPwmConfig((prev) => ({ ...prev, linkToAdc: !prev.linkToAdc }))
                }
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  pwmConfig.linkToAdc
                    ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  Link ADC → PWM Duty: {pwmConfig.linkToAdc ? 'Enabled' : 'Disabled'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Zone 2: Live Synchronized Firmware Snippet + Z80 Architecture Bridge */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
                Synchronized ESP32 Firmware Snippet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Updates live as you change GPIO mode, PWM frequency/duty, or ADC attenuation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5">
                {(
                  [
                    { id: 'arduino', label: 'Arduino Core' },
                    { id: 'espidf', label: 'ESP-IDF v5' },
                  ] as { id: Esp32CodeFramework; label: string }[]
                ).map((fw) => (
                  <button
                    key={fw.id}
                    type="button"
                    onClick={() => setCodeFramework(fw.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      codeFramework === fw.id
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {fw.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{liveCode}</code>
          </pre>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
              Architecture Comparison: Z80 Discrete vs. ESP32 SoC
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How classical ECE 382/481 chips map onto integrated ESP32 peripherals.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            <div className="py-3 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Parallel I/O: 8255 PPI vs. ESP32 GPIO Matrix
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Z80 configures 24 fixed pins via an 8-bit Control Word at decoded I/O ports. ESP32 exposes 32-bit memory-mapped registers (<span className="font-mono">GPIO_OUT_REG</span>) and routes peripherals dynamically to almost any output-capable pin.
              </p>
            </div>

            <div className="py-3 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Timers &amp; PWM: 8253 PIT vs. ESP32 LEDC Hardware
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                An 8253 PIT provides 3 × 16-bit external counters requiring separate LSB/MSB writes. ESP32 LEDC offers 16 autonomous hardware PWM channels clocked from 80 MHz APB with hardware fade engines.
              </p>
            </div>

            <div className="py-3 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Analog Sampling: 8-bit ADC0804 vs. Integrated 12-bit SAR ADC
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Discrete ADCs tie up 8 data lines plus <span className="font-mono">WR̅</span>/<span className="font-mono">INTR̅</span> handshake wiring. ESP32 integrates dual 12-bit SAR units (<span className="font-mono">4096</span> levels) with programmable attenuation—though <span className="font-mono">ADC2</span> yields priority when Wi-Fi transmits.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
