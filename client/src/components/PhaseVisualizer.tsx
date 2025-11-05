import { motion } from "framer-motion";

const phases = ["Lexical", "Syntax", "Semantic", "Optimization", "Output"];

interface Props {
  currentPhase: number;
}

export default function PhaseVisualizer({ currentPhase }: Props) {
  const progress = ((currentPhase + 1) / phases.length) * 100;

  return (
    <div className="w-full max-w-md bg-gray-800 p-4 rounded-xl text-white">
      <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
        ⚙️ Compiler Phases
      </h2>

      <div className="space-y-2">
        {phases.map((phase, i) => (
          <motion.div
            key={phase}
            initial={{ opacity: 0.3, scale: 0.9 }}
            animate={{
              opacity: i <= currentPhase ? 1 : 0.3,
              scale: i === currentPhase ? 1.05 : 1,
            }}
            transition={{ duration: 0.4 }}
            className={`p-2 rounded-lg text-center font-medium transition-all duration-300 ${
              i < currentPhase
                ? "bg-green-700"
                : i === currentPhase
                ? "bg-green-600 shadow-md shadow-green-500/30"
                : "bg-gray-700"
            }`}
          >
            {phase} Phase
          </motion.div>
        ))}
      </div>

      {/* Animated Progress Bar */}
      <div className="mt-4 h-3 bg-gray-700 rounded-lg overflow-hidden">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-lg ${
            progress < 40
              ? "bg-yellow-400"
              : progress < 80
              ? "bg-green-500"
              : "bg-green-400"
          }`}
        />
      </div>

      {/* Label under progress bar */}
      <div className="text-sm text-gray-400 mt-2 text-center">
        {progress < 100
          ? `Currently in ${phases[currentPhase]} phase...`
          : "✅ Compilation Complete!"}
      </div>
    </div>
  );
}
