export type AccessLevel = 'private' | 'protected' | 'public';

export interface EncapAccessResult {
  allowed: boolean;
  callerLabel: string;
  targetLabel: string;
  explanation: string;
}

export function evaluateEncapsulationAccess(
  memberVisibility: AccessLevel,
  callerScope: 'same_class' | 'derived_subclass' | 'external_client'
): EncapAccessResult {
  const callerNames = {
    same_class: 'Inside Same Class (Account::deposit)',
    derived_subclass: 'Derived Subclass (SavingsAccount::applyInterest)',
    external_client: 'External Caller (main() / FormButton)',
  };

  let allowed = false;
  if (memberVisibility === 'public') {
    allowed = true;
  } else if (memberVisibility === 'protected') {
    allowed = callerScope === 'same_class' || callerScope === 'derived_subclass';
  } else {
    allowed = callerScope === 'same_class';
  }

  const explanation = allowed
    ? `ALLOWED: ${callerNames[callerScope]} can access a '${memberVisibility}' member.`
    : `COMPILE ERROR: ${callerNames[callerScope]} cannot read/mutate a '${memberVisibility}' field directly — send a public method message instead.`;

  return {
    allowed,
    callerLabel: callerNames[callerScope],
    targetLabel: `${memberVisibility} balance`,
    explanation,
  };
}

export type OopLanguageTarget = 'cpp' | 'java' | 'pascal';
export type DerivedShapeType = 'Shape' | 'Circle' | 'ButtonWidget';

export interface VtableDispatchTrace {
  staticType: string;
  runtimeType: DerivedShapeType;
  virtualEnabled: boolean;
  bindingMode: 'Dynamic (vptr → vtable)' | 'Static (Early Compile-Time)';
  resolvedMethod: string;
  steps: string[];
  outputText: string;
}

export function tracePolymorphicDispatch(
  lang: OopLanguageTarget,
  runtimeType: DerivedShapeType,
  virtualEnabled: boolean
): VtableDispatchTrace {
  // In Java, non-final instance methods are always dynamically dispatched
  const effectiveDynamic = lang === 'java' ? true : virtualEnabled;
  const targetOwner = effectiveDynamic ? runtimeType : 'Shape';

  const methodNames: Record<DerivedShapeType, string> = {
    Shape: 'Shape::render()',
    Circle: 'Circle::render()',
    ButtonWidget: 'ButtonWidget::render()',
  };

  const javaMethodNames: Record<DerivedShapeType, string> = {
    Shape: 'Shape.render()',
    Circle: 'Circle.render()',
    ButtonWidget: 'ButtonWidget.render()',
  };

  const pascalMethodNames: Record<DerivedShapeType, string> = {
    Shape: 'TShape.Render',
    Circle: 'TCircle.Render',
    ButtonWidget: 'TButtonWidget.Render',
  };

  const resolvedMethod =
    lang === 'java'
      ? javaMethodNames[targetOwner]
      : lang === 'pascal'
        ? pascalMethodNames[targetOwner]
        : methodNames[targetOwner];

  const outputMap: Record<DerivedShapeType, string> = {
    Shape: 'Draws generic bounding box',
    Circle: 'Draws anti-aliased circle (πr² fill)',
    ButtonWidget: 'Renders clickable Windows control + caption',
  };

  const steps = effectiveDynamic
    ? [
        `1. Caller sends message via base reference: ref${lang === 'cpp' ? '->' : '.'}render().`,
        `2. Runtime reads hidden object header pointer (${lang === 'pascal' ? 'VMT ptr' : 'vptr'}) inside ${runtimeType} instance.`,
        `3. Looks up slot #0 in ${runtimeType} ${lang === 'pascal' ? 'Virtual Method Table (VMT)' : 'vtable'}.`,
        `4. Dispatches ${resolvedMethod} → "${outputMap[targetOwner]}".`,
      ]
    : [
        `1. Base method is NOT marked virtual (${lang === 'cpp' ? 'missing virtual' : 'static/early binding'}).`,
        `2. Compiler ignores runtime type (${runtimeType}) and binds strictly to pointer's static type (Shape).`,
        `3. Direct jump emitted to ${resolvedMethod} → "${outputMap.Shape}" (polymorphism bypassed!).`,
      ];

  return {
    staticType: lang === 'pascal' ? 'TShape' : 'Shape*',
    runtimeType,
    virtualEnabled: effectiveDynamic,
    bindingMode: effectiveDynamic ? 'Dynamic (vptr → vtable)' : 'Static (Early Compile-Time)',
    resolvedMethod,
    steps,
    outputText: outputMap[targetOwner],
  };
}

