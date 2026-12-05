import {
  OopEssayPrompt,
  OopFlashcard,
  OopLabType,
  OopMilestone,
  OopModule,
  OopPrinciple,
} from '../types/coe363';

export const OOP_PRINCIPLES: OopPrinciple[] = [
  {
    id: 'oop-p-abstraction',
    module: OopModule.ABSTRACTION_MODULARITY,
    title: 'Abstraction & Modularity (High Cohesion, Low Coupling)',
    plainEnglishIntuition:
      'Abstraction hides internal mechanics behind a clean contract; modularity groups tightly related behaviors into self-contained units with minimal cross-dependencies.',
    mechanism:
      'A well-modularized system exhibits high cohesion (each class performs one clear responsibility) and low coupling (classes communicate only through narrow public interfaces rather than peeking at internal fields).',
    languageNote:
      'C++ separates `.h` interface headers from `.cpp` implementation units; Java uses packages and `interface` contracts; Object Pascal cleanly divides `unit` files into `interface` and `implementation` sections.',
    commonMisconception:
      'Confusing code splitting across 20 tiny files with modularity—if every class accesses another’s public fields, coupling remains high and brittle.',
    pioneerHighlight: 'David Parnas (1972) · Information Hiding & Modular Decomposition',
    recommendedLab: OopLabType.SE_UML_SOLID,
    recommendedCalc: 'cohesion_coupling_calc',
  },
  {
    id: 'oop-p-messages',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Objects, Classes, Messages & Methods',
    plainEnglishIntuition:
      'A class is the architectural blueprint; an object is a living instance occupying memory with its own state, identity, and methods triggered by incoming messages.',
    mechanism:
      'When sender code executes `account.withdraw(200)`, it sends a message named `withdraw` with payload `200` to the `account` receiver, which executes its bound method using an implicit `this` (C++/Java) or `Self` (Object Pascal) pointer.',
    languageNote:
      'C++ objects can be allocated directly on the stack or heap (`Account a;` vs `new Account`); Java & Object Pascal class variables are always references/pointers to heap objects.',
    commonMisconception:
      'Assuming a class occupies memory for every field before instantiation—only static/class fields exist once per class, while instance fields allocate per `new` / `Create`.',
    pioneerHighlight: 'Alan Kay (1972) · Smalltalk Message-Passing Paradigm',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'oop-p-encap',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Encapsulation & Invariant Protection',
    plainEnglishIntuition:
      'Encapsulation locks raw state (`private` fields) inside the object capsule so only validated methods or properties can inspect or modify it.',
    mechanism:
      'By forcing callers through `deposit(amt)` or `SetBalance(val)`, a class guarantees invariants such as `balance >= 0` can never be bypassed by stray assignments.',
    languageNote:
      'Object Pascal makes encapsulation ergonomic via `property Balance: Double read FBalance write SetBalance;`, letting callers write clean property syntax while still executing setter validation.',
    commonMisconception:
      'Believing encapsulation simply means creating blind getters and setters for every private field—true encapsulation exposes meaningful behavioral methods rather than raw internal storage.',
    pioneerHighlight: 'Grady Booch · Object-Oriented Analysis and Design',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'oop-p-poly',
    module: OopModule.INHERITANCE_POLY,
    title: 'Inheritance & Polymorphic Dynamic Dispatch (`vtable`)',
    plainEnglishIntuition:
      'Inheritance creates an `is-a` family tree; polymorphism lets code call one base method name while each subclass automatically runs its own specialized behavior.',
    mechanism:
      'Compilers emit a hidden `vptr` (Virtual Method Table pointer) per polymorphic object pointing to its class’s `vtable` / VMT. Base pointer calls resolve `obj->vptr[slot]()` at runtime rather than hardcoding a compile-time address.',
    languageNote:
      'C++ requires `virtual` in the base class (otherwise static early binding happens!); Object Pascal requires `virtual;` + `override;` (omitting `override;` creates a hidden unrelated method); Java makes instance methods virtual automatically.',
    commonMisconception:
      'Calling a virtual method inside a base constructor expecting derived logic—in C++ and Java partial construction can behave unexpectedly, and in C++ the `vptr` still points to the base vtable during base construction.',
    pioneerHighlight: 'Ole-Johan Dahl & Kristen Nygaard (1967) · Simula 67 Classes & Virtuals',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
    recommendedCalc: 'vtable_calc',
  },
  {
    id: 'oop-p-windows',
    module: OopModule.WINDOWS_SE_APPS,
    title: 'Event-Driven Windows Programming & Observer / MVC Patterns',
    plainEnglishIntuition:
      'Instead of a console program asking sequentially for input, a Windows GUI app waits in an OS message loop and dispatches events directly to object handlers.',
    mechanism:
      'User clicks and keystrokes enter a thread message queue (`WM_LBUTTONDOWN`, `WM_KEYDOWN`, `WM_PAINT`). The loop pulls messages and dispatches them to polymorphic window/control objects (`TButton.OnClick` in Delphi VCL, `ActionListener` in Java Swing, `WndProc` in C++ Win32/MFC).',
    languageNote:
      'Object Pascal (Delphi VCL) popularized visual OOP component drag-and-drop with published properties and event closures (`OnClick := HandleSave`), directly inspiring C# WinForms.',
    commonMisconception:
      'Running a 5-second database query directly inside `OnClick` / UI thread—blocking the message loop freezes `WM_PAINT` and makes the Windows app report "Not Responding".',
    pioneerHighlight: 'Trygve Reenskaug (1979) & Anders Hejlsberg · MVC & Component OOP',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
    recommendedCalc: 'event_queue_calc',
  },
];

