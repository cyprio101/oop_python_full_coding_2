import { EditorView, keymap, lineNumbers, highlightActiveLineGutter } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { autocompletion, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { bracketMatching, defaultHighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";

const STORAGE_KEY = "biomed-oop-lab-progress-v1";
const RUN_TIMEOUT_MS = 9000;

const questions = [
  {
    id: "q1",
    short: "Insulin Pump",
    title: "Smart Insulin Delivery System",
    marks: 25,
    conceptTags: ["Abstract Base Classes", "Inheritance", "Polymorphism", "Encapsulation", "Exception Handling"],
    tip: "A strong design separates the common device contract from therapy-specific behavior. The abstract method is the promise every medical device must keep.",
    expectedOutput: "Five therapy cycles with glucose values, insulin delivery/logging, reservoir/battery changes, and a summary report.",
    prompt: [
      "Create an abstract base class MedicalDevice with device_id, status, battery_level, check_battery(), and abstract deliver_therapy(patient_data).",
      "Create InsulinPump(MedicalDevice) with insulin_reservoir, basal_rate, bolus_history, and delivery logic that reduces reservoir and battery.",
      "Create GlucoseMonitor(MedicalDevice) with its own deliver_therapy() that reads/logs glucose.",
      "Demonstrate polymorphism by iterating over both devices and calling deliver_therapy().",
      "Use encapsulation and exception handling for low battery or empty reservoir.",
      "Run 5 therapy cycles for glucose values between 80 and 250 mg/dL and print a summary report."
    ],
    rubric: [
      ["q1a", "Abstract MedicalDevice contract", 5],
      ["q1b", "InsulinPump inheritance and therapy behavior", 6],
      ["q1c", "GlucoseMonitor and polymorphism", 4],
      ["q1d", "Encapsulation and exception handling", 5],
      ["q1e", "Five-cycle simulation and summary output", 5]
    ],
    hints: [
      "Start by importing ABC and abstractmethod from abc, then make deliver_therapy abstract in MedicalDevice.",
      "Your subclasses should inherit from MedicalDevice and override deliver_therapy with different behavior.",
      "Look for private/protected state, properties, and explicit exceptions around low battery or reservoir limits. Your demonstration should actually call both subclass methods in a loop."
    ],
    teacher: [
      "MedicalDevice(ABC): device_id, status, battery_level, check_battery(), abstract deliver_therapy(patient_data)",
      "InsulinPump(MedicalDevice): insulin_reservoir, basal_rate, bolus_history, deliver_therapy()",
      "GlucoseMonitor(MedicalDevice): readings/logs and deliver_therapy()",
      "Expected evidence: list of MedicalDevice objects processed polymorphically, five cycles, summary"
    ],
    starter: `from abc import ABC, abstractmethod


class MedicalDevice(ABC):
    """Base contract for biomedical therapy devices."""

    def __init__(self, device_id, status="active", battery_level=100.0):
        self.device_id = device_id
        self.status = status
        self.battery_level = battery_level

    def check_battery(self):
        return f"{self.device_id}: battery at {self.battery_level}%"

    @abstractmethod
    def deliver_therapy(self, patient_data):
        pass


# Build your InsulinPump, GlucoseMonitor, and simulation below.
`
  },
  {
    id: "q2",
    short: "Inventory",
    title: "Hospital Inventory Management System for Biomedical Equipment",
    marks: 25,
    conceptTags: ["Inheritance", "Composition", "Magic Methods", "Error Handling", "Polymorphism"],
    tip: "Inventory is a natural composition problem: the hospital owns a collection of equipment objects without becoming a subclass of equipment.",
    expectedOutput: "A report listing at least four devices, due maintenance items, maintenance actions, and search results by equipment type.",
    prompt: [
      "Define Equipment with asset_id, name, location, maintenance_due, status, __str__(), perform_maintenance(), and is_due_for_maintenance().",
      "Create ImagingDevice and MonitoringDevice subclasses with specialized attributes and overridden behavior.",
      "Create HospitalInventory that stores Equipment objects and supports add, remove, maintenance report, and search_by_type.",
      "Handle duplicate IDs and invalid operations. Add __len__ and __getitem__.",
      "Demonstrate at least four mixed devices and generate a report."
    ],
    rubric: [
      ["q2a", "Equipment base class", 5],
      ["q2b", "Specialized subclasses and overrides", 7],
      ["q2c", "HospitalInventory composition", 6],
      ["q2d", "Errors and magic methods", 4],
      ["q2e", "Complete demonstration", 3]
    ],
    hints: [
      "Define Equipment first and make maintenance methods usable before adding subclasses.",
      "HospitalInventory should contain a dict or list of Equipment instances. It should not inherit from Equipment.",
      "Raise ValueError or KeyError for duplicate/missing asset IDs, and include __len__ plus __getitem__ so the inventory behaves like a collection."
    ],
    teacher: [
      "Equipment: __str__, perform_maintenance, is_due_for_maintenance",
      "ImagingDevice(Equipment): radiation_level, calibration_date",
      "MonitoringDevice(Equipment): battery_backup_hours",
      "HospitalInventory: add_equipment, remove_equipment, generate_maintenance_report, search_by_type, __len__, __getitem__"
    ],
    starter: `from datetime import date


class Equipment:
    def __init__(self, asset_id, name, location, maintenance_due, status="available"):
        self.asset_id = asset_id
        self.name = name
        self.location = location
        self.maintenance_due = maintenance_due
        self.status = status

    def __str__(self):
        return f"{self.asset_id} - {self.name} ({self.status})"


# Build subclasses, HospitalInventory, and a demonstration below.
`
  },
  {
    id: "q3",
    short: "Drug Plans",
    title: "Patient Record and Drug Delivery Management System",
    marks: 30,
    conceptTags: ["Composition", "Inheritance", "Polymorphism", "Encapsulation", "Exception Handling"],
    tip: "TreatmentPlan should coordinate objects. Keep patient data, medication behavior, and scheduling responsibilities distinct.",
    expectedOutput: "Two patients, treatment plans, three simulated days of medication administration, interaction checks, and logs/reports.",
    prompt: [
      "Create Patient with patient_id, name, age, medical_history, current_conditions, condition/history methods, and __repr__.",
      "Create Medication with drug_name, dosage, frequency, side_effects, and administer(patient).",
      "Create InfusionMedication and OralMedication subclasses with polymorphic administer().",
      "Create TreatmentPlan that composes a Patient and multiple Medication objects. Include scheduling, simple interactions, and daily schedule.",
      "Simulate three days for two patients, handle exceptions such as allergies, and print detailed logs."
    ],
    rubric: [
      ["q3a", "Patient model", 6],
      ["q3b", "Medication base behavior", 5],
      ["q3c", "Medication subclasses and polymorphism", 7],
      ["q3d", "TreatmentPlan composition", 6],
      ["q3e", "Three-day simulation, exceptions, encapsulation", 6]
    ],
    hints: [
      "Begin with Patient and Medication, then add subclasses once the base behavior is clear.",
      "TreatmentPlan should hold one Patient object and a collection of Medication objects.",
      "Your simulation should make administration happen across three days and include error paths such as allergies or interaction warnings."
    ],
    teacher: [
      "Patient: patient_id, name, age, medical_history, current_conditions, add_condition, update_history, __repr__",
      "Medication: drug_name, dosage, frequency, side_effects, administer(patient)",
      "InfusionMedication/OralMedication override administer",
      "TreatmentPlan composes patient and medications; schedules doses; checks interactions"
    ],
    starter: `class Patient:
    def __init__(self, patient_id, name, age, medical_history=None, current_conditions=None):
        self.patient_id = patient_id
        self.name = name
        self.age = age
        self.medical_history = medical_history or []
        self.current_conditions = current_conditions or {}

    def add_condition(self, condition, details):
        self.current_conditions[condition] = details

    def update_history(self, entry):
        self.medical_history.append(entry)

    def __repr__(self):
        return f"Patient({self.patient_id!r}, {self.name!r})"


# Build medications, treatment plans, and simulation below.
`
  },
  {
    id: "q4",
    short: "Signals",
    title: "Biomedical Signal Processing Device Simulator",
    marks: 20,
    conceptTags: ["Abstract Classes", "Polymorphism", "Composition", "Magic Methods", "Error Handling"],
    tip: "The same monitor should not care whether a processor is ECG or EEG. It only needs each processor to honor process_signal().",
    expectedOutput: "ECG and EEG signal processing results, combined signal behavior, and one generated patient monitor report.",
    prompt: [
      "Define abstract BioSignalProcessor with signal_type, sampling_rate, raw_data, and abstract process_signal().",
      "Create ECGProcessor and EEGProcessor with specific processing logic.",
      "Create PatientMonitor that composes multiple processors and a patient reference.",
      "Demonstrate polymorphism, implement __add__ to combine signal data, and include basic error handling."
    ],
    rubric: [
      ["q4a", "Abstract BioSignalProcessor", 5],
      ["q4b", "ECG/EEG concrete processors", 6],
      ["q4c", "PatientMonitor composition", 5],
      ["q4d", "Polymorphism, __add__, error handling", 4]
    ],
    hints: [
      "Use ABC and abstractmethod for BioSignalProcessor, then override process_signal in each processor.",
      "PatientMonitor should keep a collection of processors and call process_signal on each one.",
      "__add__ can return combined raw_data or a new processor-like object. Include validation for missing or invalid signal data."
    ],
    teacher: [
      "BioSignalProcessor(ABC): signal_type, sampling_rate, raw_data, abstract process_signal",
      "ECGProcessor: threshold/QRS behavior",
      "EEGProcessor: frequency band behavior",
      "PatientMonitor: acquire_data, analyze_all, generate_report, processor collection"
    ],
    starter: `from abc import ABC, abstractmethod


class BioSignalProcessor(ABC):
    def __init__(self, signal_type, sampling_rate, raw_data=None):
        self.signal_type = signal_type
        self.sampling_rate = sampling_rate
        self.raw_data = raw_data or []

    @abstractmethod
    def process_signal(self):
        pass


# Build ECGProcessor, EEGProcessor, PatientMonitor, and demonstration below.
`
  },
  {
    id: "q5",
    short: "Vehicles",
    title: "Drug Formulation and Delivery Optimization System",
    marks: 25,
    conceptTags: ["Abstract Classes", "Inheritance", "Polymorphism", "Properties", "Custom Exceptions", "Magic Methods"],
    tip: "Release profiles are a perfect place for polymorphism: the lab can simulate every vehicle through the same method names while each vehicle calculates differently.",
    expectedOutput: "A 24-hour virtual release study comparing nanoparticle and liposome vehicles, efficacy values, and selected optimal vehicle.",
    prompt: [
      "Create DrugDeliveryVehicle with vehicle_id, drug_name, payload_capacity, current_load, target_tissue, protected release_rate, load_drug, release_dose, and abstract calculate_efficacy().",
      "Create NanoparticleVehicle and LiposomeVehicle with different release profiles.",
      "Create FormulationLab that manages vehicles, runs simulations, and selects an optimal vehicle for a patient profile.",
      "Add properties, custom exceptions such as OverloadError, and at least two magic methods.",
      "Run a 24-hour release study and output comparison results."
    ],
    rubric: [
      ["q5a", "Abstract vehicle base class", 6],
      ["q5b", "Vehicle subclasses and polymorphic release", 6],
      ["q5c", "FormulationLab composition", 5],
      ["q5d", "Properties, custom exceptions, magic methods", 4],
      ["q5e", "24-hour simulation and comparison", 4]
    ],
    hints: [
      "Start with an abstract DrugDeliveryVehicle and keep release_rate protected, such as self._release_rate.",
      "Nanoparticle and Liposome should override release or efficacy behavior so the lab can compare them polymorphically.",
      "Add an OverloadError and collection-like magic methods in FormulationLab or comparison magic methods in the vehicle classes."
    ],
    teacher: [
      "DrugDeliveryVehicle(ABC): vehicle_id, drug_name, payload_capacity, current_load, target_tissue, _release_rate, load_drug, release_dose, abstract calculate_efficacy",
      "NanoparticleVehicle and LiposomeVehicle override release/effectiveness behavior",
      "FormulationLab: add/manage vehicles, run_simulation, find_optimal_vehicle",
      "Expected evidence: custom exception, properties, two magic methods, 24-hour study"
    ],
    starter: `from abc import ABC, abstractmethod


class OverloadError(Exception):
    pass


class DrugDeliveryVehicle(ABC):
    def __init__(self, vehicle_id, drug_name, payload_capacity, target_tissue, release_rate=1.0):
        self.vehicle_id = vehicle_id
        self.drug_name = drug_name
        self.payload_capacity = payload_capacity
        self.current_load = 0.0
        self.target_tissue = target_tissue
        self._release_rate = release_rate

    @abstractmethod
    def calculate_efficacy(self):
        pass


# Build vehicles, FormulationLab, and a 24-hour simulation below.
`
  }
];

const app = document.querySelector("#app");
let editor;
let selectedQuestionId = "q1";
let view = "home";
let activeTab = "feedback";
let runState = { loading: false, result: null, error: null };

const freshProgress = () => ({
  attempts: {},
  initialScores: {},
  bestScores: {},
  feedback: {},
  code: Object.fromEntries(questions.map((q) => [q.id, q.starter])),
  completed: {},
  solutionViewed: {},
  updatedAt: new Date().toISOString()
});

let progress = loadProgress();

function loadProgress() {
  try {
    return { ...freshProgress(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return freshProgress();
  }
}

function saveProgress() {
  progress.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function question() {
  return questions.find((item) => item.id === selectedQuestionId) || questions[0];
}

function pct(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function totalBest() {
  return questions.reduce((sum, q) => sum + (progress.bestScores[q.id] || 0), 0);
}

function totalMarks() {
  return questions.reduce((sum, q) => sum + q.marks, 0);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function render() {
  if (view === "home") renderHome();
  if (view === "assessment") renderAssessment();
  if (view === "summary") renderSummary();
}

function renderHome() {
  app.innerHTML = `
    <div class="app-shell home">
      <header class="topbar">
        <div class="brand"><span class="brand-mark">B</span><span>BioMed OOP Lab</span></div>
        <div class="toolbar">
          <button class="button ghost" data-action="teacher">Teacher Mode</button>
          <button class="button danger" data-action="reset">Reset All Progress</button>
        </div>
      </header>
      <main>
        <section class="hero">
          <div>
            <p class="eyebrow">Python OOP assessment for biomedical engineers</p>
            <h1>Build clinical systems while mastering object-oriented design.</h1>
            <p class="lead">Practice abstract classes, inheritance, composition, polymorphism, encapsulation, exceptions, and magic methods through realistic biomedical engineering scenarios. Code runs directly in the browser and your progress is saved automatically.</p>
            <div class="hero-actions">
              <button class="button" data-action="start">Start Assessment</button>
              <button class="button secondary" data-action="summary">View Progress</button>
            </div>
          </div>
          <aside class="hero-panel" aria-label="Assessment overview">
            <div class="vital-grid">
              <div class="vital"><span>Questions</span><strong>5</strong></div>
              <div class="vital"><span>Total Marks</span><strong>${totalMarks()}</strong></div>
              <div class="vital"><span>Best Score</span><strong>${totalBest()}</strong></div>
              <div class="vital"><span>Saved</span><strong>${Object.keys(progress.bestScores).length}/5</strong></div>
            </div>
          </aside>
        </section>
        <section class="resources" aria-label="Learning resources">
          <article class="resource"><h3>Design Contracts</h3><p>Use ABCs when every biomedical device or processor must expose the same behavior.</p></article>
          <article class="resource"><h3>Object Collaboration</h3><p>Use composition for inventories, treatment plans, monitors, and labs that coordinate multiple objects.</p></article>
          <article class="resource"><h3>Robust Systems</h3><p>Use properties, custom exceptions, and meaningful reports to make clinical simulations safer and clearer.</p></article>
        </section>
      </main>
    </div>
  `;
  bindGlobalActions();
}

function sidebarHtml() {
  const done = questions.filter((q) => progress.completed[q.id]).length;
  return `
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">B</span><span>BioMed OOP Lab</span></div>
      <div class="progress-ring" style="--progress:${(done / questions.length) * 360}deg">
        <div class="ring">${done}/5</div>
        <div><strong>Progress</strong><p class="muted">${totalBest()} of ${totalMarks()} best-score marks saved.</p></div>
      </div>
      <nav class="nav-list">
        ${questions.map((q) => `
          <button class="nav-item ${q.id === selectedQuestionId ? "active" : ""}" data-question="${q.id}">
            <strong>${q.short}</strong>
            <small>${progress.bestScores[q.id] ?? 0}/${q.marks} best · ${progress.attempts[q.id] ?? 0} attempts</small>
          </button>
        `).join("")}
      </nav>
      <div class="toolbar">
        <button class="button secondary" data-action="home">Home</button>
        <button class="button ghost" data-action="summary">Summary</button>
        <button class="button danger" data-action="reset">Reset</button>
      </div>
    </aside>
  `;
}

function renderAssessment() {
  const q = question();
  const best = progress.bestScores[q.id] || 0;
  const initial = progress.initialScores[q.id];
  const lastFeedback = progress.feedback[q.id];
  app.innerHTML = `
    <div class="assessment-layout">
      ${sidebarHtml()}
      <main class="main">
        <section class="question-header">
          <div>
            <p class="eyebrow">Question ${questions.indexOf(q) + 1} · ${q.marks} marks</p>
            <h2>${q.title}</h2>
            <p class="muted">${q.conceptTags.join(" · ")}</p>
          </div>
          <div class="score-pill">Best ${best}/${q.marks}${initial !== undefined ? ` · Initial ${initial}/${q.marks}` : ""}</div>
        </section>
        <section class="question-grid">
          <article class="card prompt">
            <h3>Task</h3>
            <ol>${q.prompt.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>
            <div class="hint"><strong>Theory tip:</strong> ${escapeHtml(q.tip)}</div>
            <p class="muted"><strong>Expected output:</strong> ${escapeHtml(q.expectedOutput)}</p>
            <table class="rubric-table">
              <thead><tr><th>Criterion</th><th>Marks</th></tr></thead>
              <tbody>${q.rubric.map(([, label, marks]) => `<tr><td>${escapeHtml(label)}</td><td>${marks}</td></tr>`).join("")}</tbody>
            </table>
          </article>
          <section>
            <div class="editor-card">
              <div class="editor-head">
                <strong>Python workspace</strong>
                <div class="question-actions">
                  <button class="button" data-action="run" ${runState.loading ? "disabled" : ""}>${runState.loading ? "Running..." : "Run Code"}</button>
                  <button class="button secondary" data-action="continue">Submit & Continue</button>
                  <button class="button ghost" data-action="try">Try Again</button>
                </div>
              </div>
              <div id="editor" class="editor-wrap"></div>
            </div>
            ${renderFeedback(lastFeedback)}
          </section>
        </section>
      </main>
    </div>
    ${teacherModalHtml(false)}
  `;
  bindGlobalActions();
  bindAssessmentActions();
  mountEditor(q);
}

function renderFeedback(feedback) {
  const q = question();
  const attempt = progress.attempts[q.id] || 0;
  const hint = q.hints[Math.min(Math.max(attempt - 1, 0), q.hints.length - 1)];
  if (!feedback) {
    return `
      <div class="feedback-panel">
        <div class="tabs">
          <button class="tab active" data-tab="feedback">Feedback</button>
          <button class="tab" data-tab="output">Output</button>
          <button class="tab" data-tab="solution">Solution</button>
        </div>
        <p class="muted">Run your code to receive rubric-level feedback and hints.</p>
      </div>
    `;
  }
  const tabButtons = `
    <div class="tabs">
      <button class="tab ${activeTab === "feedback" ? "active" : ""}" data-tab="feedback">Feedback</button>
      <button class="tab ${activeTab === "output" ? "active" : ""}" data-tab="output">Output</button>
      <button class="tab ${activeTab === "solution" ? "active" : ""}" data-tab="solution">Solution</button>
    </div>
  `;
  let body = "";
  if (activeTab === "feedback") {
    body = `
      <h3>Score: ${feedback.score}/${q.marks}</h3>
      <div class="feedback-list">
        ${feedback.items.map((item) => {
          const status = item.score === item.max ? "full" : item.score > 0 ? "partial" : "none";
          return `<div class="feedback-item ${status}"><strong>${escapeHtml(item.label)} (${item.score}/${item.max})</strong><p>${escapeHtml(item.message)}</p></div>`;
        }).join("")}
      </div>
      ${feedback.score < q.marks ? `<div class="hint"><strong>Hint ${Math.min(attempt, 3)}:</strong> ${escapeHtml(hint)}</div>` : `<div class="hint"><strong>Excellent.</strong> You satisfied the full rubric for this question.</div>`}
    `;
  } else if (activeTab === "output") {
    body = `<h3>Program Output</h3><pre class="stdout">${escapeHtml(feedback.stdout || "(No output captured.)")}</pre>${feedback.stderr ? `<h3>Errors</h3><pre class="stdout">${escapeHtml(feedback.stderr)}</pre>` : ""}`;
  } else {
    body = `
      <h3>Show Solution</h3>
      <p class="muted">Viewing the model solution marks this question as solution-viewed and sets future submitted marks for this question to zero. Your earlier initial and best scores remain visible for transparency.</p>
      <button class="button danger" data-action="show-solution">Show Solution and Zero Future Marks</button>
      ${progress.solutionViewed[q.id] ? `<pre class="stdout">${escapeHtml(solutionFor(q.id))}</pre>` : ""}
    `;
  }
  return `<div class="feedback-panel">${tabButtons}${body}</div>`;
}

function mountEditor(q) {
  const parent = document.querySelector("#editor");
  if (!parent) return;
  parent.innerHTML = "";
  const updateListener = EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      progress.code[q.id] = update.state.doc.toString();
      saveProgress();
    }
  });
  editor = new EditorView({
    parent,
    state: EditorState.create({
      doc: progress.code[q.id] || q.starter,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        python(),
        syntaxHighlighting(defaultHighlightStyle),
        keymap.of([...defaultKeymap, ...historyKeymap, ...closeBracketsKeymap, indentWithTab]),
        updateListener
      ]
    })
  });
}

function getEditorCode() {
  if (editor?.state?.doc) return editor.state.doc.toString();
  return progress.code[question().id] || question().starter;
}

function bindGlobalActions() {
  document.querySelectorAll("[data-action='start']").forEach((el) => el.addEventListener("click", () => { view = "assessment"; render(); }));
  document.querySelectorAll("[data-action='home']").forEach((el) => el.addEventListener("click", () => { view = "home"; render(); }));
  document.querySelectorAll("[data-action='summary']").forEach((el) => el.addEventListener("click", () => { view = "summary"; render(); }));
  document.querySelectorAll("[data-action='reset']").forEach((el) => el.addEventListener("click", resetProgress));
  document.querySelectorAll("[data-action='teacher']").forEach((el) => el.addEventListener("click", () => showTeacherModal()));
}

function bindAssessmentActions() {
  document.querySelectorAll("[data-question]").forEach((el) => el.addEventListener("click", () => {
    selectedQuestionId = el.dataset.question;
    activeTab = "feedback";
    runState = { loading: false, result: null, error: null };
    render();
  }));
  document.querySelectorAll("[data-action='run']").forEach((el) => el.addEventListener("click", runCode));
  document.querySelectorAll("[data-action='try']").forEach((el) => el.addEventListener("click", () => {
    progress.code[question().id] = question().starter;
    saveProgress();
    render();
  }));
  document.querySelectorAll("[data-action='continue']").forEach((el) => el.addEventListener("click", () => {
    progress.completed[question().id] = true;
    const index = questions.indexOf(question());
    selectedQuestionId = questions[Math.min(index + 1, questions.length - 1)].id;
    if (index === questions.length - 1) view = "summary";
    saveProgress();
    render();
  }));
  document.querySelectorAll("[data-tab]").forEach((el) => el.addEventListener("click", () => {
    activeTab = el.dataset.tab;
    render();
  }));
  document.querySelectorAll("[data-action='show-solution']").forEach((el) => el.addEventListener("click", () => {
    progress.solutionViewed[question().id] = true;
    saveProgress();
    render();
  }));
}

async function runCode() {
  const q = question();
  const code = getEditorCode();
  progress.code[q.id] = code;
  progress.attempts[q.id] = (progress.attempts[q.id] || 0) + 1;
  saveProgress();
  runState.loading = true;
  render();
  try {
    const result = await executeInWorker(q.id, code);
    const adjustedScore = progress.solutionViewed[q.id] ? 0 : result.score;
    const adjusted = { ...result, score: adjustedScore };
    if (progress.initialScores[q.id] === undefined) progress.initialScores[q.id] = adjustedScore;
    progress.bestScores[q.id] = Math.max(progress.bestScores[q.id] || 0, adjustedScore);
    progress.feedback[q.id] = adjusted;
    if (adjustedScore >= Math.ceil(q.marks * 0.7)) progress.completed[q.id] = true;
    activeTab = "feedback";
  } catch (error) {
    progress.feedback[q.id] = {
      score: 0,
      stdout: "",
      stderr: error.message,
      items: q.rubric.map(([id, label, max]) => ({ id, label, max, score: 0, message: "Execution did not complete, so this criterion could not be assessed." }))
    };
  } finally {
    runState.loading = false;
    saveProgress();
    render();
  }
}

function executeInWorker(questionId, code) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.js", import.meta.url));
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new Error("Execution timed out. Check for infinite loops or long-running simulations."));
    }, RUN_TIMEOUT_MS);
    worker.onmessage = (event) => {
      if (event.data.type === "ready") return;
      clearTimeout(timer);
      worker.terminate();
      if (event.data.ok) resolve(event.data.result);
      else reject(new Error(event.data.error || "Unknown execution error."));
    };
    worker.onerror = (event) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(event.message));
    };
    worker.postMessage({ questionId, code });
  });
}

