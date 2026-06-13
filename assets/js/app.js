import { analyzeSymptoms, analyzeVitals, answerQuestion } from "./assistant.js";
import { firstAidTopics } from "./data.js";
import { clearState, loadState, saveState } from "./storage.js";

let state = loadState();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", () => {
  bindNavigation();
  bindForms();
  renderAll();
});

function bindNavigation() {
  $$(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".nav-item").forEach((item) => item.classList.remove("active"));
      $$(".view").forEach((view) => view.classList.remove("active-view"));
      button.classList.add("active");
      $(`#${button.dataset.view}`).classList.add("active-view");
    });
  });
}

function bindForms() {
  $("#symptomForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const warnings = $$("#symptomForm input[type='checkbox']:checked").map((input) => input.value);
    state.triage = analyzeSymptoms({
      text: $("#symptomText").value,
      age: $("#patientAge").value,
      duration: $("#duration").value,
      warnings
    });
    saveAndRender();
  });

  $("#vitalsForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.vitals = {
      height: $("#height").value,
      weight: $("#weight").value,
      temperature: $("#temperature").value,
      heartRate: $("#heartRate").value,
      systolic: $("#systolic").value,
      diastolic: $("#diastolic").value,
      oxygen: $("#oxygen").value,
      water: $("#water").value
    };
    saveAndRender();
  });

  $("#medicineForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.medicines.push({
      id: crypto.randomUUID(),
      name: $("#medicineName").value,
      dose: $("#medicineDose").value,
      time: $("#medicineTime").value,
      frequency: $("#medicineFrequency").value
    });
    state.medicines.sort((a, b) => a.time.localeCompare(b.time));
    event.target.reset();
    saveAndRender();
  });

  $("#appointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.appointments.push({
      id: crypto.randomUUID(),
      doctor: $("#doctorName").value,
      reason: $("#appointmentReason").value,
      date: $("#appointmentDate").value,
      time: $("#appointmentTime").value
    });
    state.appointments.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    event.target.reset();
    saveAndRender();
  });

  $("#quickAskForm").addEventListener("submit", (event) => {
    event.preventDefault();
    $("#quickAnswer").textContent = answerQuestion($("#quickQuestion").value, state);
  });

  $("#firstAidSearch").addEventListener("input", renderFirstAid);

  $("#clearDataBtn").addEventListener("click", () => {
    clearState();
    state = loadState();
    renderAll();
  });
}

function saveAndRender() {
  saveState(state);
  renderAll();
}

function renderAll() {
  $("#todayDate").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });
  renderDashboard();
  renderSymptomResult();
  renderVitals();
  renderMedicines();
  renderAppointments();
  renderFirstAid();
}

function renderDashboard() {
  if (state.vitals) {
    const vitals = analyzeVitals(state.vitals);
    $("#healthScore").textContent = vitals.score;
    $("#healthScoreText").textContent = vitals.alerts[0] || "Your latest vitals have no major alerts.";
  } else {
    $("#healthScore").textContent = "--";
    $("#healthScoreText").textContent = "Complete vitals to generate your score.";
  }

  const medicine = state.medicines[0];
  $("#nextMedicine").textContent = medicine?.name || "None";
  $("#nextMedicineTime").textContent = medicine ? `${medicine.dose} at ${medicine.time}, ${medicine.frequency}` : "Add a medicine reminder.";

  const appointment = state.appointments[0];
  $("#nextAppointment").textContent = appointment?.doctor || "None";
  $("#nextAppointmentDate").textContent = appointment ? `${appointment.date} at ${appointment.time} - ${appointment.reason}` : "Schedule your next visit.";

  $("#latestRisk").textContent = state.triage ? `${state.triage.level} risk` : "No check";
  $("#latestRisk").className = state.triage?.className || "";
  $("#latestRiskText").textContent = state.triage?.headline || "Run a symptom check for guidance.";

  const timeline = [];
  if (medicine) timeline.push(`Medicine: ${medicine.name} ${medicine.dose} at ${medicine.time}`);
  if (appointment) timeline.push(`Appointment: ${appointment.doctor} at ${appointment.time}`);
  if (state.vitals) timeline.push("Vitals saved today. Review alerts and tips.");
  if (!timeline.length) timeline.push("No tasks yet. Add vitals, medicines, or appointments.");

  $("#todayTimeline").innerHTML = timeline.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderSymptomResult() {
  if (!state.triage) return;

  $("#symptomResult").innerHTML = `
    <h3 class="${state.triage.className}">${state.triage.level} Risk: ${state.triage.condition}</h3>
    <p><strong>${state.triage.headline}</strong></p>
    <ul>${state.triage.advice.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  `;
}

function renderVitals() {
  if (!state.vitals) {
    $("#vitalsResult").textContent = "Add your measurements to view analysis.";
    $("#healthTips").innerHTML = "<li>Track vitals regularly for better insights.</li>";
    return;
  }

  Object.entries(state.vitals).forEach(([key, value]) => {
    const input = $(`#${key}`);
    if (input) input.value = value;
  });

  const analysis = analyzeVitals(state.vitals);
  $("#vitalsResult").innerHTML = `
    <p><strong>BMI:</strong> ${analysis.bmi} (${analysis.bmiLabel})</p>
    <p><strong>Alerts:</strong> ${analysis.alerts.length ? analysis.alerts.map(escapeHtml).join(" ") : "No major vital alerts detected."}</p>
  `;
  $("#healthTips").innerHTML = analysis.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("");
}

function renderMedicines() {
  $("#medicineList").innerHTML = state.medicines.length
    ? state.medicines.map((medicine) => listItemTemplate(medicine.id, medicine.name, `${medicine.dose} - ${medicine.time} - ${medicine.frequency}`, "medicine")).join("")
    : "<p>No medicines added yet.</p>";
  bindDeleteButtons("medicine");
}

function renderAppointments() {
  $("#appointmentList").innerHTML = state.appointments.length
    ? state.appointments.map((appointment) => listItemTemplate(appointment.id, appointment.doctor, `${appointment.reason} - ${appointment.date} at ${appointment.time}`, "appointment")).join("")
    : "<p>No appointments added yet.</p>";
  bindDeleteButtons("appointment");
}

function renderFirstAid() {
  const query = $("#firstAidSearch")?.value.toLowerCase() || "";
  const topics = firstAidTopics.filter((topic) => {
    return !query || topic.title.toLowerCase().includes(query) || topic.keywords.some((keyword) => keyword.includes(query));
  });

  $("#firstAidList").innerHTML = topics
    .map(
      (topic) => `
      <article class="aid-card">
        <h3>${escapeHtml(topic.title)}</h3>
        <ol>${topic.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
      </article>
    `
    )
    .join("");
}

function listItemTemplate(id, title, detail, type) {
  return `
    <article class="list-item">
      <div>
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(detail)}</span>
      </div>
      <button class="delete-button" data-id="${id}" data-type="${type}" type="button">Delete</button>
    </article>
  `;
}

function bindDeleteButtons(type) {
  $$(`.delete-button[data-type='${type}']`).forEach((button) => {
    button.addEventListener("click", () => {
      if (type === "medicine") state.medicines = state.medicines.filter((item) => item.id !== button.dataset.id);
      if (type === "appointment") state.appointments = state.appointments.filter((item) => item.id !== button.dataset.id);
      saveAndRender();
    });
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char];
  });
}