export const OOP_MILESTONES: OopMilestone[] = [
  {
    id: 'oop-m-simula',
    year: '1967',
    yearNumeric: 1967,
    era: '1960s–1970s',
    module: OopModule.INHERITANCE_POLY,
    pioneer: 'Ole-Johan Dahl & Kristen Nygaard',
    affiliation: 'Norwegian Computing Center',
    breakthrough: 'Simula 67 — Classes, Subclasses & Virtual Procedures',
    storyAndContext:
      'Built to simulate discrete-event shipyards and traffic systems where each ship or crane needed its own state and lifecycle.',
    coe363Connection:
      'Invented `class`, inheritance, and virtual dispatch—the direct foundation of C++, Java, and Object Pascal.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-m-smalltalk',
    year: '1972',
    yearNumeric: 1972,
    era: '1960s–1970s',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    pioneer: 'Alan Kay & Adele Goldberg',
    affiliation: 'Xerox PARC',
    breakthrough: 'Smalltalk — Pure Objects, Message Passing & Overlapping Windows GUI',
    storyAndContext:
      'Coined the term "object-oriented programming" and paired message-passing objects directly with the first bitmap GUI desktop.',
    coe363Connection:
      'Connects OOP messages/methods directly to Windows GUI programming and the MVC architecture.',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
  },
  {
    id: 'oop-m-cpp',
    year: '1983',
    yearNumeric: 1983,
    era: '1980s–1990s',
    module: OopModule.MULTI_LANGUAGE_OOP,
    pioneer: 'Bjarne Stroustrup',
    affiliation: 'Bell Labs',
    breakthrough: 'C++ ("C with Classes") — Zero-Overhead Abstraction & vtables',
    storyAndContext:
      'Merged Simula’s class abstraction with C’s systems speed, introducing `virtual` tables, destructors, and RAII.',
    coe363Connection:
      'Explains why C++ separates non-virtual static calls from opt-in `virtual` dynamic dispatch.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-m-pascal',
    year: '1989–1995',
    yearNumeric: 1995,
    era: '1980s–1990s',
    module: OopModule.MULTI_LANGUAGE_OOP,
    pioneer: 'Larry Tesler & Anders Hejlsberg',
    affiliation: 'Apple / Borland (Turbo Pascal & Delphi)',
    breakthrough: 'Object Pascal & VCL Component Model for Windows',
    storyAndContext:
      'Extended Pascal with `TObject`, explicit `virtual`/`override` safety, `property` accessors, and rapid Windows GUI event binding.',
    coe363Connection:
      'Core syllabus language in COE 363 demonstrating clean `interface`/`implementation` modularity and Windows VCL programming.',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
  },
  {
    id: 'oop-m-java',
    year: '1995',
    yearNumeric: 1995,
    era: '1980s–1990s',
    module: OopModule.MULTI_LANGUAGE_OOP,
    pioneer: 'James Gosling',
    affiliation: 'Sun Microsystems',
    breakthrough: 'Java — Garbage-Collected OOP, Interfaces & Cross-Platform Bytecode',
    storyAndContext:
      'Replaced C++ raw pointers and multiple class inheritance with `interface` contracts and automatic garbage collection.',
    coe363Connection:
      'Illustrates safe polymorphic contracts, Swing/JavaFX event listeners, and runtime dynamic dispatch.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
];

export const OOP_ESSAY_PROMPTS: OopEssayPrompt[] = [
  {
    id: 'oop-essay-pillars',
    module: OopModule.INHERITANCE_POLY,
    catRelevance: 'CAT High-Yield',
    title: 'Encapsulation, Inheritance & Runtime Polymorphism Across C++, Java & Object Pascal',
    question:
      'Explain how Encapsulation, Inheritance, and Polymorphism work together to achieve extensible software. Compare how dynamic method overriding is declared in C++, Java, and Object Pascal, and describe the role of the vtable.',
    marksGuide: '12 Marks: 3 Pillars (6) + Language Syntax Comparison (3) + vptr/vtable Mechanism (3)',
    keyPoints: [
      'Encapsulation hides internal state (`private`) behind controlled methods/properties.',
      'Inheritance allows derived classes to extend/reuse base contracts (`is-a`).',
      'Polymorphism resolves `baseRef.draw()` dynamically at runtime via each object’s hidden `vptr` → class `vtable`.',
      'C++ uses `virtual`/`override` (opt-in); Java makes non-final instance methods virtual by default (`@Override`); Object Pascal uses `virtual;` + `override;` on `TObject` descendants.',
    ],
    modelAnswer:
      'Encapsulation protects an object’s invariants using private fields and public methods or properties. Inheritance enables specialized subclasses to inherit shared attributes while defining specialized behavior. Runtime polymorphism allows client code holding a base reference to send one message and trigger subclass-specific execution without `if/switch` type checks. Under the hood, polymorphic instances carry a hidden `vptr` pointing to their class’s Virtual Method Table (`vtable` / VMT). In C++, base methods must be marked `virtual` or static binding occurs; in Java, instance methods are virtual by default and marked `@Override`; in Object Pascal, base methods declare `virtual;` and subclasses explicitly bind with `override;`.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'oop-essay-windows-se',
    module: OopModule.WINDOWS_SE_APPS,
    catRelevance: 'Final Exam Core',
    title: 'OOP in Windows Programming & Software Engineering Methods',
    question:
      'Describe how object-oriented programming powers modern Windows GUI applications. Explain the Windows message loop, event handlers, and how Observer and Model-View-Controller (MVC) enforce modularity and SOLID design.',
    marksGuide: '10 Marks: Message Loop (3) + GUI Class Hierarchy & Handlers (3) + Observer/MVC/SOLID (4)',
    keyPoints: [
      'Windows programs use inversion of control: OS dispatches `WM_LBUTTONDOWN`, `WM_KEYDOWN`, `WM_PAINT` via `GetMessage → TranslateMessage → DispatchMessage`.',
      'GUI widgets (`TForm`/`TButton` in Object Pascal, `JFrame`/`JButton` in Java, `CWnd` in C++) inherit common window behavior and override paint/event methods.',
      'Observer pattern decouples button click emitters from subscriber event callbacks (`OnClick` / `ActionListener`).',
      'MVC & SRP separate domain data (Model) from Windows UI rendering (View), yielding high cohesion and low coupling.',
    ],
    modelAnswer:
      'Windows GUI applications invert traditional sequential control flow around an OS message loop (`GetMessage`, `TranslateMessage`, `DispatchMessage`). Hardware inputs and timer ticks arrive as typed messages (`WM_LBUTTONDOWN`, `WM_PAINT`) routed to polymorphic window objects (`WndProc` or framework wrappers such as Object Pascal VCL `TForm` and Java Swing components). By applying the Observer pattern (`OnClick` / `ActionListener`) and MVC architecture, GUI components notify domain controllers without embedding business rules inside window classes—upholding Single Responsibility, Open/Closed extensibility, and low coupling.',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
  },
];

export const OOP_FLASHCARDS: OopFlashcard[] = [
  {
    id: 'fc363-encap',
    syllabusTopicId: 'oop-encapsulation',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    title: 'Encapsulation & Information Hiding',
    catPriority: 'Critical',
    formulaDisplay: 'private state + validated public methods / properties',
    variableLegend: [
      'private = accessible only within declaring class',
      'protected = declaring class + derived subclasses',
      'public = exposed behavioral contract',
    ],
    promptQuestion:
      'Why should class fields be marked `private` instead of `public` even if getters and setters exist?',
    practicalApplication:
      'Lets `BankAccount` enforce `amount > 0` or swap internal storage format without breaking callers.',
    architectureConsequence:
      'Reduces coupling and guarantees class invariants remain valid after every method call.',
    examTrap: 'In C++, default member visibility in `class` is `private`, whereas in `struct` it is `public`.',
    recommendedLab: OopLabType.CLASS_ENCAPSULATION,
  },
  {
    id: 'fc363-poly',
    syllabusTopicId: 'oop-polymorphism',
    module: OopModule.INHERITANCE_POLY,
    title: 'Static vs. Dynamic Polymorphism (`vtable`)',
    catPriority: 'Exam Core',
    formulaDisplay: 'Overload = Compile-time · Override = Runtime vptr → vtable[slot]',
    variableLegend: [
      'vptr = per-object hidden pointer to class vtable',
      'vtable = per-class array of virtual function pointers',
    ],
    promptQuestion:
      'What happens in C++ if you delete a derived object through a `Base*` pointer whose destructor is NOT `virtual`?',
    practicalApplication:
      'Polymorphic plugin systems, GUI widget trees, and heterogeneous entity lists.',
    architectureConsequence:
      'Static binding skips `~Derived()`, leaking derived resources (undefined behavior in C++).',
    examTrap: 'Always declare a `virtual` destructor in C++ base classes meant for polymorphic inheritance.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
    recommendedCalc: 'vtable_calc',
  },
  {
    id: 'fc363-pascal',
    syllabusTopicId: 'oop-pascal-impl',
    module: OopModule.MULTI_LANGUAGE_OOP,
    title: 'Object Pascal OOP Semantics',
    catPriority: 'Critical',
    formulaDisplay: 'TObject → constructor Create · virtual; override; · property',
    variableLegend: [
      'TObject = universal root class in Object Pascal',
      'inherited = calls parent method/constructor (like super)',
      'Self = current object receiver reference (like this)',
    ],
    promptQuestion:
      'In Object Pascal, what happens if a subclass redeclares a virtual base method WITHOUT writing `override;`?',
    practicalApplication:
      'Delphi / Free Pascal VCL desktop apps and Lazarus cross-platform Windows components.',
    architectureConsequence:
      'It hides/shadows the base method statically instead of patching the VMT slot—breaking polymorphism!',
    examTrap: 'Object Pascal uses `Free` (safe on `nil`) which invokes `destructor Destroy; override;`.',
    recommendedLab: OopLabType.INHERITANCE_VTABLE,
  },
  {
    id: 'fc363-windows',
    syllabusTopicId: 'oop-windows-prog',
    module: OopModule.WINDOWS_SE_APPS,
    title: 'Windows Event Loop & Message Dispatch',
    catPriority: 'Exam Core',
    formulaDisplay: 'while GetMessage(&msg) { TranslateMessage; DispatchMessage → WndProc }',
    variableLegend: [
      'WM_LBUTTONDOWN = mouse click queued by OS',
      'WM_PAINT = redraw triggered by InvalidateRect()',
      'Observer = decouples UI control event from business handler',
    ],
    promptQuestion:
      'Why does an object-oriented Windows GUI respond cleanly to unpredictable user clicks and keystrokes?',
    practicalApplication:
      'Win32/MFC, Delphi VCL `TForm`, and Java Swing/JavaFX desktop software.',
    architectureConsequence:
      'OS queues events and dispatches them polymorphically to target window/widget objects.',
    examTrap: 'Never block the GUI event-dispatch thread with synchronous long loops; offload work asynchronously.',
    recommendedLab: OopLabType.WINDOWS_EVENT_LOOP,
    recommendedCalc: 'event_queue_calc',
  },
];
