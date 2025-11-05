import express from "express";
import cors from "cors";
import vader from "vader-sentiment";

const app = express();
app.use(cors());
app.use(express.json());

// 🧩 Custom Lexicon — expands Vader vocabulary
const CUSTOM_LEXICON = {
  usable: 1.5,
  unusable: -2.0,
  horrible: -3.0,
  awful: -3.0,
  excellent: 3.0,
  disappointing: -2.5,
  terrible: -3.0,
  mediocre: -1.0,
  amazing: 2.5,
  beautiful: 2.0,
  fantastic: 2.5,
  lit: 1.5,
  boring: -2.0,
  awesome: 2.5,
  slow: -1.0,
  laggy: -2.0,
  perfect: 3.0,
  great: 2.0,
  love: 3.0,
  hate: -3.0,
};

// Negation and modifier maps
const NEGATIONS = new Set(["not", "no", "never", "hardly", "barely", "scarcely", "rarely"]);

const INTENSIFIERS = new Map([
  ["very", 1.5],
  ["extremely", 1.8],
  ["super", 1.7],
  ["absolutely", 1.6],
  ["really", 1.4],
  ["so", 1.3],
  ["totally", 1.6],
]);

const DIMINISHERS = new Map([
  ["barely", 0.5],
  ["hardly", 0.4],
  ["slightly", 0.6],
  ["somewhat", 0.7],
  ["almost", 0.8],
  ["kinda", 0.8],
  ["little", 0.75],
]);

// ⚙️ Word Scoring Function
function scoreWord(word) {
  const lower = word.toLowerCase();
  if (CUSTOM_LEXICON[lower]) return CUSTOM_LEXICON[lower] / 3; // normalize to [-1,1]
  return vader.SentimentIntensityAnalyzer.polarity_scores(word).compound;
}

// 🔧 Helper function to compute sentiment contribution of a token or pair
function computeTokenEffect(token, modifierType = null, multiplier = 1.0) {
  let score = scoreWord(token);
  if (modifierType) score *= multiplier;
  return Number(score.toFixed(2));
}

// 🧠 Token-level contextual analysis
function negAwareTokenBreakdown(text) {
  const tokens = (text.match(/\b[\w'’]+\b|[.!?,-]/g) || []).map((t) => t.toLowerCase());
  let pos = 0,
    neg = 0,
    neu = 0,
    slightPos = 0,
    slightNeg = 0;
  const used = [];
  const tokenEffects = [];

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    let s = computeTokenEffect(t);
    let skip = false;

    // 🔹 Negations (flip sentiment)
    if (NEGATIONS.has(t) && i + 1 < tokens.length) {
      const next = tokens[i + 1];
      s = -computeTokenEffect(next);
      used.push(`neg-flip:${t} ${next}`);
      tokenEffects.push({ token: `${t} ${next}`, effect: Number(s.toFixed(2)) });
      i++;
      skip = true;
    }

    // 🔹 Intensifiers (increase strength)
    else if (INTENSIFIERS.has(t) && i + 1 < tokens.length) {
      const next = tokens[i + 1];
      s = computeTokenEffect(next) * INTENSIFIERS.get(t);
      used.push(`intensifier:${t} ${next}`);
      tokenEffects.push({ token: `${t} ${next}`, effect: Number(s.toFixed(2)) });
      i++;
      skip = true;
    }

    // 🔹 Diminishers (reduce strength)
    else if (DIMINISHERS.has(t) && i + 1 < tokens.length) {
      const next = tokens[i + 1];
      s = computeTokenEffect(next) * DIMINISHERS.get(t);
      used.push(`diminisher:${t} ${next}`);
      tokenEffects.push({ token: `${t} ${next}`, effect: Number(s.toFixed(2)) });
      i++;
      skip = true;
    }

    if (!skip) {
      tokenEffects.push({ token: t, effect: Number(s.toFixed(2)) });
    }

    // 🔹 Adjusted thresholds for “slight” detection
    if (s > 0.15 && s <= 0.35) {
      slightPos += s;
      used.push(`slightly-positive:${t}`);
    } else if (s < -0.15 && s >= -0.35) {
      slightNeg += Math.abs(s);
      used.push(`slightly-negative:${t}`);
    } else if (s > 0.35) {
      pos += s;
    } else if (s < -0.35) {
      neg += Math.abs(s);
    } else neu++;
  }

  return { pos, neg, neu, slightPos, slightNeg, tokens, used, tokenEffects };
}

// 🧩 Main endpoint

app.post("/api/analyze", (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim())
    return res.status(400).json({ error: "Text input required" });

  const start = Date.now();

  const base = vader.SentimentIntensityAnalyzer.polarity_scores(text);
  const breakdown = negAwareTokenBreakdown(text);

  const totalMagnitude =
    Math.abs(breakdown.pos) +
    Math.abs(breakdown.neg) +
    Math.abs(breakdown.slightPos) +
    Math.abs(breakdown.slightNeg) || 1;

  // Apply lighter weight for slight tokens (0.25x instead of 0.5)
  const weightedPos = breakdown.pos + 0.25 * breakdown.slightPos;
  const weightedNeg = breakdown.neg + 0.25 * breakdown.slightNeg;

  // Compute normalized compound score
  const compound = (weightedPos - weightedNeg) / totalMagnitude;



  // Enhanced sentiment classification with slight ranges
  const sentiment =
    compound > 0.25
      ? "Positive"
      : compound >= 0.05
        ? "Slightly Positive"
        : compound <= -0.25
          ? "Negative"
          : compound <= -0.05
            ? "Slightly Negative"
            : "Neutral";


  const phaseLogs = [
    `Lexical: ${breakdown.tokens.length} tokens identified`,
    `Syntax: Negations, intensity, and contextual modifiers detected`,
    `Semantic: Pos=${base.pos.toFixed(2)}, Neg=${base.neg.toFixed(2)}, Neu=${base.neu.toFixed(2)}`,
    `Optimization: Custom lexicon and slight sentiment detection applied`,
    `Code Generation: Final sentiment = ${sentiment} (${compound.toFixed(2)})`,
  ];

  // ✅ return only 2 decimals for display
  res.json({
    sentiment,
    score: Number(compound.toFixed(2)), // ← show exact 2-decimal score
    polarity: {
      positive: breakdown.pos,
      slightlyPositive: breakdown.slightPos,
      negative: breakdown.neg,
      slightlyNegative: breakdown.slightNeg,
      neutral: breakdown.neu,
    },
    tokenEffects: breakdown.tokenEffects,
    phaseLogs,
    time: `${Date.now() - start}ms`,
    wordCount: breakdown.tokens.length,
  });
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 LexiSent++ backend running on http://localhost:${PORT}`);
});
