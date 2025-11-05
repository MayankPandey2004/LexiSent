import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

interface Props {
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  slightlyPositive?: number;
  slightlyNegative?: number;
}

export default function PolarityChart({
  positiveCount,
  negativeCount,
  neutralCount,
  slightlyPositive = 0,
  slightlyNegative = 0,
}: Props) {
  
  const mergedPositive = positiveCount + slightlyPositive;
  const mergedNegative = negativeCount + slightlyNegative;

  console.log("PolarityChart Data:", {
    mergedPositive,
    mergedNegative,
    neutralCount,
  });

  // ✅ Keep chart 3-slice
  const data = [
    { name: "Positive", value: mergedPositive },
    { name: "Negative", value: mergedNegative },
    { name: "Neutral", value: neutralCount },
  ];

  const COLORS = ["#22c55e", "#ef4444", "#60a5fa"]; // green, red, blue

  return (
    <div className="w-full h-80 flex flex-col items-center">
      <h3 className="text-lg font-semibold mb-3 text-green-300">
        Polarity Distribution
      </h3>

      <PieChart width={320} height={320}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={120}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) =>
            [`${value.toFixed(2)} tokens`, name]
          }
        />
        <Legend />
      </PieChart>

      <p className="text-gray-400 text-sm mt-2 italic">
        (Slightly positive/negative tokens are merged into main counts)
      </p>
    </div>
  );
}
