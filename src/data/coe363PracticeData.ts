import {
  OopModule,
  OopQuizQuestion,
  OopWorkedExample,
} from '../types/coe363';

export const OOP_WORKED_EXAMPLES: OopWorkedExample[] = [
  {
    id: 'ex363-vtable',
    module: OopModule.INHERITANCE_POLY,
    title: 'Tracing Static Binding vs. vtable Dynamic Dispatch in C++',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'A C++ base class `Shape` defines `void draw()` (non-virtual) and `virtual double area() const`. Derived class `Circle` overrides both `draw()` and `area()`. A caller holds `Shape* ptr = new Circle(5.0);`. Determine which methods run for `ptr->draw()` and `ptr->area()`, plus the object memory layout on a 64-bit machine.',
    given: [
      'Base `Shape`: non-virtual `draw()`, virtual `area()`, one 8-byte `double` field (`id`)',
      'Derived `Circle`: `double radius` (8 bytes), redefines `draw()` and overrides `area()`',
      'Static pointer type = `Shape*`, Runtime object = `Circle`',
    ],
    find: [
      'Resolved method targets for `ptr->draw()` vs. `ptr->area()`',
      'Total `sizeof(Circle)` including `vptr` on 64-bit architecture',
    ],
    governingPrinciples: [
      'Non-virtual functions resolve at compile time using the pointer’s STATIC type (`Shape*`)',
      'Virtual functions resolve at runtime via the object’s hidden `vptr` → `Circle` vtable',
    ],
    steps: [
      {
        label: 'Step 1 — Resolve `ptr->draw()`',
        calculation: '`Shape::draw` is non-virtual → early bound to `Shape::draw()`.',
        note: 'Derived `Circle::draw()` is ignored because static binding checks `Shape*` only!',
      },
      {
        label: 'Step 2 — Resolve `ptr->area()`',
        calculation: '`Shape::area` is virtual → reads `ptr->vptr[0]` → calls `Circle::area()` (78.54).',
      },
      {
        label: 'Step 3 — Compute 64-bit `sizeof(Circle)`',
        calculation: '8B (`vptr`) + 8B (`Shape::id`) + 8B (`Circle::radius`) = 24 bytes.',
      },
    ],
    finalAnswer:
      '`ptr->draw()` runs `Shape::draw()`, `ptr->area()` runs `Circle::area()`, and `sizeof(Circle) = 24 bytes`.',
    examTrap: 'Never omit `virtual` on a base destructor (`virtual ~Shape() = default;`), or `delete ptr;` skips `~Circle()`.',
  },
  {
    id: 'ex363-pascal-java',
    module: OopModule.MULTI_LANGUAGE_OOP,
    title: 'Comparing Inheritance & Properties in Object Pascal vs. Java',
    catRelevance: 'CAT High-Yield',
    problemStatement:
      'Model a `Vehicle` base class with a private `speed` attribute and a polymorphic `Move()` method in both Object Pascal and Java, ensuring negative speed updates are rejected.',
    given: [
      'Invariant: `speed >= 0` enforced on write',
      'Polymorphic override in subclass `ElectricCar`',
    ],
    find: ['Idiomatic encapsulation + dynamic dispatch syntax in Object Pascal and Java'],
    governingPrinciples: [
      'Object Pascal uses `property Speed read FSpeed write SetSpeed;` and `virtual; override;`',
      'Java uses private field + `setSpeed()` + `@Override` (instance methods virtual by default)',
    ],
    steps: [
      {
        label: 'Object Pascal Declaration',
        calculation:
          '`TVehicle = class private FSpeed: Double; procedure SetSpeed(V: Double); public procedure Move; virtual; property Speed: Double read FSpeed write SetSpeed; end;`',
      },
      {
        label: 'Object Pascal Descendant Override',
        calculation: '`TElectricCar = class(TVehicle) public procedure Move; override; end;`',
      },
      {
        label: 'Java Equivalent',
        calculation: '`class ElectricCar extends Vehicle { @Override public void move() { ... } }`',
      },
    ],
    finalAnswer:
      'Both enforce invariants via setter validation (`SetSpeed` / `setSpeed`) and achieve VMT/vtable polymorphism via `override;` / `@Override`.',
    examTrap: 'In Object Pascal, writing `procedure Move;` without `override;` hides the parent method instead of overriding it.',
  },
  {
    id: 'ex363-solid-coupling',
    module: OopModule.ABSTRACTION_MODULARITY,
    title: 'Evaluating Coupling, Cohesion & Liskov Substitution (LSP)',
    catRelevance: 'Final Exam Core',
    problemStatement:
      'A `Square` class inherits from `Rectangle` (`setWidth`, `setHeight`) and overrides both setters to force `width == height`. Show why this violates LSP and compute coupling before and after refactoring to `IShape`.',
    given: [
      'Client test assumes independent sides: `r.setWidth(5); r.setHeight(4); assert(r.area() == 20);`',
      'Passing `Square` causes `area() == 16`, breaking caller postconditions',
    ],
    find: ['Why inheritance fails LSP here and the modular OOP fix'],
    governingPrinciples: [
      'Liskov Substitution Principle: subtypes must honor behavioral contracts expected of their base type',
      'Prefer separate immutable implementations of an `IShape { area() }` abstraction',
    ],
    steps: [
      {
        label: 'Step 1 — Identify LSP Violation',
        calculation: 'A `Square` cannot independently vary width and height, violating `Rectangle`’s setter contract.',
      },
      {
        label: 'Step 2 — Refactor via Abstraction',
        calculation: 'Define `interface IShape { double area(); }` implemented independently by `Rectangle` and `Square`.',
      },
    ],
    finalAnswer:
      'Decoupling `Square` from `Rectangle` under `IShape` satisfies LSP and raises module cohesion.',
    examTrap: 'Mathematical `is-a` relationships (a square is a rectangle) do NOT automatically satisfy behavioral OOP `is-a` when objects are mutable.',
  },
];

