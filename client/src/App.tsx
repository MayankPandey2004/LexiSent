import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import PhaseVisualizer from "./components/PhaseVisualizer";
import PolarityChart from "./components/PolarityChart";
import CompilerConsole from "./components/CompilerConsole";
import TokenEffectTable from "./components/TokenEffectTable";

interface TokenEffect {
  token: string;
  effect: number;
}

interface SentimentResult {
  sentiment: string;
  score: number;
  polarity: {
    positive: number;
    slightlyPositive?: number;
    negative: number;
    slightlyNegative?: number;
    neutral: number;
  };
  phaseLogs: string[];
  time: string;
  wordCount: number;
  tokenEffects: TokenEffect[]; // ✅ Added from backend
}

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [phase, setPhase] = useState(0);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    setPhase(0);

    const timer = setInterval(() => {
      setPhase((prev) => (prev < 4 ? prev + 1 : prev));
    }, 600);

    try {
      const res = await axios.post("http://localhost:5001/api/analyze", { text });
      clearInterval(timer);
      setResult(res.data);
      setPhase(4);
    } catch (err) {
      console.error("❌ Error analyzing text:", err);
    } finally {
      setLoading(false);
    }
  };

  const positiveCount = result?.polarity?.positive || 0;
  const negativeCount = result?.polarity?.negative || 0;
  const neutralCount = result?.polarity?.neutral || 0;
  const slightlyPositive = result?.polarity?.slightlyPositive || 0;
  const slightlyNegative = result?.polarity?.slightlyNegative || 0;

  const testSamples = [
    "This app is absolutely amazing and super easy to use!",
    "The product is kinda nice and somewhat useful.",
    "The software is extremely slow and totally awful.",
    "The response was a little disappointing.",
    "The movie was not bad at all!",
    "The food was very good and absolutely delicious.",
    "The product is somewhat great but not perfect.",
    "Good idea, poor implementation.",
    "The system was updated yesterday.",
    "The product is somewhat useful.",
    "The service was somewhat slow.",
    "The movie was not unimpressive at all.",
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center py-10 px-4 overflow-hidden">
      {/* Header */}
      <motion.h1
        className="text-4xl font-extrabold text-green-400 tracking-wide mb-3"
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        LexiSent Compiler++
      </motion.h1>

      <motion.p
        className="text-gray-400 mb-6 text-center max-w-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      >
        Enter or select a statement and watch LexiSent++ break it down across all compiler phases —
        with enhanced contextual sentiment detection.
      </motion.p>

      {/* Input Area */}
      <motion.div
        className="w-full max-w-3xl bg-gray-900 border border-gray-800 rounded-2xl shadow-lg p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <textarea
          className="w-full h-40 p-4 text-lg rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-green-500 resize-none transition"
          placeholder="Type or paste your sentence here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        {/* Try Samples */}
        <div className="mt-5">
          <h3 className="text-sm text-gray-400 mb-2">💬 Try sample sentences:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {testSamples.map((sample, i) => (
              <button
                key={i}
                onClick={() => setText(sample)}
                className="text-sm text-left px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:border-green-500 transition duration-200"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Compile Button */}
        <div className="flex justify-end mt-6">
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0px 0px 12px rgba(34,197,94,0.4)" }}
            whileTap={{ scale: 0.95 }}
            onClick={analyze}
            disabled={loading}
            className={`px-6 py-3 rounded-lg text-lg font-semibold transition-all ${loading
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 shadow-md hover:shadow-green-500/30"
              }`}
          >
            {loading ? "🧩 Compiling..." : "⚡ Compile Sentiment"}
          </motion.button>
        </div>
      </motion.div>

      {/* Results */}
      {result && (
        <>
          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 relative z-10">
            {/* Compiler Phase Visualizer */}
            <motion.div
              whileHover={{
                y: -10,
                scale: 1.02,
                boxShadow: "0 8px 25px rgba(34,197,94,0.25)",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="col-span-1 flex flex-col justify-between bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg transition-all duration-300"
            >
              <PhaseVisualizer currentPhase={phase} />
            </motion.div>

            {/* Polarity Chart */}
            <motion.div
              whileHover={{
                y: -10,
                scale: 1.02,
                boxShadow: "0 8px 25px rgba(34,197,94,0.25)",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="col-span-1 flex flex-col justify-between bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg transition-all duration-300"
            >
              <PolarityChart
                positiveCount={positiveCount}
                negativeCount={negativeCount}
                neutralCount={neutralCount}
                slightlyPositive={slightlyPositive}
                slightlyNegative={slightlyNegative}
              />

            </motion.div>

            {/* Compiler Console */}
            <motion.div
              whileHover={{
                y: -10,
                scale: 1.02,
                boxShadow: "0 8px 25px rgba(250,204,21,0.25)",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="col-span-1 flex flex-col justify-between bg-black/90 border border-gray-800 rounded-2xl p-5 shadow-xl transition-all duration-300"
            >
              <CompilerConsole
                logs={result.phaseLogs}
                sentiment={result.sentiment}
                score={result.score}
                appliedModifiers={{
                  slightlyPositive,
                  slightlyNegative,
                }}
              />
            </motion.div>
          </div>

          {/* ✅ Token Effect Table */}
          {result.tokenEffects && result.tokenEffects.length > 0 && (
            <div className="w-full max-w-6xl mt-10 relative z-0">
              <TokenEffectTable tokens={result.tokenEffects} finalScore={result.score} />
            </div>
          )}
        </>
      )}

      {/* Footer */}
      <motion.footer
        className="text-sm text-gray-600 mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        Developed by Mayank Pandey. Powered by MERN @2025
      </motion.footer>
    </div>
  );
}

export default App;
