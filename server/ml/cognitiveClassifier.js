const fs = require('fs');
const path = require('path');

let cachedModel = null;

function loadModel() {
  if (cachedModel) return cachedModel;
  const modelPath = path.join(__dirname, 'cognitiveModel.json');
  if (!fs.existsSync(modelPath)) return null;
  cachedModel = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
  return cachedModel;
}

/**
 * Runs exact scikit-learn StandardScaler + Multinomial Logistic Regression
 * Softmax inference in Node.js across the 7 cognitive keystroke features.
 */
function predictCognitiveClass(featureMap = {}) {
  const model = loadModel();
  if (!model) return null;

  const raw = [
    Number(featureMap.iki_cv) || 0,
    Number(featureMap.median_iki_ms) || 0,
    Number(featureMap.linearity_index) || 0,
    Number(featureMap.backspace_ratio) || 0,
    Number(featureMap.line_pause_ratio) || 0,
    Number(featureMap.paste_ratio) || 0,
    Number(featureMap.tab_switches) || 0
  ];

  // Standardize: (x - mean) / scale
  const z = raw.map((val, idx) => {
    const s = model.scale[idx] || 1;
    return (val - model.mean[idx]) / s;
  });

  // Compute logits = W * z + b
  const logits = model.coef.map((weights, classIdx) => {
    const dot = weights.reduce((sum, w, j) => sum + w * z[j], 0);
    return dot + model.intercept[classIdx];
  });

  // Numerically stable Softmax
  const maxLogit = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExps);

  let bestIdx = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[bestIdx]) bestIdx = i;
  }

  const probabilities = {};
  model.classes.forEach((cls, idx) => {
    probabilities[cls] = Number((probs[idx] * 100).toFixed(1));
  });

  return {
    modelType: model.modelType,
    predictedClass: model.classes[bestIdx],
    confidence: Number((probs[bestIdx] * 100).toFixed(1)),
    probabilities,
    featureVector: {
      iki_cv: raw[0],
      median_iki_ms: raw[1],
      linearity_index: raw[2],
      backspace_ratio: raw[3],
      line_pause_ratio: raw[4],
      paste_ratio: raw[5],
      tab_switches: raw[6]
    }
  };
}

module.exports = { predictCognitiveClass, loadModel };
