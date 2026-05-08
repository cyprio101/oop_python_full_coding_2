importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");

let pyodideReady = loadPyodide();

self.onmessage = async (event) => {
  const { questionId, code } = event.data;
  try {
    const pyodide = await pyodideReady;
    const stdout = [];
    const stderr = [];
    pyodide.setStdout({ batched: (text) => stdout.push(text) });
    pyodide.setStderr({ batched: (text) => stderr.push(text) });
    const globals = pyodide.globals.get("dict")();
    globals.set("__name__", "__main__");
    try {
      await pyodide.runPythonAsync(code, { globals, locals: globals });
    } catch (error) {
      stderr.push(String(error));
    }
    globals.set("__captured_stdout__", stdout.join("\n"));
    globals.set("__captured_stderr__", stderr.join("\n"));
    const resultProxy = await pyodide.runPythonAsync(`${sharedPython()}\n${assessorFor(questionId)}\nassess(globals())`, {
      globals,
      locals: globals
    });
    const result = resultProxy.toJs({ dict_converter: Object.fromEntries });
    resultProxy.destroy?.();
    result.stdout = stdout.join("\n");
    result.stderr = stderr.join("\n");
    self.postMessage({ ok: true, result });
  } catch (error) {
    self.postMessage({ ok: false, error: String(error) });
  }
};

function sharedPython() {
  return String.raw`
import abc
import inspect

def has_class(ns, name):
    obj = ns.get(name)
    return inspect.isclass(obj)

def subclass_of(ns, child, parent):
    return has_class(ns, child) and has_class(ns, parent) and issubclass(ns[child], ns[parent]) and ns[child] is not ns[parent]

def method_defined(cls, name):
    return hasattr(cls, name) and callable(getattr(cls, name))

def overrides(ns, child, parent, method):
    if not (has_class(ns, child) and has_class(ns, parent)):
        return False
    return getattr(ns[child], method, None) is not getattr(ns[parent], method, None)

def is_abstract_method(cls, name):
    return name in getattr(cls, "__abstractmethods__", set())

def has_private_or_property(cls):
    attrs = dir(cls)
    return any(a.startswith("_") and not a.startswith("__") for a in attrs) or any(isinstance(v, property) for v in vars(cls).values())

def has_magic(cls, names):
    return [name for name in names if name in vars(cls)]

def safe_instance(cls, *args, **kwargs):
    try:
        return cls(*args, **kwargs)
    except Exception:
        return None

def item(id, label, max_score, score, message):
    return {"id": id, "label": label, "max": max_score, "score": max(0, min(max_score, score)), "message": message}

def finish(items):
    return {"score": sum(i["score"] for i in items), "items": items}
`;
}

function assessorFor(id) {
  return ({
    q1: assessQuestion1,
    q2: assessQuestion2,
    q3: assessQuestion3,
    q4: assessQuestion4,
    q5: assessQuestion5
  }[id] || assessQuestion1)();
}