function renderSummary() {
  const score = totalBest();
  const marks = totalMarks();
  const weakTags = recommendations();
  app.innerHTML = `
    <div class="assessment-layout">
      ${sidebarHtml()}
      <main class="main">
        <section class="summary-grid">
          <article class="card">
            <p class="eyebrow">Final summary</p>
            <div class="big-score">${pct(score, marks)}%</div>
            <h2>${score}/${marks} marks</h2>
            <p class="muted">This summary uses your best saved score for each question. Initial scores remain preserved in the breakdown.</p>
            <div class="summary-actions">
              <button class="button" data-action="assessment">Back to Questions</button>
              <button class="button secondary" data-action="markdown">Export Markdown</button>
              <button class="button ghost" data-action="pdf">Export PDF</button>
            </div>
          </article>
          <section class="card">
            <h3>Breakdown</h3>
            <div class="breakdown">
              ${questions.map((q) => {
                const best = progress.bestScores[q.id] || 0;
                return `<div>
                  <strong>${q.title}</strong>
                  <p class="muted">Best ${best}/${q.marks} · Initial ${progress.initialScores[q.id] ?? "not attempted"}</p>
                  <div class="bar"><span style="width:${pct(best, q.marks)}%"></span></div>
                </div>`;
              }).join("")}
            </div>
            <h3>Personalized Recommendations</h3>
            <p class="muted">${weakTags.length ? `You should revise: ${weakTags.join(", ")}.` : "Strong work. Review your code style and documentation to polish for exam conditions."}</p>
          </section>
        </section>
      </main>
    </div>
  `;
  bindGlobalActions();
  document.querySelectorAll("[data-question]").forEach((el) => el.addEventListener("click", () => { selectedQuestionId = el.dataset.question; view = "assessment"; render(); }));
  document.querySelector("[data-action='assessment']").addEventListener("click", () => { view = "assessment"; render(); });
  document.querySelector("[data-action='markdown']").addEventListener("click", exportMarkdown);
  document.querySelector("[data-action='pdf']").addEventListener("click", () => window.print());
}

