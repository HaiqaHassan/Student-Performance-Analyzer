const MODEL_URL = "./model.json";
let trainedModel = null;

const $ = (id) => document.getElementById(id);

function fillSelect(id, values) {
  const select = $(id);
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value.replace(/\b\w/g, (letter) => letter.toUpperCase());
    select.appendChild(option);
  });
}

function setStatus(message, state) {
  const status = $("model-status");
  status.textContent = message;
  status.className = `status ${state}`;
}

async function loadModel() {
  try {
    const response = await fetch(MODEL_URL);
    if (!response.ok) throw new Error(`Could not load model.json (HTTP ${response.status}).`);
    const data = await response.json();

    if (!data.categories || !data.tree || !data.categorical_features || !data.numerical_features) {
      throw new Error("The JSON file is missing required model information.");
    }
    const tree = data.tree;
    const lengths = ["children_left", "children_right", "feature", "threshold", "value"]
      .map((key) => tree[key]?.length);
    if (lengths.some((length) => !Number.isInteger(length) || length !== lengths[0])) {
      throw new Error("The model tree arrays are missing or have different lengths.");
    }

    trainedModel = data;
    fillSelect("gender", data.categories["gender"]);
    fillSelect("race", data.categories["race/ethnicity"]);
    fillSelect("education", data.categories["parental level of education"]);
    fillSelect("lunch", data.categories["lunch"]);
    fillSelect("preparation", data.categories["test preparation course"]);
    $("predict-button").disabled = false;
    setStatus("Model loaded successfully", "ready");
  } catch (error) {
    setStatus("Model unavailable", "failed");
    $("error-message").textContent = `${error.message} Make sure model.json is in the same folder and run this site using a local server.`;
  }
}

function encodeInputs(formValues, model) {
  const row = [];
  let featureIndex = 0;

  // Match sklearn OneHotEncoder category order exactly.
  model.categorical_features.forEach((feature) => {
    const selectedValue = formValues[feature];
    const categories = model.categories[feature];
    if (!categories.includes(selectedValue)) {
      throw new Error(`Invalid value for ${feature}. Please choose an available option.`);
    }
    categories.forEach((category) => row.push(category === selectedValue ? 1 : 0));
    featureIndex += categories.length;
  });

  // ColumnTransformer places numerical features after all one-hot columns.
  model.numerical_features.forEach((feature) => {
    row.push(formValues[feature]);
  });
  return row;
}

function predictWithTree(row, tree) {
  let node = 0;
  let steps = 0;
  while (tree.children_left[node] !== -1) {
    if (++steps > tree.feature.length) throw new Error("Invalid tree structure detected.");
    const featureIndex = tree.feature[node];
    if (!Number.isInteger(featureIndex) || featureIndex < 0 || featureIndex >= row.length) {
      throw new Error("The model references an invalid feature index.");
    }
    node = row[featureIndex] <= tree.threshold[node]
      ? tree.children_left[node]
      : tree.children_right[node];
    if (!Number.isInteger(node) || node < 0 || node >= tree.feature.length) {
      throw new Error("The model contains an invalid tree node.");
    }
  }
  return tree.value[node];
}

function performanceCategory(score) {
  if (score < 50) return "Needs Improvement";
  if (score < 65) return "Developing";
  if (score < 80) return "Proficient";
  return "Excellent";
}

$("prediction-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("error-message").textContent = "";
  if (!trainedModel) {
    $("error-message").textContent = "The model is not loaded. Please check model.json and refresh the page.";
    return;
  }

  const reading = Number($("reading").value);
  const writing = Number($("writing").value);
  if ($("reading").value.trim() === "" || $("writing").value.trim() === "") {
    $("error-message").textContent = "Please enter both reading and writing scores.";
    return;
  }
  if (!Number.isFinite(reading) || !Number.isFinite(writing) ||
      reading < 0 || reading > 100 || writing < 0 || writing > 100) {
    $("error-message").textContent = "Reading and writing scores must be numbers between 0 and 100.";
    return;
  }

  try {
    const values = {
      "gender": $("gender").value,
      "race/ethnicity": $("race").value,
      "parental level of education": $("education").value,
      "lunch": $("lunch").value,
      "test preparation course": $("preparation").value,
      "reading score": reading,
      "writing score": writing
    };
    for (const feature of trainedModel.categorical_features) {
      if (!values[feature]) throw new Error("Please complete all student information fields.");
    }

    const encoded = encodeInputs(values, trainedModel);
    const prediction = predictWithTree(encoded, trainedModel.tree);
    const score = Math.max(0, Math.min(100, prediction));
    const category = performanceCategory(score);

    $("empty-result").classList.add("hidden");
    $("prediction-result").classList.remove("hidden");
    $("predicted-score").textContent = score.toFixed(2);
    $("score-fill").style.width = `${score}%`;
    $("performance-category").textContent = category;
    $("result-explanation").textContent =
      `The trained Decision Tree estimates a mathematics score of ${score.toFixed(2)} out of 100. The category is based on this project's chosen score bands. This is an estimate, not a guaranteed result.`;
  } catch (error) {
    $("error-message").textContent = error.message;
  }
});

loadModel();
