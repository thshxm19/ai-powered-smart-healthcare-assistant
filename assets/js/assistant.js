import { symptomKnowledge } from "./data.js";

const emergencyTerms = ["chest pain", "breathing trouble", "confusion", "severe bleeding", "fainting"];

export function analyzeSymptoms({ text, age, duration, warnings }) {
  const normalized = `${text} ${warnings.join(" ")}`.toLowerCase();
  const matches = symptomKnowledge
    .map((item) => ({
      ...item,
      score: item.tags.filter((tag) => normalized.includes(tag)).length
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const hasEmergency = warnings.some((warning) => emergencyTerms.includes(warning)) || matches.some((item) => item.emergency);
  const vulnerableAge = Number(age) > 65 || Number(age) < 5;
  const longDuration = duration === "more than a week" || duration === "4-7 days";

  let level = "Low";
  let className = "risk-low";
  let headline = "Self-care and monitoring may be reasonable.";

  if (hasEmergency) {
    level = "High";
    className = "risk-high";
    headline = "Urgent care is recommended now.";
  } else if (vulnerableAge || longDuration || warnings.length > 0) {
    level = "Medium";
    className = "risk-medium";
    headline = "Consider contacting a clinician soon.";
  }

  const primary = matches[0] || {
    condition: "General symptom pattern",
    advice: [
      "Track symptoms, temperature, food, sleep, and medicines.",
      "Hydrate and rest while watching for worsening symptoms.",
      "Contact a healthcare professional if symptoms persist or feel unusual."
    ]
  };

  return {
    level,
    className,
    headline,
    condition: primary.condition,
    advice: primary.advice,
    matchedTags: matches.flatMap((item) => item.tags).slice(0, 6)
  };
}

export function analyzeVitals(vitals) {
  const heightMeters = Number(vitals.height) / 100;
  const bmi = heightMeters > 0 ? Number(vitals.weight) / (heightMeters * heightMeters) : 0;
  const alerts = [];
  const tips = [];

  if (bmi) {
    if (bmi < 18.5) tips.push("BMI is below the usual healthy range. Consider nutrition guidance.");
    else if (bmi >= 25) tips.push("BMI is above the usual healthy range. Regular activity and balanced meals may help.");
    else tips.push("BMI is within the usual healthy range.");
  }

  if (Number(vitals.temperature) >= 100.4) alerts.push("Fever range temperature detected.");
  if (Number(vitals.heartRate) > 100) alerts.push("Heart rate is higher than typical resting range.");
  if (Number(vitals.heartRate) < 60 && Number(vitals.heartRate) > 0) alerts.push("Heart rate is lower than typical resting range.");
  if (Number(vitals.systolic) >= 140 || Number(vitals.diastolic) >= 90) alerts.push("Blood pressure is in a high range.");
  if (Number(vitals.oxygen) > 0 && Number(vitals.oxygen) < 94) alerts.push("Oxygen level is lower than expected. Seek medical advice promptly.");
  if (Number(vitals.water) < 6) tips.push("Hydration is low today. Aim for steady water intake unless restricted by your clinician.");
  else tips.push("Hydration tracking looks good today.");

  const scorePenalty = alerts.length * 16 + Math.max(0, 6 - Number(vitals.water)) * 3;
  const score = Math.max(35, Math.min(100, 92 - scorePenalty));

  return {
    bmi: bmi ? bmi.toFixed(1) : "--",
    bmiLabel: getBmiLabel(bmi),
    alerts,
    tips,
    score
  };
}

export function answerQuestion(question, state) {
  const text = question.toLowerCase();

  if (!text.trim()) return "Ask a health tracking question and I will suggest practical next steps.";
  if (text.includes("medicine") || text.includes("tablet") || text.includes("dose")) {
    return state.medicines.length
      ? `You have ${state.medicines.length} medicine reminder(s). The next one is ${state.medicines[0].name} at ${state.medicines[0].time}. Take medicines only as prescribed.`
      : "No medicine reminders are saved yet. Add medicine name, dose, time, and frequency in the Medicines tab.";
  }
  if (text.includes("water") || text.includes("hydrate")) {
    const glasses = state.vitals?.water ?? 0;
    return `You logged ${glasses} glass(es) of water today. A common target is 6-8 glasses, unless your clinician has restricted fluids.`;
  }
  if (text.includes("appointment") || text.includes("doctor")) {
    return state.appointments.length
      ? `Your next appointment is with ${state.appointments[0].doctor} on ${state.appointments[0].date} at ${state.appointments[0].time}.`
      : "No appointments are saved. Add one in the Appointments tab so the dashboard can track it.";
  }
  if (text.includes("fever") || text.includes("cough") || text.includes("pain") || text.includes("headache")) {
    const result = analyzeSymptoms({ text, age: 25, duration: "1-3 days", warnings: [] });
    return `${result.condition}: ${result.headline} ${result.advice.join(" ")}`;
  }

  return "I can help with symptom triage, vitals, hydration, medicine reminders, appointments, and first-aid lookup. For diagnosis or treatment decisions, speak with a qualified clinician.";
}

function getBmiLabel(bmi) {
  if (!bmi) return "Add height and weight";
  if (bmi < 18.5) return "Below range";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Above range";
  return "High range";
}
