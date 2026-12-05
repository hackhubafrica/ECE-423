import { OopLabType, OopModule, OopSyllabusTopic } from '../types/coe363';

export const OOP_MODULE_META: Record<
  OopModule,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  [OopModule.ABSTRACTION_MODULARITY]: {
    label: 'Abstraction & Modularity',
    shortLabel: 'Abstraction',
    description:
      'Data & procedural abstraction, modular decomposition, information hiding, coupling vs. cohesion, and interface-implementation separation.',
  },
  [OopModule.OBJECTS_CLASSES_ENCAP]: {
    label: 'Objects, Classes, Messages & Encapsulation',
    shortLabel: 'Classes & Encap',
    description:
      'Class blueprints vs. object instances, identity/state/behavior, message passing, access modifiers (private/protected/public), constructors & destructors.',
  },
  [OopModule.INHERITANCE_POLY]: {
    label: 'Inheritance & Polymorphism',
    shortLabel: 'Inheritance & Poly',
    description:
      'Single and multiple inheritance, method overriding vs. overloading, dynamic binding via vptr/vtable, abstract classes, and interfaces.',
  },
  [OopModule.MULTI_LANGUAGE_OOP]: {
    label: 'C++, Java & Object Pascal Implementations',
    shortLabel: 'C++ / Java / Pascal',
    description:
      'Realizing OOP pillars across C++ (virtual, RAII, multiple inheritance), Java (interfaces, GC, single dispatch), and Object Pascal (TObject, override, properties).',
  },
  [OopModule.WINDOWS_SE_APPS]: {
    label: 'Windows Programming & Software Engineering',
    shortLabel: 'Windows & SE',
    description:
      'Event-driven Windows message loops (WndProc/VCL/Swing), GUI controls, UML class diagrams, SOLID design principles, and Design Patterns.',
  },
};