export const OOP_QUIZ_BANK: OopQuizQuestion[] = [
  {
    id: 'q363-1',
    module: OopModule.ABSTRACTION_MODULARITY,
    topic: 'Abstraction & Modularity (Cohesion vs Coupling)',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'What combination of modularity metrics characterizes well-engineered object-oriented software?',
    options: [
      'High cohesion within each class/module and low coupling between modules',
      'Low cohesion within classes and high global coupling across modules',
      'Exposing all internal attributes as `public` to eliminate method calls',
      'Placing all application logic inside one monolithic `Main` class',
    ],
    correctIndex: 0,
    formulaHint: 'Cohesion = internal focus; Coupling = external inter-dependency.',
    explanation:
      'High cohesion keeps related data and responsibilities focused inside one module, while low coupling minimizes ripple effects when internals change.',
  },
  {
    id: 'q363-2',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    topic: 'Objects, Classes & Messages',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'In object-oriented terminology, what happens when caller code executes `printer.printPage(doc)`?',
    options: [
      'A message (`printPage`) with argument `doc` is sent to the `printer` object, invoking its bound method with `this`/`Self` set to `printer`',
      'The `Printer` class blueprint itself is copied onto the CPU stack',
      'Encapsulation is bypassed so `printer` exposes its private ink buffer',
      'Static compile-time macro expansion replaces the class with global variables',
    ],
    correctIndex: 0,
    formulaHint: 'Objects collaborate by sending messages resolved to receiver methods.',
    explanation:
      'Method invocation is message passing to a target object receiver (`this` in C++/Java, `Self` in Object Pascal).',
  },
  {
    id: 'q363-3',
    module: OopModule.OBJECTS_CLASSES_ENCAP,
    topic: 'Encapsulation & Access Modifiers',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which access specifier permits a derived subclass (e.g., `SavingsAccount extends Account`) to read an inherited helper attribute while blocking unrelated external classes?',
    options: [
      'protected',
      'private',
      'public',
      'static',
    ],
    correctIndex: 0,
    formulaHint: 'private = class only; protected = class + subclasses; public = all.',
    explanation:
      '`protected` restricts visibility away from external client code while granting access to descendant classes in the inheritance tree.',
  },
  {
    id: 'q363-4',
    module: OopModule.INHERITANCE_POLY,
    topic: 'Polymorphism & vtable Dispatch',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'In C++, a base class `Animal` defines `void speak()` WITHOUT `virtual`, and `Dog` defines `void speak()`. Given `Animal* a = new Dog(); a->speak();`, what executes?',
    options: [
      '`Animal::speak()` because C++ defaults to static (early) binding when `virtual` is omitted',
      '`Dog::speak()` via dynamic vtable dispatch',
      'A compile-time syntax error prohibiting `Animal* = new Dog()`',
      'Both `Animal::speak()` and `Dog::speak()` run automatically',
    ],
    correctIndex: 0,
    formulaHint: 'In C++, runtime polymorphism requires the `virtual` keyword on the base method.',
    explanation:
      'Without `virtual`, C++ binds `a->speak()` at compile time based strictly on the pointer’s static type (`Animal*`), bypassing `Dog::speak()`.',
  },
  {
    id: 'q363-5',
    module: OopModule.INHERITANCE_POLY,
    topic: 'Overloading vs. Overriding',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'How does method overloading differ from method overriding?',
    options: [
      'Overloading defines multiple methods with the same name and DIFFERENT parameter lists (resolved statically); overriding redefines a base virtual method with the SAME signature in a subclass (resolved dynamically)',
      'Overloading requires inheritance; overriding works inside a single class without inheritance',
      'Overriding is resolved at compile time via vtables',
      'Java supports overriding only, never overloading',
    ],
    correctIndex: 0,
    formulaHint: 'Overload = same name, different params; Override = same signature in subclass.',
    explanation:
      'Overloading is compile-time ad-hoc polymorphism based on parameter signatures, while overriding is runtime subtype polymorphism.',
  },
  {
    id: 'q363-6',
    module: OopModule.INHERITANCE_POLY,
    topic: 'Abstract Classes & Interfaces',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'How do Java and Object Pascal avoid the classic C++ "diamond problem" of inheriting duplicate state from two parent classes?',
    options: [
      'By allowing single class inheritance combined with implementing multiple interfaces (abstract behavioral contracts without instance fields)',
      'By forbidding inheritance altogether',
      'By randomly discarding one parent class at runtime',
      'By forcing every field to be `public static`',
    ],
    correctIndex: 0,
    formulaHint: 'Multiple interfaces define signatures (`what`) without inheriting conflicting state (`how`).',
    explanation:
      'Single implementation inheritance + multiple interface contracts give multi-role polymorphism cleanly without ambiguous diamond member state.',
  },
  {
    id: 'q363-7',
    module: OopModule.MULTI_LANGUAGE_OOP,
    topic: 'Object Pascal OOP Semantics',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'In Object Pascal (Delphi / Free Pascal), which syntax correctly declares an encapsulated property and dynamically overridden method inside a `TObject` subclass?',
    options: [
      '`property Count: Integer read FCount write SetCount;` and `procedure Draw; override;`',
      '`virtual property Count;` without a getter/setter',
      '`class Foo extends TObject { @Override void Draw(); }`',
      '`#include <TObject.h>` with `Count::override`',
    ],
    correctIndex: 0,
    formulaHint: 'Object Pascal uses `property ... read ... write ...;` and explicit `override;`.',
    explanation:
      'Object Pascal provides first-class `property` bindings to backing fields/setters and requires `override;` to patch the Virtual Method Table.',
  },
  {
    id: 'q363-8',
    module: OopModule.MULTI_LANGUAGE_OOP,
    topic: 'C++ vs Java vs Object Pascal Comparison',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which statement accurately contrasts memory & destructor management across C++, Java, and Object Pascal?',
    options: [
      'C++ supports deterministic stack RAII & manual `delete` (requiring `virtual ~Base()`); Java relies on tracing Garbage Collection; Object Pascal uses heap references cleaned up via `obj.Free` (`destructor Destroy`)',
      'Java requires calling `free()` on every object to avoid leaks',
      'C++ has a built-in tracing garbage collector by default',
      'Object Pascal allocates all class instances on the stack automatically',
    ],
    correctIndex: 0,
    formulaHint: 'Match each language to its allocation and cleanup model.',
    explanation:
      'C++ gives value/RAII and explicit pointer lifetime, Java traces heap objects via GC, and Object Pascal manages heap class references via `Create`/`Free`.',
  },
  {
    id: 'q363-9',
    module: OopModule.WINDOWS_SE_APPS,
    topic: 'Windows Programming Message Loop',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'In Windows desktop programming, what is the correct sequence of calls in the standard event-driven message loop?',
    options: [
      '`GetMessage` → `TranslateMessage` → `DispatchMessage` → target window procedure / `OnClick` handler',
      '`OnClick` → `CompileWindow` → `malloc` → `exit`',
      '`WM_PAINT` runs once at startup and ignores all mouse clicks',
      'Polling keyboard ports in an infinite busy-wait without yielding to the OS queue',
    ],
    correctIndex: 0,
    formulaHint: 'OS places events in the thread queue; the message pump translates and dispatches them.',
    explanation:
      'Windows GUI applications retrieve queued messages with `GetMessage`, translate virtual keystrokes, and `DispatchMessage` to the target window’s polymorphic handler.',
  },
  {
    id: 'q363-10',
    module: OopModule.WINDOWS_SE_APPS,
    topic: 'UML Relationships (Aggregation vs Composition)',
    catHighYield: true,
    difficulty: 'Analytical',
    question:
      'In UML Software Engineering design, what distinguishes Composition (filled diamond ◆—) from Aggregation (hollow diamond ◇—)?',
    options: [
      'Composition implies strict lifetime ownership (destroying a `Window` destroys its owned `Scrollbar` parts), whereas Aggregation represents a shared `has-a` link where parts outlive the container',
      'Aggregation means inheritance (`is-a`); Composition means method overloading',
      'Composition prohibits encapsulating private fields',
      'They have identical lifetime semantics',
    ],
    correctIndex: 0,
    formulaHint: 'Filled diamond = strong ownership / cascading destruction.',
    explanation:
      'Composition binds part lifetimes strictly to the whole (`Window` owns its `MenuBar`), while Aggregation allows independent lifetimes (`Department` ◇— `Professor`).',
  },
  {
    id: 'q363-11',
    module: OopModule.WINDOWS_SE_APPS,
    topic: 'SOLID & Design Patterns (Observer / Strategy)',
    catHighYield: true,
    difficulty: 'Standard',
    question:
      'Which GoF design pattern is directly used when a Windows `TButton` or Java `JButton` notifies multiple decoupled UI controllers whenever a click occurs?',
    options: [
      'Observer Pattern',
      'Singleton Pattern',
      'Prototype Pattern',
      'Flyweight Pattern',
    ],
    correctIndex: 0,
    formulaHint: 'One Subject (button) notifies registered Listeners without knowing their concrete types.',
    explanation:
      'The Observer pattern implements one-to-many event notification (`OnClick` / `ActionListener`), decoupling GUI controls from application handlers.',
  },
  {
    id: 'q363-12',
    module: OopModule.ABSTRACTION_MODULARITY,
    topic: 'Composition vs. Inheritance',
    catHighYield: false,
    difficulty: 'Standard',
    question:
      'Why do modern software engineering methods recommend "favor object composition over class inheritance" for reusing helper functionality?',
    options: [
      'Composition wraps a `private` helper object via its public interface (keeping low coupling and runtime swappability), whereas inheritance exposes parent internals and locks class coupling at compile time',
      'Composition eliminates all polymorphism',
      'Inheritance cannot inherit methods in Java or C++',
      'Composition doubles vtable dispatch latency',
    ],
    correctIndex: 0,
    formulaHint: 'Black-box reuse (`has-a`) vs. white-box coupling (`is-a`).',
    explanation:
      'Composition lets objects swap strategies dynamically at runtime without inheriting fragile base-class assumptions.',
  },
];