function recommendations() {
  const counts = new Map();
  questions.forEach((q) => {
    const best = progress.bestScores[q.id] || 0;
    if (pct(best, q.marks) < 75) q.conceptTags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag]) => tag);
}

function exportMarkdown() {
  const lines = [
    "# BioMed OOP Lab Report",
    "",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    `Total best score: ${totalBest()}/${totalMarks()} (${pct(totalBest(), totalMarks())}%)`,
    "",
    "## Breakdown",
    ""
  ];
  questions.forEach((q) => {
    lines.push(`- ${q.title}: best ${progress.bestScores[q.id] || 0}/${q.marks}; initial ${progress.initialScores[q.id] ?? "not attempted"}; attempts ${progress.attempts[q.id] || 0}`);
  });
  lines.push("", "## Recommendations", "", recommendations().length ? `Revise: ${recommendations().join(", ")}.` : "Maintain your current performance and polish code clarity.");
  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "biomed-oop-report.md";
  anchor.click();
  URL.revokeObjectURL(url);
}

function resetProgress() {
  if (!confirm("Reset all saved code, attempts, scores, and solution-viewed flags?")) return;
  progress = freshProgress();
  saveProgress();
  view = "home";
  selectedQuestionId = "q1";
  render();
}

function showTeacherModal() {
  document.body.insertAdjacentHTML("beforeend", teacherModalHtml(true));
  document.querySelector(".modal-backdrop").addEventListener("click", (event) => {
    if (event.target.classList.contains("modal-backdrop") || event.target.dataset.action === "close-modal") {
      document.querySelector(".modal-backdrop")?.remove();
    }
  });
}

