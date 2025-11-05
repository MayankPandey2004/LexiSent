import { motion } from "framer-motion";

interface Props {
  logs: string[];
  sentiment: string;
  score: number;
  appliedModifiers?: {
    slightlyPositive?: number;
    slightlyNegative?: number;
  };
}

export default function CompilerConsole({
  logs,
  sentiment,
  score,
  appliedModifiers = {},
}: Props) {
  const { slightlyPositive = 0, slightlyNegative = 0 } = appliedModifiers;

  // ✅ Determine fine-grained sentiment label
  const getAdjustedSentiment = () => {
    console.log("Score:", score);
    if (score >= 0.05 && score <= 0.45) return "Slightly Positive";
    if (score <= -0.05 && score >= -0.45) return "Slightly Negative";
    if (slightlyPositive > slightlyNegative && score < 0.05) return "Slightly Positive";
    if (slightlyNegative > slightlyPositive && score > -0.05) return "Slightly Negative";
    return sentiment;
  };

  // ✅ Color by sentiment (supports slight tones)
  const getSentimentColor = (s: string) => {
    if (s === "Positive" || s === "Slightly Positive") return "text-green-400";
    if (s === "Negative" || s === "Slightly Negative") return "text-red-400";
    return "text-yellow-400";
  };

  const adjustedSentiment = getAdjustedSentiment();

  return (
    <div className="bg-black text-green-400 font-mono p-4 rounded-lg mt-4 w-full max-w-lg border border-gray-800 shadow-lg">
      <h2 className="text-lg font-semibold mb-3 text-green-300 flex items-center gap-2">
        🧠 LexiSent++ Compiler Log
      </h2>

      {/* animated log entries */}
      <div className="space-y-1 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700">
        {logs.map((log, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="text-green-400"
          >
            ➜ {log}
          </motion.p>
        ))}
      </div>

      {/* contextual modifiers */}
      {(slightlyPositive > 0 || slightlyNegative > 0) && (
        <div className="mt-3 text-blue-400">
          <p>🧩 Context Applied:</p>
          <ul className="list-disc ml-6">
            {slightlyPositive > 0 && (
              <li className="text-green-400">
                Slightly Positive Tokens → {slightlyPositive}
              </li>
            )}
            {slightlyNegative > 0 && (
              <li className="text-red-400">
                Slightly Negative Tokens → {slightlyNegative}
              </li>
            )}
          </ul>
        </div>
      )}

      {/* final sentiment result */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className={`mt-4 font-semibold ${getSentimentColor(adjustedSentiment)}`}
      >
        Final Sentiment → {adjustedSentiment} ({score.toFixed(2)})
      </motion.div>

      <div className="mt-3 h-px bg-gray-800" />
      <p className="text-gray-600 text-xs mt-2 text-right">
        ⚡ Compiled successfully with contextual modifiers
      </p>
    </div>
  );
}
