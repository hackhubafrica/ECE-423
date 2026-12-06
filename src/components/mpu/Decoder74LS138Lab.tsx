import React, { useMemo, useState } from 'react';
import {
  DECODER_PRESETS,
  Decoder74LS138Config,
  solve74LS138Decoder,
} from '../../utils/microprocessorMath';

export interface Decoder74LS138LabState {
  presetId: string;
  config: Decoder74LS138Config;
}

export function createInitialDecoderState(
  initialPresetId = 'exam_q6_cat2_q3_pio'
): Decoder74LS138LabState {
  const initial =
    DECODER_PRESETS.find((p) => p.id === initialPresetId) ?? DECODER_PRESETS[0];
  return {
    presetId: initial.id,
    config: initial.config,
  };
}

interface Decoder74LS138LabProps {
  initialPresetId?: string;
  externalState?: Decoder74LS138LabState;
  onStateChange?: React.Dispatch<React.SetStateAction<Decoder74LS138LabState>>;
}

export const Decoder74LS138Lab: React.FC<Decoder74LS138LabProps> = ({
  initialPresetId = 'exam_q6_cat2_q3_pio',
  externalState,
  onStateChange,
}) => {
  const [internalState, setInternalState] = useState<Decoder74LS138LabState>(() =>
    createInitialDecoderState(initialPresetId)
  );
  const state = externalState ?? internalState;
  const commit = onStateChange ?? setInternalState;
  const { presetId, config } = state;

  const setPresetId = (v: string) => commit((prev) => ({ ...prev, presetId: v }));
  const setConfig = (
    arg: Decoder74LS138Config | ((c: Decoder74LS138Config) => Decoder74LS138Config)
  ) =>
    commit((prev) => ({
      ...prev,
      config: typeof arg === 'function' ? arg(prev.config) : arg,
    }));

  const activePreset = DECODER_PRESETS.find((p) => p.id === presetId);
  const solved = useMemo(() => solve74LS138Decoder(config), [config]);

  const loadPreset = (id: string) => {
    const p = DECODER_PRESETS.find((item) => item.id === id) ?? DECODER_PRESETS[0];
    setPresetId(p.id);
    setConfig(p.config);
  };

  const addrChoices =
    config.mode === 'io'
      ? ['A7', 'A6', 'A5', 'A4', 'A3', 'A2']
      : ['A15', 'A14', 'A13', 'A12', 'A11'];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            74LS138 Address Decoder &amp; Memory / Z80 PIO Map Builder
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Wire 74LS138 enables (E1̅, E2̅, E3), C/B/A select lines, and target chip outputs to compute exact hex memory spans or Z80 PIO Port A/B register addresses.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DECODER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p.id)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                presetId === p.id
                  ? 'border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              {p.courseNote}
            </button>
          ))}
        </div>
      </div>

      {activePreset && (
        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
          <strong className="text-slate-900 dark:text-slate-100">{activePreset.title}:</strong>{' '}
          {activePreset.description}
        </p>
      )}

      {/* Wiring Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Target IC</span>
          <select
            value={config.deviceType}
            onChange={(e) => {
              const dt = e.target.value as Decoder74LS138Config['deviceType'];
              setPresetId('custom');
              setConfig((c) => ({
                ...c,
                deviceType: dt,
                mode: dt === 'z80_pio' ? 'io' : 'memory',
              }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-semibold"
          >
            <option value="z80_pio">Z80 PIO (4 regs)</option>
            <option value="eprom_2732">2732 EPROM (4K)</option>
            <option value="ram_6116">6116 SRAM (2K)</option>
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">E1̅ (Active 0)</span>
          <select
            value={config.e1BarSource}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({
                ...c,
                e1BarSource: e.target.value as Decoder74LS138Config['e1BarSource'],
              }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            <option value="gnd">GND (0)</option>
            <option value="mreq">MREQ̅</option>
            <option value="iorq">IORQ̅</option>
            <option value="a15">A15</option>
            <option value="a7">A7</option>
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">E2̅ (Active 0)</span>
          <select
            value={config.e2BarSource}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({
                ...c,
                e2BarSource: e.target.value as Decoder74LS138Config['e2BarSource'],
              }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            <option value="gnd">GND (0)</option>
            <option value="mreq">MREQ̅</option>
            <option value="iorq">IORQ̅</option>
            <option value="a15">A15</option>
            <option value="a7">A7</option>
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">E3 (Active 1)</span>
          <select
            value={config.e3Source}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({
                ...c,
                e3Source: e.target.value as Decoder74LS138Config['e3Source'],
              }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            <option value="a7">A7 (=1)</option>
            <option value="a15">A15 (=1)</option>
            <option value="a14">A14 (=1)</option>
            <option value="vcc">+5V (1)</option>
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Select C (MSB)</span>
          <select
            value={config.cBit}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({ ...c, cBit: e.target.value }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            {addrChoices.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Select B</span>
          <select
            value={config.bBit}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({ ...c, bBit: e.target.value }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            {addrChoices.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Select A (LSB)</span>
          <select
            value={config.aBit}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({ ...c, aBit: e.target.value }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
          >
            {addrChoices.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Decoder Output</span>
          <select
            value={config.selectedOutput}
            onChange={(e) => {
              setPresetId('custom');
              setConfig((c) => ({ ...c, selectedOutput: Number(e.target.value) }));
            }}
            className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono font-bold text-amber-900 dark:text-amber-200"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <option key={k} value={k}>O{k}̅ → CE̅</option>
            ))}
          </select>
        </label>
      </div>

      {/* Bit-by-Bit Address Map Table */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-slate-100">
            Address Bus Bit Allocation ({config.mode === 'io' ? '8-Bit I/O Port Space' : '16-Bit Memory Map'})
          </span>
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
            Enable: {solved.enableExpression} · Don’t Care X assumed = {config.dontCareBitValue}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center font-mono tabular-nums text-[11px]">
            <thead>
              <tr className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                {solved.bitLabels.map((lbl) => (
                  <th key={lbl} className="border border-slate-200 dark:border-slate-800 px-1.5 py-1">
                    {lbl}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {solved.bitValues.map((val, i) => (
                  <td
                    key={i}
                    className={`border border-slate-200 dark:border-slate-800 px-1.5 py-1.5 font-bold ${
                      val === 0 || val === 1
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : val === 'C/D' || val === 'B/A'
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                        : val === 'CHIP'
                        ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                        : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Solved Output & 74LS138 Truth Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Schematic + Solved Hex Addresses */}
        <div className="lg:col-span-7 space-y-4">
          <svg
            viewBox="0 0 560 190"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
            role="img"
            aria-label="Z80 to 74LS138 decoder and peripheral schematic diagram"
          >
            {/* Z80 Block */}
            <rect x="18" y="25" width="110" height="140" rx="6" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.5" />
            <text x="73" y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--theme-text)">
              Z80 CPU
            </text>
            <text x="120" y="72" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="var(--theme-wire)">
              {config.e3Source.toUpperCase()}
            </text>
            <text x="120" y="96" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="var(--theme-wire)">
              {config.cBit},{config.bBit},{config.aBit}
            </text>
            <text x="120" y="138" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#0369a1">
              {config.deviceType === 'z80_pio' ? 'A1, A0' : 'A11..A0'}
            </text>

            {/* Wires to 74LS138 */}
            <line x1="128" y1="68" x2="215" y2="68" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />
            <line x1="128" y1="92" x2="215" y2="92" stroke="#0284c7" strokeWidth="1.8" />

            {/* 74LS138 Block */}
            <rect x="215" y="34" width="125" height="92" rx="6" fill="var(--theme-amber-bg)" stroke="#b45309" strokeWidth="1.5" />
            <text x="277" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350f">
              74LS138 (3-to-8)
            </text>
            <text x="223" y="72" fontSize="9" fontFamily="monospace" fill="#78350f">
              E3:{config.e3Source.toUpperCase()} E1̅:{config.e1BarSource.toUpperCase()}
            </text>
            <text x="223" y="95" fontSize="9" fontFamily="monospace" fill="#78350f">
              CBA = {config.cBit},{config.bBit},{config.aBit}
            </text>
            <text x="332" y="102" textAnchor="end" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#b91c1c">
              O{config.selectedOutput}̅
            </text>

            {/* Wire O_k to Target CE */}
            <line x1="340" y1="98" x2="415" y2="98" stroke="#dc2626" strokeWidth="2" />
            <circle cx="410" cy="98" r="3" fill="var(--theme-surface)" stroke="#dc2626" strokeWidth="1.5" />

            {/* Lower address bus to Target */}
            <line x1="128" y1="135" x2="415" y2="135" stroke="#0284c7" strokeWidth="1.8" />

            {/* Target IC */}
            <rect x="415" y="32" width="126" height="130" rx="6" fill="var(--theme-surface)" stroke="#047857" strokeWidth="1.6" />
            <text x="478" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064e3b">
              {config.deviceType === 'z80_pio'
                ? 'Z80 PIO'
                : config.deviceType === 'eprom_2732'
                ? '2732 EPROM'
                : '6116 SRAM'}
            </text>
            <text x="424" y="101" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#b91c1c">
              CE̅
            </text>
            <text x="424" y="138" fontSize="9.5" fontFamily="monospace" fill="#0369a1">
              {config.deviceType === 'z80_pio' ? 'C/D̅=A1, B/A̅=A0' : 'Addr + RD̅→OE̅'}
            </text>
          </svg>

          {solved.pioRegisters ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums text-xs">
              {solved.pioRegisters.map((reg) => (
                <div
                  key={reg.name}
                  className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-2.5"
                >
                  <div className="font-sans text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                    {reg.name}
                  </div>
                  <div className="text-base font-bold text-emerald-950 dark:text-emerald-100">{reg.hexAddress}</div>
                  <div className="text-[10px] text-emerald-800 dark:text-emerald-300">{reg.binary}₂</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Active Decoded Address Range (O{config.selectedOutput}̅)
                </div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
                  Selected by {solved.enableExpression}
                </div>
              </div>
              <div className="font-mono tabular-nums text-base font-bold text-emerald-950 dark:text-emerald-100">
                {solved.baseAddressHex} – {solved.endAddressHex}
              </div>
            </div>
          )}
        </div>

        {/* 74LS138 8-Row Function Table */}
        <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-bold text-slate-900 dark:text-slate-100">
            74LS138 Output Map (When Enabled)
          </div>
          <table className="w-full text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px]">
                <th className="py-1.5 px-3 text-left">C B A</th>
                <th className="py-1.5 px-3 text-left">Active Pin</th>
                <th className="py-1.5 px-3 text-right">Base Addr</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {solved.truthTableRows.map((row) => (
                <tr
                  key={row.outputName}
                  className={row.active ? 'bg-amber-50 dark:bg-amber-950/40 font-bold text-amber-950 dark:text-amber-100' : 'text-slate-700 dark:text-slate-300'}
                >
                  <td className="py-1.5 px-3">{row.cba}</td>
                  <td className="py-1.5 px-3">{row.outputName} = 0</td>
                  <td className="py-1.5 px-3 text-right">{row.baseHex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
