import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, Play, RotateCcw } from 'lucide-react';
import { decode8255ControlWord } from '../../utils/microprocessorMath';
import {
  applyPpi8255Write,
  INITIAL_PPI_8255_STATE,
  Ppi8255BenchState,
  readPpi8255EffectivePorts,
} from './IoPortsMonitorPanel';
import {
  applyPit8253Read,
  applyPit8253Write,
  decode8253ControlWord,
  INITIAL_PIT_8253_STATE,
  Pit8253BenchState,
  pulsePit8253ChannelClock,
} from '../../utils/multiCpuEngine';

interface PeripheralRegisterMapPanelProps {
  ppiState: Ppi8255BenchState;
  onPpiChange: React.Dispatch<React.SetStateAction<Ppi8255BenchState>>;
  pitState: Pit8253BenchState;
  onPitChange: React.Dispatch<React.SetStateAction<Pit8253BenchState>>;
}

function fmtHex2(n: number): string {
  return `${(n & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`;
}

function fmtHex4(n: number): string {
  return `${(n & 0xffff).toString(16).toUpperCase().padStart(4, '0')}H`;
}

function parseHexByte(raw: string): number | null {
  const clean = raw.trim().replace(/^0x/i, '').replace(/h$/i, '').replace(/[^0-9a-f]/gi, '');
  if (!clean) return null;
  const parsed = parseInt(clean, 16);
  return Number.isFinite(parsed) ? parsed & 0xff : null;
}

const PPI_CWR_BIT_DESCS = [
  { bit: 7, name: 'Mode Flag', hint: '1=Mode Set / 0=BSR' },
  { bit: 6, name: 'GrpA M1', hint: 'Mode bit 1' },
  { bit: 5, name: 'GrpA M0', hint: 'Mode bit 0' },
  { bit: 4, name: 'PA Dir', hint: '1=In / 0=Out' },
  { bit: 3, name: 'PC_hi Dir', hint: '1=In / 0=Out' },
  { bit: 2, name: 'GrpB M', hint: '1=M1 / 0=M0' },
  { bit: 1, name: 'PB Dir', hint: '1=In / 0=Out' },
  { bit: 0, name: 'PC_lo Dir', hint: '1=In / 0=Out' },
];

const PIT_CWR_BIT_DESCS = [
  { bit: 7, name: 'SC1', hint: 'Counter Sel' },
  { bit: 6, name: 'SC0', hint: '00/01/10/11' },
  { bit: 5, name: 'RL1', hint: 'Read/Load 1' },
  { bit: 4, name: 'RL0', hint: '00=L/01/10/11' },
  { bit: 3, name: 'M2', hint: 'Mode bit 2' },
  { bit: 2, name: 'M1', hint: 'Mode bit 1' },
  { bit: 1, name: 'M0', hint: 'Mode bit 0' },
  { bit: 0, name: 'BCD', hint: '1=BCD / 0=Bin' },
];