export interface OopLanguageTriSnippet {
  id: string;
  title: string;
  summary: string;
  cppCode: string;
  javaCode: string;
  pascalCode: string;
}

export const OOP_TRI_LANGUAGE_SNIPPETS: OopLanguageTriSnippet[] = [
  {
    id: 'tri-poly-shape',
    title: 'Encapsulation, Inheritance & Polymorphic Override',
    summary:
      'Compare how C++, Java, and Object Pascal declare encapsulated state, inherit from a base class, and bind polymorphic `draw()` methods.',
    cppCode: `class Shape {
protected:
    std::string color;
public:
    explicit Shape(std::string c) : color(std::move(c)) {}
    virtual void draw() const = 0; // pure virtual -> vtable
    virtual ~Shape() = default;
};

class Circle : public Shape {
    double radius;
public:
    Circle(std::string c, double r) : Shape(std::move(c)), radius(r) {}
    void draw() const override {
        std::cout << "Circle r=" << radius << "\\n";
    }
};`,
    javaCode: `public abstract class Shape {
    private String color;
    public Shape(String color) { this.color = color; }
    public String getColor() { return color; }
    public abstract void draw(); // virtual by default
}

public class Circle extends Shape {
    private final double radius;
    public Circle(String color, double radius) {
        super(color);
        this.radius = radius;
    }
    @Override
    public void draw() {
        System.out.println("Circle r=" + radius);
    }
}`,
    pascalCode: `type
  TShape = class(TObject)
  private
    FColor: string;
  public
    constructor Create(const AColor: string);
    procedure Draw; virtual; abstract; // VMT slot
    property Color: string read FColor;
  end;

  TCircle = class(TShape)
  private
    FRadius: Double;
  public
    constructor Create(const AColor: string; ARadius: Double);
    procedure Draw; override; // binds VMT slot
  end;`,
  },
  {
    id: 'tri-win-event',
    title: 'Windows GUI Event Handling (Observer / Handler)',
    summary:
      'Side-by-side Windows button click handling using C++ OOP callbacks, Java Swing ActionListener, and Object Pascal Delphi VCL events.',
    cppCode: `// C++ Win32 / OOP Event Dispatcher
class SaveButton {
    std::function<void()> onClick;
public:
    void setOnClick(std::function<void()> cb) { onClick = cb; }
    void handleWmLButtonUp() {
        if (onClick) onClick(); // notify Observer
    }
};`,
    javaCode: `// Java Swing Observer Pattern
JButton saveBtn = new JButton("Save Record");
saveBtn.addActionListener(event -> {
    controller.saveActiveDocument();
});`,
    pascalCode: `{ Object Pascal (Delphi / Lazarus VCL) }
procedure TMainForm.SaveButtonClick(Sender: TObject);
begin
  FController.SaveActiveDocument;
  StatusBar1.SimpleText := 'Saved';
end;`,
  },
];
