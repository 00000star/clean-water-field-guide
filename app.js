const assessmentForm = document.querySelector("#assessment-form");
const recommendationCard = document.querySelector("#recommendation-card");
const savedNote = document.querySelector("#saved-note");
const volumeSelect = document.querySelector("#volume-select");
const strengthSelect = document.querySelector("#strength-select");
const cloudyCheckbox = document.querySelector("#cloudy-checkbox");
const doseOutput = document.querySelector("#dose-output");
const printButton = document.querySelector("#print-button");

const STORAGE_KEY = "clean-water-field-guide-assessment";

const bleachDoses = {
  "6": {
    quart: "2 drops",
    gallon: "8 drops",
    "2gallon": "16 drops or 1/4 teaspoon",
    "4gallon": "1/3 teaspoon",
    "8gallon": "2/3 teaspoon",
  },
  "8.25": {
    quart: "2 drops",
    gallon: "6 drops",
    "2gallon": "12 drops or 1/8 teaspoon",
    "4gallon": "1/4 teaspoon",
    "8gallon": "1/2 teaspoon",
  },
};

const volumeLabels = {
  quart: "1 quart / liter",
  gallon: "1 gallon",
  "2gallon": "2 gallons",
  "4gallon": "4 gallons",
  "8gallon": "8 gallons",
};

function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function riskPlan(values) {
  const danger = [];
  const steps = [];
  const status = {
    label: "Use caution",
    className: "warning",
    title: "Treat as unsafe until a safer source or local guidance is available.",
  };

  if (values.source === "bottled") {
    status.label = "Preferred";
    status.className = "safe";
    status.title = "Use sealed bottled water if the bottle is intact and not contaminated.";
    steps.push("Use sealed bottled water for drinking, cooking, brushing teeth, and prepared drinks when available.");
  }

  if (values.odor === "chemical" || values.clarity === "floating") {
    status.label = "Do not treat";
    status.className = "danger";
    status.title = "Do not rely on boiling, bleach, or basic filters for suspected chemical contamination.";
    danger.push("Use another water source. Chemical, fuel, pesticide, industrial, salty, oily, or unknown contamination may remain after boiling or disinfection.");
  }

  if (values.source === "well") {
    steps.push("If a private well was flooded, damaged, or lost pressure, contact local health authorities for disinfection and testing guidance.");
  }

  if (values.clarity === "cloudy") {
    steps.push("Let cloudy water settle. Filter it through clean cloth, paper towel, or coffee filter before boiling or disinfection.");
  }

  if (values.odor === "sewage") {
    steps.push("Treat as high microbial risk. Prefer bottled or official safe water for drinking, infant formula, wounds, and vulnerable people.");
  }

  if (!danger.length && values.source !== "bottled") {
    if (values.method === "boil") {
      status.label = "Boil if appropriate";
      status.className = "warning";
      status.title = "Boiling is the preferred household method for microbial risk when chemical contamination is not suspected.";
      steps.push("Bring water to a rolling boil, then let it cool naturally. Use a clean covered container for storage.");
      steps.push("At high altitude, use the longer boiling time recommended by public-health guidance.");
    } else if (values.method === "bleach") {
      status.label = "Disinfect carefully";
      status.className = "warning";
      status.title = "Use bleach only when boiling is not possible and chemical contamination is not suspected.";
      steps.push("Use regular, unscented household chlorine bleach suitable for disinfection on the label. Stir, wait 30 minutes, and confirm a slight chlorine odor.");
      steps.push("If there is no slight chlorine odor after 30 minutes, repeat the dose and wait 15 more minutes before use.");
    } else if (values.method === "filter") {
      status.label = "Follow product label";
      status.className = "warning";
      status.title = "Filters and tablets vary. Follow the product label and understand what the product does not remove.";
      steps.push("Use treatment products according to their label. Keep dirty and clean containers separate.");
    } else {
      status.label = "Find safer source";
      status.className = "danger";
      status.title = "No reliable treatment method is available.";
      danger.push("Use bottled water, an official emergency supply, or another safer source. Do not assume untreated water is safe.");
    }
  }

  if (values.vulnerability === "vulnerable") {
    steps.push("For infants, pregnant people, elders, immunocompromised people, or severe illness, use the safest available source and follow local health guidance.");
  }

  steps.push("Label stored water with the treatment date. Keep containers covered and away from heat, sunlight, fuel, pesticides, and chemicals.");

  return { status, danger, steps };
}

function renderPlan(values) {
  const plan = riskPlan(values);
  const listItems = [...plan.danger, ...plan.steps]
    .map((item) => `<li>${item}</li>`)
    .join("");

  recommendationCard.innerHTML = `
    <span class="status ${plan.status.className}">${plan.status.label}</span>
    <h3>${plan.status.title}</h3>
    <ul class="plan-list">${listItems}</ul>
  `;

  const time = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
  savedNote.textContent = `Assessment saved locally at ${time}.`;
}

function saveAssessment(values) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ values, savedAt: new Date().toISOString() }));
}

function restoreAssessment() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  const parsed = JSON.parse(saved);
  for (const [key, value] of Object.entries(parsed.values || {})) {
    if (assessmentForm.elements[key]) assessmentForm.elements[key].value = value;
  }
  renderPlan(parsed.values);
}

function updateDose() {
  const strength = strengthSelect.value;
  const volume = volumeSelect.value;
  const base = bleachDoses[strength][volume];
  const prefix = `${volumeLabels[volume]} with ${strength}% bleach`;
  doseOutput.textContent = cloudyCheckbox.checked
    ? `${prefix}: double the clear-water dose (${base}) after settling/filtering.`
    : `${prefix}: ${base}. Stir and wait 30 minutes.`;
}

assessmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = getFormValues(event.currentTarget);
  saveAssessment(values);
  renderPlan(values);
});

[volumeSelect, strengthSelect, cloudyCheckbox].forEach((control) => {
  control.addEventListener("input", updateDose);
});

printButton.addEventListener("click", () => window.print());

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}

restoreAssessment();
updateDose();