function assessQuestion1() {
  return String.raw`
def assess(ns):
    items = []
    md = ns.get("MedicalDevice")
    pump = ns.get("InsulinPump")
    monitor = ns.get("GlucoseMonitor")
    score = 0
    if has_class(ns, "MedicalDevice"): score += 1
    if inspect.isclass(md) and issubclass(md, abc.ABC): score += 1
    if inspect.isclass(md) and all(name in inspect.signature(md.__init__).parameters for name in ["device_id", "status", "battery_level"]): score += 1
    if inspect.isclass(md) and method_defined(md, "check_battery"): score += 1
    if inspect.isclass(md) and is_abstract_method(md, "deliver_therapy"): score += 1
    items.append(item("q1a", "Abstract MedicalDevice contract", 5, score, "MedicalDevice should be an ABC with expected attributes, check_battery, and abstract deliver_therapy."))

    score = 0
    if subclass_of(ns, "InsulinPump", "MedicalDevice"): score += 2
    if inspect.isclass(pump) and all(name in inspect.signature(pump.__init__).parameters for name in ["insulin_reservoir", "basal_rate"]): score += 1
    if inspect.isclass(pump) and overrides(ns, "InsulinPump", "MedicalDevice", "deliver_therapy"): score += 1
    obj = safe_instance(pump, "P1", insulin_reservoir=20, basal_rate=1.0, battery_level=100) if inspect.isclass(pump) else None
    before = getattr(obj, "insulin_reservoir", getattr(obj, "_insulin_reservoir", None)) if obj else None
    try:
        if obj:
            obj.deliver_therapy({"glucose": 220})
            after = getattr(obj, "insulin_reservoir", getattr(obj, "_insulin_reservoir", None))
            if before is not None and after is not None and after <= before: score += 1
            if hasattr(obj, "bolus_history"): score += 1
    except Exception:
        pass
    items.append(item("q1b", "InsulinPump inheritance and therapy behavior", 6, score, "InsulinPump should inherit MedicalDevice, accept reservoir/rate state, override delivery, and update delivery state."))

    score = 0
    if subclass_of(ns, "GlucoseMonitor", "MedicalDevice"): score += 2
    if inspect.isclass(monitor) and overrides(ns, "GlucoseMonitor", "MedicalDevice", "deliver_therapy"): score += 1
    if "for " in ns.get("__captured_stdout__", "") or "Glucose" in ns.get("__captured_stdout__", "") or "glucose" in ns.get("__captured_stdout__", ""): score += 1
    items.append(item("q1c", "GlucoseMonitor and polymorphism", 4, score, "A second subclass plus evidence of common deliver_therapy calls earns polymorphism credit."))

    score = 0
    if inspect.isclass(pump) and has_private_or_property(pump): score += 2
    if inspect.isclass(md) and has_private_or_property(md): score += 1
    if any(inspect.isclass(v) and issubclass(v, Exception) for v in ns.values()): score += 1
    if "raise " in ns.get("__captured_stderr__", "") or any("raise" in str(getattr(v, "__dict__", "")) for v in ns.values()): score += 1
    items.append(item("q1d", "Encapsulation and exception handling", 5, score, "Use private/protected attributes or properties and explicit exception handling for clinical edge cases."))

    out = ns.get("__captured_stdout__", "")
    cycle_count = out.lower().count("cycle")
    score = 0
    if cycle_count >= 5: score += 2
    if any(str(v) in out for v in [80, 120, 180, 250]) or "glucose" in out.lower(): score += 1
    if "summary" in out.lower() or "report" in out.lower(): score += 2
    items.append(item("q1e", "Five-cycle simulation and summary output", 5, score, "Print five therapy cycles with fluctuating glucose and a summary report."))
    return finish(items)
`;
}

