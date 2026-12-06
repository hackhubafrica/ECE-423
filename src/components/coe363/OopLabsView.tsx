import React, { useEffect, useMemo, useState } from 'react';
import {
  AppWindow,
  BookOpen,
  Boxes,
  CheckCircle2,
  GitBranch,
  Lock,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { OopLabType } from '../../types/coe363';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import {
  AccessLevel,
  DerivedShapeType,
  evaluateEncapsulationAccess,
  OopLanguageTarget,
  processWindowsMessage,
  SOLID_SCENARIOS,
  tracePolymorphicDispatch,
  WindowsAppState,
  WindowsMessageItem,
  WindowsMsgType,
} from '../../utils/coe363Simulators';

interface OopLabsViewProps {
  activeLab: OopLabType;
  onSelectLab: (lab: OopLabType) => void;
  onOpenTheory: (subTab?: 'principles' | 'timeline' | 'essays') => void;
  highlightTarget?: SearchHighlightTarget | null;
}

const LAB_CATALOG: { id: OopLabType; title: string; subtitle: string }[] = [
  {
    id: OopLabType.CLASS_ENCAPSULATION,
    title: '1. Classes, Objects & Encapsulation',
    subtitle: 'Visibility rules, invariants & receiver message passing',
  },
  {
    id: OopLabType.INHERITANCE_VTABLE,
    title: '2. Inheritance & vtable Polymorphism',
    subtitle: 'Static vs. dynamic dispatch in C++, Java & Object Pascal',
  },
  {
    id: OopLabType.WINDOWS_EVENT_LOOP,
    title: '3. Windows Event Loop & Message Queue',
    subtitle: 'GetMessage, TranslateMessage, DispatchMessage & OnPaint',
  },
  {
    id: OopLabType.SE_UML_SOLID,
    title: '4. Software Engineering & SOLID Refactoring',
    subtitle: 'SRP, OCP, DIP & UML Composition vs. Aggregation',
  },
];

export const OopLabsView: React.FC<OopLabsViewProps> = ({
  activeLab,
  onSelectLab,
  onOpenTheory,
  highlightTarget,
}) => {
  const [highlightedLabId, setHighlightedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'coe363') {
      setHighlightedLabId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`coe363-lab-card-${highlightTarget.targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      const clearTimer = window.setTimeout(() => {
        setHighlightedLabId((cur) => (cur === highlightTarget.targetId ? null : cur));
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [highlightTarget]);

  // Lab 1: Classes, Objects, Messages & Encapsulation
  const [balanceVisibility, setBalanceVisibility] = useState<AccessLevel>('private');
  const [callerScope, setCallerScope] = useState<
    'same_class' | 'derived_subclass' | 'external_client'
  >('external_client');
  const [acctBalance, setAcctBalance] = useState(1250);
  const [msgAmount, setMsgAmount] = useState('250');
  const [msgHistory, setMsgHistory] = useState<string[]>([
    'acct1 = new BankAccount("COE-363", 1250)  → Object allocated with identity #0x4A10',
  ]);

  const accessEval = useMemo(
    () => evaluateEncapsulationAccess(balanceVisibility, callerScope),
    [balanceVisibility, callerScope]
  );

  const sendAccountMessage = (action: 'deposit' | 'withdraw') => {
    const amt = Number.parseInt(msgAmount, 10);
    if (!Number.isFinite(amt) || amt <= 0) {
      setMsgHistory((h) => [
        `REJECTED message acct1.${action}(${msgAmount}): invariant requires amount > 0.`,
        ...h.slice(0, 5),
      ]);
      return;
    }
    if (action === 'withdraw' && amt > acctBalance) {
      setMsgHistory((h) => [
        `GUARDED acct1.withdraw(${amt}): insufficient funds (balance=${acctBalance}). State protected!`,
        ...h.slice(0, 5),
      ]);
      return;
    }
    const next = action === 'deposit' ? acctBalance + amt : acctBalance - amt;
    setAcctBalance(next);
    setMsgHistory((h) => [
      `DISPATCHED acct1.${action}(${amt}) [this=#0x4A10] → new balance = $${next}`,
      ...h.slice(0, 5),
    ]);
  };

  // Lab 2: Inheritance & Polymorphic vtable Dispatch
  const [polyLang, setPolyLang] = useState<OopLanguageTarget>('cpp');
  const [runtimeObj, setRuntimeObj] = useState<DerivedShapeType>('Circle');
  const [virtualFlag, setVirtualFlag] = useState(true);

  const vtableTrace = useMemo(
    () => tracePolymorphicDispatch(polyLang, runtimeObj, virtualFlag),
    [polyLang, runtimeObj, virtualFlag]
  );

  // Lab 3: Windows Event Loop
  const [msgQueue, setMsgQueue] = useState<WindowsMessageItem[]>([
    { id: 'w1', msg: 'WM_LBUTTONDOWN', param: 'btnSave (x=142, y=88)', timestampMs: 12 },
    { id: 'w2', msg: 'WM_PAINT', param: 'UpdateClientRect()', timestampMs: 18 },
  ]);
  const [winState, setWinState] = useState<WindowsAppState>({
    clickCount: 0,
    lastKey: 'None',
    timerTicks: 0,
    paintCount: 1,
    needsRepaint: false,
    lastHandlerLog: 'Message loop idle — enqueue Windows OS events or click Pump Next Message.',
  });

  const enqueueWinMsg = (msg: WindowsMsgType, param: string) => {
    setMsgQueue((q) => [
      ...q,
      { id: `wm-${Date.now()}-${Math.random()}`, msg, param, timestampMs: Date.now() % 10000 },
    ]);
  };

  const pumpNextWinMsg = () => {
    if (msgQueue.length === 0) return;
    const [head, ...rest] = msgQueue;
    setMsgQueue(rest);
    setWinState((prev) => processWindowsMessage(prev, head));
  };

  // Lab 4: SOLID & UML
  const [solidIdx, setSolidIdx] = useState(0);
  const [showRefactored, setShowRefactored] = useState(true);
  const activeSolid = SOLID_SCENARIOS[solidIdx] ?? SOLID_SCENARIOS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            COE 363 Interactive Object-Oriented Design Labs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Test encapsulation boundaries, trace vtable polymorphic dispatch across C++/Java/Object
            Pascal, step a Windows GUI message loop, and refactor SOLID architecture violations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenTheory('essays')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0 whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Theory &amp; Exam Essays</span>
        </button>
      </div>

      {/* Lab Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {LAB_CATALOG.map((item) => {
          const active = activeLab === item.id;
          const isHighlighted = highlightedLabId === item.id;
          return (
            <button
              key={item.id}
              id={`coe363-lab-card-${item.id}`}
              type="button"
              onClick={() => onSelectLab(item.id)}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-cyan-600 bg-cyan-50/70 dark:bg-cyan-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              } ${
                isHighlighted
                  ? 'ring-2 ring-cyan-500 dark:ring-cyan-400 ring-offset-1 dark:ring-offset-slate-950'
                  : ''
              }`}
            >
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{item.title}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-2xl transition-all ${
          highlightedLabId === activeLab
            ? 'ring-2 ring-cyan-500/80 dark:ring-cyan-400/80 ring-offset-2 dark:ring-offset-slate-950 p-1 -m-1'
            : ''
        }`}
      >

      {/* LAB 1: CLASSES, OBJECTS & ENCAPSULATION */}
      {activeLab === OopLabType.CLASS_ENCAPSULATION && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
            <Lock className="h-5 w-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                Encapsulation Boundaries &amp; Object Message Passing Lab
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Compare direct member access rules across `private`, `protected`, and `public`
                visibility, then send validated method messages to an instantiated object.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">1. Access Control Policy Checker</div>

              <div className="space-y-1.5">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Field `balance` Visibility:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(['private', 'protected', 'public'] as AccessLevel[]).map((vis) => (
                    <button
                      key={vis}
                      type="button"
                      onClick={() => setBalanceVisibility(vis)}
                      className={`cursor-pointer rounded-md border px-3 py-1 font-mono font-bold ${
                        balanceVisibility === vis
                          ? 'border-cyan-600 bg-cyan-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {vis}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Attempting Caller Scope:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'same_class', label: 'Same Class' },
                      { id: 'derived_subclass', label: 'Derived Subclass' },
                      { id: 'external_client', label: 'External Client' },
                    ] as const
                  ).map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setCallerScope(sc.id)}
                      className={`cursor-pointer rounded-md border px-3 py-1 font-semibold ${
                        callerScope === sc.id
                          ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`rounded-lg border p-3 ${
                  accessEval.allowed
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                    : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {accessEval.allowed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span>{accessEval.allowed ? 'ACCESS PERMITTED' : 'ENCAPSULATION BLOCKED'}</span>
                </div>
                <p className="mt-1">{accessEval.explanation}</p>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  2. Live Object Instance `acct1` (Identity #0x4A10)
                </span>
                <span className="font-mono font-bold text-cyan-800 dark:text-cyan-300 text-sm tabular-nums">
                  balance = ${acctBalance}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={msgAmount}
                  onChange={(e) => setMsgAmount(e.target.value)}
                  className="w-24 rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => sendAccountMessage('deposit')}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>acct1.deposit({msgAmount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => sendAccountMessage('withdraw')}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>acct1.withdraw({msgAmount})</span>
                </button>
              </div>

              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                <div className="font-semibold text-slate-600 dark:text-slate-400">Message Dispatch Trace:</div>
                {msgHistory.map((line, i) => (
                  <div
                    key={`${i}-${line}`}
                    className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono text-[11px] text-slate-800 dark:text-slate-200"
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: INHERITANCE & POLYMORPHISM */}
      {activeLab === OopLabType.INHERITANCE_VTABLE && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <GitBranch className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Inheritance &amp; Virtual Table (`vtable` / VMT) Dispatch Lab
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Observe how C++, Java, and Object Pascal resolve `ref.render()` when holding a
                  base `Shape` reference to a subclass instance.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0">
              {(
                [
                  { id: 'cpp', label: 'C++' },
                  { id: 'java', label: 'Java' },
                  { id: 'pascal', label: 'Object Pascal' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setPolyLang(l.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    polyLang === l.id ? 'bg-indigo-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800 dark:text-slate-200">1. Select Runtime Subclass Instance</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Shape', 'Circle', 'ButtonWidget'] as DerivedShapeType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setRuntimeObj(t)}
                      className={`cursor-pointer rounded-md border py-2 font-mono font-bold ${
                        runtimeObj === t
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-slate-800 dark:text-slate-200">2. Virtual / Override Declaration</div>
                {polyLang === 'java' ? (
                  <div className="rounded border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-emerald-900 dark:text-emerald-200">
                    Java instance methods are dynamically bound via vtable by default (no `virtual`
                    keyword required).
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVirtualFlag((v) => !v)}
                    className={`cursor-pointer w-full rounded-md border px-3 py-2 font-semibold ${
                      virtualFlag
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    {polyLang === 'cpp'
                      ? `Base 'virtual' + Derived 'override': ${virtualFlag ? 'ENABLED' : 'OMITTED (Static Bind)'}`
                      : `Pascal 'virtual;' + 'override;': ${virtualFlag ? 'ENABLED' : 'OMITTED (Hidden Method)'}`}
                  </button>
                )}
              </div>

              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 font-mono text-[11px] space-y-1">
                <div>Static Type: {vtableTrace.staticType}</div>
                <div>Runtime Class: {vtableTrace.runtimeType}</div>
                <div>
                  Binding Mode:{' '}
                  <span
                    className={
                      vtableTrace.virtualEnabled
                        ? 'font-bold text-emerald-700 dark:text-emerald-300'
                        : 'font-bold text-rose-700 dark:text-rose-300'
                    }
                  >
                    {vtableTrace.bindingMode}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <span className="font-bold text-slate-950 dark:text-slate-50">Runtime Dispatch Resolution</span>
                <span className="rounded border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-0.5 font-mono font-bold text-indigo-900 dark:text-indigo-200">
                  {vtableTrace.resolvedMethod}
                </span>
              </div>

              <div className="space-y-1.5">
                {vtableTrace.steps.map((step) => (
                  <div
                    key={step}
                    className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono text-[11px] text-slate-800 dark:text-slate-200"
                  >
                    {step}
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 px-4 py-2.5 font-mono text-xs text-emerald-300">
                Output: {vtableTrace.outputText}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: WINDOWS EVENT-DRIVEN MESSAGE LOOP */}
      {activeLab === OopLabType.WINDOWS_EVENT_LOOP && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <AppWindow className="h-5 w-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Windows Programming Event-Driven Message Loop Lab
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Simulate how OS hardware interrupts enter the Windows message queue and dispatch
                  polymorphically to `TButton.OnClick`, `OnKeyDown`, and `WM_PAINT` handlers.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMsgQueue([]);
                setWinState({
                  clickCount: 0,
                  lastKey: 'None',
                  timerTicks: 0,
                  paintCount: 1,
                  needsRepaint: false,
                  lastHandlerLog: 'Reset Windows application state.',
                });
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Window</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">1. Enqueue OS Input / Paint Events</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => enqueueWinMsg('WM_LBUTTONDOWN', 'btnSubmit (120, 64)')}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  + WM_LBUTTONDOWN
                </button>
                <button
                  type="button"
                  onClick={() => enqueueWinMsg('WM_KEYDOWN', 'VK_RETURN')}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  + WM_KEYDOWN
                </button>
                <button
                  type="button"
                  onClick={() => enqueueWinMsg('WM_TIMER', 'IDT_CLOCK (500ms)')}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  + WM_TIMER
                </button>
                <button
                  type="button"
                  onClick={() => enqueueWinMsg('WM_PAINT', 'DirtyClientRegion')}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  + WM_PAINT
                </button>
              </div>

              <button
                type="button"
                disabled={msgQueue.length === 0}
                onClick={pumpNextWinMsg}
                className="cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Pump Next Message (GetMessage → DispatchMessage)</span>
              </button>

              <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-2.5">
                <div className="font-semibold text-slate-700 dark:text-slate-300">
                  OS Thread Message Queue ({msgQueue.length} pending):
                </div>
                {msgQueue.length === 0 ? (
                  <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                    Queue empty — thread sleeping on GetMessage()
                  </div>
                ) : (
                  msgQueue.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`rounded border px-2.5 py-1.5 font-mono text-[11px] ${
                        idx === 0
                          ? 'border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-sky-950/40 font-bold text-sky-950 dark:text-sky-100'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.msg} · {item.param}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {/* Simulated Desktop Window Object */}
              <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-sky-600 px-3.5 py-2 text-xs text-white">
                  <span className="font-semibold">TMainForm : TForm (HWND 0x001A4)</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    {winState.needsRepaint ? 'DIRTY REGION (Needs WM_PAINT)' : 'CLIENT CLEAN'}
                  </span>
                </div>
                <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">OnClick Count</div>
                    <div className="font-mono text-lg font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                      {winState.clickCount}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">Last KeyDown</div>
                    <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50 mt-1">
                      {winState.lastKey}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">WM_TIMER Ticks</div>
                    <div className="font-mono text-lg font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                      {winState.timerTicks}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">WM_PAINT Frames</div>
                    <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {winState.paintCount}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/30 px-4 py-3 text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold text-sky-950 dark:text-sky-100">Dispatch Log: </span>
                {winState.lastHandlerLog}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 4: SOFTWARE ENGINEERING & SOLID */}
      {activeLab === OopLabType.SE_UML_SOLID && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Boxes className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Software Engineering Methods: SOLID Refactoring &amp; UML Relationships
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Compare tightly coupled procedural/God-class designs against modular,
                  polymorphic SOLID refactorings.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SOLID_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSolidIdx(i)}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold ${
                    solidIdx === i
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {sc.principle}: {sc.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Viewing: {showRefactored ? activeSolid.refactoredTitle : activeSolid.violationTitle}
            </div>
            <button
              type="button"
              onClick={() => setShowRefactored((r) => !r)}
              className="cursor-pointer rounded-md bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 whitespace-nowrap"
            >
              Switch to {showRefactored ? 'Tight-Coupled Anti-Pattern' : 'Refactored SOLID Design'}
            </button>
          </div>

          <pre className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 p-4 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
            <code>{showRefactored ? activeSolid.refactoredCode : activeSolid.violationCode}</code>
          </pre>

          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-950 dark:text-emerald-100">
            <span className="font-bold">Software Engineering Benefit: </span>
            {activeSolid.benefit}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
