import React, { useMemo, useState } from 'react';
import { Code2, Cpu } from 'lucide-react';
import { OOP_TRI_LANGUAGE_SNIPPETS } from '../../data/coe363PracticeData';

export const OopBenchView: React.FC = () => {
  const [selectedId, setSelectedId] = useState(OOP_TRI_LANGUAGE_SNIPPETS[0].id);
  const active = useMemo(
    () => OOP_TRI_LANGUAGE_SNIPPETS.find((s) => s.id === selectedId) ?? OOP_TRI_LANGUAGE_SNIPPETS[0],
    [selectedId]
  );

  // Object Memory & vtable Overhead Inspector
  const [intCount, setIntCount] = useState(2);
  const [doubleCount, setDoubleCount] = useState(1);
  const [hasVirtual, setHasVirtual] = useState(true);
  const [instanceCount, setInstanceCount] = useState(10000);

  const memStats = useMemo(() => {
    const payload = intCount * 4 + doubleCount * 8;
    const cppObj = Math.ceil(((hasVirtual ? 8 : 0) + payload) / 8) * 8;
    const javaObj = Math.ceil((16 + payload) / 8) * 8; // 16B JVM object header (mark + klass ptr)
    const pascalObj = Math.ceil((8 + payload) / 8) * 8; // 8B VMT pointer
    return {
      cppObj,
      javaObj,
      pascalObj,
      cppTotalKb: ((cppObj * instanceCount) / 1024).toFixed(1),
      javaTotalKb: ((javaObj * instanceCount) / 1024).toFixed(1),
      pascalTotalKb: ((pascalObj * instanceCount) / 1024).toFixed(1),
    };
  }, [intCount, doubleCount, hasVirtual, instanceCount]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 text-balance">
          Tri-Language OOP Bench: C++, Java &amp; Object Pascal
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect identical object-oriented designs written side-by-side in C++, Java, and Object
          Pascal (Delphi/Free Pascal), plus compare per-object memory headers (`vptr` vs. JVM header
          vs. VMT).
        </p>
      </div>

      {/* Tri-Language Snippets */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-cyan-600" />
            <h2 className="text-base font-bold text-slate-950">
              C++ vs. Java vs. Object Pascal Implementation Bench
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {OOP_TRI_LANGUAGE_SNIPPETS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold ${
                  s.id === active.id
                    ? 'border-cyan-600 bg-cyan-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600">{active.summary}</p>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-sky-800">
              C++ (vptr / vtable + RAII)
            </div>
            <pre className="bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100 overflow-x-auto leading-relaxed">
              <code>{active.cppCode}</code>
            </pre>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-amber-800">
              Java (Default Virtual + GC)
            </div>
            <pre className="bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100 overflow-x-auto leading-relaxed">
              <code>{active.javaCode}</code>
            </pre>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-emerald-800">
              Object Pascal (TObject VMT + VCL)
            </div>
            <pre className="bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100 overflow-x-auto leading-relaxed">
              <code>{active.pascalCode}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Object Memory Overhead Inspector */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-start gap-2.5 border-b border-slate-100 pb-3">
          <Cpu className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-950">
              Runtime Object Layout &amp; Virtual Dispatch Memory Bench (64-bit)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Compare how virtual method table pointers (`vptr` / VMT) and JVM object headers
              affect instance RAM size.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <label className="space-y-1 font-semibold text-slate-700">
              <span>32-bit `int` Fields</span>
              <input
                type="number"
                min={0}
                max={20}
                value={intCount}
                onChange={(e) => setIntCount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
              />
            </label>
            <label className="space-y-1 font-semibold text-slate-700">
              <span>64-bit `double` Fields</span>
              <input
                type="number"
                min={0}
                max={20}
                value={doubleCount}
                onChange={(e) => setDoubleCount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
              />
            </label>
            <label className="space-y-1 font-semibold text-slate-700">
              <span>Object Instances</span>
              <input
                type="number"
                min={1}
                max={1000000}
                value={instanceCount}
                onChange={(e) => setInstanceCount(Math.max(1, Number(e.target.value) || 100))}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setHasVirtual((v) => !v)}
                className="cursor-pointer w-full rounded border border-slate-300 bg-white py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                C++ `virtual`: {hasVirtual ? 'Yes (+8B vptr)' : 'No (0B)'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="font-semibold text-sky-800">C++ Instance Size</div>
              <div className="font-mono text-lg font-bold text-slate-950 tabular-nums mt-1">
                {memStats.cppObj} Bytes
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {instanceCount.toLocaleString()} objs = {memStats.cppTotalKb} KB
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="font-semibold text-amber-800">Java Heap Object</div>
              <div className="font-mono text-lg font-bold text-slate-950 tabular-nums mt-1">
                {memStats.javaObj} Bytes
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {instanceCount.toLocaleString()} objs = {memStats.javaTotalKb} KB (+16B JVM hdr)
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="font-semibold text-emerald-800">Object Pascal `TObject`</div>
              <div className="font-mono text-lg font-bold text-slate-950 tabular-nums mt-1">
                {memStats.pascalObj} Bytes
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {instanceCount.toLocaleString()} objs = {memStats.pascalTotalKb} KB (+8B VMT ptr)
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
