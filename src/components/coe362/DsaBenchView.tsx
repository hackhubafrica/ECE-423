import React, { useMemo, useState } from 'react';
import { Code2, Cpu, Database } from 'lucide-react';
import { DSA_CODE_SNIPPETS } from '../../data/coe362PracticeData';

export const DsaBenchView: React.FC = () => {
  const [selectedSnippetId, setSelectedSnippetId] = useState(DSA_CODE_SNIPPETS[0].id);

  // Record Storage & Blocking Factor Bench
  const [intFields, setIntFields] = useState(2);
  const [doubleFields, setDoubleFields] = useState(1);
  const [charArrayLen, setCharArrayLen] = useState(32);
  const [structPadding8B, setStructPadding8B] = useState(true);
  const [diskBlockBytes, setDiskBlockBytes] = useState(4096);
  const [totalRecords, setTotalRecords] = useState(25000);

  const activeSnippet = useMemo(
    () => DSA_CODE_SNIPPETS.find((s) => s.id === selectedSnippetId) ?? DSA_CODE_SNIPPETS[0],
    [selectedSnippetId]
  );

  const storageMath = useMemo(() => {
    const rawBytes = intFields * 4 + doubleFields * 8 + charArrayLen;
    const cppRecordBytes = structPadding8B ? Math.ceil(rawBytes / 8) * 8 : rawBytes;
    const javaHeapBytes = Math.ceil((16 + intFields * 4 + doubleFields * 8 + 8) / 8) * 8 + 24 + charArrayLen;
    const bfr = Math.max(1, Math.floor(diskBlockBytes / cppRecordBytes));
    const blocksNeeded = Math.ceil(totalRecords / bfr);
    const blockUtilizationPct = ((bfr * cppRecordBytes) / diskBlockBytes) * 100;

    return {
      rawBytes,
      cppRecordBytes,
      javaHeapBytes,
      bfr,
      blocksNeeded,
      blockUtilizationPct,
    };
  }, [intFields, doubleFields, charArrayLen, structPadding8B, diskBlockBytes, totalRecords]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 text-balance">
          Java &amp; C++ Data Representation &amp; Storage Bench
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect side-by-side Java vs. C++ implementations of multi-linked nodes, graphs, and direct
          binary file access alongside struct alignment and disk-block packing calculations.
        </p>
      </div>

      {/* Side-by-Side Java & C++ Code Explorer */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-violet-600" />
            <h2 className="text-base font-bold text-slate-950">
              Data Representation &amp; Algorithm Reference (Java vs. C++)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DSA_CODE_SNIPPETS.map((snip) => (
              <button
                key={snip.id}
                type="button"
                onClick={() => setSelectedSnippetId(snip.id)}
                className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  snip.id === activeSnippet.id
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {snip.title}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600">{activeSnippet.summary}</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-amber-800">
              Java (Managed Heap References &amp; GC)
            </div>
            <pre className="bg-slate-950 p-4 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
              <code>{activeSnippet.javaCode}</code>
            </pre>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-sky-800">
              C++ (Contiguous Value Structs &amp; Explicit Pointers)
            </div>
            <pre className="bg-slate-950 p-4 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
              <code>{activeSnippet.cppCode}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Record Memory Layout & Disk Blocking Bench */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex items-start gap-2.5 border-b border-slate-100 pb-3">
          <Database className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-950">
              In-Memory Record Layout vs. Disk Blocking Factor Bench
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Compare how C++ contiguous structs pack onto disk blocks versus Java reference-based
              heap objects with object headers and String indirection.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 font-semibold text-slate-700">
                <span>32-bit `int` Fields</span>
                <input
                  type="number"
                  min={0}
                  max={16}
                  value={intFields}
                  onChange={(e) => setIntFields(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block space-y-1 font-semibold text-slate-700">
                <span>64-bit `double` Fields</span>
                <input
                  type="number"
                  min={0}
                  max={16}
                  value={doubleFields}
                  onChange={(e) => setDoubleFields(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block space-y-1 font-semibold text-slate-700">
                <span>Fixed `char[N]` String</span>
                <input
                  type="number"
                  min={0}
                  max={256}
                  value={charArrayLen}
                  onChange={(e) => setCharArrayLen(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block space-y-1 font-semibold text-slate-700">
                <span>Total Records (N)</span>
                <input
                  type="number"
                  min={100}
                  max={10000000}
                  step={500}
                  value={totalRecords}
                  onChange={(e) => setTotalRecords(Math.max(1, Number(e.target.value) || 100))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
              <span className="font-semibold text-slate-700">Disk Block Size:</span>
              <div className="inline-flex rounded border border-slate-200 bg-white p-0.5 gap-1">
                {[512, 4096, 8192].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setDiskBlockBytes(b)}
                    className={`cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-semibold ${
                      diskBlockBytes === b ? 'bg-slate-900 text-white' : 'text-slate-600'
                    }`}
                  >
                    {b} B
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStructPadding8B((p) => !p)}
              className="cursor-pointer w-full rounded-md border border-slate-300 bg-white py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              C++ 8-Byte Alignment Padding: {structPadding8B ? 'Enabled' : 'Packed (#pragma pack)'}
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Cpu className="h-3.5 w-3.5 text-sky-600" />
                <span>C++ `sizeof(Record)`</span>
              </div>
              <div className="font-mono text-lg font-bold text-slate-950 tabular-nums mt-1">
                {storageMath.cppRecordBytes} B
              </div>
              <div className="text-[11px] text-slate-500">
                Raw payload: {storageMath.rawBytes} B
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                Java Heap Footprint (est.)
              </div>
              <div className="font-mono text-lg font-bold text-amber-800 tabular-nums mt-1">
                {storageMath.javaHeapBytes} B
              </div>
              <div className="text-[11px] text-slate-500">
                Includes object header + String ref
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                Blocking Factor (BFR)
              </div>
              <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums mt-1">
                {storageMath.bfr} rec/blk
              </div>
              <div className="text-[11px] text-slate-500">
                Block util: {storageMath.blockUtilizationPct.toFixed(1)}%
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:col-span-3">
              <div className="text-[11px] font-semibold text-slate-500">
                Total Unspanned Disk Blocks for {totalRecords.toLocaleString()} Records
              </div>
              <div className="font-mono text-lg font-bold text-slate-950 tabular-nums mt-0.5">
                {storageMath.blocksNeeded.toLocaleString()} blocks (
                {((storageMath.blocksNeeded * diskBlockBytes) / (1024 * 1024)).toFixed(2)} MiB)
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Sequential scan average: ~{Math.ceil(storageMath.blocksNeeded / 2).toLocaleString()} block reads ·
                B+ Tree (fanout 128) lookup: ~{Math.max(1, Math.ceil(Math.log(storageMath.blocksNeeded) / Math.log(128)) + 1)} block reads.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