function teacherModalHtml(visible) {
  if (!visible) return "";
  return `
    <div class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-label="Teacher mode">
        <h2>Teacher Mode</h2>
        <p class="muted">Expected class structures for fast review. This view is intentionally structural rather than a full answer key.</p>
        ${questions.map((q) => `<article class="card"><h3>${q.title}</h3><ul>${q.teacher.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></article>`).join("")}
        <button class="button" data-action="close-modal">Close</button>
      </div>
    </div>
  `;
}

function solutionFor(id) {
  return solutions[id] || "# No solution registered.";
}

const solutions = {
  q1: `from abc import ABC, abstractmethod

class DeviceError(Exception): pass

class MedicalDevice(ABC):
    def __init__(self, device_id, status="active", battery_level=100.0):
        self.device_id = device_id
        self.status = status
        self._battery_level = battery_level

    @property
    def battery_level(self): return self._battery_level

    @battery_level.setter
    def battery_level(self, value):
        if not 0 <= value <= 100: raise ValueError("battery must be 0-100")
        self._battery_level = value

    def check_battery(self):
        return "low battery" if self.battery_level < 15 else "battery ok"

    @abstractmethod
    def deliver_therapy(self, patient_data): pass

class InsulinPump(MedicalDevice):
    def __init__(self, device_id, insulin_reservoir, basal_rate, **kwargs):
        super().__init__(device_id, **kwargs)
        self._insulin_reservoir = insulin_reservoir
        self.basal_rate = basal_rate
        self.bolus_history = []

    @property
    def insulin_reservoir(self): return self._insulin_reservoir

    def deliver_therapy(self, patient_data):
        if self.battery_level < 10: raise DeviceError("battery too low")
        glucose = patient_data["glucose"]
        bolus = max(0, (glucose - 120) / 50)
        dose = self.basal_rate + bolus
        if dose > self.insulin_reservoir: raise DeviceError("empty reservoir")
        self._insulin_reservoir -= dose
        self.battery_level -= 2
        self.bolus_history.append(bolus)
        return f"Pump delivered {dose:.2f} units"

class GlucoseMonitor(MedicalDevice):
    def __init__(self, device_id, **kwargs):
        super().__init__(device_id, **kwargs)
        self.readings = []

    def deliver_therapy(self, patient_data):
        glucose = patient_data["glucose"]
        self.readings.append(glucose)
        self.battery_level -= 1
        return f"Glucose reading {glucose} mg/dL"

devices = [InsulinPump("PUMP-01", 30, 0.8), GlucoseMonitor("CGM-01")]
for cycle, glucose in enumerate([90, 140, 185, 220, 110], 1):
    print(f"Cycle {cycle}: glucose {glucose}")
    for device in devices:
        print(device.deliver_therapy({"glucose": glucose}))
print("Summary report complete")`,
  q2: `from datetime import date

class InventoryError(Exception): pass

class Equipment:
    def __init__(self, asset_id, name, location, maintenance_due, status="available"):
        self.asset_id, self.name, self.location = asset_id, name, location
        self.maintenance_due, self.status = maintenance_due, status

    def __str__(self): return f"{self.asset_id}: {self.name} in {self.location}"
    def perform_maintenance(self): self.status = "available"; return f"maintenance done for {self.name}"
    def is_due_for_maintenance(self): return self.maintenance_due <= str(date.today())

class ImagingDevice(Equipment):
    def __init__(self, *args, radiation_level=0, calibration_date="", **kwargs):
        super().__init__(*args, **kwargs)
        self.radiation_level, self.calibration_date = radiation_level, calibration_date
    def perform_maintenance(self): return super().perform_maintenance() + " and calibrated"

class MonitoringDevice(Equipment):
    def __init__(self, *args, battery_backup_hours=0, **kwargs):
        super().__init__(*args, **kwargs)
        self.battery_backup_hours = battery_backup_hours

class HospitalInventory:
    def __init__(self): self.equipment = {}
    def __len__(self): return len(self.equipment)
    def __getitem__(self, asset_id): return self.equipment[asset_id]
    def add_equipment(self, item):
        if item.asset_id in self.equipment: raise InventoryError("duplicate asset_id")
        self.equipment[item.asset_id] = item
    def remove_equipment(self, asset_id):
        if asset_id not in self.equipment: raise KeyError(asset_id)
        return self.equipment.pop(asset_id)
    def search_by_type(self, cls): return [x for x in self.equipment.values() if isinstance(x, cls)]
    def generate_maintenance_report(self):
        return [x for x in self.equipment.values() if x.is_due_for_maintenance()]

inventory = HospitalInventory()
for item in [
    ImagingDevice("A1", "MRI", "Radiology", "2025-01-01", radiation_level=0, calibration_date="2026-01-01"),
    ImagingDevice("A2", "CT", "Radiology", "2026-12-01", radiation_level=2, calibration_date="2026-02-01"),
    MonitoringDevice("A3", "ECG", "ICU", "2025-02-01", battery_backup_hours=3),
    MonitoringDevice("A4", "Ventilator", "Ward", "2026-08-01", battery_backup_hours=6),
]:
    inventory.add_equipment(item)
print("maintenance report")
for item in inventory.generate_maintenance_report():
    print(item.perform_maintenance())
print(f"inventory size {len(inventory)}")`,
  q3: `class AllergyError(Exception): pass

class Patient:
    def __init__(self, patient_id, name, age, medical_history=None, current_conditions=None):
        self.patient_id, self.name, self.age = patient_id, name, age
        self._medical_history = medical_history or []
        self.current_conditions = current_conditions or {}
    @property
    def medical_history(self): return list(self._medical_history)
    def add_condition(self, condition, details): self.current_conditions[condition] = details
    def update_history(self, entry): self._medical_history.append(entry)
    def __repr__(self): return f"Patient({self.patient_id}, {self.name})"

class Medication:
    def __init__(self, drug_name, dosage, frequency, side_effects=None):
        self.drug_name, self.dosage, self.frequency = drug_name, dosage, frequency
        self.side_effects = side_effects or []
    def administer(self, patient):
        if self.drug_name in patient.current_conditions.get("allergies", []): raise AllergyError(self.drug_name)
        return f"Administered {self.dosage} {self.drug_name} to {patient.name}"

class InfusionMedication(Medication):
    def administer(self, patient): return "IV infusion: " + super().administer(patient)

class OralMedication(Medication):
    def __init__(self, *args, pill_count=0, **kwargs):
        super().__init__(*args, **kwargs)
        self.pill_count = pill_count
    def administer(self, patient):
        self.pill_count -= 1
        return "Oral dose: " + super().administer(patient)

class TreatmentPlan:
    def __init__(self, patient):
        self.patient = patient
        self.medications = []
    def add_medication(self, med): self.medications.append(med)
    def schedule_doses(self): return {m.drug_name: m.frequency for m in self.medications}
    def check_interactions(self):
        names = {m.drug_name for m in self.medications}
        return ["interaction: chemo + anticoagulant"] if {"chemo", "anticoagulant"} <= names else []
    def generate_daily_schedule(self): return list(self.medications)

patients = [Patient("P1", "Amina", 45), Patient("P2", "Noah", 62, current_conditions={"allergies": ["penicillin"]})]
plans = []
for patient in patients:
    plan = TreatmentPlan(patient)
    plan.add_medication(InfusionMedication("chemo", "40 mg", "daily"))
    plan.add_medication(OralMedication("penicillin", "250 mg", "twice daily", pill_count=10))
    plans.append(plan)
for day in range(1, 4):
    print(f"Day {day}")
    for plan in plans:
        print("Patient", plan.patient.name, plan.check_interactions())
        for med in plan.generate_daily_schedule():
            try: print(med.administer(plan.patient))
            except AllergyError as exc: print("allergy exception", exc)`,
  q4: `from abc import ABC, abstractmethod

class SignalError(Exception): pass

class BioSignalProcessor(ABC):
    def __init__(self, signal_type, sampling_rate, raw_data=None):
        self.signal_type, self.sampling_rate = signal_type, sampling_rate
        self.raw_data = raw_data or []
    def __add__(self, other): return self.raw_data + other.raw_data
    @abstractmethod
    def process_signal(self): pass

class ECGProcessor(BioSignalProcessor):
    def __init__(self, sampling_rate, raw_data=None): super().__init__("ECG", sampling_rate, raw_data)
    def process_signal(self):
        if not self.raw_data: raise SignalError("no ECG data")
        return {"qrs_peaks": [i for i, v in enumerate(self.raw_data) if v > 0.8]}

class EEGProcessor(BioSignalProcessor):
    def __init__(self, sampling_rate, raw_data=None): super().__init__("EEG", sampling_rate, raw_data)
    def process_signal(self):
        if not self.raw_data: raise SignalError("no EEG data")
        return {"alpha": sum(abs(x) for x in self.raw_data) / len(self.raw_data), "beta": max(self.raw_data)}

class PatientMonitor:
    def __init__(self, patient):
        self.patient = patient
        self.processors = []
    def acquire_data(self, processor): self.processors.append(processor)
    def analyze_all(self): return {p.signal_type: p.process_signal() for p in self.processors}
    def generate_report(self): return f"Report for {self.patient}: {self.analyze_all()}"

monitor = PatientMonitor("Patient P1")
ecg = ECGProcessor(250, [0.1, 0.9, 0.2, 1.1])
eeg = EEGProcessor(128, [0.2, 0.3, 0.5])
monitor.acquire_data(ecg); monitor.acquire_data(eeg)
print("ECG EEG combined", ecg + eeg)
print(monitor.generate_report())`,
  q5: `from abc import ABC, abstractmethod

class OverloadError(Exception): pass

class DrugDeliveryVehicle(ABC):
    def __init__(self, vehicle_id, drug_name, payload_capacity, target_tissue, release_rate=1.0):
        self.vehicle_id, self.drug_name = vehicle_id, drug_name
        self.payload_capacity, self.current_load = payload_capacity, 0.0
        self.target_tissue, self._release_rate = target_tissue, release_rate
    @property
    def release_rate(self): return self._release_rate
    def __repr__(self): return f"{self.vehicle_id}:{self.drug_name}"
    def __lt__(self, other): return self.calculate_efficacy() < other.calculate_efficacy()
    def load_drug(self, amount):
        if self.current_load + amount > self.payload_capacity: raise OverloadError("payload exceeded")
        self.current_load += amount
    def release_dose(self, time):
        released = min(self.current_load, self._release_rate * time)
        self.current_load -= released
        return released
    @abstractmethod
    def calculate_efficacy(self): pass

class NanoparticleVehicle(DrugDeliveryVehicle):
    def release_dose(self, time): return super().release_dose(time * 0.5)
    def calculate_efficacy(self): return self.current_load * 0.85 + 10

class LiposomeVehicle(DrugDeliveryVehicle):
    def release_dose(self, time): return super().release_dose(time * 1.8)
    def calculate_efficacy(self): return self.current_load * 0.7 + 14

class FormulationLab:
    def __init__(self): self.vehicles = []
    def __len__(self): return len(self.vehicles)
    def __getitem__(self, index): return self.vehicles[index]
    def add_vehicle(self, vehicle): self.vehicles.append(vehicle)
    def run_simulation(self, hours=24):
        return {v.vehicle_id: sum(v.release_dose(1) for _ in range(hours)) for v in self.vehicles}
    def find_optimal_vehicle(self, patient_profile): return max(self.vehicles, key=lambda v: v.calculate_efficacy())

lab = FormulationLab()
nano = NanoparticleVehicle("N1", "doxorubicin", 100, "tumor", release_rate=2)
lipo = LiposomeVehicle("L1", "doxorubicin", 100, "tumor", release_rate=2)
nano.load_drug(80); lipo.load_drug(80)
lab.add_vehicle(nano); lab.add_vehicle(lipo)
print("24 hour study", lab.run_simulation(24))
print("nanoparticle efficacy", nano.calculate_efficacy())
print("liposome efficacy", lipo.calculate_efficacy())
print("optimal vehicle", lab.find_optimal_vehicle({"age": 50, "condition": "cancer"}))`
};

render();