function assessQuestion2() {
  return String.raw`
def assess(ns):
    items = []
    Equipment = ns.get("Equipment")
    ImagingDevice = ns.get("ImagingDevice")
    MonitoringDevice = ns.get("MonitoringDevice")
    Inventory = ns.get("HospitalInventory")
    score = 0
    if has_class(ns, "Equipment"): score += 1
    if inspect.isclass(Equipment) and all(p in inspect.signature(Equipment.__init__).parameters for p in ["asset_id", "name", "location", "maintenance_due", "status"]): score += 1
    if inspect.isclass(Equipment) and "__str__" in vars(Equipment): score += 1
    if inspect.isclass(Equipment) and method_defined(Equipment, "perform_maintenance"): score += 1
    if inspect.isclass(Equipment) and method_defined(Equipment, "is_due_for_maintenance"): score += 1
    items.append(item("q2a", "Equipment base class", 5, score, "Equipment needs the requested fields, string representation, and maintenance behaviors."))

    score = 0
    if subclass_of(ns, "ImagingDevice", "Equipment"): score += 2
    if subclass_of(ns, "MonitoringDevice", "Equipment"): score += 2
    if inspect.isclass(ImagingDevice) and any(p in inspect.signature(ImagingDevice.__init__).parameters for p in ["radiation_level", "calibration_date"]): score += 1
    if inspect.isclass(MonitoringDevice) and "battery_backup_hours" in inspect.signature(MonitoringDevice.__init__).parameters: score += 1
    if (inspect.isclass(ImagingDevice) and ("perform_maintenance" in vars(ImagingDevice) or "is_due_for_maintenance" in vars(ImagingDevice))) or (inspect.isclass(MonitoringDevice) and ("perform_maintenance" in vars(MonitoringDevice) or "is_due_for_maintenance" in vars(MonitoringDevice))): score += 1
    items.append(item("q2b", "Specialized subclasses and overrides", 7, score, "Imaging and monitoring devices should inherit Equipment and add specialized state/behavior."))

    score = 0
    if has_class(ns, "HospitalInventory"): score += 1
    if inspect.isclass(Inventory):
        for m in ["add_equipment", "remove_equipment", "generate_maintenance_report", "search_by_type"]:
            if method_defined(Inventory, m): score += 1
        inv = safe_instance(Inventory)
        if inv is not None and any(isinstance(v, (list, dict)) for v in vars(inv).values()): score += 1
    items.append(item("q2c", "HospitalInventory composition", 6, score, "HospitalInventory should own a collection and expose add/remove/report/search methods."))

    score = 0
    if inspect.isclass(Inventory) and "__len__" in vars(Inventory): score += 1
    if inspect.isclass(Inventory) and "__getitem__" in vars(Inventory): score += 1
    if any(inspect.isclass(v) and issubclass(v, Exception) for v in ns.values()): score += 1
    if "ValueError" in ns.get("__captured_stderr__", "") or "KeyError" in ns.get("__captured_stderr__", "") or "duplicate" in ns.get("__captured_stdout__", "").lower(): score += 1
    items.append(item("q2d", "Errors and magic methods", 4, score, "Add collection magic methods and handle duplicate or missing asset operations."))

    out = ns.get("__captured_stdout__", "")
    score = 0
    if out.count("MRI") + out.count("CT") + out.count("ECG") + out.count("Ventilator") >= 2: score += 1
    if "maintenance" in out.lower(): score += 1
    if len(out.splitlines()) >= 4: score += 1
    items.append(item("q2e", "Complete demonstration", 3, score, "Demonstrate at least four devices, maintenance actions, and a report."))
    return finish(items)
`;
}

function assessQuestion3() {
  return String.raw`
def assess(ns):
    items = []
    Patient = ns.get("Patient")
    Medication = ns.get("Medication")
    Infusion = ns.get("InfusionMedication")
    Oral = ns.get("OralMedication")
    Plan = ns.get("TreatmentPlan")
    score = 0
    if has_class(ns, "Patient"): score += 1
    if inspect.isclass(Patient) and all(p in inspect.signature(Patient.__init__).parameters for p in ["patient_id", "name", "age"]): score += 1
    if inspect.isclass(Patient) and method_defined(Patient, "add_condition"): score += 1
    if inspect.isclass(Patient) and method_defined(Patient, "update_history"): score += 1
    if inspect.isclass(Patient) and "__repr__" in vars(Patient): score += 1
    if inspect.isclass(Patient) and (has_private_or_property(Patient) or "medical_history" in str(Patient.__dict__)): score += 1
    items.append(item("q3a", "Patient model", 6, score, "Patient should manage identity, history, conditions, and representation."))

    score = 0
    if has_class(ns, "Medication"): score += 1
    if inspect.isclass(Medication) and all(p in inspect.signature(Medication.__init__).parameters for p in ["drug_name", "dosage", "frequency"]): score += 2
    if inspect.isclass(Medication) and method_defined(Medication, "administer"): score += 2
    items.append(item("q3b", "Medication base behavior", 5, score, "Medication needs requested fields and an administer(patient) method."))

    score = 0
    if subclass_of(ns, "InfusionMedication", "Medication"): score += 2
    if subclass_of(ns, "OralMedication", "Medication"): score += 2
    if inspect.isclass(Infusion) and overrides(ns, "InfusionMedication", "Medication", "administer"): score += 1
    if inspect.isclass(Oral) and overrides(ns, "OralMedication", "Medication", "administer"): score += 1
    if inspect.isclass(Oral) and "pill_count" in inspect.signature(Oral.__init__).parameters: score += 1
    items.append(item("q3c", "Medication subclasses and polymorphism", 7, score, "Infusion and oral medication classes should inherit and administer differently."))

    score = 0
    if has_class(ns, "TreatmentPlan"): score += 1
    if inspect.isclass(Plan) and "patient" in inspect.signature(Plan.__init__).parameters: score += 1
    for m in ["schedule_doses", "check_interactions", "generate_daily_schedule"]:
        if inspect.isclass(Plan) and method_defined(Plan, m): score += 1
    inst = safe_instance(Plan, safe_instance(Patient, "P1", "Amina", 20)) if inspect.isclass(Plan) and inspect.isclass(Patient) else None
    if inst is not None and any(isinstance(v, (list, dict)) for v in vars(inst).values()): score += 1
    items.append(item("q3d", "TreatmentPlan composition", 6, score, "TreatmentPlan should compose a patient and medications with schedule and interaction logic."))

    out = ns.get("__captured_stdout__", "")
    score = 0
    if out.lower().count("day") >= 3: score += 2
    if out.lower().count("patient") >= 2: score += 1
    if "admin" in out.lower() or "dose" in out.lower(): score += 1
    if "allerg" in out.lower() or "interaction" in out.lower() or any(inspect.isclass(v) and issubclass(v, Exception) for v in ns.values()): score += 1
    if inspect.isclass(Patient) and has_private_or_property(Patient): score += 1
    items.append(item("q3e", "Three-day simulation, exceptions, encapsulation", 6, score, "Simulate two patients over three days and include exception-aware clinical logging."))
    return finish(items)
`;
}