export const OOP_SYLLABUS_TOPICS: OopSyllabusTopic[] = [
  {
    id: 'oop-abstraction',
    module: OopModule.ABSTRACTION_MODULARITY,
    title: 'Abstraction & Information Hiding',
    keyFormula: 'Interface Contract (What) ⊥ Hidden State (How)',
    catPriority: 'Critical',
    summary:
      'Distill essential object behaviors into clean public interfaces while hiding volatile internal fields and helper logic from external callers.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
    recommendedCalc: 'cohesion_coupling_calc',
  },
  {
    id: 'oop-modularity',
    module: OopModule.ABSTRACTION_MODULARITY,
    title: 'Modularity: High Cohesion & Low Coupling',
    keyFormula: 'Cohesion ↑ (Single Responsibility) · Coupling ↓ (Minimal Dependencies)',
    catPriority: 'Critical',
    summary:
      'Partition large systems into independent, reusable modules with narrow interfaces so changes stay localized instead of cascading across modules.',
    recommendedLab: OopLabType.SE_UML_SOLID,
    recommendedCalc: 'cohesion_coupling_calc',
  },
  {
    id: 'oop-objects-classes',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Objects vs. Classes: Identity, State & Behavior',
    keyFormula: 'Object = Unique Identity + Encapsulated State + Methods',
    catPriority: 'Critical',
    summary:
      'Understand the class as a compile-time blueprint/type versus runtime object instances holding independent memory state and shared method behavior.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'oop-messages-methods',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Messages, Methods & Receiver Dispatch (`this` / `Self`)',
    keyFormula: 'obj.method(args) ⟹ method(Receiver* this, args)',
    catPriority: 'High',
    summary:
      'Model OOP computation as objects collaborating by sending messages (`obj.deposit(50)`), resolved to concrete methods bound to an implicit receiver pointer.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'oop-encapsulation',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Encapsulation, Access Control & Constructors/Destructors',
    keyFormula: 'private (class) · protected (subclasses) · public (API)',
    catPriority: 'Critical',
    summary:
      'Protect class invariants using visibility specifiers, getters/setters or properties, constructor initialization lists, and deterministic resource cleanup.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'oop-inheritance',
    module: OopModule.INHERITANCE_POLY,
    title: 'Inheritance Hierarchies (`is-a`) vs. Composition (`has-a`)',
    keyFormula: 'SubClass extends BaseClass · Prefer Composition for reuse',
    catPriority: 'Critical',
    summary:
      'Reuse and specialize base behavior cleanly via inheritance while avoiding fragile base classes by choosing composition/aggregation when appropriate.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
    recommendedCalc: 'vtable_calc',
  },
  {
    id: 'oop-polymorphism',
    module: OopModule.INHERITANCE_POLY,
    title: 'Polymorphism: Overloading (Static) vs. Overriding (Dynamic)',
    keyFormula: 'Static = Compile-time signature · Dynamic = Runtime vptr → vtable[slot]',
    catPriority: 'Exam Core',
    summary:
      'Compare compile-time ad-hoc/parametric polymorphism against runtime subtype polymorphism where base references invoke derived overrides via virtual tables.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
    recommendedCalc: 'vtable_calc',
  },
  {
    id: 'oop-abstract-iface',
    module: OopModule.INHERITANCE_POLY,
    title: 'Abstract Classes, Pure Virtual Functions & Interfaces',
    keyFormula: 'C++ `= 0` · Java `interface` · Object Pascal `abstract;`',
    catPriority: 'High',
    summary:
      'Define non-instantiable contracts enforcing subclass implementation while eliminating the diamond ambiguity of multiple state inheritance.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-cpp-impl',
    module: OopModule.MULTI_LANGUAGE_OOP,
    title: 'C++ OOP Model: `virtual`, RAII, Pointers & Multiple Inheritance',
    keyFormula: 'Non-virtual = Early Binding · `virtual` = vptr + vtable',
    catPriority: 'Critical',
    summary:
      'Master why C++ defaults to static binding unless marked `virtual`, how virtual destructors prevent sliced cleanup, and how RAII ties resources to scope.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
    recommendedCalc: 'vtable_calc',
  },
  {
    id: 'oop-java-impl',
    module: OopModule.MULTI_LANGUAGE_OOP,
    title: 'Java OOP Model: Default Virtual Methods, Interfaces & GC',
    keyFormula: 'All non-final/non-static instance methods are dynamically dispatched',
    catPriority: 'High',
    summary:
      'Contrast Java’s single class inheritance + multiple interface implementation and garbage-collected references with C++ value/pointer duality.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-pascal-impl',
    module: OopModule.MULTI_LANGUAGE_OOP,
    title: 'Object Pascal (Delphi / Free Pascal) OOP Model',
    keyFormula: 'TObject root · `virtual; override;` · `property` encapsulation',
    catPriority: 'Critical',
    summary:
      'Trace Object Pascal classes inheriting from `TObject`, explicit `constructor Create` / `destructor Destroy`, `override` keyword safety, and `property read/write` accessors.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-windows-prog',
    module: OopModule.WINDOWS_SE_APPS,
    title: 'Windows Programming: Event-Driven Loop, Messages & GUI Classes',
    keyFormula: 'GetMessage → TranslateMessage → DispatchMessage → WndProc / OnClick',
    catPriority: 'Exam Core',
    summary:
      'Understand how Windows desktop applications (Win32 classes, Delphi VCL `TForm`/`TButton`, Java Swing/JavaFX) invert control via message queues and event handlers.',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
    recommendedCalc: 'event_queue_calc',
  },
  {
    id: 'oop-uml-design',
    module: OopModule.WINDOWS_SE_APPS,
    title: 'Object-Oriented Analysis & Design (UML Class & Sequence Diagrams)',
    keyFormula: 'Association (—) · Aggregation (◇—) · Composition (◆—) · Inheritance (▷—)',
    catPriority: 'High',
    summary:
      'Model domain nouns as classes, interactions as sequence messages, and distinguish weak aggregation from lifetime-owning composition.',
    recommendedLab: OopLabType.SE_UML_SOLID,
  },
  {
    id: 'oop-solid-patterns',
    module: OopModule.WINDOWS_SE_APPS,
    title: 'Software Engineering Methods: SOLID Principles & Design Patterns',
    keyFormula: 'SRP · OCP · LSP · ISP · DIP + Observer / Strategy / Factory',
    catPriority: 'Critical',
    summary:
      'Apply SOLID object-oriented engineering guidelines and classic GoF patterns (Observer for GUI events, Strategy for interchangeable algorithms, Factory for decoupling).',
    recommendedLab: OopLabType.SE_UML_SOLID,
    recommendedCalc: 'cohesion_coupling_calc',
  },
];

