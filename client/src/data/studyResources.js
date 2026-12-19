/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function buildGenericSubjects(prefix, programShort, totalSemesters) {
  const templates = [
    {
      sem: 1,
      suffix: "101",
      name: `Foundations of ${programShort}`,
      credits: 4,
      u1: "Core Concepts & Terminology",
      u2: "Historical Evolution & Framework",
      u3: "Applied Analytical Methods",
      u4: "Case Studies & Contemporary Practice"
    },
    {
      sem: 1,
      suffix: "103",
      name: "Communication & Professional Ethics",
      credits: 3,
      u1: "Technical & Academic Writing",
      u2: "Presentation & Group Dynamics",
      u3: "Professional Ethics & Standards",
      u4: "Report Drafting & Documentation"
    },
    {
      sem: 2,
      suffix: "102",
      name: "Quantitative Techniques & Statistics",
      credits: 4,
      u1: "Descriptive Statistics & Distributions",
      u2: "Probability & Sampling Theory",
      u3: "Hypothesis Testing & ANOVA",
      u4: "Correlation, Regression & Forecasting"
    },
    {
      sem: 2,
      suffix: "104",
      name: "Environmental Studies & Sustainability",
      credits: 2,
      u1: "Ecosystems & Biodiversity Conservation",
      u2: "Natural Resources & Energy Systems",
      u3: "Environmental Pollution & Control",
      u4: "Environmental Legislation & Policy"
    },
    {
      sem: 3,
      suffix: "201",
      name: `Applied ${programShort} Methods`,
      credits: 4,
      u1: "Methodology Design & Modeling",
      u2: "Domain Tools & Workflows",
      u3: "Evaluation & Quality Assurance",
      u4: "Field Integration & Capstone Briefs"
    },
    {
      sem: 4,
      suffix: "202",
      name: "Research Methodology & Data Analysis",
      credits: 4,
      u1: "Problem Formulation & Literature Review",
      u2: "Qualitative & Quantitative Designs",
      u3: "Data Collection & Statistical Software",
      u4: "Citation Standards & Research Reporting"
    }
  ];
  return templates.filter((t) => t.sem <= totalSemesters).map((t) => ({
    code: `${prefix}${t.suffix}`,
    name: t.name,
    semester: t.sem,
    credits: t.credits,
    units: [
      {
        unit: "UNIT 1",
        title: t.u1,
        topics: [
          `Core principles and foundational models of ${t.u1.toLowerCase()}.`,
          "Standard GGSIPU CBCS definitions, classifications, and conceptual diagrams.",
          "Introductory numerical and structured problem-solving exercises."
        ]
      },
      {
        unit: "UNIT 2",
        title: t.u2,
        topics: [
          `Detailed framework analysis covering ${t.u2.toLowerCase()}.`,
          "Comparative approaches and structured evaluation techniques.",
          "Mid-term revision derivations and applied examples."
        ]
      },
      {
        unit: "UNIT 3",
        title: t.u3,
        topics: [
          `Practical implementation and workflow design for ${t.u3.toLowerCase()}.`,
          "Common pitfalls, verification checklists, and error analysis.",
          "End-term high-weightage question patterns."
        ]
      },
      {
        unit: "UNIT 4",
        title: t.u4,
        topics: [
          `Synthesis and real-world case reviews in ${t.u4.toLowerCase()}.`,
          "Emerging industry guidelines and regulatory benchmarks.",
          "Comprehensive capstone review and viva preparation."
        ]
      }
    ],
    labs: [
      `Lab 1: Orientation, workspace setup & foundational exercises for ${t.name}.`,
      `Lab 2: Applied simulation and structured record analysis.`,
      `Lab 3: Comparative case evaluation and reporting template.`,
      `Lab 4: End-semester mini-project submission and viva walkthrough.`
    ],
    notes: [
      {
        title: "Unit 1\u20132 Quick Revision Sheet",
        summary: `Condensed definitions, diagrams, and high-frequency exam concepts from ${t.u1} and ${t.u2}.`,
        keyPoints: [
          "Focus on exact GGSIPU marking keywords and neat block diagrams.",
          "Practice 2.5-mark short conceptual distinctions before 12.5-mark essays."
        ]
      },
      {
        title: "Unit 3\u20134 Exam Blueprint",
        summary: `Structured answers and case-study checklists covering ${t.u3} and ${t.u4}.`,
        keyPoints: [
          "Include real Indian institutional examples for full internal & external marks.",
          "Review previous 3-year end-term papers for repeating numerical patterns."
        ]
      }
    ],
    pyqs: [
      {
        year: "End-Term 2024",
        marks: 15,
        question: `Explain the core framework of ${t.u1} with a neat diagram and illustrate how it connects to ${t.u2}.`
      },
      {
        year: "End-Term 2023",
        marks: 15,
        question: `Differentiate between standard methodologies in ${t.u3} and discuss two practical limitations.`
      },
      {
        year: "Mid-Term 2024",
        marks: 10,
        question: `Write short notes on key evaluation metrics used in ${t.u4}.`
      }
    ],
    practicals: [
      {
        title: `Practical Assignment 1 \u2014 ${t.u1}`,
        objective: `Demonstrate structured documentation and applied analysis for ${t.name}.`,
        vivaQuestion: `How do you validate accuracy and consistency when applying ${t.u1.toLowerCase()}?`
      },
      {
        title: `Practical Assignment 2 \u2014 ${t.u3}`,
        objective: `Compile a verified dataset/case dossier and present findings.`,
        vivaQuestion: `What assumptions must hold true before executing ${t.u3.toLowerCase()}?`
      }
    ]
  }));
}
function buildBcaSubject({ code, name, semester, credits, units, labs, notes, pyqs, practicals }) {
  return {
    code,
    name,
    semester,
    credits,
    units,
    labs: labs || units.map((u, idx) => `Lab ${idx + 1}: Hands-on exercises on ${u.title}.`),
    notes: notes || [
      {
        title: `${code} Quick Revision Guide`,
        summary: `Concise GGSIPU exam notes covering ${units[0]?.title ?? name} through ${units[units.length - 1]?.title ?? "final unit"}.`,
        keyPoints: [
          "Focus on Unit 1-2 definitions and structured diagrams for Section A (2.5-mark short questions).",
          "Practice previous 3-year End-Term Section B numericals and comparison tables."
        ]
      }
    ],
    pyqs: pyqs || [
      {
        year: "End-Term 2024",
        marks: 15,
        question: `Explain ${units[0]?.title ?? name} in detail with architecture/flow diagrams and practical examples.`
      },
      {
        year: "End-Term 2023",
        marks: 15,
        question: `Compare key methodologies covered under ${units[2]?.title ?? units[1]?.title ?? name} and state real-world use cases.`
      }
    ],
    practicals: practicals || [
      {
        title: `${name} Practical Record`,
        objective: `Execute and document applied lab tasks covering ${units[0]?.title ?? name}.`,
        vivaQuestion: `What are the core principles and trade-offs in ${units[0]?.title ?? name}?`
      }
    ]
  };
}