function assessQuestion4() {
  return String.raw`
def assess(ns):
    items = []
    Base = ns.get("BioSignalProcessor")
    ECG = ns.get("ECGProcessor")
    EEG = ns.get("EEGProcessor")
    Monitor = ns.get("PatientMonitor")
    score = 0
    if has_class(ns, "BioSignalProcessor"): score += 1
    if inspect.isclass(Base) and issubclass(Base, abc.ABC): score += 1
    if inspect.isclass(Base) and all(p in inspect.signature(Base.__init__).parameters for p in ["signal_type", "sampling_rate", "raw_data"]): score += 1
    if inspect.isclass(Base) and is_abstract_method(Base, "process_signal"): score += 2
    items.append(item("q4a", "Abstract BioSignalProcessor", 5, score, "BioSignalProcessor should be an ABC with signal metadata and abstract process_signal."))

    score = 0
    if subclass_of(ns, "ECGProcessor", "BioSignalProcessor"): score += 2
    if subclass_of(ns, "EEGProcessor", "BioSignalProcessor"): score += 2
    if inspect.isclass(ECG) and overrides(ns, "ECGProcessor", "BioSignalProcessor", "process_signal"): score += 1
    if inspect.isclass(EEG) and overrides(ns, "EEGProcessor", "BioSignalProcessor", "process_signal"): score += 1
    items.append(item("q4b", "ECG/EEG concrete processors", 6, score, "ECG and EEG processors should inherit and implement signal-specific logic."))

    score = 0
    if has_class(ns, "PatientMonitor"): score += 1
    if inspect.isclass(Monitor) and "patient" in inspect.signature(Monitor.__init__).parameters: score += 1
    for m in ["acquire_data", "analyze_all", "generate_report"]:
        if inspect.isclass(Monitor) and method_defined(Monitor, m): score += 1
    items.append(item("q4c", "PatientMonitor composition", 5, score, "PatientMonitor should hold multiple processors and generate analysis/report output."))

    out = ns.get("__captured_stdout__", "")
    score = 0
    if inspect.isclass(Base) and "__add__" in vars(Base) or inspect.isclass(ECG) and "__add__" in vars(ECG): score += 1
    if "ecg" in out.lower() and "eeg" in out.lower(): score += 1
    if "report" in out.lower() or "qrs" in out.lower() or "band" in out.lower(): score += 1
    if any(inspect.isclass(v) and issubclass(v, Exception) for v in ns.values()) or "error" in out.lower(): score += 1
    items.append(item("q4d", "Polymorphism, __add__, error handling", 4, score, "Show mixed signal processing, combine data with __add__, and guard invalid input."))
    return finish(items)
`;
}