export const OOP_PILLARS_ROWS = [
  {
    pillar: 'Abstraction',
    coreIdea: 'Expose essential capabilities while hiding low-level mechanics',
    mechanism: 'Abstract classes, pure virtual interfaces, public method signatures',
    benefit: 'Reduces cognitive load; lets implementation change safely',
  },
  {
    pillar: 'Encapsulation',
    coreIdea: 'Bundle data + methods together and restrict direct state mutation',
    mechanism: 'private/protected accessors, Object Pascal properties, validation setters',
    benefit: 'Preserves class invariants and prevents invalid states',
  },
  {
    pillar: 'Inheritance',
    coreIdea: 'Derive specialized classes from general base classes (`is-a`)',
    mechanism: 'Base → Derived class extension, constructor chaining (`super` / `inherited`)',
    benefit: 'Eliminates duplicated attributes and shared behavior',
  },
  {
    pillar: 'Polymorphism',
    coreIdea: 'One interface message triggers subtype-specific behavior at runtime',
    mechanism: 'Dynamic dispatch (`vptr` → `vtable`), method overriding, interface contracts',
    benefit: 'Open/Closed extensibility without `if/switch` type checks',
  },
];

export const LANGUAGE_OOP_ROWS = [
  {
    feature: 'Base Root & Class Keyword',
    cpp: 'No mandatory root; `class` (private default) / `struct` (public default)',
    java: 'Every class implicitly extends `java.lang.Object`',
    pascal: 'Every `class` implicitly inherits from `System.TObject`',
  },
  {
    feature: 'Dynamic Method Binding',
    cpp: 'Opt-in with `virtual` & `override`; otherwise static early binding',
    java: 'Default virtual for non-static, non-final instance methods (`@Override`)',
    pascal: 'Opt-in with `virtual;` in base and explicit `override;` in descendant',
  },
  {
    feature: 'Multiple Inheritance',
    cpp: 'Full multiple class inheritance (uses `virtual` base for diamond)',
    java: 'Single class inheritance + multiple `interface` implementations',
    pascal: 'Single class inheritance + multiple COM/CORBA `interface`s',
  },
  {
    feature: 'Encapsulation Properties & Memory',
    cpp: 'Getter/setter methods + manual `new`/`delete` or RAII smart pointers',
    java: 'Getter/setter methods + automatic tracing Garbage Collector',
    pascal: 'First-class `property X read GetX write SetX` + `Create`/`Free`',
  },
];

export const SE_PATTERNS_ROWS = [
  {
    pattern: 'Observer (Publish–Subscribe)',
    category: 'Behavioral',
    useCase: 'Windows GUI `OnClick` listeners, MVC model-to-view UI sync',
    solidLink: 'Open/Closed & Dependency Inversion (subject depends on listener interface)',
  },
  {
    pattern: 'Strategy',
    category: 'Behavioral',
    useCase: 'Swapping sorting, payment, or compression algorithms at runtime',
    solidLink: 'Replaces brittle `switch` chains with polymorphic strategy objects',
  },
  {
    pattern: 'Factory Method',
    category: 'Creational',
    useCase: 'Cross-platform Windows/macOS button widget creation without `new` coupling',
    solidLink: 'Isolates concrete instantiation behind abstract creator interface',
  },
  {
    pattern: 'Singleton / MVC Separation',
    category: 'Creational / Arch',
    useCase: 'Single OS Window Manager or Model-View-Controller GUI separation',
    solidLink: 'Separates domain business logic (Model) from Windows UI rendering (View)',
  },
];

export const COE363_STUDY_TIMELINE = [
  {
    slot: 'Block 1 · 20 min',
    focus: 'Abstraction, Modularity & Encapsulation',
    action: 'Review cohesion/coupling rules, class invariants, and message-passing semantics.',
  },
  {
    slot: 'Block 2 · 25 min',
    focus: 'Inheritance, Polymorphism & vtable Dispatch',
    action: 'Trace static vs. dynamic binding in the Inheritance Lab and practice Liskov Substitution.',
  },
  {
    slot: 'Block 3 · 25 min',
    focus: 'C++, Java & Object Pascal Comparison',
    action: 'Compare `virtual`/`override`, `TObject`, `property`, RAII vs. GC in the Tri-Language Bench.',
  },
  {
    slot: 'Block 4 · 20 min',
    focus: 'Windows Event-Driven Programming & SOLID/UML',
    action: 'Step the Windows Message Loop simulator and verify UML Composition vs. Aggregation.',
  },
];