export type WindowsMsgType = 'WM_LBUTTONDOWN' | 'WM_KEYDOWN' | 'WM_TIMER' | 'WM_PAINT';

export interface WindowsMessageItem {
  id: string;
  msg: WindowsMsgType;
  param: string;
  timestampMs: number;
}

export interface WindowsAppState {
  clickCount: number;
  lastKey: string;
  timerTicks: number;
  paintCount: number;
  needsRepaint: boolean;
  lastHandlerLog: string;
}

export function processWindowsMessage(
  state: WindowsAppState,
  item: WindowsMessageItem
): WindowsAppState {
  if (item.msg === 'WM_LBUTTONDOWN') {
    return {
      ...state,
      clickCount: state.clickCount + 1,
      needsRepaint: true,
      lastHandlerLog: `WndProc/OnClick handled ${item.msg} (${item.param}) → incremented clickCount & called InvalidateRect().`,
    };
  }
  if (item.msg === 'WM_KEYDOWN') {
    return {
      ...state,
      lastKey: item.param,
      needsRepaint: true,
      lastHandlerLog: `TranslateMessage + OnKeyDown captured key '${item.param}' → invalidated client canvas.`,
    };
  }
  if (item.msg === 'WM_TIMER') {
    return {
      ...state,
      timerTicks: state.timerTicks + 1,
      needsRepaint: true,
      lastHandlerLog: `WM_TIMER tick #${state.timerTicks + 1} updated animation state → queued repaint.`,
    };
  }
  return {
    ...state,
    paintCount: state.paintCount + 1,
    needsRepaint: false,
    lastHandlerLog: `WM_PAINT dispatched BeginPaint → OnPaint() rendered frame #${state.paintCount + 1} → EndPaint.`,
  };
}

export interface SolidScenario {
  id: string;
  principle: 'SRP' | 'OCP' | 'LSP' | 'ISP' | 'DIP';
  name: string;
  violationTitle: string;
  violationCode: string;
  refactoredTitle: string;
  refactoredCode: string;
  benefit: string;
}

export const SOLID_SCENARIOS: SolidScenario[] = [
  {
    id: 'solid-srp',
    principle: 'SRP',
    name: 'Single Responsibility Principle',
    violationTitle: 'God Class mixing domain rules, SQL persistence & Windows rendering',
    violationCode: `class Invoice {
  void calcTotal() { ... }
  void saveToSqlDb() { ... }
  void renderWinForm() { ... }
};`,
    refactoredTitle: 'Split into cohesive Invoice, InvoiceRepository & InvoiceWindow classes',
    refactoredCode: `class Invoice { double calcTotal(); };
class InvoiceRepo { void save(const Invoice&); };
class InvoiceView { void paint(const Invoice&); };`,
    benefit: 'Database schema changes no longer force recompiling Windows GUI forms.',
  },
  {
    id: 'solid-ocp',
    principle: 'OCP',
    name: 'Open / Closed Principle',
    violationTitle: 'Hardcoded switch statement requiring edits for every new shape',
    violationCode: `void drawAll(Shape s) {
  if (s.type == CIRCLE) drawCircle();
  else if (s.type == RECT) drawRect();
}`,
    refactoredTitle: 'Polymorphic base contract open for new subclasses without editing drawAll()',
    refactoredCode: `class IDrawable { public: virtual void draw() const = 0; };
void drawAll(const vector<IDrawable*>& items) {
  for (auto* item : items) item->draw();
}`,
    benefit: 'Adding Triangle or ChartWidget requires zero changes to tested drawAll() code.',
  },
  {
    id: 'solid-dip',
    principle: 'DIP',
    name: 'Dependency Inversion Principle',
    violationTitle: 'High-level OrderService tightly coupled to concrete MySqlDriver',
    violationCode: `class OrderService {
  MySqlDriver db; // rigid concrete coupling
  void placeOrder() { db.insertRow(); }
};`,
    refactoredTitle: 'Both OrderService and drivers depend on abstract IStorage interface',
    refactoredCode: `interface IStorage { void saveOrder(Order o); }
class OrderService {
  private final IStorage store;
  OrderService(IStorage s) { this.store = s; }
}`,
    benefit: 'Allows swapping MySqlStorage with InMemoryMockStorage during unit tests.',
  },
];