function assessQuestion5() {
  return String.raw`
def assess(ns):
    items = []
    Base = ns.get("DrugDeliveryVehicle")
    Nano = ns.get("NanoparticleVehicle")
    Lipo = ns.get("LiposomeVehicle")
    Lab = ns.get("FormulationLab")
    score = 0
    if has_class(ns, "DrugDeliveryVehicle"): score += 1
    if inspect.isclass(Base) and issubclass(Base, abc.ABC): score += 1
    if inspect.isclass(Base) and all(p in inspect.signature(Base.__init__).parameters for p in ["vehicle_id", "drug_name", "payload_capacity", "target_tissue"]): score += 1
    if inspect.isclass(Base) and method_defined(Base, "load_drug"): score += 1
    if inspect.isclass(Base) and method_defined(Base, "release_dose"): score += 1
    if inspect.isclass(Base) and is_abstract_method(Base, "calculate_efficacy"): score += 1
    items.append(item("q5a", "Abstract vehicle base class", 6, score, "DrugDeliveryVehicle should define load/release behavior and an abstract efficacy calculation."))

    score = 0
    if subclass_of(ns, "NanoparticleVehicle", "DrugDeliveryVehicle"): score += 2
    if subclass_of(ns, "LiposomeVehicle", "DrugDeliveryVehicle"): score += 2
    if inspect.isclass(Nano) and overrides(ns, "NanoparticleVehicle", "DrugDeliveryVehicle", "calculate_efficacy"): score += 1
    if inspect.isclass(Lipo) and overrides(ns, "LiposomeVehicle", "DrugDeliveryVehicle", "calculate_efficacy"): score += 1
    items.append(item("q5b", "Vehicle subclasses and polymorphic release", 6, score, "Nanoparticle and liposome vehicles should inherit and calculate/release differently."))

    score = 0
    if has_class(ns, "FormulationLab"): score += 1
    for m in ["add_vehicle", "run_simulation", "find_optimal_vehicle"]:
        if inspect.isclass(Lab) and method_defined(Lab, m): score += 1
    inst = safe_instance(Lab) if inspect.isclass(Lab) else None
    if inst is not None and any(isinstance(v, (list, dict)) for v in vars(inst).values()): score += 1
    items.append(item("q5c", "FormulationLab composition", 5, score, "FormulationLab should manage vehicles, run simulations, and choose an optimum."))

    score = 0
    if inspect.isclass(Base) and any(isinstance(v, property) for v in vars(Base).values()): score += 1
    if "OverloadError" in ns and inspect.isclass(ns["OverloadError"]) and issubclass(ns["OverloadError"], Exception): score += 1
    magic_count = 0
    for cls in [Base, Nano, Lipo, Lab]:
        if inspect.isclass(cls):
            magic_count += len([name for name in ["__str__", "__repr__", "__len__", "__getitem__", "__lt__", "__eq__", "__add__"] if name in vars(cls)])
    if magic_count >= 1: score += 1
    if magic_count >= 2: score += 1
    items.append(item("q5d", "Properties, custom exceptions, magic methods", 4, score, "Add properties, OverloadError, and at least two meaningful magic methods."))

    out = ns.get("__captured_stdout__", "")
    score = 0
    if "24" in out or out.lower().count("hour") >= 2: score += 1
    if "effic" in out.lower(): score += 1
    if "optimal" in out.lower() or "best" in out.lower(): score += 1
    if "nanoparticle" in out.lower() and "liposome" in out.lower(): score += 1
    items.append(item("q5e", "24-hour simulation and comparison", 4, score, "Print a 24-hour comparison and identify the best vehicle."))
    return finish(items)
`;
}