const BCA_SUBJECTS = [
  // ===== SEMESTER 1 =====
  buildBcaSubject({
    code: "BCA101T",
    name: "Programming for Problem Solving Using C",
    semester: 1,
    credits: 4,
    units: [
      {
        unit: "UNIT 1",
        title: "Problem Solving, Algorithms & C Basics",
        topics: [
          "Flowcharts, pseudocode, compilation pipeline (preprocessor, compiler, linker).",
          "Data types, tokens, operators, precedence, type casting, formatted I/O (printf/scanf).",
          "Decision control (if-else, switch) and iteration (for, while, do-while, break, continue)."
        ]
      },
      {
        unit: "UNIT 2",
        title: "Functions, Recursion & Storage Classes",
        topics: [
          "Function prototypes, call by value vs call by reference, inline modular decomposition.",
          "Recursive algorithms: factorial, Fibonacci, Tower of Hanoi, GCD.",
          "Storage classes: auto, static, extern, register and variable scope/lifetime."
        ]
      },
      {
        unit: "UNIT 3",
        title: "Arrays, Strings & Pointers",
        topics: [
          "1D & 2D arrays, matrix operations, linear & binary search, bubble & selection sort.",
          "String library functions (strlen, strcpy, strcmp, strcat) and custom implementations.",
          "Pointer arithmetic, pointers to arrays, dynamic memory allocation (malloc, calloc, realloc, free)."
        ]
      },
      {
        unit: "UNIT 4",
        title: "Structures, Unions & File Handling",
        topics: [
          "Defining structures, nested structures, array of structures, unions, enums, typedef.",
          "Text and binary file modes (fopen, fclose, fprintf, fscanf, fread, fwrite, fseek).",
          "Command-line arguments (argc, argv) and preprocessor macros."
        ]
      }
    ],
    labs: [
      "Write a C program to check prime, Armstrong, and palindrome numbers using functions.",
      "Implement matrix multiplication and transpose using 2D arrays.",
      "Demonstrate pointer arithmetic and dynamic array resizing with malloc/realloc.",
      "Build a Student Record File Manager using structures and binary file I/O."
    ],
    notes: [
      {
        title: "Pointers & Dynamic Memory Cheat Sheet",
        summary: "Visual memory layout of stack vs heap, pointer dereferencing, and avoiding dangling pointers.",
        keyPoints: [
          "Always check malloc() return value for NULL before dereferencing.",
          "arr[i] is strictly equivalent to *(arr + i) in C.",
          "Call free(ptr) and set ptr = NULL after heap cleanup."
        ]
      }
    ],
    pyqs: [
      {
        year: "End-Term Dec 2024",
        marks: 15,
        question: "Differentiate between call by value and call by reference with a swap program. Explain dangling pointers and memory leaks."
      },
      {
        year: "End-Term Dec 2023",
        marks: 15,
        question: "Compare structures and unions in C with memory layout diagrams. Write a program to store and sort 10 student records by marks."
      }
    ]
  }),
  buildBcaSubject({
    code: "BCA103T",
    name: "Fundamental of Information Technology",
    semester: 1,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Computer Architecture & Number Systems", topics: ["Generations of computers, CPU, ALU, CU, memory hierarchy, binary/octal/hex conversions, BCD & ASCII."] },
      { unit: "UNIT 2", title: "Input/Output Devices & Storage", topics: ["Primary RAM/ROM/Cache, secondary SSD/HDD/optical storage, I/O interfaces."] },
      { unit: "UNIT 3", title: "Operating Systems & Office Automation", topics: ["OS functions, MS Word/Excel/PowerPoint productivity, open-source software ecosystems."] },
      { unit: "UNIT 4", title: "Internet, Networking & Emerging Tech", topics: ["LAN/WAN/MAN, TCP/IP, DNS, HTTP, cloud computing, AI, IoT & cyber hygiene."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA105T",
    name: "Web Technologies",
    semester: 1,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Internet Protocols & HTML5 Semantics", topics: ["HTTP/HTTPS, URL, DNS, semantic HTML5 tags, tables, forms, audio/video, accessibility."] },
      { unit: "UNIT 2", title: "CSS3 Layout & Responsive Design", topics: ["Selectors, box model, Flexbox, CSS Grid, media queries, animations & transitions."] },
      { unit: "UNIT 3", title: "JavaScript Core & DOM Manipulation", topics: ["Variables, functions, arrays/objects, event listeners, DOM traversal, form validation."] },
      { unit: "UNIT 4", title: "Bootstrap, JSON & Web Hosting", topics: ["Responsive grid components, JSON parsing, Fetch API basics, SEO & web deployment."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA107T",
    name: "Mathematical Foundation for Computer Science",
    semester: 1,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Determinants & Matrices", topics: ["Matrix algebra, rank, inverse via Gauss-Jordan, Cayley-Hamilton theorem, linear equations."] },
      { unit: "UNIT 2", title: "Limits, Continuity & Differentiation", topics: ["L'Hopital's rule, successive differentiation, Leibnitz theorem, Taylor & Maclaurin series."] },
      { unit: "UNIT 3", title: "Integral Calculus & Differential Equations", topics: ["Integration by parts, definite integrals, first-order linear ODEs."] },
      { unit: "UNIT 4", title: "Probability & Basic Statistics", topics: ["Conditional probability, Bayes' theorem, mean/variance, Binomial & Normal distributions."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA141T",
    name: "Writing Skills",
    semester: 1,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Foundations of Written Communication", topics: ["7 Cs of communication, paragraph coherence, grammar precision, formal tone."] },
      { unit: "UNIT 2", title: "Business & Technical Writing", topics: ["Formal emails, notices, circulars, business letters, resumes & cover letters."] },
      { unit: "UNIT 3", title: "Reports & Summarization", topics: ["Technical project reports, executive summaries, minutes of meeting, précis writing."] },
      { unit: "UNIT 4", title: "Academic & Digital Writing", topics: ["Citations, avoiding plagiarism, documentation, presentations & workplace writing."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA191T",
    name: "Understanding India",
    semester: 1,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Indian Heritage & Knowledge Systems", topics: ["Indus Valley, Vedic traditions, ancient Indian science, mathematics & universities."] },
      { unit: "UNIT 2", title: "Cultural Diversity & Reform Movements", topics: ["Linguistic & cultural plurality, Bhakti/Sufi movements, social reformers."] },
      { unit: "UNIT 3", title: "Freedom Struggle & Constitution", topics: ["1857 to 1947 milestones, Constituent Assembly, Fundamental Rights & Duties."] },
      { unit: "UNIT 4", title: "Modern India & Economic Development", topics: ["Digital India, sustainable growth, governance & global role."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA101P",
    name: "Programming for Problem Solving Using C Lab",
    semester: 1,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Control Flow & Function Lab", topics: ["Loops, switch-case calculators, recursive Fibonacci/factorial, prime checking."] },
      { unit: "UNIT 2", title: "Arrays, Strings & Pointers Lab", topics: ["Matrix multiplication, sorting/searching, string handling, malloc/calloc dynamic arrays."] },
      { unit: "UNIT 3", title: "Structures & File I/O Lab", topics: ["Employee/student record CRUD using structures and binary FILE* streams."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA103P",
    name: "Fundamental of Information Technology Lab",
    semester: 1,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "OS & CLI Essentials", topics: ["Windows/Linux file management, shell basics, system utilities."] },
      { unit: "UNIT 2", title: "Word Processing & Spreadsheets", topics: ["Mail merge, formatting, Excel VLOOKUP/INDEX-MATCH, pivot tables, charts."] },
      { unit: "UNIT 3", title: "Presentations & Web Tools", topics: ["Slide deck design, cloud docs collaboration & basic HTML pages."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA105P",
    name: "Web Technologies Lab",
    semester: 1,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "HTML5 & Semantic Layouts", topics: ["Multi-page portfolio, registration forms, tables & embedded media."] },
      { unit: "UNIT 2", title: "CSS3 & JavaScript Interactivity", topics: ["Flexbox/Grid landing page, interactive JS DOM form validation."] }
    ]
  }),

  // ===== SEMESTER 2 =====
  buildBcaSubject({
    code: "BCA102T",
    name: "Database Management System (DBMS)",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "ER Modeling & Relational Algebra", topics: ["Three-schema architecture, ER/EER diagrams, keys, select, project, join, division operations."] },
      { unit: "UNIT 2", title: "SQL & Integrity Constraints", topics: ["DDL/DML/DCL, nested subqueries, joins, GROUP BY/HAVING, views, triggers, indexes."] },
      { unit: "UNIT 3", title: "Functional Dependencies & Normalization", topics: ["Armstrong's axioms, closure, 1NF, 2NF, 3NF, BCNF, lossless-join decomposition."] },
      { unit: "UNIT 4", title: "Transactions & Concurrency Control", topics: ["ACID properties, conflict serializability, 2PL, timestamp ordering, recovery basics."] }
    ],
    labs: [
      "Design a normalized university/library schema and execute complex SQL joins.",
      "Create views, triggers, and stored procedures in MySQL/PostgreSQL."
    ],
    notes: [
      {
        title: "1NF to BCNF Decomposition Guide",
        summary: "Quickly determine highest normal form from candidate keys and functional dependencies.",
        keyPoints: ["In BCNF, every non-trivial FD X -> Y must have X as a superkey."]
      }
    ],
    pyqs: [
      { year: "End-Term 2024", marks: 15, question: "Find all candidate keys for R(A,B,C,D,E) with FDs {AB->C, C->D, D->E, E->A} and check if it is in 3NF/BCNF." }
    ]
  }),
  buildBcaSubject({
    code: "BCA104T",
    name: "Object Oriented Programming Using Java",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "JVM Architecture & OOP Pillars", topics: ["Bytecode, classes, constructors, encapsulation, this/static keywords, method overloading."] },
      { unit: "UNIT 2", title: "Inheritance, Interfaces & Packages", topics: ["Method overriding, dynamic dispatch, abstract classes, interfaces, access modifiers."] },
      { unit: "UNIT 3", title: "Exception Handling & Multithreading", topics: ["try/catch/finally, custom exceptions, Thread vs Runnable, synchronization, wait/notify."] },
      { unit: "UNIT 4", title: "Collections, File I/O & JDBC", topics: ["ArrayList, HashMap, Streams, BufferedReader/Writer, JDBC connection lifecycle."] }
    ],
    labs: ["Implement runtime polymorphism with a banking account hierarchy.", "Write a producer-consumer multithreaded program using wait()/notify()."]
  }),
  buildBcaSubject({
    code: "BCA106T",
    name: "Data Structures and Algorithms",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Complexity Analysis & Arrays", topics: ["Asymptotic notation (Big-O, Omega, Theta), sparse matrices, searching & sorting."] },
      { unit: "UNIT 2", title: "Stacks, Queues & Linked Lists", topics: ["Infix-to-postfix conversion, circular & priority queues, singly/doubly/circular linked lists."] },
      { unit: "UNIT 3", title: "Trees & Balanced Search Trees", topics: ["Binary trees, traversals (inorder/preorder/postorder), BST, AVL rotations, B-Trees, heaps."] },
      { unit: "UNIT 4", title: "Graphs & Hashing", topics: ["Adjacency list/matrix, BFS, DFS, Dijkstra, Kruskal/Prim MST, hash collision resolution."] }
    ],
    labs: [
      "Implement Stack using linked list and evaluate postfix expressions.",
      "Build Binary Search Tree with insertion, deletion, and recursive traversals.",
      "Implement BFS, DFS, Merge Sort, and Quick Sort."
    ],
    notes: [
      {
        title: "Sorting & Tree Complexity Matrix",
        summary: "Best/average/worst-case time and space complexities for every GGSIPU exam algorithm.",
        keyPoints: ["Quick Sort is O(n log n) average, O(n^2) worst case.", "AVL tree height stays strictly O(log n) via LL/RR/LR/RL rotations."]
      }
    ],
    pyqs: [
      { year: "End-Term May 2024", marks: 15, question: "Convert the infix expression A+(B*C-(D/E^F)*G)*H into postfix using a stack trace table." },
      { year: "End-Term May 2023", marks: 15, question: "Insert keys 10, 20, 30, 40, 50, 25 into an empty AVL tree showing every rotation step." }
    ]
  }),
  buildBcaSubject({
    code: "BCA108T",
    name: "Software Engineering",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "SDLC Models & Agile", topics: ["Waterfall, Iterative, Spiral, V-Model, Scrum ceremonies, Kanban."] },
      { unit: "UNIT 2", title: "Requirements & System Design", topics: ["SRS (IEEE 830), DFD, UML diagrams, cohesion & coupling, architectural patterns."] },
      { unit: "UNIT 3", title: "Cost Estimation & Metrics", topics: ["Function Points, COCOMO (Basic/Intermediate), cyclomatic complexity."] },
      { unit: "UNIT 4", title: "Testing & Maintenance", topics: ["Black-box (BVA/ECP), white-box (basis path), unit/integration/regression testing."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA142T",
    name: "Soft Skills",
    semester: 2,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Self-Awareness & Emotional Intelligence", topics: ["SWOT analysis, goal setting, time management, stress resilience."] },
      { unit: "UNIT 2", title: "Teamwork & Leadership", topics: ["Group dynamics, conflict resolution, delegation, active listening."] },
      { unit: "UNIT 3", title: "Presentation & Public Speaking", topics: ["Body language, voice modulation, storytelling with slides, handling Q&A."] },
      { unit: "UNIT 4", title: "Group Discussions & Interview Prep", topics: ["GD etiquette, STAR behavioral answers, corporate ethics & workplace etiquette."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA192T",
    name: "Environment Studies",
    semester: 2,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Ecosystems & Biodiversity", topics: ["Structure of ecosystems, food chains/webs, biodiversity conservation hotspots."] },
      { unit: "UNIT 2", title: "Natural Resources & Energy", topics: ["Renewable vs non-renewable resources, water conservation, sustainable development."] },
      { unit: "UNIT 3", title: "Environmental Pollution & E-Waste", topics: ["Air, water, soil, noise pollution, IT e-waste management & recycling rules."] },
      { unit: "UNIT 4", title: "Climate Change & Legislation", topics: ["Global warming, ozone depletion, Environment Protection Act, Wildlife Act."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA102P",
    name: "DBMS Lab",
    semester: 2,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "DDL, DML & Constraints", topics: ["CREATE/ALTER tables, primary/foreign keys, CHECK constraints, INSERT/UPDATE."] },
      { unit: "UNIT 2", title: "Joins, Aggregations & PL/SQL", topics: ["INNER/LEFT joins, GROUP BY, subqueries, triggers & stored procedures."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA104P",
    name: "Object Oriented Programming Using Java Lab",
    semester: 2,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Classes, Inheritance & Interfaces", topics: ["Method overloading/overriding, abstract classes, package creation."] },
      { unit: "UNIT 2", title: "Exceptions, Threads & Collections", topics: ["Custom exceptions, synchronized threads, ArrayList/HashMap & JDBC."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA106P",
    name: "Data Structures and Algorithms Lab",
    semester: 2,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "Linear DS Lab", topics: ["Linked lists, stack postfix evaluator, circular queue."] },
      { unit: "UNIT 2", title: "Trees, Graphs & Sorting Lab", topics: ["BST traversals, BFS/DFS, Quick Sort & Merge Sort implementations."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA108P",
    name: "Software Engineering Lab",
    semester: 2,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "SRS & UML Modeling", topics: ["Draft IEEE SRS, DFDs, Use Case, Class & Sequence diagrams."] },
      { unit: "UNIT 2", title: "Estimation & Test Cases", topics: ["COCOMO effort worksheet & black-box test case design."] }
    ]
  }),

  // ===== SEMESTER 3 =====
  buildBcaSubject({
    code: "BCA201T",
    name: "Python Programming",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Python Core, Data Structures & Functions", topics: ["Lists, tuples, sets, dicts, comprehensions, lambda, closures, decorators, generators."] },
      { unit: "UNIT 2", title: "OOP, Modules & Exception Handling", topics: ["Classes, inheritance, magic methods, pip packages, try/except/finally, file I/O."] },
      { unit: "UNIT 3", title: "NumPy, Pandas & Data Visualization", topics: ["ndarray vectorization, DataFrames, data cleaning, Matplotlib/Seaborn charts."] },
      { unit: "UNIT 4", title: "GUI, Database & Web Basics", topics: ["Tkinter basics, SQLite/MySQL connectivity, JSON/REST API consumption with requests."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA203T",
    name: "Dynamic Web Designing",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Modern ES6+ & Asynchronous JS", topics: ["Arrow functions, destructuring, Promises, async/await, Fetch API & JSON."] },
      { unit: "UNIT 2", title: "Server-Side Scripting (Node.js / PHP)", topics: ["HTTP servers, routing, sessions, cookies, middleware & template engines."] },
      { unit: "UNIT 3", title: "Database Integration & Auth", topics: ["Parameterized SQL/NoSQL queries, CRUD endpoints, password hashing & JWT/sessions."] },
      { unit: "UNIT 4", title: "Frontend Components & Deployment", topics: ["SPA routing basics, REST API consumption, validation & security (XSS/CSRF)."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA205T",
    name: "Computer Organization and Architecture",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Digital Logic & Register Transfer", topics: ["Boolean algebra, K-Maps, flip-flops, registers, micro-operations & bus organization."] },
      { unit: "UNIT 2", title: "CPU Organization & Instruction Cycle", topics: ["Addressing modes, RISC vs CISC, instruction formats, hardwired vs microprogrammed control."] },
      { unit: "UNIT 3", title: "Computer Arithmetic & Pipelining", topics: ["Booth's multiplication, IEEE-754 floating point, instruction pipelining & hazards."] },
      { unit: "UNIT 4", title: "Memory & I/O Organization", topics: ["Cache mapping (direct/associative/set), virtual memory, DMA & interrupts."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA207T",
    name: "Discrete Mathematics",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Sets, Relations & Functions", topics: ["Equivalence relations, partial orders, Hasse diagrams, lattices, pigeonhole principle."] },
      { unit: "UNIT 2", title: "Propositional & Predicate Logic", topics: ["Truth tables, tautologies, DNF/CNF, rules of inference, quantifiers."] },
      { unit: "UNIT 3", title: "Algebraic Structures & Combinatorics", topics: ["Groups, subgroups, Lagrange's theorem, rings, recurrence relations, generating functions."] },
      { unit: "UNIT 4", title: "Graph Theory & Trees", topics: ["Euler & Hamiltonian paths, planar graphs, graph coloring, spanning trees."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA221T",
    name: "Principles of Management & Organizational Behavior",
    semester: 3,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Management Foundations & Planning", topics: ["Taylor/Fayol principles, planning, MBO, strategic decision-making."] },
      { unit: "UNIT 2", title: "Organizing, Staffing & Controlling", topics: ["Departmentation, delegation, span of control, budgeting & KPI control."] },
      { unit: "UNIT 3", title: "Individual & Group Behavior", topics: ["Perception, personality, motivation theories (Maslow, Herzberg), team dynamics."] },
      { unit: "UNIT 4", title: "Leadership & Organizational Culture", topics: ["Leadership styles, change management, conflict resolution & work stress."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA261",
    name: "Vocational Course (Applied Computing / Web Stack)",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Industry Tooling & Version Control", topics: ["Git/GitHub branching, PR workflows, CLI scripting & collaborative coding."] },
      { unit: "UNIT 2", title: "Applied Development Project", topics: ["Building, testing, documenting and deploying a practical software module."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA291T",
    name: "Human Values and Ethics",
    semester: 3,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Harmony & Self-Exploration", topics: ["Human aspirations, happiness & prosperity, self-verification."] },
      { unit: "UNIT 2", title: "Professional & Cyber Ethics", topics: ["Trust, respect in relationships, intellectual property, AI/data privacy ethics."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA201P",
    name: "Python Programming Lab",
    semester: 3,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Core Python & OOP Exercises", topics: ["Comprehensions, file processing, custom classes & exception handling."] },
      { unit: "UNIT 2", title: "NumPy, Pandas & Visualization", topics: ["CSV cleaning, group aggregations & Matplotlib plots."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA203P",
    name: "Dynamic Web Designing Lab",
    semester: 3,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "Async JavaScript & Server CRUD", topics: ["Fetch API integration, Express/PHP backend CRUD with database persistence."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA205P",
    name: "Computer Organization and Architecture Lab",
    semester: 3,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "Logic Gates & Combinational Circuits", topics: ["Half/full adders, MUX/DEMUX, flip-flops & counters on digital trainer/simulator."] }
    ]
  }),

  // ===== SEMESTER 4 =====
  buildBcaSubject({
    code: "BCA202T",
    name: "Operating Systems",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "OS Structure & Process Scheduling", topics: ["System calls, PCB, FCFS, SJF, SRTF, Round Robin, Priority scheduling."] },
      { unit: "UNIT 2", title: "Synchronization & Deadlocks", topics: ["Critical section, semaphores, monitors, Banker's algorithm, deadlock detection & recovery."] },
      { unit: "UNIT 3", title: "Memory Management & Virtual Memory", topics: ["Paging, segmentation, page replacement (FIFO, LRU, Optimal), thrashing, TLB."] },
      { unit: "UNIT 4", title: "File Systems & Disk Scheduling", topics: ["Directory structures, allocation methods, SSTF, SCAN, C-SCAN disk scheduling."] }
    ],
    labs: ["Simulate Round Robin & SJF CPU scheduling.", "Implement Banker's safety algorithm and LRU page replacement."],
    pyqs: [
      { year: "End-Term 2024", marks: 15, question: "Calculate page faults for reference string 7,0,1,2,0,3,0,4,2,3,0,3,2 with 3 frames under FIFO, LRU, and Optimal." }
    ]
  }),
  buildBcaSubject({
    code: "BCA204T",
    name: "Software Testing",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Testing Fundamentals & STLC", topics: ["Verification vs validation, defect lifecycle, V-Model, test planning & test cases."] },
      { unit: "UNIT 2", title: "Black-Box Testing Techniques", topics: ["Equivalence class partitioning, boundary value analysis, decision tables, state transition."] },
      { unit: "UNIT 3", title: "White-Box & Structural Testing", topics: ["Control flow graphs, cyclomatic complexity, statement/branch/path coverage, mutation testing."] },
      { unit: "UNIT 4", title: "Automation, API & Performance Testing", topics: ["Unit testing (JUnit/PyTest), Selenium UI automation, API & load testing basics."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA212T",
    name: "Introduction to Data Science",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Data Science Lifecycle & Wrangling", topics: ["CRISP-DM, missing values, outlier detection, scaling, feature encoding."] },
      { unit: "UNIT 2", title: "Exploratory Data Analysis & Statistics", topics: ["Distributions, hypothesis testing, correlation, variance, EDA dashboards."] },
      { unit: "UNIT 3", title: "Predictive Modeling Foundations", topics: ["Linear/logistic regression, train-test split, cross-validation, RMSE/R2/F1."] },
      { unit: "UNIT 4", title: "Data Storytelling & Visualization", topics: ["Visual perception, Matplotlib/Seaborn/Plotly, ethics in data modeling."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA214T",
    name: "Artificial Intelligence",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Intelligent Agents & Heuristic Search", topics: ["BFS, DFS, A* heuristic search, hill climbing, Minimax & Alpha-Beta pruning."] },
      { unit: "UNIT 2", title: "Knowledge Representation & Logic", topics: ["Propositional & first-order predicate logic, unification, resolution, semantic nets."] },
      { unit: "UNIT 3", title: "Probabilistic Reasoning & NLP Basics", topics: ["Bayes' rule, Bayesian networks, Markov models, tokenization & text classification."] },
      { unit: "UNIT 4", title: "Expert Systems & AI Ethics", topics: ["Rule-based inference engines, planning, bias & fairness in AI systems."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA216T",
    name: "Cloud Computing",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Cloud Models & Virtualization", topics: ["NIST model, IaaS/PaaS/SaaS, hypervisors (Type-1 & Type-2), server virtualization."] },
      { unit: "UNIT 2", title: "Cloud Architecture & Storage", topics: ["Elasticity, load balancing, object vs block storage, CDN & serverless basics."] },
      { unit: "UNIT 3", title: "Containers & Microservices", topics: ["Docker images & containers, Kubernetes pods/services, API gateways."] },
      { unit: "UNIT 4", title: "Cloud Security & SLA", topics: ["IAM, shared responsibility model, encryption, SLA metrics & billing models."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA222T",
    name: "Digital Marketing",
    semester: 4,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Digital Marketing Strategy", topics: ["Inbound vs outbound funnels, buyer personas, omnichannel customer journey."] },
      { unit: "UNIT 2", title: "SEO & Content Marketing", topics: ["On-page/off-page SEO, keyword research, Core Web Vitals, content calendars."] },
      { unit: "UNIT 3", title: "SEM, Paid Ads & Social Media", topics: ["Google Ads CPC/CPA bidding, Meta ad targeting, social engagement metrics."] },
      { unit: "UNIT 4", title: "Analytics & Email Automation", topics: ["GA4 conversion tracking, CTR/ROAS analysis, CRM & email drip campaigns."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA224T",
    name: "E-Commerce",
    semester: 4,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "E-Commerce Models & Architecture", topics: ["B2B, B2C, C2C, D2C marketplaces, EDI, storefront architecture."] },
      { unit: "UNIT 2", title: "Digital Payments & FinTech", topics: ["UPI, payment gateways, tokenization, SSL/TLS, PCI-DSS compliance."] },
      { unit: "UNIT 3", title: "Supply Chain & CRM", topics: ["Inventory fulfillment, last-mile logistics, recommender systems & retention."] },
      { unit: "UNIT 4", title: "IT Act & Consumer Protection", topics: ["Digital signatures, IT Act 2000 provisions, cyber fraud prevention & privacy."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA232",
    name: "Introduction to Logic and Critical Thinking",
    semester: 4,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Arguments, Premises & Validity", topics: ["Deductive vs inductive reasoning, truth vs validity, syllogisms."] },
      { unit: "UNIT 2", title: "Informal Fallacies & Cognitive Biases", topics: ["Ad hominem, strawman, confirmation bias, evaluating technical claims."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA234",
    name: "Health and Wellness, Yoga Education & Sports",
    semester: 4,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Holistic Health, Nutrition & Ergonomics", topics: ["Balanced diet, posture ergonomics for programmers, sleep & mental wellbeing."] },
      { unit: "UNIT 2", title: "Asanas, Pranayama & Fitness", topics: ["Surya Namaskar, breathing techniques, mindfulness & stress reduction."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA202P",
    name: "Operating Systems Lab",
    semester: 4,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "Linux Shell & Scheduling Simulations", topics: ["Bash scripting, fork/exec system calls, FCFS/SJF/RR & Banker's algorithm."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA212P",
    name: "Data Science Lab",
    semester: 4,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Pandas Wrangling & EDA", topics: ["Missing data imputation, correlation heatmaps & regression model evaluation in Python."] }
    ]
  }),

  // ===== SEMESTER 5 =====
  buildBcaSubject({
    code: "BCA301T",
    name: "Cloud Computing & DevOps",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Cloud Models & Virtualization", topics: ["IaaS/PaaS/SaaS, public/private/hybrid cloud, Type-1 & Type-2 hypervisors."] },
      { unit: "UNIT 2", title: "Containers & Orchestration", topics: ["Dockerfiles, image layers, Kubernetes pods/services/deployments, autoscaling."] },
      { unit: "UNIT 3", title: "Cloud Storage & Security", topics: ["Object/block storage, IAM least-privilege, shared responsibility model, KMS."] },
      { unit: "UNIT 4", title: "CI/CD & Observability", topics: ["Automated build/test pipelines, blue-green deploys, structured logging & metrics."] }
    ],
    labs: ["Containerize a Node/Python web service with Docker and write a CI workflow."]
  }),
  buildBcaSubject({
    code: "BCA303T",
    name: "Computer Networks & Network Security",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "OSI & TCP/IP Reference Models", topics: ["Topologies, transmission media, switching techniques, layer responsibilities."] },
      { unit: "UNIT 2", title: "Data Link Layer & MAC Protocols", topics: ["Framing, CRC, Hamming code, Stop-and-Wait, Go-Back-N, Selective Repeat, CSMA/CD."] },
      { unit: "UNIT 3", title: "Network Layer & Routing", topics: ["IPv4 subnetting, CIDR, NAT, IPv6, Distance Vector vs Link State (OSPF), BGP."] },
      { unit: "UNIT 4", title: "Transport, Application & Security", topics: ["TCP 3-way handshake, congestion control, DNS, HTTP/HTTPS, TLS, firewalls & VPNs."] }
    ],
    labs: ["Inspect HTTP/TCP packets using Wireshark.", "Solve VLSM subnetting allocations for campus networks."],
    pyqs: [
      { year: "End-Term 2024", marks: 15, question: "Compare Go-Back-N and Selective Repeat ARQ protocols with sliding window diagrams." }
    ]
  }),
  buildBcaSubject({
    code: "BCA305T",
    name: "Mobile Application Development",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Mobile Platforms & Activity Lifecycle", topics: ["Android/iOS ecosystems, Gradle, Activities, Fragments, Intents & permissions."] },
      { unit: "UNIT 2", title: "UI Layouts & State Management", topics: ["Responsive layouts, RecyclerView/Lists, Jetpack Compose / React Native components."] },
      { unit: "UNIT 3", title: "Local Storage & Networking", topics: ["Room/SQLite, SharedPreferences, Retrofit/Fetch REST APIs, offline sync."] },
      { unit: "UNIT 4", title: "Sensors, Push Notifications & Release", topics: ["Location/GPS, FCM notifications, profiling & Play Store signing/release."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA307T",
    name: "Full Stack Web Development",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Modern React & Component Architecture", topics: ["JSX, hooks (useState/useEffect/useMemo), routing, state management & performance."] },
      { unit: "UNIT 2", title: "Node.js & Express APIs", topics: ["REST principles, middleware, input validation, error handling & rate limiting."] },
      { unit: "UNIT 3", title: "Database Modeling & Auth", topics: ["MongoDB/PostgreSQL schemas, indexing, JWT/OAuth2 & role-based access control."] },
      { unit: "UNIT 4", title: "Testing & Cloud Deployment", topics: ["Unit/integration API tests, environment configs, CI/CD & cloud hosting."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA309T",
    name: "Cyber Security & Ethical Hacking",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Security Principles & Threat Landscape", topics: ["CIA triad, threat actors, social engineering, phishing & vulnerability scanning."] },
      { unit: "UNIT 2", title: "Cryptography & PKI", topics: ["AES, RSA, SHA-256, digital signatures, X.509 certificates & TLS handshake."] },
      { unit: "UNIT 3", title: "Web Application Security (OWASP Top 10)", topics: ["SQL injection, XSS, CSRF, broken access control, secure coding remediation."] },
      { unit: "UNIT 4", title: "Incident Response & Cyber Laws", topics: ["SIEM logs, IDS/IPS, penetration testing phases & IT Act compliance."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA301P",
    name: "Cloud Computing & DevOps Lab",
    semester: 5,
    credits: 2,
    units: [
      { unit: "UNIT 1", title: "Docker & CI/CD Lab", topics: ["Write multi-stage Dockerfiles, compose stacks & GitHub Actions pipelines."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA303P",
    name: "Computer Networks Lab",
    semester: 5,
    credits: 1,
    units: [
      { unit: "UNIT 1", title: "Packet Analysis & Socket Programming", topics: ["Wireshark TCP/DNS traces & TCP/UDP client-server sockets."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA351",
    name: "Summer Training / Minor Project",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Problem Formulation & Architecture", topics: ["Industry internship/training logbook, SRS, database & system architecture."] },
      { unit: "UNIT 2", title: "Implementation & Viva Defense", topics: ["Working prototype demo, testing evidence, technical report & presentation."] }
    ]
  }),

  // ===== SEMESTER 6 =====
  buildBcaSubject({
    code: "BCA302T",
    name: "Artificial Intelligence & Machine Learning",
    semester: 6,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Intelligent Agents & Search", topics: ["BFS, DFS, A* heuristic search, Minimax & Alpha-Beta pruning."] },
      { unit: "UNIT 2", title: "Knowledge Representation & Logic", topics: ["Propositional & first-order logic, resolution, Bayesian networks."] },
      { unit: "UNIT 3", title: "Supervised Learning", topics: ["Linear/logistic regression, decision trees, SVM, evaluation metrics (F1, ROC-AUC)."] },
      { unit: "UNIT 4", title: "Unsupervised & Neural Basics", topics: ["K-Means, PCA, perceptrons, backpropagation, overfitting & regularization."] }
    ],
    labs: ["Train and evaluate classification models on tabular datasets using scikit-learn."],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Trace the A* algorithm on a weighted graph and prove why admissibility ensures optimality." }]
  }),
  buildBcaSubject({
    code: "BCA304T",
    name: "Big Data Analytics",
    semester: 6,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Big Data Foundations (5 Vs)", topics: ["Distributed storage challenges, CAP theorem, Hadoop ecosystem overview."] },
      { unit: "UNIT 2", title: "HDFS & MapReduce", topics: ["NameNode/DataNode architecture, replication, MapReduce programming & partitioners."] },
      { unit: "UNIT 3", title: "Apache Spark & Streaming", topics: ["RDDs, DataFrames, Spark SQL, real-time Kafka + Spark Streaming pipelines."] },
      { unit: "UNIT 4", title: "NoSQL Databases", topics: ["MongoDB document stores, Cassandra column families, Redis key-value & Neo4j graphs."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA306T",
    name: "Internet of Things (IoT)",
    semester: 6,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "IoT Architecture & Sensors", topics: ["Sensors, actuators, microcontrollers (Arduino/ESP32/Raspberry Pi), GPIO & PWM."] },
      { unit: "UNIT 2", title: "IoT Communication Protocols", topics: ["MQTT, CoAP, HTTP, BLE, Zigbee, LoRaWAN & IPv6/6LoWPAN."] },
      { unit: "UNIT 3", title: "Edge Analytics & Cloud Dashboards", topics: ["Telemetry ingestion, time-series DBs, AWS IoT/Firebase & automation rules."] },
      { unit: "UNIT 4", title: "IoT Security & Smart Applications", topics: ["Device authentication, OTA firmware updates, smart home/agriculture/healthcare."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA308T",
    name: "Blockchain & Distributed Ledgers",
    semester: 6,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Cryptographic Primitives & Ledgers", topics: ["Hash pointers, Merkle trees, public-key signatures, immutable blocks."] },
      { unit: "UNIT 2", title: "Consensus Mechanisms", topics: ["Proof of Work, Proof of Stake, PBFT, Byzantine Generals problem & forks."] },
      { unit: "UNIT 3", title: "Ethereum & Smart Contracts", topics: ["EVM, Solidity basics, gas optimization, ERC-20/ERC-721 & Web3.js/ethers.js."] },
      { unit: "UNIT 4", title: "Enterprise Blockchain & Use Cases", topics: ["Hyperledger Fabric, supply chain provenance, CBDCs & security audits."] }
    ]
  }),
  buildBcaSubject({
    code: "BCA352",
    name: "Major Project & Viva-Voce",
    semester: 6,
    credits: 8,
    units: [
      { unit: "UNIT 1", title: "Capstone Specification & Design", topics: ["Problem statement, literature review, feasibility, ER/UML/system design."] },
      { unit: "UNIT 2", title: "Full Implementation & Testing", topics: ["Production codebase, automated & UAT testing, security & performance checks."] },
      { unit: "UNIT 3", title: "Deployment, Dissertation & Defense", topics: ["Live deployment demo, thesis binding formatting & external viva defense."] }
    ]
  })
];

const getBcaSubject = (code) =>
  BCA_SUBJECTS.find((s) => s.code === code) || BCA_SUBJECTS[0];
const BTECH_SUBJECTS = [
  {
    code: "BS103",
    name: "Applied Mathematics I",
    semester: 1,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Partial Differentiation & Applications", topics: ["Euler\u2019s theorem, Jacobians, Taylor expansion for two variables, Lagrange multipliers."] },
      { unit: "UNIT 2", title: "Ordinary Differential Equations", topics: ["First-order exact/linear ODEs, higher-order linear ODEs with constant coefficients, variation of parameters."] },
      { unit: "UNIT 3", title: "Matrices & Linear Algebra", topics: ["Rank, eigenvalues, eigenvectors, diagonalization, Cayley-Hamilton theorem."] },
      { unit: "UNIT 4", title: "Vector Calculus", topics: ["Gradient, divergence, curl, Green\u2019s, Stokes\u2019, and Gauss divergence theorems."] }
    ],
    labs: ["Numerical verification of ODEs and vector fields using MATLAB/Python."],
    notes: [{ title: "Vector Calculus Theorems Summary", summary: "Convert line <-> surface <-> volume integrals effortlessly with Green, Stokes, and Gauss.", keyPoints: ["Irrotational vector field => curl(F) = 0; Solenoidal => div(F) = 0."] }],
    pyqs: [{ year: "End-Term Dec 2024", marks: 15, question: "Verify Gauss Divergence Theorem for F = 4xz i - y^2 j + yz k over the unit cube." }],
    practicals: [{ title: "Eigenvalue Diagonalization Worksheet", objective: "Compute modal matrix P such that P^-1AP is diagonal.", vivaQuestion: "What is the geometric meaning of an eigenvector?" }]
  },
  {
    code: "ES101",
    name: "Programming in C",
    semester: 1,
    credits: 3,
    units: getBcaSubject("BCA101T").units,
    labs: getBcaSubject("BCA101T").labs,
    notes: getBcaSubject("BCA101T").notes,
    pyqs: getBcaSubject("BCA101T").pyqs,
    practicals: getBcaSubject("BCA101T").practicals
  },
  {
    code: "BS105",
    name: "Applied Physics I",
    semester: 1,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Interference & Diffraction", topics: ["Newton\u2019s rings, Michelson interferometer, Fraunhofer single-slit & diffraction grating."] },
      { unit: "UNIT 2", title: "Polarization & Lasers", topics: ["Brewster\u2019s law, quarter/half-wave plates, Ruby & He-Ne lasers, Einstein coefficients."] },
      { unit: "UNIT 3", title: "Fiber Optics & Relativity", topics: ["Numerical aperture, step/graded index fibers, Lorentz transformations, time dilation."] },
      { unit: "UNIT 4", title: "Quantum Mechanics Basics", topics: ["de Broglie matter waves, Heisenberg uncertainty, Schr\xF6dinger wave equation in 1D box."] }
    ],
    labs: ["Determine wavelength of sodium light using Newton\u2019s Rings apparatus.", "Measure numerical aperture of an optical fiber."],
    notes: [{ title: "Optics & Laser Key Derivations", summary: "Concise derivations for fringe width, grating resolving power, and Einstein A/B ratio.", keyPoints: ["Population inversion is essential for stimulated emission amplification."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Derive the energy eigenvalues and normalized wave functions for a particle in a 1D infinite potential well." }],
    practicals: [{ title: "Diffraction Grating Spectrometer", objective: "Measure spectral lines of mercury lamp accurately.", vivaQuestion: "What is the role of the collimator in a spectrometer?" }]
  },
  {
    code: "CIC209",
    name: "Data Structures",
    semester: 3,
    credits: 4,
    units: getBcaSubject("BCA106T").units,
    labs: getBcaSubject("BCA106T").labs,
    notes: getBcaSubject("BCA106T").notes,
    pyqs: getBcaSubject("BCA106T").pyqs,
    practicals: getBcaSubject("BCA106T").practicals
  },
  {
    code: "CIC205",
    name: "Discrete Mathematics",
    semester: 3,
    credits: 4,
    units: getBcaSubject("BCA207T").units,
    labs: getBcaSubject("BCA207T").labs,
    notes: getBcaSubject("BCA207T").notes,
    pyqs: getBcaSubject("BCA207T").pyqs,
    practicals: getBcaSubject("BCA207T").practicals
  },
  {
    code: "CIC206",
    name: "Theory of Computation",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Finite Automata & Regular Languages", topics: ["DFA, NFA, \u03B5-NFA conversion, regular expressions, Arden\u2019s theorem, Pumping Lemma."] },
      { unit: "UNIT 2", title: "Context-Free Grammars & PDA", topics: ["Parse trees, ambiguity, CNF/GNF normalization, Pushdown Automata, CFL pumping lemma."] },
      { unit: "UNIT 3", title: "Turing Machines & Computability", topics: ["TM design, multi-tape TM, Church-Turing thesis, recursive vs recursively enumerable languages."] },
      { unit: "UNIT 4", title: "Decidability & Complexity Classes", topics: ["Halting problem, Rice\u2019s theorem, P, NP, NP-Complete, Cook-Levin reduction basics."] }
    ],
    labs: ["Simulate DFA/NFA transitions and regex equivalence using JFLAP."],
    notes: [{ title: "Chomsky Hierarchy Quick Map", summary: "Type 3 (Regular) -> Type 2 (CFL) -> Type 1 (CSL) -> Type 0 (RE) with corresponding automata.", keyPoints: ["Every DFA is an NFA, and every NFA has an equivalent DFA via subset construction."] }],
    pyqs: [{ year: "End-Term May 2024", marks: 15, question: "Convert the CFG S -> aSb | aS | b to Chomsky Normal Form and design a PDA for L = {a^n b^n | n >= 1}." }],
    practicals: [{ title: "DFA Minimization Engine", objective: "Collapse equivalent states using Myhill-Nerode table filling.", vivaQuestion: "Why can\u2019t a finite automaton recognize {a^n b^n}?" }]
  },
  {
    code: "CIC210",
    name: "Database Management Systems",
    semester: 4,
    credits: 4,
    units: getBcaSubject("BCA102T").units,
    labs: getBcaSubject("BCA102T").labs,
    notes: getBcaSubject("BCA102T").notes,
    pyqs: getBcaSubject("BCA102T").pyqs,
    practicals: getBcaSubject("BCA102T").practicals
  },
  {
    code: "CIC303",
    name: "Compiler Design",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Lexical Analysis", topics: ["Tokens, patterns, lexemes, Flex/LEX, input buffering, transition diagrams."] },
      { unit: "UNIT 2", title: "Syntax Analysis (Top-Down & Bottom-Up)", topics: ["FIRST & FOLLOW sets, LL(1) parsing, shift-reduce, SLR, CLR, LALR parsers."] },
      { unit: "UNIT 3", title: "Syntax-Directed Translation & IR", topics: ["Synthesized & inherited attributes, three-address code, quadruples, triples."] },
      { unit: "UNIT 4", title: "Code Optimization & Generation", topics: ["Basic blocks, DAGs, peephole optimization, register allocation, runtime environments."] }
    ],
    labs: ["Write LEX and YACC specifications for an arithmetic expression evaluator."],
    notes: [{ title: "LL(1) vs LR(1) Parsing Cheat Sheet", summary: "Computing FIRST/FOLLOW and spotting shift-reduce / reduce-reduce conflicts.", keyPoints: ["Left recursion must be eliminated before building an LL(1) table."] }],
    pyqs: [{ year: "End-Term Dec 2024", marks: 15, question: "Construct the SLR(1) parsing table for the grammar E -> E+T | T, T -> T*F | F, F -> (E) | id." }],
    practicals: [{ title: "Three-Address Code Generator", objective: "Emit quadruples for nested boolean and loop statements.", vivaQuestion: "Difference between synthesized and inherited attributes?" }]
  },
  {
    code: "CIC305",
    name: "Operating Systems",
    semester: 5,
    credits: 4,
    units: getBcaSubject("BCA202T").units,
    labs: getBcaSubject("BCA202T").labs,
    notes: getBcaSubject("BCA202T").notes,
    pyqs: getBcaSubject("BCA202T").pyqs,
    practicals: getBcaSubject("BCA202T").practicals
  },
  {
    code: "CIC307",
    name: "Computer Networks",
    semester: 5,
    credits: 4,
    units: getBcaSubject("BCA303T").units,
    labs: getBcaSubject("BCA303T").labs,
    notes: getBcaSubject("BCA303T").notes,
    pyqs: getBcaSubject("BCA303T").pyqs,
    practicals: getBcaSubject("BCA303T").practicals
  },
  {
    code: "CIC306",
    name: "Machine Learning",
    semester: 6,
    credits: 4,
    units: getBcaSubject("BCA302T").units,
    labs: getBcaSubject("BCA302T").labs,
    notes: getBcaSubject("BCA302T").notes,
    pyqs: getBcaSubject("BCA302T").pyqs,
    practicals: getBcaSubject("BCA302T").practicals
  }
];
const STUDY_PROGRAMS = [
  // Engineering & Technology (B.Tech / M.Tech / Dual Degree)
  { id: "btech-cse", category: "Engineering", code: "B.Tech CSE", fullName: "B.Tech Computer Science & Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-it", category: "Engineering", code: "B.Tech IT", fullName: "B.Tech Information Technology", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ece", category: "Engineering", code: "B.Tech ECE", fullName: "B.Tech Electronics & Communication Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-aids", category: "Engineering", code: "B.Tech AI & DS", fullName: "B.Tech Artificial Intelligence & Data Science", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-aiml", category: "Engineering", code: "B.Tech AI & ML", fullName: "B.Tech Artificial Intelligence & Machine Learning", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-iiot", category: "Engineering", code: "B.Tech IIoT", fullName: "B.Tech Industrial Internet of Things", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ar", category: "Engineering", code: "B.Tech A&R", fullName: "B.Tech Automation & Robotics", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-cst", category: "Engineering", code: "B.Tech CST", fullName: "B.Tech Computer Science & Technology", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ite", category: "Engineering", code: "B.Tech ITE", fullName: "B.Tech Information Technology & Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-cs-cs", category: "Engineering", code: "B.Tech CSE-CS", fullName: "B.Tech CSE (Cyber Security)", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-cse-ds", category: "Engineering", code: "B.Tech CSE-DS", fullName: "B.Tech CSE (Data Science)", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-eee", category: "Engineering", code: "B.Tech EEE", fullName: "B.Tech Electrical & Electronics Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ee", category: "Engineering", code: "B.Tech EE", fullName: "B.Tech Electrical Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-mae", category: "Engineering", code: "B.Tech MAE", fullName: "B.Tech Mechanical & Automation Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-me", category: "Engineering", code: "B.Tech ME", fullName: "B.Tech Mechanical Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ce", category: "Engineering", code: "B.Tech CE", fullName: "B.Tech Civil Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-ice", category: "Engineering", code: "B.Tech ICE", fullName: "B.Tech Instrumentation & Control Engineering", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-chem", category: "Engineering", code: "B.Tech Chem", fullName: "B.Tech Chemical Engineering", durationSemesters: 8, subjects: buildGenericSubjects("CHE", "Chemical Engineering", 8) },
  { id: "btech-bt", category: "Engineering", code: "B.Tech Biotech", fullName: "B.Tech Biotechnology", durationSemesters: 8, subjects: buildGenericSubjects("BT", "Biotechnology", 8) },
  { id: "btech-mnc", category: "Engineering", code: "B.Tech M&C", fullName: "B.Tech Mathematics & Computing", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "btech-vlsi", category: "Engineering", code: "B.Tech ECE-VLSI", fullName: "B.Tech ECE (VLSI Design & Technology)", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "mtech-cse", category: "Engineering", code: "M.Tech CSE", fullName: "M.Tech Computer Science & Engineering", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(4, 11) },
  { id: "mtech-it", category: "Engineering", code: "M.Tech IT", fullName: "M.Tech Information Technology", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(4, 11) },
  { id: "mtech-ece", category: "Engineering", code: "M.Tech ECE", fullName: "M.Tech Electronics & Communication Engineering", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(4, 11) },
  { id: "mtech-vlsi", category: "Engineering", code: "M.Tech VLSI", fullName: "M.Tech VLSI Design & Digital Communication", durationSemesters: 4, subjects: buildGenericSubjects("VLS", "VLSI Design", 4) },
  { id: "mtech-ra", category: "Engineering", code: "M.Tech R&A", fullName: "M.Tech Robotics & Automation", durationSemesters: 4, subjects: buildGenericSubjects("MRA", "Robotics & Automation", 4) },
  { id: "mtech-bt", category: "Engineering", code: "M.Tech Biotech", fullName: "M.Tech Biotechnology & Food Processing", durationSemesters: 4, subjects: buildGenericSubjects("MBT", "Applied Biotechnology", 4) },

  // Computing & IT
  { id: "bca", category: "Computing", code: "BCA", fullName: "Bachelor of Computer Applications", durationSemesters: 6, subjects: BCA_SUBJECTS },
  { id: "mca", category: "Computing", code: "MCA", fullName: "Master of Computer Applications", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(3, 10) },
  { id: "mca-se", category: "Computing", code: "MCA (SE)", fullName: "MCA Software Engineering", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(3, 10) },
  { id: "pgdca", category: "Computing", code: "PGDCA", fullName: "Post Graduate Diploma in Computer Applications", durationSemesters: 2, subjects: BCA_SUBJECTS.slice(0, 6) },

  // Management & Commerce
  { id: "bba", category: "Management", code: "BBA", fullName: "Bachelor of Business Administration", durationSemesters: 6, subjects: buildGenericSubjects("BBA", "Management", 6) },
  { id: "bba-bi", category: "Management", code: "BBA (B&I)", fullName: "BBA Banking & Insurance", durationSemesters: 6, subjects: buildGenericSubjects("BBI", "Banking & Insurance", 6) },
  { id: "bba-cam", category: "Management", code: "BBA (CAM)", fullName: "BBA Computer Aided Management", durationSemesters: 6, subjects: buildGenericSubjects("CAM", "Computer Aided Management", 6) },
  { id: "bba-ttm", category: "Management", code: "BBA (TTM)", fullName: "BBA Tour & Travel Management", durationSemesters: 6, subjects: buildGenericSubjects("TTM", "Tourism Management", 6) },
  { id: "bcom", category: "Management", code: "B.Com (H)", fullName: "Bachelor of Commerce (Honours)", durationSemesters: 6, subjects: buildGenericSubjects("BCOM", "Commerce & Finance", 6) },
  { id: "mcom", category: "Management", code: "M.Com", fullName: "Master of Commerce", durationSemesters: 4, subjects: buildGenericSubjects("MCOM", "Advanced Accounting & Finance", 4) },
  { id: "mba", category: "Management", code: "MBA", fullName: "Master of Business Administration", durationSemesters: 4, subjects: buildGenericSubjects("MBA", "Strategic Management", 4) },
  { id: "mba-fa", category: "Management", code: "MBA (FA)", fullName: "MBA Financial Analysis", durationSemesters: 4, subjects: buildGenericSubjects("MFA", "Financial Analysis", 4) },
  { id: "mba-fm", category: "Management", code: "MBA (FM)", fullName: "MBA Financial Markets", durationSemesters: 4, subjects: buildGenericSubjects("MFM", "Capital & Financial Markets", 4) },
  { id: "mba-an", category: "Management", code: "MBA (Analytics)", fullName: "MBA Business Analytics", durationSemesters: 4, subjects: buildGenericSubjects("MBN", "Business Analytics", 4) },
  { id: "mba-ib", category: "Management", code: "MBA (IB)", fullName: "MBA International Business", durationSemesters: 4, subjects: buildGenericSubjects("MIB", "International Business", 4) },
  { id: "mba-dm", category: "Management", code: "MBA (DM)", fullName: "MBA Disaster Management", durationSemesters: 4, subjects: buildGenericSubjects("MDM", "Disaster Management", 4) },

  // Law & Legal Studies
  { id: "ba-llb", category: "Law", code: "BA-LLB", fullName: "Integrated B.A. LL.B. (Honours)", durationSemesters: 10, subjects: buildGenericSubjects("LLB", "Constitutional & Corporate Law", 10) },
  { id: "bba-llb", category: "Law", code: "BBA-LLB", fullName: "Integrated B.B.A. LL.B. (Honours)", durationSemesters: 10, subjects: buildGenericSubjects("BLB", "Business & Corporate Law", 10) },
  { id: "llm-corp", category: "Law", code: "LL.M (Corp)", fullName: "LL.M. Corporate Law", durationSemesters: 2, subjects: buildGenericSubjects("LMC", "Corporate Law & Governance", 2) },
  { id: "llm-ipr", category: "Law", code: "LL.M (IPR)", fullName: "LL.M. Intellectual Property Rights", durationSemesters: 2, subjects: buildGenericSubjects("LMI", "Intellectual Property Law", 2) },
  { id: "llm-adr", category: "Law", code: "LL.M (ADR)", fullName: "LL.M. Alternative Dispute Resolution", durationSemesters: 2, subjects: buildGenericSubjects("LMA", "Arbitration & ADR", 2) },

  // Arts, Humanities & Mass Media
  { id: "ba-jmc", category: "Arts & Media", code: "BA-JMC", fullName: "B.A. Journalism & Mass Communication", durationSemesters: 6, subjects: buildGenericSubjects("JMC", "Journalism & Media", 6) },
  { id: "ma-jmc", category: "Arts & Media", code: "MA-JMC", fullName: "M.A. Mass Communication", durationSemesters: 4, subjects: buildGenericSubjects("MJC", "Media & Communication Research", 4) },
  { id: "ba-eco", category: "Arts & Media", code: "BA Eco (H)", fullName: "B.A. (Hons) Economics", durationSemesters: 6, subjects: buildGenericSubjects("BAE", "Micro & Macroeconomics", 6) },
  { id: "ma-eco", category: "Arts & Media", code: "MA Eco", fullName: "M.A. Economics", durationSemesters: 4, subjects: buildGenericSubjects("MAE", "Econometrics & Policy", 4) },
  { id: "ba-eng", category: "Arts & Media", code: "BA Eng (H)", fullName: "B.A. (Hons) English", durationSemesters: 6, subjects: buildGenericSubjects("BEN", "English Literature & Criticism", 6) },
  { id: "ma-eng", category: "Arts & Media", code: "MA Eng", fullName: "M.A. English", durationSemesters: 4, subjects: buildGenericSubjects("MEN", "Comparative Literature", 4) },
  { id: "msw", category: "Arts & Media", code: "MSW", fullName: "Master of Social Work", durationSemesters: 4, subjects: buildGenericSubjects("MSW", "Social Work & Development", 4) },

  // Sciences, Pharmacy, Medical & Allied Health
  { id: "bpharm", category: "Medical & Sciences", code: "B.Pharm", fullName: "Bachelor of Pharmacy", durationSemesters: 8, subjects: buildGenericSubjects("BPH", "Pharmaceutical Sciences", 8) },
  { id: "mpharm", category: "Medical & Sciences", code: "M.Pharm", fullName: "Master of Pharmacy", durationSemesters: 4, subjects: buildGenericSubjects("MPH", "Pharmaceutics & Pharmacology", 4) },
  { id: "bsc-nur", category: "Medical & Sciences", code: "B.Sc Nursing", fullName: "B.Sc. (Hons) Nursing", durationSemesters: 8, subjects: buildGenericSubjects("NUR", "Clinical Nursing", 8) },
  { id: "bpt", category: "Medical & Sciences", code: "BPT", fullName: "Bachelor of Physiotherapy", durationSemesters: 8, subjects: buildGenericSubjects("BPT", "Physiotherapy & Rehabilitation", 8) },
  { id: "mpt", category: "Medical & Sciences", code: "MPT", fullName: "Master of Physiotherapy", durationSemesters: 4, subjects: buildGenericSubjects("MPT", "Orthopaedic & Neuro Rehab", 4) },
  { id: "bot", category: "Medical & Sciences", code: "BOT", fullName: "Bachelor of Occupational Therapy", durationSemesters: 8, subjects: buildGenericSubjects("BOT", "Occupational Therapy", 8) },
  { id: "bpo", category: "Medical & Sciences", code: "BPO", fullName: "Bachelor in Prosthetics & Orthotics", durationSemesters: 8, subjects: buildGenericSubjects("BPO", "Prosthetics & Orthotics", 8) },
  { id: "baslp", category: "Medical & Sciences", code: "BASLP", fullName: "Bachelor of Audiology & Speech Language Pathology", durationSemesters: 8, subjects: buildGenericSubjects("ASL", "Audiology & Speech", 8) },
  { id: "bmls", category: "Medical & Sciences", code: "B.Sc MLT", fullName: "B.Sc. Medical Laboratory Technology (BMLS)", durationSemesters: 6, subjects: buildGenericSubjects("MLT", "Clinical Diagnostics & Pathology", 6) },
  { id: "bds", category: "Medical & Sciences", code: "BDS", fullName: "Bachelor of Dental Surgery", durationSemesters: 8, subjects: buildGenericSubjects("BDS", "Dental Sciences", 8) },
  { id: "mbbs", category: "Medical & Sciences", code: "MBBS", fullName: "Bachelor of Medicine & Bachelor of Surgery", durationSemesters: 9, subjects: buildGenericSubjects("MED", "Clinical Medicine & Surgery", 9) },
  { id: "bsc-yoga", category: "Medical & Sciences", code: "B.Sc Yoga", fullName: "B.Sc. Yoga Science", durationSemesters: 6, subjects: buildGenericSubjects("YOG", "Yogic Science & Therapy", 6) },
  { id: "msc-em", category: "Medical & Sciences", code: "M.Sc EM", fullName: "M.Sc. Environment Management", durationSemesters: 4, subjects: buildGenericSubjects("MEM", "Environmental Management", 4) },
  { id: "msc-bio", category: "Medical & Sciences", code: "M.Sc Bioinfo", fullName: "M.Sc. Bioinformatics & Biodiversity", durationSemesters: 4, subjects: buildGenericSubjects("MBI", "Bioinformatics & Genomics", 4) },

  // Architecture, Design, Education & Hospitality
  { id: "barch", category: "Design & Education", code: "B.Arch", fullName: "Bachelor of Architecture", durationSemesters: 10, subjects: buildGenericSubjects("ARC", "Architectural Design", 10) },
  { id: "march", category: "Design & Education", code: "M.Arch", fullName: "Master of Architecture & Urban Design", durationSemesters: 4, subjects: buildGenericSubjects("MAR", "Urban Design & Architecture", 4) },
  { id: "mplan", category: "Design & Education", code: "M.Plan", fullName: "Master of Planning (Urban & Regional)", durationSemesters: 4, subjects: buildGenericSubjects("MPL", "Urban & Regional Planning", 4) },
  { id: "bdes", category: "Design & Education", code: "B.Des", fullName: "Bachelor of Design", durationSemesters: 8, subjects: buildGenericSubjects("DES", "Interaction & Industrial Design", 8) },
  { id: "bed", category: "Design & Education", code: "B.Ed", fullName: "Bachelor of Education", durationSemesters: 4, subjects: buildGenericSubjects("BED", "Pedagogy & Education", 4) },
  { id: "bhmct", category: "Design & Education", code: "BHMCT", fullName: "Bachelor of Hotel Management & Catering Technology", durationSemesters: 8, subjects: buildGenericSubjects("BHM", "Hospitality & Catering", 8) },
];
export {
  STUDY_PROGRAMS
};