export const PeripheralRegisterMapPanel: React.FC<PeripheralRegisterMapPanelProps> = ({
  ppiState,
  onPpiChange,
  pitState,
  onPitChange,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [activeChip, setActiveChip] = useState<'ppi_8255' | 'pit_8253'>('ppi_8255');
  const [ppiHexInputs, setPpiHexInputs] = useState<Record<0 | 1 | 2 | 3, string>>({
    0: 'AA',
    1: '0F',
    2: 'A5',
    3: '90',
  });
  const [pitHexInputs, setPitHexInputs] = useState<Record<0 | 1 | 2 | 3, string>>({
    0: 'D0',
    1: 'C8',
    2: 'F4',
    3: '36',
  });
  const [lastReadResult, setLastReadResult] = useState<string>(
    'Click RD or WR on any register, or toggle control word bits D7–D0 directly.'
  );

  const ppiEffective = readPpi8255EffectivePorts(ppiState);
  const ppiDecoded = decode8255ControlWord(ppiState.lastCwrWord);
  const pitDecoded = decode8253ControlWord(pitState.lastCwrWord);

  const togglePpiCwrBit = (bit: number) => {
    const nextByte = (ppiState.lastCwrWord ^ (1 << bit)) & 0xff;
    onPpiChange((prev) => applyPpi8255Write(prev, 3, nextByte, 'RegMap Bit Toggle'));
    setLastReadResult(`WR 8255 CWR ← ${fmtHex2(nextByte)} (toggled D${bit})`);
  };

  const togglePpiPortBit = (offset: 0 | 1 | 2, bit: number) => {
    const curVal =
      offset === 0
        ? ppiEffective.paVal
        : offset === 1
        ? ppiEffective.pbVal
        : ppiEffective.pcVal;
    const nextByte = (curVal ^ (1 << bit)) & 0xff;
    onPpiChange((prev) => applyPpi8255Write(prev, offset, nextByte, 'RegMap Write'));
    setLastReadResult(
      `WR 8255 ${['PA', 'PB', 'PC'][offset]} (${fmtHex2(ppiState.basePort + offset)}) ← ${fmtHex2(nextByte)}`
    );
  };

  const handlePpiRead = (offset: 0 | 1 | 2 | 3) => {
    const portHex = fmtHex2(ppiState.basePort + offset);
    if (offset === 3) {
      setLastReadResult(`RD 8255 CWR (${portHex}): Write-Only on real 8255 (shadow=${fmtHex2(ppiState.lastCwrWord)})`);
      return;
    }
    const val =
      offset === 0
        ? ppiEffective.paVal
        : offset === 1
        ? ppiEffective.pbVal
        : ppiEffective.pcVal;
    const name = ['PA', 'PB', 'PC'][offset];
    setLastReadResult(`RD 8255 ${name} (${portHex}) → ${fmtHex2(val)} (${val.toString(2).padStart(8, '0')}₂)`);
    onPpiChange((prev) => ({
      ...prev,
      lastEvent: `RegMap RD ${name} (${portHex}) → ${fmtHex2(val)}`,
    }));
  };

  const handlePpiWriteHex = (offset: 0 | 1 | 2 | 3) => {
    const parsed = parseHexByte(ppiHexInputs[offset]);
    if (parsed === null) return;
    onPpiChange((prev) => applyPpi8255Write(prev, offset, parsed, 'RegMap WR'));
    setLastReadResult(
      `WR 8255 ${['PA', 'PB', 'PC', 'CWR'][offset]} (${fmtHex2(ppiState.basePort + offset)}) ← ${fmtHex2(parsed)}`
    );
  };

  const togglePitCwrBit = (bit: number) => {
    const nextByte = (pitState.lastCwrWord ^ (1 << bit)) & 0xff;
    onPitChange((prev) => applyPit8253Write(prev, 3, nextByte, 'RegMap Bit Toggle'));
    setLastReadResult(`WR 8253 CWR ← ${fmtHex2(nextByte)} (toggled D${bit})`);
  };

  const handlePitWriteHex = (offset: 0 | 1 | 2 | 3) => {
    const parsed = parseHexByte(pitHexInputs[offset]);
    if (parsed === null) return;
    onPitChange((prev) => applyPit8253Write(prev, offset, parsed, 'RegMap WR'));
    setLastReadResult(
      `WR 8253 ${offset === 3 ? 'CWR' : `Counter ${offset}`} (${fmtHex2(pitState.basePort + offset)}) ← ${fmtHex2(parsed)}`
    );
  };

  const handlePitRead = (offset: 0 | 1 | 2 | 3) => {
    const portHex = fmtHex2(pitState.basePort + offset);
    if (offset === 3) {
      setLastReadResult(
        `RD 8253 CWR (${portHex}): Write-Only on hardware (last CW=${fmtHex2(pitState.lastCwrWord)})`
      );
      return;
    }
    const res = applyPit8253Read(pitState, offset);
    onPitChange(res.nextState);
    setLastReadResult(
      `RD 8253 Counter ${offset} (${portHex}) → ${fmtHex2(res.readByte)} (Current=${fmtHex4(
        res.nextState.channels[offset].currentCount
      )})`
    );
  };

  return (
    <section
      aria-label="Peripheral Register Map"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <Cpu className="h-4 w-4 text-indigo-700 dark:text-indigo-300 shrink-0" />
          <h2 className="text-sm font-bold text-slate-950 dark:text-slate-50">Peripheral Register Map</h2>
          <span className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
            8255 PPI ({fmtHex2(ppiState.basePort)}–{fmtHex2(ppiState.basePort + 3)}) · 8253 PIT (
            {fmtHex2(pitState.basePort)}–{fmtHex2(pitState.basePort + 3)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setActiveChip('ppi_8255')}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold whitespace-nowrap ${
                activeChip === 'ppi_8255'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              8255 PPI Registers
            </button>
            <button
              type="button"
              onClick={() => setActiveChip('pit_8253')}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold whitespace-nowrap ${
                activeChip === 'pit_8253'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              8253 PIT Timer Registers
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeChip === 'ppi_8255') {
                onPpiChange({ ...INITIAL_PPI_8255_STATE, basePort: ppiState.basePort });
              } else {
                onPitChange({ ...INITIAL_PIT_8253_STATE, basePort: pitState.basePort });
              }
            }}
            className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Chip</span>
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand Peripheral Register Map' : 'Collapse Peripheral Register Map'}
            className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            <span>{collapsed ? 'Expand' : 'Collapse'}</span>
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-4">
          {/* Live Bus Read/Write Status Line */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">{lastReadResult}</span>
            <span className="text-slate-600 dark:text-slate-400">
              {activeChip === 'ppi_8255' ? ppiDecoded.summary : pitState.lastEvent}
            </span>
          </div>

          {activeChip === 'ppi_8255' ? (
            <div className="space-y-4">
              {/* 8255 CWR Bit Toggler */}
              <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/35 dark:bg-indigo-950/30 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-950 dark:text-slate-50">
                      8255 Control Word Register (Port {fmtHex2(ppiState.basePort + 3)} · R/W Bit Editor)
                    </span>
                    <span className="ml-2 font-mono tabular-nums font-bold text-indigo-900 dark:text-indigo-200">
                      {fmtHex2(ppiState.lastCwrWord)} ({ppiState.lastCwrWord.toString(2).padStart(8, '0')}₂)
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-indigo-900 dark:text-indigo-200">
                    {ppiDecoded.isModeSet
                      ? `Mode Set · PA:${ppiDecoded.portADir} · PB:${ppiDecoded.portBDir}`
                      : 'BSR Bit Set/Reset Mode'}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-center">
                  {PPI_CWR_BIT_DESCS.map((d) => {
                    const on = Boolean((ppiState.lastCwrWord >> d.bit) & 1);
                    return (
                      <button
                        key={d.bit}
                        type="button"
                        onClick={() => togglePpiCwrBit(d.bit)}
                        className={`cursor-pointer rounded-lg border px-1.5 py-2 transition-colors ${
                          on
                            ? 'border-indigo-500 bg-indigo-600 text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className={`text-[10px] font-bold ${on ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          D{d.bit} · {d.name}
                        </div>
                        <div className="text-sm font-bold my-0.5">{on ? '1' : '0'}</div>
                        <div className={`font-sans text-[9px] truncate ${on ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          {d.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8255 Register Table (PA, PB, PC, CWR) */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-sans">
                      <th className="py-2 px-3 text-left">Port Addr</th>
                      <th className="py-2 px-3 text-left">Register</th>
                      <th className="py-2 px-3 text-left">Direction / Mode</th>
                      <th className="py-2 px-3 text-left">Live Hex &amp; Bits (Click Bit to Toggle)</th>
                      <th className="py-2 px-3 text-right">Read / Write</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(
                      [
                        {
                          offset: 0 as const,
                          name: 'Port A (PA)',
                          mode: `${ppiDecoded.portADir} · ${ppiDecoded.groupAMode}`,
                          val: ppiEffective.paVal,
                          canToggleBits: true,
                        },
                        {
                          offset: 1 as const,
                          name: 'Port B (PB)',
                          mode: `${ppiDecoded.portBDir} · ${ppiDecoded.groupBMode}`,
                          val: ppiEffective.pbVal,
                          canToggleBits: true,
                        },
                        {
                          offset: 2 as const,
                          name: 'Port C (PC)',
                          mode: `Hi:${ppiDecoded.portCHiDir} · Lo:${ppiDecoded.portCLoDir}`,
                          val: ppiEffective.pcVal,
                          canToggleBits: true,
                        },
                        {
                          offset: 3 as const,
                          name: 'Control Word (CWR)',
                          mode: ppiDecoded.isModeSet ? 'Mode Set (D7=1)' : 'BSR (D7=0)',
                          val: ppiState.lastCwrWord,
                          canToggleBits: false,
                        },
                      ] as const
                    ).map((row) => (
                      <tr key={row.offset} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">
                          {fmtHex2(ppiState.basePort + row.offset)}
                        </td>
                        <td className="py-2 px-3 font-sans font-semibold text-slate-900 dark:text-slate-100">
                          {row.name}
                        </td>
                        <td className="py-2 px-3 font-sans text-slate-600 dark:text-slate-400">{row.mode}</td>
                        <td className="py-2 px-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-indigo-950 dark:text-indigo-100 w-9">{fmtHex2(row.val)}</span>
                            <div className="inline-flex gap-0.5">
                              {[7, 6, 5, 4, 3, 2, 1, 0].map((b) => {
                                const on = Boolean((row.val >> b) & 1);
                                return (
                                  <button
                                    key={b}
                                    type="button"
                                    onClick={() =>
                                      row.canToggleBits
                                        ? togglePpiPortBit(row.offset as 0 | 1 | 2, b)
                                        : togglePpiCwrBit(b)
                                    }
                                    title={`Toggle D${b}`}
                                    className={`cursor-pointer w-5 h-6 rounded border text-[10px] font-bold ${
                                      on
                                        ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                                    }`}
                                  >
                                    {on ? '1' : '0'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="text"
                              value={ppiHexInputs[row.offset]}
                              onChange={(e) =>
                                setPpiHexInputs((prev) => ({
                                  ...prev,
                                  [row.offset]: e.target.value.toUpperCase(),
                                }))
                              }
                              aria-label={`${row.name} hex write input`}
                              className="w-11 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-1.5 py-1 text-center text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => handlePpiWriteHex(row.offset)}
                              className="cursor-pointer rounded border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 text-[11px] font-bold text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                            >
                              WR
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePpiRead(row.offset)}
                              className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              RD
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 8253 PIT Control Word Bit Toggler */}
              <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-950 dark:text-slate-50">
                      8253 PIT Control Word Register (Port {fmtHex2(pitState.basePort + 3)} · R/W Bit Editor)
                    </span>
                    <span className="ml-2 font-mono tabular-nums font-bold text-amber-900 dark:text-amber-200">
                      {fmtHex2(pitState.lastCwrWord)} ({pitState.lastCwrWord.toString(2).padStart(8, '0')}₂)
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                    {pitDecoded.isReadBack
                      ? 'SC=11 Read-Back Command'
                      : `Target Ch${pitDecoded.sc} · ${pitDecoded.modeLabel} · ${
                          pitDecoded.bcd ? 'BCD' : 'Binary'
                        }`}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-center">
                  {PIT_CWR_BIT_DESCS.map((d) => {
                    const on = Boolean((pitState.lastCwrWord >> d.bit) & 1);
                    return (
                      <button
                        key={d.bit}
                        type="button"
                        onClick={() => togglePitCwrBit(d.bit)}
                        className={`cursor-pointer rounded-lg border px-1.5 py-2 transition-colors ${
                          on
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className={`text-[10px] font-bold ${on ? 'text-amber-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          D{d.bit} · {d.name}
                        </div>
                        <div className="text-sm font-bold my-0.5">{on ? '1' : '0'}</div>
                        <div className={`font-sans text-[9px] truncate ${on ? 'text-amber-100' : 'text-slate-500 dark:text-slate-400'}`}>
                          {d.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8253 PIT Counters & Control Register Table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-sans">
                      <th className="py-2 px-3 text-left">Port</th>
                      <th className="py-2 px-3 text-left">8253 Register</th>
                      <th className="py-2 px-3 text-left">Mode / Status</th>
                      <th className="py-2 px-3 text-left">Count &amp; OUT Pin</th>
                      <th className="py-2 px-3 text-right">Read / Write / Clock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pitState.channels.map((ch) => {
                      const offset = ch.channel;
                      const freqHz =
                        pitState.clockHz / Math.max(1, ch.reloadCount === 0 ? 65536 : ch.reloadCount);
                      return (
                        <tr key={offset} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                          <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">
                            {fmtHex2(pitState.basePort + offset)}
                          </td>
                          <td className="py-2 px-3 font-sans font-semibold text-slate-900 dark:text-slate-100">
                            Counter {offset}
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-700 dark:text-slate-300">
                            <div>
                              Mode {ch.mode} · {ch.bcdMode ? 'BCD' : 'Bin'} ·{' '}
                              <span className="font-mono">{freqHz >= 1000 ? `${(freqHz / 1000).toFixed(2)} kHz` : `${freqHz.toFixed(1)} Hz`}</span>
                            </div>
                          </td>
                          <td className="py-2 px-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-950 dark:text-slate-50">
                                {fmtHex4(ch.currentCount)} ({ch.currentCount})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onPitChange((prev) => ({
                                    ...prev,
                                    channels: prev.channels.map((item, idx) =>
                                      idx === offset ? { ...item, gateHigh: !item.gateHigh } : item
                                    ) as typeof prev.channels,
                                  }))
                                }
                                className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                  ch.gateHigh
                                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                    : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                GATE:{ch.gateHigh ? '1' : '0'}
                              </button>
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                  ch.outHigh
                                    ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                                    : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                                }`}
                              >
                                OUT:{ch.outHigh ? '1' : '0'}
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="text"
                                value={pitHexInputs[offset]}
                                onChange={(e) =>
                                  setPitHexInputs((prev) => ({
                                    ...prev,
                                    [offset]: e.target.value.toUpperCase(),
                                  }))
                                }
                                aria-label={`Counter ${offset} hex byte`}
                                className="w-11 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-1.5 py-1 text-center text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() => handlePitWriteHex(offset)}
                                className="cursor-pointer rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                              >
                                WR
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePitRead(offset)}
                                className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                RD
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onPitChange((prev) => pulsePit8253ChannelClock(prev, offset, 250))
                                }
                                title="Pulse counter clock by 250 cycles"
                                className="inline-flex items-center gap-0.5 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-sky-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
                              >
                                <Play className="h-2.5 w-2.5" />
                                <span>CLK</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {/* CWR Row */}
                    <tr className="bg-amber-50/30 dark:bg-amber-950/25">
                      <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">
                        {fmtHex2(pitState.basePort + 3)}
                      </td>
                      <td className="py-2 px-3 font-sans font-semibold text-slate-900 dark:text-slate-100">
                        Control Word (CWR)
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-700 dark:text-slate-300">
                        {pitDecoded.isReadBack ? 'Read-Back' : `SC=${pitDecoded.sc} · ${pitDecoded.rwLabel}`}
                      </td>
                      <td className="py-2 px-3 font-bold text-amber-950 dark:text-amber-100">
                        {fmtHex2(pitState.lastCwrWord)} ({pitState.lastCwrWord.toString(2).padStart(8, '0')}₂)
                      </td>
                      <td className="py-2 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="text"
                            value={pitHexInputs[3]}
                            onChange={(e) =>
                              setPitHexInputs((prev) => ({
                                ...prev,
                                3: e.target.value.toUpperCase(),
                              }))
                            }
                            aria-label="8253 Control Word hex byte"
                            className="w-11 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-1.5 py-1 text-center text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() => handlePitWriteHex(3)}
                            className="cursor-pointer rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                          >
                            WR
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePitRead(3)}
                            className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            RD
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
